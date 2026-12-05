import { AnimatePresence, motion } from "motion/react";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { Wordmark } from "../components/Brand";
import { Glyph } from "../components/Illus";
import { Button, Tag, ease } from "../components/UI";
import { Anneau, Cachet, Filet, Picto } from "../design";
import { eur, ics } from "../lib/office";
import { useStore } from "../lib/store";
import { usePrint } from "./kit";
import { FINANCEMENTS, ORIENTATION, PARCOURS, PROMOS, STATUTS, VOIES, frLong, parcoursById, promoById, statutLabel, type VoieId } from "./school";
import { promoFill, uidS, useSchool, type Candidature, type FinPlan } from "./school-store";
import { frDay, iso, nextWorkdays } from "./state";

/* ==========================================================================
   Le tunnel d'inscription : test d'orientation → candidature en étapes →
   simulateur de financement → entretien d'admission → confirmation et convocation.
   ========================================================================== */

const go = (t: string) => { location.hash = "academy-" + t; };

/* ---------- Test d'orientation ---------- */

export function Orientation() {
  const [s, set] = useSchool();
  const [i, setI] = useState(0);
  const [ans, setAns] = useState<number[]>([]);
  const done = ans.length === ORIENTATION.length;
  const result = useMemo(() => {
    const score: Record<string, number> = {};
    ans.forEach((a, k) => Object.entries(ORIENTATION[k].opts[a].v).forEach(([key, v]) => { score[key] = (score[key] ?? 0) + (v ?? 0); }));
    const voie: VoieId = (score.reconversion ?? 0) > (score.talents ?? 0) ? "reconversion" : "talents";
    const parcours = PARCOURS.filter((p) => p.voie === voie).sort((a, b) => (score[b.id] ?? 0) - (score[a.id] ?? 0))[0];
    const total = (score.talents ?? 0) + (score.reconversion ?? 0) || 1;
    return { voie, parcours, conf: Math.round(((score[voie] ?? 0) / total) * 100) };
  }, [ans]);
  const pick = (k: number) => { const n = [...ans.slice(0, i), k]; setAns(n); if (i < ORIENTATION.length - 1) setTimeout(() => setI(i + 1), 280); };
  const apply = () => { set((x) => ({ ...x, orientation: { voie: result.voie, parcours: result.parcours.id, at: Date.now() }, draft: { ...x.draft, voie: result.voie, parcours: result.parcours.id, promo: PROMOS.find((p) => p.parcours === result.parcours.id && p.state === "ouverte")?.id ?? PROMOS.find((p) => p.parcours === result.parcours.id)?.id, step: x.draft.step ?? 0 } })); go("candidature"); };
  const v = VOIES.find((x) => x.id === result.voie)!;
  return (
    <div className="sa-tunnel narrow">
      <TunnelHead n="I" t="Test d'orientation" d="Cinq questions, deux minutes : quelle voie, quel parcours ?" />
      {!done ? (
        <div className="card sa-orient">
          <div className="sa-orient-top"><span className="eyebrow">Question {i + 1} sur {ORIENTATION.length}</span><span className="acad-dots">{ORIENTATION.map((_, k) => <i key={k} className={k < i ? "done" : k === i ? "now" : ""} />)}</span></div>
          <AnimatePresence mode="wait">
            <motion.div key={i} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.5, ease }}>
              <h2>{ORIENTATION[i].q}</h2>
              <div className="acad-opts">{ORIENTATION[i].opts.map((o, k) => <button key={o.t} type="button" className={"acad-opt" + (ans[i] === k ? " right" : "")} onClick={() => pick(k)}><span className="acad-opt-l">{"ABCD"[k]}</span>{o.t}</button>)}</div>
            </motion.div>
          </AnimatePresence>
          {i > 0 && <button type="button" className="link" onClick={() => setI(i - 1)}>Question précédente</button>}
        </div>
      ) : (
        <motion.div className="sa-orient-res" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease }}>
          <div className="sa-orient-arch"><Picto name={result.parcours.picto} size={64} draw /><span className="eyebrow">Voie {v.label}</span></div>
          <div>
            <span className="eyebrow">Notre recommandation · {result.conf} % d'adéquation</span>
            <h2>{result.parcours.title}</h2>
            <p className="lead">{result.parcours.sub}. {v.line}</p>
            <ul className="sa-ticks">{result.parcours.highlights.map((h) => <li key={h}><Glyph.check />{h}</li>)}</ul>
            <p className="muted small">{result.parcours.duration} · {result.parcours.hours} heures · {result.parcours.rythme} · {result.parcours.cpf ? "éligible au CPF" : "certificat d'école"}</p>
            <div className="row"><Button onClick={apply} icon={<Glyph.arrow />}>Candidater à ce parcours</Button><button type="button" className="link" onClick={() => { setAns([]); setI(0); }}>Refaire le test</button><a className="link" href={"#academy-" + result.voie}>Découvrir la voie {v.label}</a></div>
          </div>
        </motion.div>
      )}
      {s.orientation && !done && <p className="muted small sa-center">Dernier résultat : {parcoursById(s.orientation.parcours).title}. <button type="button" className="link" onClick={() => go("candidature")}>Reprendre ma candidature</button></p>}
    </div>
  );
}

