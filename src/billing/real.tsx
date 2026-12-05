import { useCallback, useEffect, useMemo, useState } from "react";
import type { Bill } from "../lib/office";
import { supa } from "../lib/supa";
import { useStore } from "../lib/store";
import { BillingModule } from "./Module";
import { LEGAL_DEFAULTS, totals, type BClient, type Settings } from "./model";
import type { BillingSource, Template } from "./source";

/* Source réelle : la base Supabase protégée (RLS : équipe Socrate uniquement).
   Rien de ce qu'elle contient n'est dans le dépôt ; tout est lu après connexion.
   Colonnes du module (migration billing_module_v1) : meta, payments, reminders, events, signature,
   sent_at, viewed_at, signed_at, locked_at, total_ttc, paid_ttc, lang. Si la migration n'est pas
   encore appliquée, le module enregistre ce que le schéma d'origine accepte et le signale. */

type Row = Record<string, any>;
const META_KEYS = ["contact", "address", "globalDiscount", "deposit", "schedule", "terms", "termsText", "validity", "notes", "excluded", "cover", "cgv", "relance", "reason"] as const;
const todayISO = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

export const rowToBill = (r: Row): Bill => {
  const lines = Array.isArray(r.lines) ? r.lines : [];
  const m = r.meta ?? {};
  return {
    id: r.id, kind: r.kind, num: r.num, client: r.client_id ?? "", title: r.title ?? "", date: r.issued_on ?? "", due: r.due_on ?? undefined,
    lines, state: (r.meta?.realState as string) ?? r.state, from: r.from_num ?? undefined, synced: !!r.synced_at, review: !!r.needs_review, order: r.order_ref ?? undefined,
    ht: lines.length ? undefined : Number(r.total_ht) || 0, discount: Number(r.discount_ht) || 0,
    ...Object.fromEntries(META_KEYS.filter((k) => m[k] !== undefined).map((k) => [k, m[k]])),
    payments: r.payments ?? [], reminders: r.reminders ?? [], events: r.events ?? [], signature: r.signature ?? undefined,
    sentAt: r.sent_at ?? undefined, viewedAt: r.viewed_at ?? undefined, signedAt: r.signed_at ?? undefined, locked: !!r.locked_at, lang: r.lang ?? "fr",
  };
};
const baseRow = (b: Bill): Row => ({
  kind: b.kind, num: b.num, client_id: b.client || null, title: b.title, issued_on: b.date, due_on: b.due ?? null, lines: b.lines, state: b.state,
  from_num: b.from ?? null, order_ref: b.order ?? null, discount_ht: b.discount ?? 0, total_ht: totals(b).ht, vat_rate: totals(b).vat[0]?.rate ?? 20,
});
const extRow = (b: Bill): Row => ({
  meta: Object.fromEntries(META_KEYS.filter((k) => (b as any)[k] !== undefined).map((k) => [k, (b as any)[k]])),
  payments: b.payments ?? [], reminders: b.reminders ?? [], events: b.events ?? [], signature: b.signature ?? null,
  sent_at: b.sentAt ?? null, viewed_at: b.viewedAt ?? null, signed_at: b.signedAt ?? null, locked_at: b.locked ? (b.events?.find((e) => /mise|Émise|émise|verrouill/.test(e.text))?.at ?? new Date().toISOString()) : null,
  total_ttc: totals(b).ttc, paid_ttc: totals(b).paid, lang: b.lang ?? "fr",
});
const missingColumn = (e: any) => e && (e.code === "PGRST204" || e.code === "42703" || /column .* does not exist|Could not find the/.test(e.message ?? ""));
const legacyState = (s: string) => (s === "vu" ? "envoye" : s === "expire" ? "refuse" : s);

