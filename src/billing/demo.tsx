import { useEffect, useMemo, useState } from "react";
import { CLIENTS, type Bill } from "../lib/office";
import { useStore } from "../lib/store";
import { TODAY } from "../screens/admin-connect";
import { BillingModule } from "./Module";
import { DEMO_SETTINGS, money, totals, uid, type BClient, type Settings } from "./model";
import type { BillingSource, Template } from "./source";

/* Source de démonstration : l'état partagé de la démo (useStore().bills, addBill, updateBill),
   pour que chaque geste se voie aussi dans l'espace Maison, le pipeline et le fil d'activité.
   Maisons, personnes, adresses et coordonnées bancaires : tout est fictif. */

const TPL_KEY = "socrate-billing-templates-v1";
const SET_KEY = "socrate-billing-settings-v1";
const ADDR: Record<string, string> = {
  verlaine: "Comptabilité fournisseurs\n12 place des Arcades\n75008 Paris",
  celeste: "Service achats\n4 rue des Lilas-Blancs\n75001 Paris",
  duras: "Administración\nCalle del Ejemplo 18\n28001 Madrid",
  ombelle: "Direction de la formation\n9 cour des Horlogers\n75001 Paris",
  hartwell: "Accounts Payable\n27 Example Row\nLondon W1",
  lysandre: "Comptabilité\n3 quai des Brodeurs\n69002 Lyon",
};
const SEED_TPL: Template[] = [
  { id: "t-cl", name: "Culture Luxe · deux journées", payload: { title: "Culture Luxe", deposit: 50, validity: 60, terms: 30, excluded: true, cover: true, cgv: true, lines: [
    { type: "section", label: "Culture Luxe", qty: 0, unit: "", price: 0 },
    { label: "Animation des deux journées de formation", detail: "L'industrie du luxe, ses Maisons, ses icônes · retail safari · quiz", qty: 2, unit: "jour", price: 2500, vat: 20 },
    { label: "Ingénierie pédagogique et adaptation aux codes de la Maison", qty: 1, unit: "jour", price: 1850, vat: 20 },
    { label: "Livret participant imprimé", qty: 12, unit: "ex.", price: 45, vat: 20 },
    { label: "Kit e-learning d'avant-session", qty: 1, unit: "forfait", price: 1900, vat: 20, optional: true },
  ] } },
  { id: "t-cv", name: "Cérémonie de vente · conseil en quatre lots", payload: { title: "Storytelling et cérémonie de vente", deposit: 50, validity: 60, terms: 30, excluded: true, cover: true, cgv: true, lines: [
    { type: "section", label: "Lot 1 · Récit et argumentaire", qty: 0, unit: "", price: 0 },
    { label: "Définir le storytelling de marque", detail: "Ateliers de travail, analyse, rédaction de la Brand Story", qty: 5, unit: "jour", price: 1850, vat: 20 },
    { label: "Formaliser l'argumentaire de vente", detail: "Entretiens préparatoires et rédaction du guide de vente", qty: 5, unit: "jour", price: 1850, vat: 20 },
    { type: "section", label: "Lot 2 · Cérémonie", qty: 0, unit: "", price: 0 },
    { label: "Concevoir la cérémonie de vente", detail: "Entretiens préparatoires et rédaction du manuel", qty: 5, unit: "jour", price: 1850, vat: 20 },
    { label: "Pilotage et réunions de suivi du projet", detail: "3 réunions de suivi, intégration des retours et validation des livrables", qty: 1.5, unit: "jour", price: 1850, vat: 20 },
    { type: "subtotal", label: "", qty: 0, unit: "", price: 0 },
    { label: "Animation des trois jours de formation", qty: 3, unit: "jour", price: 2500, vat: 20, optional: true },
  ] } },
];
const read = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };

export function useDemoSource(): BillingSource {
  const st = useStore();
  const [templates, setTemplates] = useState<Template[]>(() => read(TPL_KEY, SEED_TPL));
  const [settings, setSettings] = useState<Settings>(() => ({ ...DEMO_SETTINGS, ...read<Partial<Settings>>(SET_KEY, {}) }));
  useEffect(() => { try { localStorage.setItem(TPL_KEY, JSON.stringify(templates)); } catch {} }, [templates]);
  useEffect(() => { try { localStorage.setItem(SET_KEY, JSON.stringify(settings)); } catch {} }, [settings]);

  const clients = useMemo<BClient[]>(() => CLIENTS.map((c) => {
    const m = st.maisons.find((x) => x.id === c.id);
    const contacts = m ? [{ name: m.contact.name, role: m.contact.role, email: m.contact.name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, ".") + "@" + c.domains[0] }] : [];
    contacts.push({ name: "Service comptabilité", role: "Comptabilité fournisseurs", email: "comptabilite@" + c.domains[0] });
    return { id: c.id, name: c.name, group: c.group, city: c.city, address: ADDR[c.id], contacts };
  }), [st.maisons]);

  /* Un devis envoyé ou une facture émise arrive aussi dans les documents de la Maison. */
  const mirror = (b: Bill, patch: Partial<Bill>) => {
    const m = st.maisons.find((x) => x.id === b.client);
    if (!m) return;
    const next = { ...b, ...patch } as Bill;
    const ref = (next.kind === "devis" ? "Devis n° " : "Facture n° ") + next.num;
    if (m.docs.some((d) => d.ref === ref)) return;
    if (next.kind === "devis" && patch.state === "envoye") st.addDoc(m.id, { kind: "devis", title: `Proposition ${next.title}`, ref, date: "Envoyée à l'instant", amount: money(totals(next).ht).replace(",00", "") + " HT", state: "a-signer" });
    if (next.kind !== "devis" && next.kind !== "avoir" && patch.sentAt) st.addDoc(m.id, { kind: "facture", title: next.kind === "acompte" ? "Facture d'acompte" : "Facture", ref, date: "Échéance " + (next.due ?? ""), amount: money(totals(next).ht).replace(",00", "") + " HT", state: "a-regler" });
  };

  return {
    mode: "demo", today: TODAY, who: "Pauline · Socrate",
    bills: st.bills, clients, templates, settings,
    create: async (b) => st.addBill(b),
    update: async (id, patch) => { const b = st.bills.find((x) => x.id === id); st.updateBill(id, patch); if (b) mirror(b, patch); return true; },
    saveTemplate: async (name, payload) => setTemplates((t) => [{ id: "t" + uid(), name, payload }, ...t]),
    deleteTemplate: async (id) => setTemplates((t) => t.filter((x) => x.id !== id)),
    saveSettings: async (s) => setSettings(s),
    log: (text, href, space = "admin") => st.log(space, text, href),
    notify: st.notify,
  };
}

/* Le module branché sur la démo. Une pièce ouverte depuis le pipeline arrive par localStorage. */
export function DemoBilling() {
  const source = useDemoSource();
  const [openId] = useState<string | null>(() => { try { const v = localStorage.getItem("socrate-bill"); localStorage.removeItem("socrate-bill"); return v; } catch { return null; } });
  return <BillingModule source={source} openId={openId} />;
}