function TunnelHead({ n, t, d }: { n: string; t: string; d: string }) {
  return (
    <header className="sa-thead">
      <span className="sa-thead-n">{n}</span>
      <div><h1 className="sa-h1"><span className="L">{t.charAt(0)}</span>{t.slice(1)}</h1><p className="muted">{d}</p></div>
    </header>
  );
}

/* ---------- Simulateur de financement ---------- */

export function FinSim({ parcoursId, statut, onUse, compact }: { parcoursId: string; statut: string; onUse?: (f: FinPlan) => void; compact?: boolean }) {
  const p = parcoursById(parcoursId);
  const [cpf, setCpf] = useState(p.cpf ? 1500 : 0);
  const [emp, setEmp] = useState(0);
  const [ft, setFt] = useState(0);
  const [n, setN] = useState(3);
  const price = p.price;
  const a = p.cpf ? Math.min(Math.max(0, cpf), price) : 0;
  const b = statut === "salarie" ? Math.min(Math.max(0, emp), price - a) : 0;
  const c = statut === "demandeur" ? Math.min(Math.max(0, ft), price - a - b) : 0;
  const d = Math.max(0, price - a - b - c);
  const plan: FinPlan = { cpf: a, employeur: b, ft: c, perso: d, echeances: n };
  const segs = [{ k: "CPF", v: a, cls: "s-cpf" }, { k: "Employeur · OPCO", v: b, cls: "s-emp" }, { k: "France Travail", v: c, cls: "s-ft" }, { k: "Reste à charge", v: d, cls: "s-perso" }].filter((x) => x.v > 0);
  return (
    <div className={"sa-fin" + (compact ? " compact" : "")}>
      <div className="sa-fin-in">
        <div className="sa-fin-row"><span>Parcours</span><b>{p.title} · {eur(price)}</b></div>
        {p.cpf ? (
          <label className="mini-field">Solde de votre CPF (à lire sur Mon Compte Formation)<input type="number" min={0} step={50} value={cpf} onChange={(e) => setCpf(Number(e.target.value))} /></label>
        ) : <p className="muted small sa-fin-note">Ce parcours délivre un certificat d'école : il n'est pas éligible au CPF. Il se finance personnellement, par votre école dans certains cas, ou en plusieurs fois.</p>}
        {statut === "salarie" && <label className="mini-field">Prise en charge envisagée par votre employeur ou son OPCO (€)<input type="number" min={0} step={100} value={emp} onChange={(e) => setEmp(Number(e.target.value))} /></label>}
        {statut === "demandeur" && <label className="mini-field">Aide envisagée avec votre conseiller France Travail (€)<input type="number" min={0} step={100} value={ft} onChange={(e) => setFt(Number(e.target.value))} /></label>}
        <div className="lbl">Paiement du reste à charge</div>
        <div className="chips">{[1, 3, 4, 10].map((k) => <button key={k} type="button" className={"chip" + (n === k ? " on" : "")} onClick={() => setN(k)}>{k === 1 ? "En une fois" : `En ${k} fois sans frais`}</button>)}</div>
      </div>
      <div className="sa-fin-out">
        <div className="sa-fin-bar" role="img" aria-label="Répartition du financement">{segs.map((x) => <motion.span key={x.k} className={x.cls} initial={{ flexGrow: 0 }} animate={{ flexGrow: x.v }} transition={{ duration: 0.8, ease }} />)}</div>
        <ul className="sa-fin-legend">{segs.map((x) => <li key={x.k}><i className={x.cls} /><span>{x.k}</span><b>{eur(x.v)}</b></li>)}</ul>
        <div className="sa-fin-total"><span>Reste à charge</span><b>{eur(d)}</b>{d > 0 && n > 1 && <span className="muted small">soit {n} échéances de {eur(Math.ceil(d / n))}</span>}</div>
        <p className="muted small sa-fin-legal">Simulation indicative, sans valeur d'engagement. Les droits CPF, les conditions de prise en charge et l'éventuelle participation forfaitaire sont ceux affichés sur la plateforme officielle Mon Compte Formation au moment de l'achat, ou confirmés par votre employeur, votre OPCO ou France Travail. Socrate ne vous demandera jamais vos identifiants.</p>
        {onUse && <Button onClick={() => onUse(plan)} icon={<Glyph.check />}>Retenir ce plan</Button>}
      </div>
    </div>
  );
}

