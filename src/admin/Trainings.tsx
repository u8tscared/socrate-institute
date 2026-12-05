import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { Lettrine } from "../components/Brand";
import { Glyph } from "../components/Illus";
import { PageHead } from "../components/Shell";
import { Button, Modal, Reveal, Tag, ease } from "../components/UI";
import { Picto } from "../design/pictos";
import { CATALOGUE } from "../lib/content";
import { CLIENTS, clientName } from "../lib/office";
import { go } from "../lib/router";
import { useStore } from "../lib/store";
import { csv, download } from "../screens/admin-connect";
import { CATERERS, HOTELS, KIND_LABEL, addD, defaultLogistics, diffD, fr, frLong, genProgramme, offerDays, seedPeople, trainerName, type Lang, type Training } from "./data";
import { DocAttestations, DocConvocations, DocEmargement, DocProgramme, schedule } from "./print";
import { conflicts, dayIndex, endOf, patchTraining, phase, setAdmin, useAdmin, usePeople, useSignedCheck, type Phase } from "./state";
import { Bar, Seg, openLive, showPrint } from "./ui";
import { openDoc } from "../docs";
import { rankTrainers } from "./Trainers";

const PHASE_LABEL: Record<Phase, string> = { avenir: "À venir", encours: "En cours", passee: "Terminée" };
const DOCS = [
  { key: "convocation", label: "Convocations", picto: "enveloppe" as const, hint: "Une par participant" },
  { key: "programme", label: "Programme", picto: "formation" as const, hint: "Minute par minute" },
  { key: "emargement", label: "Émargement", picto: "emargement" as const, hint: "Par demi-journée" },
  { key: "attestation", label: "Attestations", picto: "certificat" as const, hint: "Pour les présents" },
];

export function DateBlock({ iso, days }: { iso: string; days?: number }) {
  return <div className="ad-date"><b>{fr(iso, { day: "2-digit" })}</b><span>{fr(iso, { month: "short" })}</span>{days && days > 1 ? <em>{days} j</em> : null}</div>;
}

/* ---------- Liste des sessions ---------- */
export function Trainings() {
  const { trainings, clock, trainers } = useAdmin();
  const people = usePeople();
  const [f, setF] = useState<Phase>("avenir");
  const [create, setCreate] = useState(false);
  useEffect(() => { try { if (localStorage.getItem("socrate-admin-new")) { localStorage.removeItem("socrate-admin-new"); setCreate(true); } } catch {} }, []);
  const list = trainings.filter((t) => phase(t, clock) === f).sort((a, b) => (f === "passee" ? diffD(b.start, a.start) : diffD(a.start, b.start)));
  const count = (p: Phase) => trainings.filter((t) => phase(t, clock) === p).length;
  return (
    <>
      <PageHead eyebrow={`${trainings.length} sessions · horloge au ${fr(clock, { day: "numeric", month: "long" })}`} title={<Lettrine>Trainings</Lettrine>}>
        <Button variant="ghost" onClick={() => go("admin", "planning")} icon={<Glyph.sessions />}>Planning</Button>
        <Button onClick={() => setCreate(true)} icon={<Glyph.plus />}>Nouvelle session</Button>
      </PageHead>
      <div className="ad-filter"><Seg value={f} onChange={setF} items={(["avenir", "encours", "passee"] as Phase[]).map((p) => ({ id: p, label: `${PHASE_LABEL[p]} · ${count(p)}` }))} /></div>
      <LayoutGroup>
        <div className="ad-tlist">
          <AnimatePresence mode="popLayout">
            {list.map((t, i) => {
              const ps = people(t);
              const docs = DOCS.filter((d) => t.done[d.key]).length;
              const lg = t.logistics.filter((l) => l.done).length;
              return (
                <motion.a layout key={t.id} href={"#admin-session-" + t.id} className="ad-trow" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, delay: i * 0.03, ease }}>
                  <DateBlock iso={t.start} days={t.days} />
                  <div className="ad-trow-main"><b>{t.title}</b><span className="muted">{clientName(t.client)} · {t.city} · {t.lang}</span></div>
                  <div className="ad-trow-meta"><span><Picto name="formateur" size={18} /> {trainerName(t.trainerId, trainers)}</span><span><Picto name="participant" size={18} /> {ps.length}/{t.seats}</span></div>
                  <div className="ad-trow-prog"><span className="muted small">Qualiopi {docs}/4 · logistique {lg}/{t.logistics.length}</span><Bar v={docs + lg} max={4 + t.logistics.length} /></div>
                  <span className="ad-trow-tags">{!t.trainerId && <Tag tone="dark">Formateur à confier</Tag>}{t.option && <Tag tone="neutral">Option</Tag>}{f === "encours" && <Tag tone="ok">Jour {dayIndex(t, clock) + 1}</Tag>}</span>
                </motion.a>
              );
            })}
          </AnimatePresence>
          {list.length === 0 && <p className="muted">Aucune session.</p>}
        </div>
      </LayoutGroup>
      <NewSession open={create} onClose={() => setCreate(false)} />
    </>
  );
}