export function useRealSource(): BillingSource {
  const { notify, log } = useStore();
  const [rows, setRows] = useState<Row[]>([]);
  const [clients, setClients] = useState<BClient[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [settings, setSettings] = useState<Settings>(LEGAL_DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [legacy, setLegacy] = useState(false);
  const [who, setWho] = useState("Équipe Socrate");

  const load = useCallback(async () => {
    const [b, c, g, p, t, s, u] = await Promise.all([
      supa.from("bills").select("*"), supa.from("clients").select("*"), supa.from("groups").select("*"), supa.from("contacts").select("*"),
      supa.from("bill_templates").select("*").order("created_at", { ascending: false }), supa.from("cabinet_settings").select("*").eq("key", "billing").maybeSingle(), supa.auth.getUser(),
    ]);
    if (b.error) setError("Les pièces n'ont pas pu être chargées."); else setError(null);
    setRows(b.data ?? []);
    if (b.data?.length && !("meta" in b.data[0])) setLegacy(true);
    const groups = new Map((g.data ?? []).map((x: Row) => [x.id, x.name]));
    setClients((c.data ?? []).map((x: Row) => ({
      id: x.id, name: x.name, group: groups.get(x.group_id) ?? undefined, city: x.city ?? undefined,
      contacts: (p.data ?? []).filter((k: Row) => k.client_id === x.id).map((k: Row) => ({ id: k.id, name: [k.first, k.last].filter(Boolean).join(" ") || k.email, email: k.email ?? undefined, role: k.role ?? undefined })),
    })).sort((a, z) => a.name.localeCompare(z.name)));
    setTemplates((t.data ?? []).map((x: Row) => ({ id: x.id, name: x.name, payload: x.payload ?? {} })));
    if (s.data?.value) setSettings({ ...LEGAL_DEFAULTS, ...s.data.value });
    if (u.data.user?.email) setWho(u.data.user.email.split("@")[0].replace(/^./, (x) => x.toUpperCase()));
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  const bills = useMemo(() => rows.map(rowToBill), [rows]);

  const write = async (b: Bill, id?: string, sync?: boolean) => {
    const base = { ...baseRow(b), ...(sync !== undefined ? { synced_at: sync ? new Date().toISOString() : null } : {}) };
    const prev = id ? rows.find((r) => r.id === id) : undefined;
    const ext = legacy ? {} : { ...extRow(b), ...(prev?.locked_at ? { locked_at: prev.locked_at } : {}) };
    const full: Row = { ...base, state: legacyState(b.state), ...ext };
    if (!legacy) full.meta = { ...(full.meta ?? {}), realState: b.state };
    const run = (r: Row) => (id ? supa.from("bills").update(r).eq("id", id).select().single() : supa.from("bills").insert(r).select().single());
    let res = await run(full);
    if (res.error && (missingColumn(res.error) || res.error.code === "23514")) {
      setLegacy(true);
      res = await run({ ...base, state: legacyState(b.state) });
    }
    if (res.error) { notify(/verrouill/i.test(res.error.message) ? "Pièce verrouillée : passez par un avoir." : "Enregistrement impossible : " + res.error.message); return null; }
    setRows((rs) => (id ? rs.map((x) => (x.id === id ? res.data : x)) : [res.data, ...rs]));
    return res.data.id as string;
  };

  return {
    mode: "real", today: todayISO(), who, loading,
    error: error ?? (legacy ? "Migration « billing_module_v1 » en attente : paiements, relances, historique et signature ne sont pas encore conservés en base." : null),
    bills, clients, templates, settings,
    create: (b) => write({ ...b, id: "" } as Bill),
    update: async (id, patch) => { const cur = bills.find((x) => x.id === id); if (!cur) return false; return !!(await write({ ...cur, ...patch }, id, "synced" in patch ? !!patch.synced : undefined)); },
    remove: async (id) => { const { error: e } = await supa.from("bills").delete().eq("id", id); if (e) { notify("Suppression réservée aux administrateurs."); return false; } setRows((rs) => rs.filter((x) => x.id !== id)); return true; },
    saveTemplate: async (name, payload) => { const { data, error: e } = await supa.from("bill_templates").insert({ name, payload }).select().single(); if (e) { notify("Modèle non enregistré : la table bill_templates est-elle créée ?"); return; } setTemplates((t) => [{ id: data.id, name, payload }, ...t]); },
    deleteTemplate: async (id) => { await supa.from("bill_templates").delete().eq("id", id); setTemplates((t) => t.filter((x) => x.id !== id)); },
    saveSettings: async (s) => { const { error: e } = await supa.from("cabinet_settings").upsert({ key: "billing", value: s }); if (e) { notify("Seule une administratrice peut modifier ces réglages."); return; } setSettings(s); },
    log: (text, href) => { log("admin", text, href?.replace("#admin-facturation", "#cabinet-facturation")); supa.from("audit_log").insert({ action: "billing", entity: "bills", detail: { text } }).then(() => {}, () => {}); },
    notify, reload: load,
  };
}

/* À brancher dans #cabinet (Cabinet.tsx) : <RealBillingModule /> à la place de la facturation actuelle. */
export function RealBillingModule() {
  const source = useRealSource();
  return <BillingModule source={source} title="Devis et factures" />;
}
export default RealBillingModule;
