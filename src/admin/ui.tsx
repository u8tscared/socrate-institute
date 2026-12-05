import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Glyph } from "../components/Illus";
import { ease } from "../components/UI";
import { Picto, type PictoName } from "../design/pictos";
import { CLIENTS, clientName, total } from "../lib/office";
import { go } from "../lib/router";
import { useStore } from "../lib/store";
import { relTime } from "../screens/admin-connect";
import { fr } from "./data";
import { phase, setAdmin, useAdmin, usePeople } from "./state";

/* Adresse du pilotage en direct (quiz projeté). */
export const LIVE_HREF = "#pilote";
export const openLive = () => { location.hash = LIVE_HREF.slice(1); };

/* ---------- Montants : masqués en mode présentation ---------- */
export const fmtEur = (n: number) => Math.round(n).toLocaleString("fr-FR") + " €";
export const fmtK = (n: number) => (Math.abs(n) >= 1000 ? (n / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " k€" : Math.round(n) + " €");
export function Money({ v, k }: { v: number; k?: boolean }) {
  const { present } = useAdmin();
  if (present) return <span className="ad-money hidden" aria-label="Montant masqué">•• ••• €</span>;
  return <span className="ad-money">{k ? fmtK(v) : fmtEur(v)}</span>;
}
export function usePresentClass() {
  const { present } = useAdmin();
  useEffect(() => {
    document.body.classList.toggle("ad-present", present);
    return () => document.body.classList.remove("ad-present");
  }, [present]);
}

/* ---------- Impression : aperçu à l'écran, puis window.print() ---------- */
let printDoc: { title: string; node: ReactNode } | null = null;
const pSubs = new Set<() => void>();
export const showPrint = (title: string, node: ReactNode) => { printDoc = { title, node }; pSubs.forEach((f) => f()); };
const closePrint = () => { printDoc = null; pSubs.forEach((f) => f()); };
export function PrintHost() {
  const doc = useSyncExternalStore((f) => { pSubs.add(f); return () => pSubs.delete(f); }, () => printDoc);
  useEffect(() => {
    document.body.classList.toggle("ad-printing", !!doc);
    if (!doc) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && closePrint();
    addEventListener("keydown", k);
    return () => { removeEventListener("keydown", k); document.body.classList.remove("ad-printing"); };
  }, [doc]);
  return createPortal(
    <AnimatePresence>
      {doc && (
        <motion.div className="ad-print" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease }} role="dialog" aria-modal="true" aria-label={doc.title}>
          <div className="ad-print-bar">
            <b>{doc.title}</b>
            <span className="muted small">Aperçu. « Imprimer » ouvre la boîte d'impression : choisissez « Enregistrer en PDF ».</span>
            <div className="row">
              <button type="button" className="btn ghost" onClick={closePrint}><span>Fermer</span></button>
              <button type="button" className="btn solid" onClick={() => window.print()}><span>Imprimer</span><Glyph.upload /></button>
            </div>
          </div>
          <div className="ad-print-pages">{doc.node}</div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/* ---------- Barre d'outils de l'espace Socrate ---------- */
export function AdminBar({ onPalette, onNotifs, unread }: { onPalette: () => void; onNotifs: () => void; unread: number }) {
  const { present } = useAdmin();
  const { notify, log } = useStore();
  const mac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
  return (
    <div className="ad-bar">
      <button type="button" className="ad-search" onClick={onPalette} aria-label="Rechercher ou agir">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
        <span>Chercher une Maison, un participant, une facture…</span>
        <kbd>{mac ? "⌘" : "Ctrl"} K</kbd>
      </button>
      <a className="ad-bar-btn" href="#admin-assistant" title="Assistant Socrate"><Picto name="bulle" size={20} /><span>Assistant</span></a>
      <button type="button" className={"ad-bar-btn" + (present ? " on" : "")} aria-pressed={present} title="Mode présentation : masque les montants"
        onClick={() => { setAdmin((s) => ({ ...s, present: !s.present })); notify(present ? "Montants de nouveau visibles." : "Mode présentation : montants masqués."); log("admin", present ? "Mode présentation désactivé" : "Mode présentation activé"); }}>
        <Picto name="oeil" size={20} /><span>{present ? "Présentation" : "Présenter"}</span>
      </button>
      <button type="button" className="ad-bar-btn bell" onClick={onNotifs} aria-label={`Notifications, ${unread} non lues`}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4" /></svg>
        {unread > 0 && <motion.i key={unread} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ duration: 0.4, ease }}>{unread}</motion.i>}
      </button>
    </div>
  );
}

/* ---------- Notifications ---------- */
export type Notif = { id: string; at: number; title: string; text: string; href?: string; picto: PictoName; tone?: "alert" };
export function useNotifs(): Notif[] {
  const { activity, bills, freelancers } = useStore();
  const { journal, trainings, clock } = useAdmin();
  return useMemo(() => {
    const out: Notif[] = [];
    const now = Date.now();
    bills.filter((b) => b.state === "en-retard").forEach((b) => out.push({ id: "late-" + b.id, at: now - 3600e3, title: "Facture en retard", text: `${b.num} · ${clientName(b.client)}`, href: "#admin-facturation", picto: "facture", tone: "alert" }));
    trainings.filter((t) => !t.trainerId && phase(t, clock) !== "passee").forEach((t) => out.push({ id: "nt-" + t.id, at: now - 7200e3, title: "Formateur à confier", text: `${t.title} · ${fr(t.start)}`, href: "#admin-formateurs", picto: "formateur", tone: "alert" }));
    trainings.filter((t) => phase(t, clock) === "avenir" && (new Date(t.start).getTime() - new Date(clock).getTime()) / 864e5 <= 14 && t.logistics.some((l) => !l.done))
      .forEach((t) => out.push({ id: "lg-" + t.id + "-" + t.logistics.filter((l) => !l.done).length, at: now - 5400e3, title: "Logistique incomplète", text: `${t.title} · ${t.logistics.filter((l) => !l.done).length} point(s) à cocher`, href: "#admin-session-" + t.id, picto: "malle" }));
    freelancers.forEach((f) => f.papers.filter((p) => p.state === "expire").forEach((p) => out.push({ id: "pp-" + f.id + p.id, at: now - 86400e3, title: "Document expiré", text: `${p.title} · ${f.first} ${f.last}`, href: "#admin-equipe", picto: "sceau", tone: "alert" })));
    activity.filter((a) => a.space !== "admin").slice(0, 30).forEach((a) => out.push({ id: a.id, at: a.at, title: a.space === "maison" ? "Côté Maison" : a.space === "participant" ? "Côté participant" : a.space === "stagiaire" ? "Côté équipe" : "Côté formateur", text: a.text, href: a.href, picto: a.space === "maison" ? "maison" : a.space === "participant" ? "participant" : "formateur" }));
    journal.slice(0, 30).forEach((j) => out.push({ id: j.id, at: j.at, title: "Automatisation · " + j.rule, text: j.text, href: j.href ?? "#admin-automatisations", picto: "sablier" }));
    return out.sort((a, b) => b.at - a.at);
  }, [activity, bills, freelancers, journal, trainings, clock]);
}

export function NotifCenter({ open, onClose, list }: { open: boolean; onClose: () => void; list: Notif[] }) {
  const { read } = useAdmin();
  const unread = list.filter((n) => !read.includes(n.id));
  const markAll = () => setAdmin((s) => ({ ...s, read: Array.from(new Set([...s.read, ...list.map((n) => n.id)])).slice(-400) }));
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="ad-drawer-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.aside className="ad-drawer" role="dialog" aria-label="Centre de notifications" initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 40, opacity: 0 }} transition={{ duration: 0.55, ease }} onClick={(e) => e.stopPropagation()}>
            <div className="ad-drawer-head">
              <div><div className="eyebrow">Centre de notifications</div><h2>{unread.length} non lue{unread.length > 1 ? "s" : ""}</h2></div>
              <button type="button" className="icon-btn" onClick={onClose} aria-label="Fermer"><Glyph.close /></button>
            </div>
            <div className="row"><button type="button" className="link" onClick={markAll} disabled={!unread.length}>Tout marquer comme lu</button></div>
            <ul className="ad-notifs">
              {list.length === 0 && <li className="muted">Rien à signaler.</li>}
              {list.slice(0, 40).map((n) => {
                const isRead = read.includes(n.id);
                return (
                  <li key={n.id} className={(isRead ? "read" : "") + (n.tone === "alert" ? " alert" : "")}>
                    <button type="button" onClick={() => { setAdmin((s) => ({ ...s, read: [...s.read.filter((x) => x !== n.id), n.id] })); if (n.href) { location.hash = n.href.slice(1); onClose(); } }}>
                      <span className="ad-notif-ic"><Picto name={n.picto} size={22} /></span>
                      <span><b>{n.title}</b><span>{n.text}</span></span>
                      <time className="muted">{relTime(n.at)}</time>
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/* ---------- Palette ⌘K ---------- */
type Hit = { id: string; group: string; label: string; sub?: string; picto: PictoName; run: () => void };
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export function Palette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { maisons, bills, log } = useStore();
  const { trainings } = useAdmin();
  const people = usePeople();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const inp = useRef<HTMLInputElement>(null);
  useEffect(() => { if (open) { setQ(""); setSel(0); setTimeout(() => inp.current?.focus(), 30); } }, [open]);

  const ask = (text: string) => { setAdmin((s) => ({ ...s, prompt: text })); go("admin", "assistant"); };
  const all = useMemo<Hit[]>(() => {
    const H: Hit[] = [
      { id: "a-devis", group: "Actions", label: "Nouveau devis", sub: "Composer une proposition chiffrée", picto: "facture", run: () => go("admin", "proposition") },
      { id: "a-live", group: "Actions", label: "Lancer un quiz en direct", sub: "Pilotage en salle, projection et téléphones", picto: "live", run: () => { log("admin", "Quiz en direct ouvert depuis la palette"); openLive(); } },
      { id: "a-sess", group: "Actions", label: "Nouvelle session", sub: "Planifier une formation", picto: "agenda", run: () => { try { localStorage.setItem("socrate-admin-new", "1"); } catch {} go("admin", "sessions"); } },
      { id: "a-plan", group: "Actions", label: "Ouvrir le planning", sub: "Semaine ou mois, glisser-déposer", picto: "agenda", run: () => go("admin", "planning") },
      { id: "a-ai", group: "Actions", label: "Demander à l'assistant", sub: "« Qui n'a pas émargé ? »", picto: "bulle", run: () => go("admin", "assistant") },
      { id: "a-auto", group: "Actions", label: "Automatisations", sub: "Quand… alors…", picto: "sablier", run: () => go("admin", "automatisations") },
      { id: "a-ana", group: "Actions", label: "Analytics", sub: "NPS, présence, chiffre d'affaires, carte", picto: "graphe", run: () => go("admin", "analytics") },
      { id: "a-prog", group: "Actions", label: "Éditer un programme", sub: "Ingénierie pédagogique", picto: "plume", run: () => go("admin", "programmes") },
      { id: "a-pres", group: "Actions", label: "Basculer le mode présentation", sub: "Masquer ou afficher les montants", picto: "oeil", run: () => setAdmin((s) => ({ ...s, present: !s.present })) },
      { id: "a-fact", group: "Actions", label: "Relancer les factures en retard", sub: "Par l'assistant", picto: "enveloppe", run: () => ask("Relance les factures en retard") },
    ];
    const seen = new Set<string>();
    maisons.forEach((m) => { seen.add(m.id); H.push({ id: "m-" + m.id, group: "Maisons", label: m.name, sub: `${m.group} · ${m.programme.title}`, picto: "maison", run: () => { try { localStorage.setItem("socrate-maison", m.id); } catch {} go("maison"); } }); });
    CLIENTS.filter((c) => !seen.has(c.id)).forEach((c) => H.push({ id: "m-" + c.id, group: "Maisons", label: c.name, sub: `${c.group} · ${c.city}`, picto: "maison", run: () => go("admin", "contacts") }));
    trainings.forEach((t) => H.push({ id: "s-" + t.id, group: "Sessions", label: t.title, sub: `${clientName(t.client)} · ${fr(t.start)} · ${t.city}`, picto: "agenda", run: () => go("admin", "session-" + t.id) }));
    const pSeen = new Set<string>();
    trainings.forEach((t) => people(t).forEach((p) => { const k = p.email; if (pSeen.has(k)) return; pSeen.add(k); H.push({ id: "p-" + p.id, group: "Participants", label: `${p.first} ${p.last}`, sub: `${p.role} · ${clientName(t.client)} · ${t.title}`, picto: "participant", run: () => go("admin", "session-" + t.id) }); }));
    bills.forEach((b) => H.push({ id: "b-" + b.id, group: "Factures et devis", label: `${b.num} · ${clientName(b.client)}`, sub: `${b.title} · ${Math.round(total(b)).toLocaleString("fr-FR")} € HT`, picto: "facture", run: () => { try { localStorage.setItem("socrate-bill", b.id); } catch {} go("admin", "facturation"); } }));
    return H;
  }, [maisons, bills, trainings, people, log]);

  const hits = useMemo(() => {
    const toks = norm(q).split(/\s+/).filter(Boolean);
    const list = toks.length ? all.filter((h) => { const s = norm(h.label + " " + (h.sub ?? "") + " " + h.group); return toks.every((t) => s.includes(t)); }) : all.filter((h) => h.group === "Actions" || h.group === "Sessions").slice(0, 14);
    const out = list.slice(0, 40);
    if (q.trim()) out.push({ id: "ask", group: "Assistant", label: `Demander à Socrate : « ${q.trim()} »`, picto: "bulle", run: () => ask(q.trim()) });
    return out;
  }, [q, all]);

  useEffect(() => setSel(0), [q]);
  const run = (h?: Hit) => { if (!h) return; onClose(); setTimeout(h.run, 10); };
  const groups: [string, Hit[]][] = [];
  hits.forEach((h) => { const g = groups.find((x) => x[0] === h.group); if (g) g[1].push(h); else groups.push([h.group, [h]]); });

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="ad-pal-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div className="ad-pal" role="dialog" aria-modal="true" aria-label="Palette de commandes" initial={{ y: -16, opacity: 0, scale: 0.98 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: -10, opacity: 0 }} transition={{ duration: 0.45, ease }} onClick={(e) => e.stopPropagation()}>
            <div className="ad-pal-in">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
              <input ref={inp} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Maison, participant, session, facture, ou une question…" aria-label="Rechercher"
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") { e.preventDefault(); setSel((x) => Math.min(hits.length - 1, x + 1)); }
                  else if (e.key === "ArrowUp") { e.preventDefault(); setSel((x) => Math.max(0, x - 1)); }
                  else if (e.key === "Enter") { e.preventDefault(); run(hits[sel]); }
                  else if (e.key === "Escape") onClose();
                }} />
              <kbd>Échap</kbd>
            </div>
            <div className="ad-pal-list" role="listbox">
              {groups.map(([g, list]) => (
                <div key={g}>
                  <div className="ad-pal-g">{g}</div>
                  {list.map((h) => {
                    const i = hits.indexOf(h);
                    return (
                      <button key={h.id} type="button" role="option" aria-selected={i === sel} className={"ad-pal-item" + (i === sel ? " on" : "")} onMouseEnter={() => setSel(i)} onClick={() => run(h)}>
                        <Picto name={h.picto} size={22} />
                        <span><b>{h.label}</b>{h.sub && <span>{h.sub}</span>}</span>
                        {i === sel && <Glyph.arrow />}
                      </button>
                    );
                  })}
                </div>
              ))}
              {hits.length === 0 && <p className="muted" style={{ padding: 18 }}>Aucun résultat.</p>}
            </div>
            <div className="ad-pal-foot muted small"><span>↑ ↓ pour choisir · Entrée pour ouvrir</span><span>{all.length} éléments indexés</span></div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/* ---------- Petits éléments ---------- */
export const Bar = ({ v, max = 100, delay = 0 }: { v: number; max?: number; delay?: number }) => (
  <span className="ad-bar-track"><motion.i initial={{ scaleX: 0 }} whileInView={{ scaleX: Math.max(0, Math.min(1, v / max)) }} viewport={{ once: true }} transition={{ duration: 1.1, delay, ease }} /></span>
);
export function Seg<T extends string>({ value, items, onChange }: { value: T; items: { id: string; label: string }[]; onChange: (v: any) => void }) {
  return (
    <div className="ad-seg" role="tablist">
      {items.map((it) => <button key={it.id} type="button" role="tab" aria-selected={value === it.id} className={value === it.id ? "on" : ""} onClick={() => onChange(it.id)}>{it.label}</button>)}
    </div>
  );
}