export function Financement() {
  const [s] = useSchool();
  const [pid, setPid] = useState(s.draft.parcours ?? "conseiller");
  const [st, setSt] = useState(s.draft.statut ?? "salarie");
  return (
    <div className="sa-tunnel">
      <TunnelHead n="€" t="Simulateur de financement" d="Préparez votre plan : CPF, employeur, France Travail, paiement en plusieurs fois." />
      <div className="sa-fin-pick">
        <label className="mini-field">Parcours<select value={pid} onChange={(e) => setPid(e.target.value)}>{PARCOURS.map((p) => <option key={p.id} value={p.id}>{p.title} · {p.voie === "talents" ? "Talents" : "Reconversion"}</option>)}</select></label>
        <label className="mini-field">Votre situation<select value={st} onChange={(e) => setSt(e.target.value)}>{STATUTS.map((x) => <option key={x.id} value={x.id}>{x.t}</option>)}</select></label>
      </div>
      <FinSim key={pid + st} parcoursId={pid} statut={st} />
      <Filet kind="losange" />
      <div className="sa-fins">{FINANCEMENTS.map((f) => <article key={f.id} className="card sa-finc"><Picto name={f.picto} size={34} /><b>{f.t}</b><span className="eyebrow">{f.who}</span><p className="muted small">{f.d}</p></article>)}</div>
      <div className="row center sa-mt"><Button onClick={() => go("candidature")} icon={<Glyph.arrow />}>Candidater</Button></div>
    </div>
  );
}

/* ---------- La candidature en étapes ---------- */

const STEPS = ["Profil", "Parcours", "Motivation", "CV", "Financement", "Entretien", "Envoi"];