/* ---------- Créer une session ---------- */
export function createTraining(input: { offerId: string; client: string; start: string; city: string; seats: number; trainerId: string; lang: Lang; title?: string }) {
  const o = CATALOGUE.find((x) => x.id === input.offerId) ?? CATALOGUE[0];
  const days = offerDays(o);
  const id = "t-" + Date.now().toString(36);
  setAdmin((s) => {
    const progId = "prog-" + o.id;
    const programmes = s.programmes.some((p) => p.id === progId) ? s.programmes : [...s.programmes, genProgramme(o, days)];
    const t: Training = {
      id, title: input.title || o.title, offerId: o.id, programmeId: progId, client: input.client, city: input.city, place: input.city === "Paris" ? "Salon privé, Paris 8e" : `Boutique, ${input.city}`,
      start: input.start, days, time: "9h30 – 17h30", trainerId: input.trainerId, lang: input.lang, seats: input.seats,
      people: seedPeople(id, input.client, Math.max(0, input.seats - 2), input.lang), signed: {}, logistics: defaultLogistics({ ...input, days }, s.trainers),
      caterer: CATERERS[0], hotel: HOTELS[5], done: {}, nps: [], quiz: [], option: true,
    };
    return { ...s, programmes, trainings: [...s.trainings, t] };
  });
  return id;
}

