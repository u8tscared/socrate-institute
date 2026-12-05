import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { Lettrine } from "../components/Brand";
import { Glyph } from "../components/Illus";
import { Button, Modal, ease } from "../components/UI";
import { CATALOGUE } from "../lib/content";
import { lineHT, type Bill, type Line } from "../lib/office";
import { A4, DocPages, printDocs, type Variant } from "./Paper";
import { UNITS, addDays, ev, money, nextNumber, provisional, totals, uid, type BClient } from "./model";
import type { BillingSource } from "./source";

/* L'éditeur de devis (et de facture libre) : formulaire à gauche, la page A4 se compose à droite en direct. */

type Draft = Omit<Bill, "id"> & { id?: string };

const daysOf = (d: string) => { const m = d.match(/(\d+(?:[.,]\d+)?)\s*(jour|journée)/i); return m ? +m[1].replace(",", ".") : 1; };
const Up = () => <svg viewBox="0 0 10 10"><path d="M2,7 L5,3 L8,7" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>;
const Down = () => <svg viewBox="0 0 10 10"><path d="M2,3 L5,7 L8,3" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>;

export function Editor({ source, initial, onClose, onSaved }: { source: BillingSource; initial: Draft; onClose: () => void; onSaved: (id: string) => void }) {
  const s = source.settings;
  const [d, setD] = useState<Draft>(() => structuredClone(initial));
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState<"form" | "preview">("form");
  const [variant, setVariant] = useState<Variant>("doc");
  const [cat, setCat] = useState(false);
  const [showCover, setShowCover] = useState(false);
  const [tpl, setTpl] = useState(false);
  const [tplName, setTplName] = useState("");
  const set = (p: Partial<Draft>) => setD((x) => ({ ...x, ...p }));
  const client = source.clients.find((c) => c.id === d.client);
  const t = totals(d as Bill);
  const invoice = d.kind !== "devis";

  /* ---- Lignes ---- */
  const setLine = (i: number, p: Partial<Line>) => set({ lines: d.lines.map((l, k) => (k === i ? { ...l, ...p } : l)) });
  const add = (ls: Line[]) => set({ lines: [...d.lines, ...ls.map((l) => ({ vat: 20, ...l, id: uid() }))] });
  const move = (i: number, dir: -1 | 1) => { const j = i + dir; if (j < 0 || j >= d.lines.length) return; const ls = [...d.lines]; [ls[i], ls[j]] = [ls[j], ls[i]]; set({ lines: ls }); };
  const del = (i: number) => set({ lines: d.lines.filter((_, k) => k !== i) });
  const fromCatalogue = (id: string) => {
    const o = CATALOGUE.find((x) => x.id === id)!;
    const n = daysOf(o.duration);
    add([
      { type: "section", label: o.title, qty: 0, unit: "", price: 0 },
      { label: `Animation de la formation ${o.title}`, detail: o.modules.slice(0, 4).join(" · "), qty: n, unit: "jour", price: s.dayRate, ref: o.id },
      { label: "Ingénierie pédagogique et adaptation aux codes de la Maison", detail: "Entretiens de cadrage, adaptation des contenus, scénarisation des activités", qty: 1, unit: "jour", price: 1850 },
      { label: "Supports participants (livret, fiches mémo)", qty: 1, unit: "forfait", price: 1300 },
      { type: "subtotal", label: "", qty: 0, unit: "", price: 0 },
    ]);
    setCat(false);
    if (!d.title) setD((x) => ({ ...x, title: o.title })); // le titre suit le premier programme choisi
  };
  const lotsConseil = () => add([
    { type: "section", label: "Lot 1 · Conception", qty: 0, unit: "", price: 0 },
    { label: "Structuration pédagogique et architecture de la formation", detail: "Structure du programme de formation", qty: 1, unit: "jour", price: 1850 },
    { label: "Conception et rédaction du support de formation", detail: "Architecture, progression pédagogique, scénarisation, création d'activités et de cas, rédaction du support", qty: 6, unit: "jour", price: 1850 },
    { label: "Production des supports pour les participants", detail: "Livret participant", qty: 2, unit: "jour", price: 1300 },
    { label: "Pilotage et réunions de suivi du projet", detail: "3 réunions de suivi, intégration des retours et validation des livrables", qty: 1.5, unit: "jour", price: 1850 },
    { type: "subtotal", label: "", qty: 0, unit: "", price: 0 },
    { type: "section", label: "Lot 2 · Animation", qty: 0, unit: "", price: 0 },
    { label: "Animation des journées de formation", detail: "Groupe limité à 12 participants", qty: 3, unit: "jour", price: 2500 },
    { label: "Questionnaires DISC", qty: 1, unit: "participant", mult: 12, price: 100, optional: true },
  ]);

  /* ---- Enregistrer ---- */
  const save = async (thenOpen = true) => {
    if (!d.client) { source.notify("Choisissez d'abord la Maison."); return; }
    setBusy(true);
    const clean = { ...d, lines: d.lines.map((l) => ({ ...l, qty: +l.qty || 0, price: +l.price || 0 })) };
    let id = d.id;
    if (!id) {
      const num = clean.kind === "devis" ? nextNumber(source.bills, "D", source.today) : provisional();
      const created = await source.create({ ...clean, num, events: [ev(clean.kind === "devis" ? "Devis créé" : "Facture créée en brouillon", source.who)] });
      if (created) { id = created; source.log(`${clean.kind === "devis" ? "Devis " + num : "Facture en brouillon"} créé${clean.kind === "devis" ? "" : "e"} pour ${client?.name ?? ""} · ${money(t.ht)} HT`, "#admin-facturation"); source.notify(clean.kind === "devis" ? `Devis ${num} enregistré.` : "Facture enregistrée en brouillon."); }
    } else {
      const { id: _i, ...patch } = clean;
      const ok = await source.update(id, { ...patch, events: [...(clean.events ?? []), ev("Modifié", source.who)] });
      if (ok) source.notify("Modifications enregistrées.");
    }
    setBusy(false);
    if (id && thenOpen) onSaved(id);
  };
  const saveTpl = async () => {
    const name = tplName.trim(); if (!name) return;
    const { id: _a, num: _b, client: _c, date: _d, state: _e, events: _f, payments: _g, reminders: _h, signature: _i, ...payload } = d;
    await source.saveTemplate(name, payload);
    source.notify(`Modèle « ${name} » enregistré.`); setTplName("");
  };
  const loadTpl = (p: Partial<Bill>) => { set({ ...p, lines: (p.lines ?? []).map((l) => ({ ...l, id: uid() })) }); setTpl(false); source.notify("Modèle appliqué."); };

  const preview = useMemo(() => ({ ...d, id: d.id ?? "draft", num: d.num || (d.kind === "devis" ? nextNumber(source.bills, "D", source.today) : provisional()) } as Bill), [d, source.bills, source.today]);
  const contacts = client?.contacts ?? [];

  return (
    <div className={"bl-editor " + (view === "form" ? "form-only" : "preview-only")}>
      <div className="bl-ed-form">
        <div className="bl-ed-head">
          <div>
            <div className="eyebrow">{d.id ? "Modifier" : "Nouveau"} · {invoice ? "facture" : "devis"}{d.num && !d.num.startsWith("PROV-") ? " " + d.num : ""}</div>
            <h2><Lettrine>{invoice ? "Facture libre" : "Composer le devis"}</Lettrine></h2>
          </div>
          <div className="row">
            <div className="bl-seg bl-ed-toggle"><button type="button" className={view === "form" ? "on" : ""} onClick={() => setView("form")}>Saisie</button><button type="button" className={view === "preview" ? "on" : ""} onClick={() => setView("preview")}>Aperçu A4</button></div>
            <div className="bl-seg" role="group" aria-label="Langue du document"><button type="button" className={d.lang !== "en" ? "on" : ""} onClick={() => set({ lang: "fr" })}>FR</button><button type="button" className={d.lang === "en" ? "on" : ""} onClick={() => set({ lang: "en" })}>EN</button></div>
          </div>
        </div>

        <section className="bl-ed-sec">
          <div className="lbl">Client</div>
          <div className="bl-grid2">
            <label className="bl-f">Maison
              <select value={d.client} onChange={(e) => { const c = source.clients.find((x) => x.id === e.target.value); set({ client: e.target.value, contact: c?.contacts[0] ? { ...c.contacts[0] } : undefined, address: undefined }); }}>
                <option value="">Choisir une Maison…</option>
                {Array.from(new Set(source.clients.map((c) => c.group || ""))).map((g) => (
                  <optgroup key={g} label={g || "Sans groupe"}>{source.clients.filter((c) => (c.group || "") === g).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</optgroup>
                ))}
              </select>
            </label>
            <label className="bl-f">Interlocuteur
              <select value={d.contact?.name ?? ""} onChange={(e) => { const c = contacts.find((x) => x.name === e.target.value); set({ contact: c ? { ...c } : e.target.value ? { name: e.target.value } : undefined }); }}>
                <option value="">—</option>
                {contacts.map((c) => <option key={c.name} value={c.name}>{c.name}{c.role ? " · " + c.role : ""}</option>)}
                {d.contact && !contacts.some((c) => c.name === d.contact!.name) && <option value={d.contact.name}>{d.contact.name}</option>}
              </select>
            </label>
          </div>
          <div className="bl-grid2">
            <label className="bl-f">E-mail de l'interlocuteur<input value={d.contact?.email ?? ""} onChange={(e) => set({ contact: { name: d.contact?.name ?? "", ...d.contact, email: e.target.value } })} placeholder="prenom.nom@maison.com" /></label>
            <label className="bl-f">Adresse de facturation<textarea rows={2} value={d.address ?? client?.address ?? ""} onChange={(e) => set({ address: e.target.value })} placeholder="Service comptabilité fournisseurs…" /></label>
          </div>
        </section>

        <section className="bl-ed-sec">
          <div className="lbl">Pièce</div>
          <label className="bl-f">Objet<input value={d.title} onChange={(e) => set({ title: e.target.value })} placeholder="Culture Luxe · Retail Paris" /></label>
          <div className="bl-grid4">
            <label className="bl-f">Date<input type="date" value={d.date} onChange={(e) => set({ date: e.target.value, due: invoice ? addDays(e.target.value, d.terms ?? s.terms) : d.due })} /></label>
            {invoice
              ? <label className="bl-f">Échéance<input type="date" value={d.due ?? ""} onChange={(e) => set({ due: e.target.value })} /></label>
              : <label className="bl-f">Validité (jours)<input type="number" min={1} value={d.validity ?? s.validity} onChange={(e) => set({ validity: +e.target.value })} /></label>}
            <label className="bl-f">Paiement
              <select value={d.terms ?? s.terms} onChange={(e) => set({ terms: +e.target.value, due: invoice ? addDays(d.date, +e.target.value) : d.due })}>
                <option value={0}>À réception</option><option value={14}>14 jours</option><option value={30}>30 jours</option><option value={45}>45 jours</option><option value={60}>60 jours</option>
              </select>
            </label>
            <label className="bl-f">N° de commande client<input value={d.order ?? ""} onChange={(e) => set({ order: e.target.value })} placeholder="PO-…" /></label>
          </div>
          <label className="bl-f">Introduction ou notes (sur le document)<textarea rows={2} value={d.notes ?? ""} onChange={(e) => set({ notes: e.target.value })} placeholder="Dans le cadre du lancement…" /></label>
        </section>

        <section className="bl-ed-sec">
          <div className="lbl">Lignes</div>
          <div className="bl-line-head"><span /><span>Désignation</span><span className="pack"><span>Qté</span><span>Unité</span><span>PU HT</span><span>Total HT</span></span><span /></div>
          <div className="bl-lines-ed">
            <AnimatePresence initial={false}>
              {d.lines.map((l, i) => {
                const type = l.type ?? "item";
                return (
                  <motion.div key={l.id ?? i} className={"bl-line t-" + type} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.35, ease }}>
                    <div className="grip"><button type="button" aria-label="Monter" onClick={() => move(i, -1)}><Up /></button><button type="button" aria-label="Descendre" onClick={() => move(i, 1)}><Down /></button></div>
                    {type === "item" ? (<>
                      <div>
                        <input value={l.label} onChange={(e) => setLine(i, { label: e.target.value })} placeholder="Désignation" aria-label="Désignation" />
                        <textarea rows={1} value={l.detail ?? ""} onChange={(e) => setLine(i, { detail: e.target.value })} placeholder="Livrables, précisions…" aria-label="Précisions" />
                      </div>
                      <div className="pack">
                        <input type="number" step="0.5" value={l.qty} onChange={(e) => setLine(i, { qty: +e.target.value })} aria-label="Quantité" />
                        <select value={l.unit} onChange={(e) => setLine(i, { unit: e.target.value })} aria-label="Unité">{Array.from(new Set([...UNITS, l.unit])).map((u) => <option key={u}>{u}</option>)}</select>
                        <input type="number" step="10" value={l.price} onChange={(e) => setLine(i, { price: +e.target.value })} aria-label="Prix unitaire HT" />
                        <span className="tot">{money(lineHT(l))}</span>
                      </div>
                      <button type="button" className="x" aria-label="Supprimer la ligne" onClick={() => del(i)}><Glyph.close /></button>
                      <div className="more">
                        <label>× participants <input type="number" min={1} style={{ width: 56 }} value={l.mult ?? 1} onChange={(e) => setLine(i, { mult: +e.target.value || 1 })} /></label>
                        <label>Remise % <input type="number" min={0} max={100} style={{ width: 56 }} value={l.discount ?? 0} onChange={(e) => setLine(i, { discount: +e.target.value || 0 })} /></label>
                        <label>TVA <select value={l.vat ?? 20} onChange={(e) => setLine(i, { vat: +e.target.value })} style={{ width: "auto" }}><option value={20}>20 %</option><option value={10}>10 %</option><option value={0}>Exonéré (art. 261-4-4° CGI)</option></select></label>
                        {!invoice && <label><input type="checkbox" checked={!!l.optional} onChange={(e) => setLine(i, { optional: e.target.checked, picked: e.target.checked ? false : undefined })} /> En option</label>}
                        {l.optional && <label><input type="checkbox" checked={!!l.picked} onChange={(e) => setLine(i, { picked: e.target.checked })} /> Retenue</label>}
                      </div>
                    </>) : (<>
                      {type === "note"
                        ? <textarea rows={2} value={l.label} onChange={(e) => setLine(i, { label: e.target.value })} placeholder="Texte libre (s'affiche en italique)" aria-label="Note" />
                        : <input value={l.label} onChange={(e) => setLine(i, { label: e.target.value })} placeholder={type === "section" ? "Titre de section, par exemple « Lot 2 · Animation »" : "Sous-total (libellé facultatif)"} aria-label={type === "section" ? "Titre de section" : "Sous-total"} />}
                      <button type="button" className="x" aria-label="Supprimer" onClick={() => del(i)}><Glyph.close /></button>
                    </>)}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
          <div className="bl-adds">
            <button type="button" onClick={() => add([{ label: "", qty: 1, unit: "jour", price: s.dayRate }])}>+ Ligne</button>
            <button type="button" onClick={() => setCat(true)}>+ Programme du catalogue</button>
            <button type="button" onClick={lotsConseil}>+ Lots conseil (trame Socrate)</button>
            <button type="button" onClick={() => add([{ type: "section", label: "Nouvelle section", qty: 0, unit: "", price: 0 }])}>+ Section</button>
            <button type="button" onClick={() => add([{ type: "subtotal", label: "", qty: 0, unit: "", price: 0 }])}>+ Sous-total</button>
            <button type="button" onClick={() => add([{ label: "Frais de déplacement · forfait train et transferts", qty: 1, unit: "forfait", price: 230, travel: true }])}>+ Frais de déplacement</button>
            <button type="button" onClick={() => add([{ label: "Forfait d'impression et livraison des documents", qty: 1, unit: "forfait", price: 150 }])}>+ Impression</button>
            <button type="button" onClick={() => add([{ type: "note", label: "", qty: 0, unit: "", price: 0 }])}>+ Note</button>
          </div>
        </section>

        <section className="bl-ed-sec">
          <div className="lbl">Remises, acompte, échéancier</div>
          <div className="bl-grid3">
            <label className="bl-f">Remise globale (%)<input type="number" min={0} max={100} value={d.globalDiscount ?? 0} onChange={(e) => set({ globalDiscount: +e.target.value || 0 })} /></label>
            <label className="bl-f">Remise en montant (€ HT)<input type="number" min={0} value={d.discount ?? 0} onChange={(e) => set({ discount: +e.target.value || 0 })} /></label>
            {!invoice && <label className="bl-f">Acompte à la commande (%)<input type="number" min={0} max={100} value={d.deposit ?? 0} onChange={(e) => set({ deposit: +e.target.value || 0 })} /></label>}
          </div>
          {!invoice && (
            <div className="bl-sched">
              {(d.schedule ?? []).map((x, i) => (
                <div key={i}>
                  <input value={x.label} onChange={(e) => set({ schedule: d.schedule!.map((y, k) => (k === i ? { ...y, label: e.target.value } : y)) })} aria-label="Étape" />
                  <input type="number" value={x.pct} onChange={(e) => set({ schedule: d.schedule!.map((y, k) => (k === i ? { ...y, pct: +e.target.value } : y)) })} aria-label="Pourcentage" />
                  <input value={x.when ?? ""} onChange={(e) => set({ schedule: d.schedule!.map((y, k) => (k === i ? { ...y, when: e.target.value } : y)) })} placeholder="Quand" aria-label="Quand" />
                  <button type="button" className="icon-btn" aria-label="Retirer l'étape" onClick={() => set({ schedule: d.schedule!.filter((_, k) => k !== i) })}><Glyph.close /></button>
                </div>
              ))}
              <div className="bl-adds">
                <button type="button" onClick={() => set({ deposit: 0, schedule: [{ label: "À la commande", pct: 50, when: "signature" }, { label: "Après l'intervention", pct: 50, when: "sous 7 jours" }] })}>Échéancier 50 / 50 (CGV)</button>
                <button type="button" onClick={() => set({ deposit: 0, schedule: [{ label: "À la commande", pct: 30 }, { label: "Remise des supports", pct: 40 }, { label: "Fin de l'intervention", pct: 30 }] })}>30 / 40 / 30</button>
                <button type="button" onClick={() => set({ schedule: [...(d.schedule ?? []), { label: "Étape", pct: 0 }] })}>+ Étape</button>
              </div>
            </div>
          )}
          <div className="row">
            {!invoice && <label className="bl-check"><input type="checkbox" checked={!!d.excluded} onChange={(e) => set({ excluded: e.target.checked })} /> Mention « frais non inclus »</label>}
            <label className="bl-check"><input type="checkbox" checked={!!d.cover} onChange={(e) => set({ cover: e.target.checked })} /> Pochette en couverture</label>
            {!invoice && <label className="bl-check"><input type="checkbox" checked={!!d.cgv} onChange={(e) => set({ cgv: e.target.checked })} /> Conditions générales en annexe</label>}
          </div>
          <label className="bl-f">Conditions de paiement personnalisées (facultatif)<input value={d.termsText ?? ""} onChange={(e) => set({ termsText: e.target.value })} placeholder="Laisser vide pour la mention standard" /></label>
        </section>

        <div className="bl-ed-sum"><span>Total HT <b>{money(t.ht)}</b></span><span>TVA <b>{money(t.ttc - t.ht)}</b></span><span>TTC <b>{money(t.ttc)}</b></span></div>

        <div className="bl-ed-bar">
          <button type="button" className="link" onClick={onClose}>Fermer</button>
          <button type="button" className="link" onClick={() => setTpl(true)}>Modèles</button>
          <button type="button" className="link" onClick={() => printDocs(<DocPages b={preview} client={client} settings={s} variant={variant} />, preview.num)}>Imprimer ou PDF</button>
          <Button variant="ghost" disabled={busy} onClick={() => save(false)}>Enregistrer</Button>
          <Button disabled={busy || !d.client} onClick={() => save(true)} icon={<Glyph.arrow />}>{busy ? "Enregistrement…" : "Enregistrer et ouvrir"}</Button>
        </div>
      </div>

      <div className="bl-ed-preview">
        <div className="bl-variants">
          <button type="button" className={variant === "doc" ? "on" : ""} onClick={() => setVariant("doc")}>{invoice ? "Facture" : "Devis"}</button>
          {!invoice && <button type="button" className={variant === "commande" ? "on" : ""} onClick={() => setVariant("commande")}>Bon de commande</button>}
          <button type="button" className={showCover ? "on" : ""} onClick={() => setShowCover(!showCover)}>Pochette</button>
          <span className="muted small">Aperçu A4 en direct</span>
        </div>
        <A4><DocPages b={preview} client={client} settings={s} variant={variant} cover={showCover} /></A4>
      </div>

      <Modal open={cat} onClose={() => setCat(false)} label="Catalogue">
        <div className="bl-form">
          <h2><Lettrine>Catalogue</Lettrine></h2>
          <p className="muted">Le programme arrive en section : animation au tarif journalier ({money(s.dayRate)}), ingénierie et supports. Tout reste modifiable.</p>
          <div className="bl-cat">
            {CATALOGUE.map((o) => <button key={o.id} type="button" onClick={() => fromCatalogue(o.id)}><b>{o.title}</b><small>{o.family} · {o.duration}</small></button>)}
          </div>
        </div>
      </Modal>
      <Modal open={tpl} onClose={() => setTpl(false)} label="Modèles">
        <div className="bl-form">
          <h2><Lettrine>Modèles</Lettrine></h2>
          <p className="muted">Un modèle garde l'objet, les lignes, les remises et les conditions. Le client et le numéro restent à choisir.</p>
          <ul className="bl-tpl">
            {source.templates.map((x) => (
              <li key={x.id}><div><b>{x.name}</b><div className="muted small">{x.payload.lines?.filter((l) => !l.type || l.type === "item").length ?? 0} lignes · {money(totals({ ...(x.payload as Bill), lines: x.payload.lines ?? [] }).ht)} HT</div></div>
                <div className="row"><button type="button" className="link" onClick={() => loadTpl(x.payload)}>Appliquer</button><button type="button" className="link" onClick={() => source.deleteTemplate(x.id)}>Supprimer</button></div></li>
            ))}
            {!source.templates.length && <li className="muted">Aucun modèle pour l'instant.</li>}
          </ul>
          <div className="row"><label className="bl-f" style={{ flex: 1 }}>Enregistrer ce document comme modèle<input value={tplName} onChange={(e) => setTplName(e.target.value)} placeholder="Nom du modèle" /></label><Button onClick={saveTpl} disabled={!tplName.trim()} icon={<Glyph.check />}>Enregistrer</Button></div>
        </div>
      </Modal>
    </div>
  );
}

export type { Draft, BClient };