export function Candidature() {
  const [s, set] = useSchool();
  const { log, notify } = useStore();
  const d = s.draft;
  const step = d.step ?? 0;
  const upd = (patch: Partial<Candidature> & { step?: number }) => set((x) => ({ ...x, draft: { ...x.draft, ...patch } }));
  const to = (k: number) => upd({ step: k });
  const p = parcoursById(d.parcours ?? (d.voie === "talents" ? "prepa" : "conseiller"));
  const fileRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [mode, setMode] = useState<"visio" | "paris">(d.entretien?.mode ?? "visio");

  const okProfil = !!(d.first?.trim() && d.last?.trim() && /.+@.+\..+/.test(d.email ?? "") && d.statut);
  const okParcours = !!(d.parcours && d.promo);
  const okMotiv = (d.motivation ?? "").trim().length >= 80;
  const okCv = !!d.cv;
  const okFin = !!d.fin;
  const okEnt = !!d.entretien;
  const oks = [okProfil, okParcours, okMotiv, okCv, okFin, okEnt, true];
  const canNext = oks[step];

  const readFile = (f: File | undefined) => {
    if (!f) return;
    if (f.size > 8 * 1024 * 1024) { notify("Fichier trop lourd : 8 Mo au plus."); return; }
    const base = { name: f.name, size: f.size, type: f.type || "fichier" };
    if (f.type.startsWith("text") || /\.(txt|md)$/i.test(f.name)) {
      const r = new FileReader(); r.onload = () => { upd({ cv: { ...base, excerpt: String(r.result).slice(0, 400) } }); notify("CV importé · " + f.name); }; r.readAsText(f);
    } else { upd({ cv: base }); notify("CV importé · " + f.name); }
  };

  const submit = () => {
    const c: Candidature = {
      id: "c-" + uidS(), at: Date.now(), first: d.first!.trim(), last: d.last!.trim(), email: d.email!.trim(), phone: d.phone ?? "", city: d.city ?? "",
      statut: d.statut!, voie: p.voie, parcours: p.id, promo: d.promo!, school: d.school ?? "", diploma: d.diploma ?? "", experience: d.experience ?? "",
      motivation: d.motivation ?? "", metier: d.metier ?? "", maisons: d.maisons ?? "", cv: d.cv, fin: d.fin, entretien: d.entretien, state: "entretien",
    };
    set((x) => ({ ...x, candidatures: [c, ...x.candidatures], draft: { step: 0, id: c.id },
      learners: { ...x.learners, moi: { id: "moi", first: c.first, last: c.last, line: `${p.voie === "talents" ? "Voie Talents" : "Voie Reconversion"} · candidature en cours`, voie: p.voie, parcours: p.id, promo: c.promo, candId: c.id } } }));
    log("participant", `Socrate Academy · nouvelle candidature de ${c.first} ${c.last} (${p.title}, ${promoById(c.promo)?.name}) · entretien le ${frDay(new Date(c.entretien!.date + "T12:00"))} à ${c.entretien!.time}`, "#admin");
    notify("Candidature envoyée · convocation prête");
    location.hash = "academy-confirmation";
  };

  const promos = PROMOS.filter((x) => x.parcours === p.id && x.state !== "en-cours");
  const days = nextWorkdays(8);
  const SLOTS = ["9h30", "11h00", "14h00", "16h30", "18h00"];
  const taken = s.candidatures.filter((c) => c.entretien).map((c) => c.entretien!.date + c.entretien!.time);

  return (
    <div className="sa-tunnel">
      <TunnelHead n="II" t="Candidature" d="Sept étapes, enregistrées au fur et à mesure : vous pouvez revenir plus tard." />
      <ol className="sa-stepper" aria-label="Étapes de la candidature">
        {STEPS.map((t, k) => <li key={t} className={(k === step ? "on " : "") + (k < step || (oks[k] && k !== 6) ? "done" : "")}><button type="button" onClick={() => (k <= step || oks.slice(0, k).every(Boolean)) && to(k)} disabled={!(k <= step || oks.slice(0, k).every(Boolean))}><span>{k < step ? <Glyph.check /> : k + 1}</span><em>{t}</em></button></li>)}
      </ol>
      <AnimatePresence mode="wait">
        <motion.div key={step} className="card sa-step" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.5, ease }}>
          {step === 0 && (<>
            <h2>Vous</h2>
            <div className="acad-two"><F l="Prénom" v={d.first} on={(v) => upd({ first: v })} /><F l="Nom" v={d.last} on={(v) => upd({ last: v })} /><F l="E-mail" v={d.email} on={(v) => upd({ email: v })} type="email" /><F l="Téléphone" v={d.phone} on={(v) => upd({ phone: v })} /><F l="Ville" v={d.city} on={(v) => upd({ city: v })} /></div>
            <div className="lbl">Votre situation</div>
            <div className="chips">{STATUTS.map((x) => <button key={x.id} type="button" className={"chip" + (d.statut === x.id ? " on" : "")} onClick={() => upd({ statut: x.id })}>{x.t}</button>)}</div>
            <div className="acad-two"><F l={d.statut === "etudiant" ? "École" : "Dernier diplôme obtenu"} v={d.statut === "etudiant" ? d.school : d.diploma} on={(v) => upd(d.statut === "etudiant" ? { school: v } : { diploma: v })} /><F l={d.statut === "etudiant" ? "Diplôme préparé" : "Métier actuel ou dernier poste"} v={d.statut === "etudiant" ? d.diploma : d.experience} on={(v) => upd(d.statut === "etudiant" ? { diploma: v } : { experience: v })} /></div>
          </>)}
          {step === 1 && (<>
            <h2>Votre parcours</h2>
            <div className="sa-pick-parcours">{PARCOURS.map((x) => <button key={x.id} type="button" className={"sa-pp" + (p.id === x.id && d.parcours ? " on" : "")} onClick={() => upd({ parcours: x.id, voie: x.voie, promo: PROMOS.find((pr) => pr.parcours === x.id && pr.state === "ouverte")?.id ?? PROMOS.find((pr) => pr.parcours === x.id && pr.state !== "en-cours")?.id, fin: undefined })}><Picto name={x.picto} size={30} /><span className="eyebrow">{x.voie === "talents" ? "Talents" : "Reconversion"}{x.cpf ? " · CPF" : ""}</span><b>{x.title}</b><span className="muted small">{x.duration} · {eur(x.price)}</span></button>)}</div>
            {d.parcours && (<>
              <div className="lbl">Promotion</div>
              <div className="sa-promos-pick">{promos.map((x) => { const fill = promoFill(s, x.id); const left = x.seats - fill; return <button key={x.id} type="button" className={"sa-pp" + (d.promo === x.id ? " on" : "")} onClick={() => upd({ promo: x.id })}><b>{x.name}</b><span className="muted small">Rentrée le {frLong(x.start)}</span><span className="small">{left > 0 ? `${left} place${left > 1 ? "s" : ""} sur ${x.seats}` : "Liste d'attente"}</span></button>; })}</div>
            </>)}
          </>)}
          {step === 2 && (<>
            <h2>Votre motivation</h2>
            <p className="muted small">Pas de formule toute faite : dites ce qui vous attire, ce que vous apportez, ce que vous voulez apprendre. Quatre-vingts caractères au moins.</p>
            <label className="mini-field">Pourquoi le luxe, pourquoi maintenant ?<textarea rows={6} value={d.motivation ?? ""} onChange={(e) => upd({ motivation: e.target.value })} /></label>
            <div className="sa-count"><span className={okMotiv ? "ok" : ""}>{(d.motivation ?? "").trim().length} caractères</span>{["passionné", "dynamique", "rêve depuis toujours"].some((w) => (d.motivation ?? "").toLowerCase().includes(w)) && <span className="muted small">Conseil : remplacez les formules attendues (« passionné », « dynamique ») par un exemple vécu.</span>}</div>
            <div className="acad-two"><F l="Le métier que vous visez" v={d.metier} on={(v) => upd({ metier: v })} /><F l="Les Maisons ou univers qui vous attirent" v={d.maisons} on={(v) => upd({ maisons: v })} /></div>
          </>)}
          {step === 3 && (<>
            <h2>Votre CV</h2>
            <div className={"sa-drop" + (drag ? " on" : "")} onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); readFile(e.dataTransfer.files[0]); }} onClick={() => fileRef.current?.click()} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && fileRef.current?.click()}>
              <Picto name="telecharger" size={40} draw />
              <b>{d.cv ? d.cv.name : "Déposez votre CV ici"}</b>
              <span className="muted small">{d.cv ? `${Math.round(d.cv.size / 1024)} Ko · cliquez pour remplacer` : "PDF, Word ou texte · 8 Mo au plus · ou cliquez pour choisir"}</span>
              <input ref={fileRef} type="file" accept=".pdf,.doc,.docx,.odt,.txt,.rtf" hidden onChange={(e) => readFile(e.target.files?.[0])} />
            </div>
            {d.cv?.excerpt && <blockquote className="sa-quote">{d.cv.excerpt}</blockquote>}
            <p className="muted small">Pas encore de CV à la hauteur ? Après l'admission, l'outil CV de l'Academy vous aide à en composer un, à la charte, en une heure.</p>
          </>)}
          {step === 4 && (<>
            <h2>Votre financement</h2>
            {d.fin ? (
              <div className="sa-fin-kept"><Tag tone="ok">Plan retenu</Tag><span>{[d.fin.cpf && `CPF ${eur(d.fin.cpf)}`, d.fin.employeur && `employeur ${eur(d.fin.employeur)}`, d.fin.ft && `France Travail ${eur(d.fin.ft)}`, `reste à charge ${eur(d.fin.perso)}${d.fin.echeances > 1 ? ` en ${d.fin.echeances} fois` : ""}`].filter(Boolean).join(" · ")}</span><button type="button" className="link" onClick={() => upd({ fin: undefined })}>Modifier</button></div>
            ) : <FinSim parcoursId={p.id} statut={d.statut ?? "autre"} compact onUse={(f) => { upd({ fin: f }); notify("Plan de financement retenu."); }} />}
            {p.cpf && <p className="muted small">Pour la part CPF : après l'admission, vous recevrez le lien de la session sur Mon Compte Formation. L'inscription s'y valide avec votre identité numérique.</p>}
          </>)}
          {step === 5 && (<>
            <h2>Votre entretien d'admission</h2>
            <p className="muted small">Trente minutes avec l'équipe pédagogique : votre projet, une courte mise en situation, vos questions.</p>
            <div className="seg sa-seg">{(["visio", "paris"] as const).map((m) => <button key={m} type="button" className={mode === m ? "on" : ""} onClick={() => { setMode(m); if (d.entretien) upd({ entretien: { ...d.entretien, mode: m } }); }}>{m === "visio" ? "En visio" : "À Paris"}</button>)}</div>
            <div className="sa-slotgrid">
              {days.map((dd) => (
                <div key={iso(dd)} className="sa-slotday"><b>{dd.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })}</b>
                  {SLOTS.map((t) => { const k = iso(dd) + t; const busy = taken.includes(k) && !(d.entretien?.date === iso(dd) && d.entretien?.time === t); const on = d.entretien?.date === iso(dd) && d.entretien?.time === t; return <button key={t} type="button" disabled={busy} className={"chip" + (on ? " on" : "")} onClick={() => upd({ entretien: { date: iso(dd), time: t, mode } })}>{t}</button>; })}
                </div>
              ))}
            </div>
          </>)}
          {step === 6 && (<>
            <h2>Relire et envoyer</h2>
            <dl className="sa-recap">
              <div><dt>Candidat·e</dt><dd>{d.first} {d.last} · {d.email} · {statutLabel(d.statut ?? "")}</dd></div>
              <div><dt>Parcours</dt><dd>{p.title} · {promoById(d.promo ?? "")?.name} · rentrée le {frLong(promoById(d.promo ?? "")?.start ?? "2027-01-01")}</dd></div>
              <div><dt>Motivation</dt><dd>{(d.motivation ?? "").slice(0, 220)}{(d.motivation ?? "").length > 220 ? "…" : ""}</dd></div>
              <div><dt>CV</dt><dd>{d.cv?.name}</dd></div>
              <div><dt>Financement</dt><dd>{d.fin ? `Reste à charge ${eur(d.fin.perso)}${d.fin.cpf ? ` · CPF ${eur(d.fin.cpf)}` : ""}${d.fin.employeur ? ` · employeur ${eur(d.fin.employeur)}` : ""}${d.fin.ft ? ` · France Travail ${eur(d.fin.ft)}` : ""}` : ""}</dd></div>
              <div><dt>Entretien</dt><dd>{d.entretien && `${frDay(new Date(d.entretien.date + "T12:00"))} à ${d.entretien.time} · ${d.entretien.mode === "visio" ? "en visio" : "à Paris"}`}</dd></div>
            </dl>
            <p className="muted small">En envoyant votre candidature, vous acceptez que l'équipe de l'Academy l'examine. Démonstration : aucune donnée ne quitte votre navigateur.</p>
          </>)}
        </motion.div>
      </AnimatePresence>
      <div className="sa-step-nav">
        {step > 0 ? <Button variant="ghost" onClick={() => to(step - 1)} icon={<Glyph.back />}>Précédent</Button> : <a className="link" href="#academy-orientation">Pas sûr·e ? Faire le test d'orientation</a>}
        {step < 6 ? <Button onClick={() => to(step + 1)} disabled={!canNext} icon={<Glyph.arrow />}>Continuer</Button> : <Button onClick={submit} icon={<Glyph.seal />}>Envoyer ma candidature</Button>}
      </div>
    </div>
  );
}