function NewSession({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { log, notify } = useStore();
  const { trainings, trainers, clock } = useAdmin();
  const [v, setV] = useState({ offerId: "culture-luxe", client: "lysandre", start: addD(clock, 21), city: "Paris", seats: 10, lang: "FR" as Lang, trainerId: "" });
  const o = CATALOGUE.find((x) => x.id === v.offerId);
  const ranked = useMemo(() => rankTrainers(trainers, trainings, { family: o?.family ?? "", lang: v.lang, city: v.city, start: v.start, days: offerDays(o) }), [trainers, trainings, v, o]);
  useEffect(() => { if (open && ranked[0]) setV((x) => ({ ...x, trainerId: x.trainerId || ranked[0].t.id })); }, [open]);
  const submit = () => {
    const id = createTraining(v);
    log("admin", `Session planifiée : ${o?.title} pour ${clientName(v.client)}, le ${fr(v.start)}`, "#admin-session-" + id);
    notify("Session créée, programme et logistique préparés.");
    onClose();
    go("admin", "session-" + id);
  };
  return (
    <Modal open={open} onClose={onClose} label="Nouvelle session">
      <form className="modal-form ad-form" onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <h2><Lettrine>Nouvelle</Lettrine> session</h2>
        <label className="ad-l">Programme<select value={v.offerId} onChange={(e) => setV({ ...v, offerId: e.target.value })}>{CATALOGUE.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</select></label>
        <label className="ad-l">Maison<select value={v.client} onChange={(e) => { const c = CLIENTS.find((x) => x.id === e.target.value); setV({ ...v, client: e.target.value, city: c?.city ?? v.city, lang: c?.city === "Madrid" ? "ES" : c?.city === "Londres" ? "EN" : "FR" }); }}>{CLIENTS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <div className="ad-2">
          <label className="ad-l">Début<input type="date" value={v.start} onChange={(e) => setV({ ...v, start: e.target.value })} /></label>
          <label className="ad-l">Places<input type="number" min={1} max={40} value={v.seats} onChange={(e) => setV({ ...v, seats: +e.target.value || 1 })} /></label>
          <label className="ad-l">Ville<input value={v.city} onChange={(e) => setV({ ...v, city: e.target.value })} /></label>
          <label className="ad-l">Langue<select value={v.lang} onChange={(e) => setV({ ...v, lang: e.target.value as Lang })}>{["FR", "EN", "ES", "IT", "DE"].map((l) => <option key={l}>{l}</option>)}</select></label>
        </div>
        <label className="ad-l">Formateur (classés par pertinence)<select value={v.trainerId} onChange={(e) => setV({ ...v, trainerId: e.target.value })}><option value="">À confier plus tard</option>{ranked.map((r) => <option key={r.t.id} value={r.t.id}>{trainerName(r.t.id, trainers)} · {r.score} %{r.conflict ? " · indisponible" : ""}</option>)}</select></label>
        <p className="muted small">{o?.duration} · le programme minute par minute, la checklist logistique et les participants de démonstration sont préparés automatiquement.</p>
        <div className="row end"><button type="button" className="link" onClick={onClose}>Annuler</button><Button type="submit" icon={<Glyph.arrow />}>Créer la session</Button></div>
      </form>
    </Modal>
  );
}

/* ---------- Fiche session ---------- */
type SheetTab = "programme" | "participants" | "formateur" | "logistique" | "documents" | "evaluations";
export function SessionSheet({ id }: { id: string }) {
  const { log, notify } = useStore();
  const { trainings, programmes, trainers, clock } = useAdmin();
  const people = usePeople();
  const isSigned = useSignedCheck();
  const t = trainings.find((x) => x.id === id);
  const [tab, setTab] = useState<SheetTab>("programme");
  const [day, setDay] = useState(0);
  const [add, setAdd] = useState({ first: "", last: "", email: "" });
  if (!t) return <><PageHead eyebrow="Session introuvable" title="Session" /><a className="link" href="#admin-sessions">Retour aux sessions</a></>;
  const ps = people(t);
  const prog = programmes.find((p) => p.id === t.programmeId);
  const ph = phase(t, clock);
  const di = dayIndex(t, clock);
  const signedFn = (p: { id: string; first: string; last: string; email: string; role: string }, d: number) => isSigned(t, p, d);
  const present = ps.filter((p) => signedFn(p, ph === "encours" ? di : 0));
  const doc = (key: string) => {
    if (key === "programme" && prog) showPrint(`Programme · ${t.title}`, <DocProgramme p={prog} t={t} trainers={trainers} />);
    if (key === "convocation") showPrint(`Convocations · ${t.title}`, <DocConvocations t={t} people={ps} trainers={trainers} />);
    if (key === "emargement") showPrint(`Émargement · ${t.title}`, <DocEmargement t={t} people={ps} signed={signedFn} />);
    if (key === "attestation") {
      const ok = ps.filter((p) => Array.from({ length: t.days }, (_, d) => d).some((d) => signedFn(p, d)));
      showPrint(`Attestations · ${t.title}`, <DocAttestations t={t} people={ok.length ? ok : ps} trainers={trainers} />);
    }
    if (!t.done[key]) {
      patchTraining(t.id, (x) => ({ ...x, done: { ...x.done, [key]: Date.now() } }));
      log("admin", `${DOCS.find((d) => d.key === key)?.label} générées pour ${t.title} (${clientName(t.client)})`, "#admin-session-" + t.id);
    }
  };
  const toggleSign = (pid: string, d: number) => {
    const k = `${pid}@${d}`;
    const p = ps.find((x) => x.id === pid);
    const had = !!t.signed[k];
    patchTraining(t.id, (x) => { const signed = { ...x.signed }; if (had) delete signed[k]; else signed[k] = Date.now(); return { ...x, signed }; });
    if (!had && p) { log("participant", `${p.first} ${p.last} a émargé · ${t.title}, jour ${d + 1}`, "#admin-session-" + t.id); notify(`${p.first} ${p.last} : présence enregistrée.`); }
  };
  const remindMissing = () => {
    const miss = ps.filter((p) => !signedFn(p, di));
    log("admin", `Rappel d'émargement envoyé à ${miss.length} participant${miss.length > 1 ? "s" : ""} · ${t.title}`, "#admin-session-" + t.id);
    notify(`Rappel envoyé par SMS à ${miss.length} participant${miss.length > 1 ? "s" : ""}.`);
  };
  const exportCsv = () => {
    download(`socrate-${t.id}-participants.csv`, csv([["Prénom", "Nom", "E-mail", "Fonction", ...Array.from({ length: t.days }, (_, d) => `Jour ${d + 1}`)], ...ps.map((p) => [p.first, p.last, p.email, p.role, ...Array.from({ length: t.days }, (_, d) => (signedFn(p, d) ? "Présent" : ""))])]));
    notify("Liste des participants exportée.");
  };
  const addPerson = () => {
    if (!add.first || !add.last) return;
    const pid = `${t.id}-x${Date.now().toString(36)}`;
    const email = add.email || `${add.first}.${add.last}`.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "") + "@maison.com";
    patchTraining(t.id, (x) => ({ ...x, people: [...x.people, { id: pid, first: add.first, last: add.last, email, role: "Participant" }] }));
    log("admin", `${add.first} ${add.last} inscrit·e à ${t.title}`, "#admin-session-" + t.id);
    notify(`${add.first} ${add.last} ajouté·e à la session.`);
    setAdd({ first: "", last: "", email: "" });
  };
  const ranked = rankTrainers(trainers, trainings, { family: CATALOGUE.find((o) => o.id === t.offerId)?.family ?? "", lang: t.lang, city: t.city, start: t.start, days: t.days, except: t.id });
  const assign = (tid: string) => {
    patchTraining(t.id, (x) => ({ ...x, trainerId: tid, logistics: x.logistics.some((l) => l.group === "Hôtel et transport" && /formateur/.test(l.label)) ? x.logistics : x.logistics }));
    log("admin", `${trainerName(tid, trainers)} anime ${t.title} (${fr(t.start)})`, "#admin-session-" + t.id);
    notify(`Session confiée à ${trainerName(tid, trainers)}.`);
  };
  const live = () => { log("admin", `Session ouverte en direct : ${t.title}`, "#admin-session-" + t.id); openLive(); };
  const groups = Array.from(new Set(t.logistics.map((l) => l.group)));
  const nps = t.nps.length ? Math.round(((t.nps.filter((x) => x >= 9).length - t.nps.filter((x) => x <= 6).length) / t.nps.length) * 100) : null;
  const qz = t.quiz.filter((q) => q.post > 0);
  return (
    <>
      <a className="link ad-back" href="#admin-sessions"><Glyph.back /> Toutes les sessions</a>
      <PageHead eyebrow={`${clientName(t.client)} · ${t.place} · ${PHASE_LABEL[ph]}`} title={<Lettrine>{t.title}</Lettrine>}>
        <Button variant="ghost" onClick={() => doc("programme")} icon={<Glyph.documents />}>Programme PDF</Button>
        <Button onClick={live} icon={<Glyph.arrow />}>Ouvrir en direct</Button>
      </PageHead>
      <div className="ad-sheet-kpis">
        <div><span>Dates</span><b>{t.days > 1 ? `${fr(t.start)} → ${fr(endOf(t))}` : frLong(t.start)}</b></div>
        <div><span>Horaires</span><b>{t.time}</b></div>
        <div><span>Formateur</span><b>{trainerName(t.trainerId, trainers)}</b></div>
        <div><span>{ph === "encours" ? `Présents aujourd'hui` : "Participants"}</span><b>{ph === "encours" ? `${present.length}/${ps.length}` : `${ps.length}/${t.seats}`}</b></div>
      </div>
      <div className="ad-filter ad-scrollx"><Seg value={tab} onChange={setTab} items={[{ id: "programme", label: "Programme" }, { id: "participants", label: "Participants" }, { id: "formateur", label: "Formateur" }, { id: "logistique", label: "Logistique" }, { id: "documents", label: "Documents Qualiopi" }, { id: "evaluations", label: "Évaluations" }]} /></div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease }}>
          {tab === "programme" && prog && (
            <div className="card">
              <div className="section-head"><h2>Minute par minute</h2><div className="row">{prog.days.length > 1 && <Seg value={String(day)} onChange={(v) => setDay(+v)} items={prog.days.map((_, k) => ({ id: String(k), label: "Jour " + (k + 1) }))} />}<a className="link" href={"#admin-programmes"} onClick={() => { try { localStorage.setItem("socrate-admin-prog", prog.id); } catch {} }}>Modifier</a></div></div>
              <ol className="ad-minute">
                {schedule(prog, Math.min(day, prog.days.length - 1)).map(({ m, from, to }) => (
                  <li key={m.id} className={"k-" + m.kind}><time>{from}<span>{to}</span></time><i /><div><b>{m.title}</b><span className="muted">{m.detail}</span></div><Tag tone={m.kind === "quiz" ? "latte" : "neutral"}>{KIND_LABEL[m.kind]} · {m.minutes} min</Tag></li>
                ))}
              </ol>
            </div>
          )}
          {tab === "participants" && (
            <div className="card">
              <div className="section-head"><h2>{ps.length} participant{ps.length > 1 ? "s" : ""}</h2><div className="row"><button type="button" className="link" onClick={exportCsv}>Exporter CSV</button>{ph === "encours" && <button type="button" className="link" onClick={remindMissing}>Relancer les non-émargés</button>}</div></div>
              {t.linked && <p className="muted small" style={{ marginBottom: 12 }}>Liste tenue par {clientName(t.client)} dans son espace : une inscription côté Maison apparaît ici.</p>}
              <div className="ad-table-wrap">
                <table className="ad-table">
                  <thead><tr><th>Participant</th><th>Fonction</th>{Array.from({ length: t.days }, (_, d) => <th key={d}>J{d + 1}</th>)}</tr></thead>
                  <tbody>
                    {ps.map((p) => (
                      <tr key={p.id}><td><b>{p.first} {p.last}</b><span className="muted">{p.email}</span></td><td className="muted">{p.role}</td>
                        {Array.from({ length: t.days }, (_, d) => { const ok = signedFn(p, d); const can = ph !== "avenir" && d <= (ph === "encours" ? di : t.days); return <td key={d}><button type="button" className={"ad-sig" + (ok ? " ok" : "")} disabled={!can} aria-pressed={ok} aria-label={`${p.first} ${p.last}, jour ${d + 1} : ${ok ? "présent" : "non émargé"}`} onClick={() => toggleSign(p.id, d)}>{ok ? <Glyph.check /> : <i />}</button></td>; })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <form className="ad-add" onSubmit={(e) => { e.preventDefault(); addPerson(); }}>
                <input placeholder="Prénom" value={add.first} onChange={(e) => setAdd({ ...add, first: e.target.value })} aria-label="Prénom" />
                <input placeholder="Nom" value={add.last} onChange={(e) => setAdd({ ...add, last: e.target.value })} aria-label="Nom" />
                <input placeholder="E-mail (facultatif)" value={add.email} onChange={(e) => setAdd({ ...add, email: e.target.value })} aria-label="E-mail" />
                <Button type="submit" variant="latte" icon={<Glyph.plus />}>Inscrire</Button>
              </form>
            </div>
          )}
          {tab === "formateur" && (
            <div className="grid-2">
              <div className="card">
                <div className="section-head"><h2>Formateur</h2></div>
                {t.trainerId ? (() => { const tr = trainers.find((x) => x.id === t.trainerId)!; return <div className="ad-trainer-big"><Picto name="formateur" size={44} /><div><b>{trainerName(tr.id, trainers)}</b><span className="muted">{tr.city} · {tr.langs.join(" · ")}</span><p>{tr.bio}</p>{conflicts(trainings, tr.id, t.start, t.days, t.id).length > 0 && <Tag tone="dark">Conflit de planning</Tag>}</div></div>; })() : <p className="muted">Personne n'est encore confié. Choisissez parmi les suggestions.</p>}
              </div>
              <div className="card">
                <div className="section-head"><h2>Suggestions</h2><span className="muted small">compétence, langue, ville, disponibilité</span></div>
                <ul className="ad-match">
                  {ranked.slice(0, 4).map((r) => (
                    <li key={r.t.id}><div className="ad-score"><b>{r.score}</b><span>%</span></div><div><b>{trainerName(r.t.id, trainers)}</b><span className="muted">{r.why.join(" · ")}</span></div>{r.t.id === t.trainerId ? <Tag tone="ok">Confié</Tag> : <button type="button" className="link" disabled={!!r.conflict} onClick={() => assign(r.t.id)}>{r.conflict ? "Indisponible" : "Confier"}</button>}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
          {tab === "logistique" && (
            <div className="grid-2">
              <div className="card">
                <div className="section-head"><h2>Checklist</h2><span className="muted small">{t.logistics.filter((l) => l.done).length}/{t.logistics.length}</span></div>
                {groups.map((g) => (
                  <div key={g} className="ad-check-g">
                    <div className="lbl">{g}</div>
                    {t.logistics.filter((l) => l.group === g).map((l) => (
                      <label key={l.id} className={"ad-check" + (l.done ? " on" : "")}>
                        <input type="checkbox" checked={l.done} onChange={() => { patchTraining(t.id, (x) => ({ ...x, logistics: x.logistics.map((y) => (y.id === l.id ? { ...y, done: !y.done } : y)) })); if (!l.done) log("admin", `Logistique : « ${l.label} » fait · ${t.title}`, "#admin-session-" + t.id); }} />
                        <span className="ad-box">{l.done && <Glyph.check />}</span><span>{l.label}</span>
                      </label>
                    ))}
                  </div>
                ))}
              </div>
              <div className="card ad-logi">
                <div className="section-head"><h2>Prestataires</h2></div>
                <label className="ad-l"><span><Picto name="flacon" size={18} /> Traiteur</span><select value={t.caterer} onChange={(e) => { patchTraining(t.id, (x) => ({ ...x, caterer: e.target.value })); log("admin", `Traiteur « ${e.target.value} » retenu pour ${t.title}`); notify("Traiteur mis à jour, commande envoyée."); }}>{CATERERS.map((c) => <option key={c}>{c}</option>)}</select></label>
                <label className="ad-l"><span><Picto name="cle" size={18} /> Hôtel du formateur</span><select value={t.hotel} onChange={(e) => { patchTraining(t.id, (x) => ({ ...x, hotel: e.target.value })); log("admin", `Hôtel « ${e.target.value} » réservé pour ${t.title}`); notify("Réservation d'hôtel enregistrée."); }}>{HOTELS.map((c) => <option key={c}>{c}</option>)}</select></label>
                <div className="ad-logi-sum">
                  <div><span>Couverts</span><b>{(ps.length + 1) * t.days}</b></div>
                  <div><span>Livrets</span><b>{Math.max(ps.length, t.seats)}</b></div>
                  <div><span>Nuits</span><b>{/^Aucun/.test(t.hotel) ? 0 : t.days}</b></div>
                </div>
                <button type="button" className="link" onClick={() => { patchTraining(t.id, (x) => ({ ...x, logistics: x.logistics.map((y) => ({ ...y, done: true })) })); log("admin", `Logistique complète · ${t.title}`, "#admin-session-" + t.id); notify("Toute la logistique est cochée."); }}>Tout est prêt</button>
              </div>
            </div>
          )}
          {tab === "documents" && (
            <div className="ad-docs">
              {DOCS.map((d, i) => (
                <Reveal key={d.key} delay={i * 0.06} className="card ad-doc">
                  <Picto name={d.picto} size={46} draw />
                  <b>{d.label}</b><span className="muted small">{d.hint}</span>
                  {t.done[d.key] ? <Tag tone="ok">Générées le {new Date(t.done[d.key]).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</Tag> : <Tag tone="wait">À générer</Tag>}
                  <Button variant={t.done[d.key] ? "ghost" : "solid"} onClick={() => doc(d.key)} icon={<Glyph.documents />}>{t.done[d.key] ? "Réimprimer" : "Générer"}</Button>
                  <button type="button" className="link" onClick={() => openDoc(({ programme: "programme-culture-luxe", convocation: "convocation", emargement: "feuille-emargement", attestation: "attestation" } as Record<string, string>)[d.key] ?? "kit-qualiopi")}>Ouvrir le modèle</button>
                </Reveal>
              ))}
            </div>
          )}
          {tab === "evaluations" && (
            <div className="grid-2">
              <div className="card">
                <div className="section-head"><h2>Satisfaction</h2><span className="muted small">{t.nps.length} réponse{t.nps.length > 1 ? "s" : ""}</span></div>
                {nps === null ? <p className="muted">Le questionnaire à chaud part le lendemain de la session (automatisation J+1).</p> : (
                  <><div className="ad-big">NPS <b>{nps > 0 ? "+" : ""}{nps}</b></div>
                    <div className="ad-nps">{Array.from({ length: 11 }, (_, k) => { const n = t.nps.filter((x) => x === k).length; return <div key={k}><motion.i initial={{ height: 0 }} whileInView={{ height: n * 14 + 2 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: k * 0.03, ease }} className={k >= 9 ? "pro" : k <= 6 ? "det" : ""} /><span>{k}</span></div>; })}</div></>
                )}
              </div>
              <div className="card">
                <div className="section-head"><h2>Quiz avant / après</h2></div>
                {qz.length === 0 ? <p className="muted">Les scores apparaissent après le quiz de sortie.</p> : (
                  <><div className="ad-big">+{Math.round(qz.reduce((s, q) => s + q.post - q.pre, 0) / qz.length)} <span className="muted small">points en moyenne</span></div>
                    <div className="ad-dumb">{qz.slice(0, 12).map((q, k) => <div key={k}><span style={{ left: q.pre + "%" }} className="a" /><motion.i initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, delay: k * 0.04, ease }} style={{ left: q.pre + "%", width: q.post - q.pre + "%" }} /><span style={{ left: q.post + "%" }} className="b" /></div>)}</div></>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </>
  );
}

/* ---------- Planning : semaine ou mois, glisser-déposer ---------- */
const startOfWeek = (iso: string) => { const d = new Date(iso + "T12:00:00"); const k = (d.getDay() + 6) % 7; return addD(iso, -k); };
export function Planning() {
  const { trainings, trainers, clock } = useAdmin();
  const { log, notify } = useStore();
  const [mode, setMode] = useState<"mois" | "semaine">("mois");
  const [anchor, setAnchor] = useState(clock);
  const [drag, setDrag] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const first = mode === "mois" ? startOfWeek(anchor.slice(0, 8) + "01") : startOfWeek(anchor);
  const n = mode === "mois" ? 42 : 7;
  const cells = Array.from({ length: n }, (_, i) => addD(first, i));
  const month = anchor.slice(0, 7);
  const on = (iso: string) => trainings.filter((t) => diffD(iso, t.start) >= 0 && diffD(iso, endOf(t)) <= 0);
  const move = (tid: string, iso: string) => {
    const t = trainings.find((x) => x.id === tid);
    if (!t || t.start === iso) return;
    const c = conflicts(trainings, t.trainerId, iso, t.days, t.id);
    patchTraining(tid, (x) => ({ ...x, start: iso }));
    log("admin", `${t.title} déplacée au ${fr(iso, { weekday: "long", day: "numeric", month: "long" })}`, "#admin-session-" + t.id);
    notify(c.length ? `Déplacée. Attention : ${trainerName(t.trainerId, trainers)} anime déjà « ${c[0].title} ».` : `Session déplacée au ${fr(iso, { day: "numeric", month: "long" })}, convocations à jour.`);
    setPicked(null);
  };
  const shift = (k: number) => setAnchor(mode === "mois" ? (() => { const d = new Date(anchor.slice(0, 8) + "15T12:00:00"); d.setMonth(d.getMonth() + k); return d.toISOString().slice(0, 10); })() : addD(anchor, 7 * k));
  const label = mode === "mois" ? new Date(anchor + "T12:00:00").toLocaleDateString("fr-FR", { month: "long", year: "numeric" }) : `Semaine du ${fr(first, { day: "numeric", month: "long" })}`;
  return (
    <>
      <PageHead eyebrow="Glisser une session sur un autre jour pour la déplacer" title={<Lettrine>Planning</Lettrine>}>
        <Seg value={mode} onChange={setMode} items={[{ id: "semaine", label: "Semaine" }, { id: "mois", label: "Mois" }]} />
      </PageHead>
      <div className="ad-cal-nav">
        <button type="button" className="icon-btn" onClick={() => shift(-1)} aria-label="Précédent"><Glyph.back /></button>
        <h2>{label}</h2>
        <button type="button" className="icon-btn" onClick={() => shift(1)} aria-label="Suivant"><Glyph.arrow /></button>
        <button type="button" className="link" onClick={() => setAnchor(clock)}>Aujourd'hui</button>
        {picked && <span className="ad-picked">« {trainings.find((x) => x.id === picked)?.title} » sélectionnée : touchez un jour. <a className="link" href={"#admin-session-" + picked}>Ouvrir la fiche</a> <button type="button" className="link" onClick={() => setPicked(null)}>Annuler</button></span>}
      </div>
      <div className={"ad-cal " + mode}>
        {["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."].map((d) => <div key={d} className="ad-cal-h">{d}</div>)}
        {cells.map((iso) => {
          const list = on(iso);
          return (
            <div key={iso} className={"ad-cal-cell" + (iso === clock ? " today" : "") + (mode === "mois" && iso.slice(0, 7) !== month ? " out" : "") + (over === iso ? " over" : "") + (picked ? " pickable" : "")}
              onDragOver={(e) => { e.preventDefault(); setOver(iso); }} onDragLeave={() => setOver((o) => (o === iso ? null : o))}
              onDrop={(e) => { e.preventDefault(); const id = e.dataTransfer.getData("text/plain") || drag; setOver(null); if (id) move(id, iso); }}
              onClick={() => picked && move(picked, iso)}>
              <span className="ad-cal-d">{mode === "semaine" ? fr(iso, { weekday: "short", day: "numeric", month: "short" }) : +iso.slice(8)}</span>
              {list.map((t) => {
                const firstDay = t.start === iso;
                return (
                  <motion.div layout key={t.id} className={"ad-chip" + (firstDay ? "" : " cont") + (picked === t.id ? " picked" : "") + (!t.trainerId ? " warn" : "")}
                    draggable onDragStart={(e: any) => { e.dataTransfer.setData("text/plain", t.id); setDrag(t.id); }} onDragEnd={() => setDrag(null)}
                    onClick={(e) => { e.stopPropagation(); setPicked((p) => (p === t.id ? null : t.id)); }} onDoubleClick={() => go("admin", "session-" + t.id)}
                    title={`${t.title} · ${clientName(t.client)} · ${trainerName(t.trainerId, trainers)}`} transition={{ duration: 0.5, ease }}>
                    <b>{t.title}</b>
                    {mode === "semaine" && <span>{clientName(t.client)} · {t.time} · {trainerName(t.trainerId, trainers)}</span>}
                  </motion.div>
                );
              })}
            </div>
          );
        })}
      </div>
      <p className="muted small">Sur téléphone : touchez une session, puis le jour voulu. Double-clic pour ouvrir la fiche. Un conflit de formateur est signalé au dépôt.</p>
    </>
  );
}