function F({ l, v, on, type = "text" }: { l: string; v?: string; on: (v: string) => void; type?: string }) {
  return <label className="mini-field">{l}<input type={type} value={v ?? ""} onChange={(e) => on(e.target.value)} /></label>;
}

/* ---------- Confirmation et convocation ---------- */

export function Confirmation() {
  const [s, set] = useSchool();
  const { notify } = useStore();
  const id = s.draft.id;
  const c = s.candidatures.find((x) => x.id === id) ?? s.candidatures.find((x) => !x.seed);
  const [portal, print] = usePrint(c ? `Convocation ${c.first} ${c.last}` : "Convocation");
  if (!c) return (
    <div className="sa-tunnel narrow"><TunnelHead n="III" t="Confirmation" d="Aucune candidature envoyée depuis ce navigateur." /><div className="row center"><Button onClick={() => go("candidature")} icon={<Glyph.arrow />}>Candidater</Button></div></div>
  );
  const p = parcoursById(c.parcours);
  const promo = promoById(c.promo);
  const e = c.entretien!;
  const cal = () => { const [h, m] = e.time.split("h").map(Number); const st = `${e.date}T${String(h).padStart(2, "0")}:${String(m || 0).padStart(2, "0")}:00`; const en = `${e.date}T${String(h + (m >= 30 ? 1 : 0)).padStart(2, "0")}:${String(((m || 0) + 30) % 60).padStart(2, "0")}:00`; ics([{ title: "Entretien d'admission · Socrate Academy", start: st, end: en, place: e.mode === "visio" ? "Visio · le lien vous est envoyé la veille" : "Socrate Academy · Paris", detail: `Candidature au parcours ${p.title}.` }], "entretien-socrate-academy.ics"); notify("Invitation ajoutée au calendrier."); };
  const restart = () => { set((x) => ({ ...x, draft: { step: 0 } })); go("candidature"); };
  const sheet = <Convocation c={c} />;
  return (
    <div className="sa-tunnel">
      <motion.div className="sa-confirm" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease }}>
        <Cachet initials="SA" text="SOCRATE ACADEMY · CANDIDATURE REÇUE · " size={132} tone="latte" date={new Date(c.at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })} />
        <div>
          <span className="eyebrow">Candidature n° {c.id.slice(2).toUpperCase()}</span>
          <h1 className="sa-h1">Merci, {c.first}.</h1>
          <p className="lead">Votre candidature au parcours <b>{p.title}</b> ({promo?.name}) est entre les mains de l'équipe pédagogique. Votre entretien d'admission a lieu le <b>{frDay(new Date(e.date + "T12:00"))} à {e.time}</b>, {e.mode === "visio" ? "en visio" : "à Paris"}.</p>
          <div className="row"><Button onClick={() => print(sheet)} icon={<Glyph.documents />}>Imprimer ma convocation</Button><Button variant="ghost" onClick={cal} icon={<Glyph.today />}>Ajouter au calendrier</Button></div>
        </div>
      </motion.div>
      <Filet kind="laurier" />
      <ol className="sa-next">
        <li><span>1</span><div><b>Entretien d'admission</b><p className="muted small">Trente minutes. Préparez une courte présentation de votre projet.</p></div></li>
        <li><span>2</span><div><b>Réponse sous une semaine</b><p className="muted small">Par e-mail, avec la marche à suivre{p.cpf ? " sur Mon Compte Formation pour la part CPF" : ""}.</p></div></li>
        <li><span>3</span><div><b>Rentrée le {frLong(promo?.start ?? "2027-01-01")}</b><p className="muted small">Votre espace apprenant s'ouvre une semaine avant, avec le premier module.</p></div></li>
      </ol>
      <div className="card sa-preview-cta">
        <Anneau value={0} size={72}><Picto name="academy" size={30} /></Anneau>
        <div><b>Découvrir votre futur espace apprenant</b><p className="muted small">En démonstration, votre espace est déjà ouvert. Vous pouvez aussi le voir avec les yeux d'Inès, étudiante, ou de Karim, en reconversion.</p></div>
        <div className="row"><Button onClick={() => { set((x) => ({ ...x, viewer: "moi" })); go("campus"); }} icon={<Glyph.arrow />}>Mon espace</Button><button type="button" className="link" onClick={restart}>Nouvelle candidature</button></div>
      </div>
      <div className="sa-conv-preview">{sheet}</div>
      {portal}
    </div>
  );
}

function Convocation({ c }: { c: Candidature }): ReactNode {
  const p = parcoursById(c.parcours);
  const e = c.entretien!;
  return (
    <article className="sa-conv">
      <header><Wordmark width={120} /><span>Paris, le {new Date(c.at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</span></header>
      <p className="sa-conv-to">{c.first} {c.last}<br />{c.email}{c.city ? <><br />{c.city}</> : null}</p>
      <h2>Convocation à l'entretien d'admission</h2>
      <p>Madame, Monsieur,</p>
      <p>Nous avons bien reçu votre candidature au parcours <b>« {p.title} »</b> de la Socrate Academy ({promoById(c.promo)?.name}, rentrée le {frLong(promoById(c.promo)?.start ?? "2027-01-01")}) et vous en remercions.</p>
      <p>Nous avons le plaisir de vous convier à un entretien d'admission :</p>
      <dl><div><dt>Date</dt><dd>{frDay(new Date(e.date + "T12:00"))}</dd></div><div><dt>Heure</dt><dd>{e.time} · durée trente minutes</dd></div><div><dt>Lieu</dt><dd>{e.mode === "visio" ? "En visio, le lien vous est adressé la veille" : "Socrate Academy, Paris (adresse communiquée par e-mail)"}</dd></div><div><dt>Avec</dt><dd>Hélène Variot, directrice pédagogique</dd></div></dl>
      <p>L'entretien porte sur votre projet, comprend une courte mise en situation d'accueil et vous laisse le temps de poser vos questions. Aucune préparation particulière n'est requise ; munissez-vous simplement de votre CV.</p>
      <p>Nous vous prions d'agréer, Madame, Monsieur, l'expression de nos salutations distinguées.</p>
      <footer><span className="sa-cert-sign">Hélène Variot</span><span>Directrice pédagogique · Socrate Academy</span></footer>
      <p className="sa-cert-legal">Document de démonstration · organisme, personnes et références fictifs.</p>
    </article>
  );
}
