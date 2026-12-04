import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Head, Lettrine, Seal, Wordmark } from "../components/Brand";
import { ArchScene, Bag, Balance, Book, CalendarArch, Chandelier, Column, Envelope, Facade, Glyph, Hourglass, Key, Laurel, Medal, Quill } from "../components/Illus";
import { Button, ease } from "../components/UI";
import { go } from "../lib/router";
import { useStore } from "../lib/store";
import Elearning from "./Elearning";

/* ---------- Émargement et satisfaction, côté participant ---------- */

export function Pad({ onInk }: { onInk: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const r = c.getBoundingClientRect();
    c.width = r.width * 2; c.height = r.height * 2;
    const x = c.getContext("2d")!;
    x.scale(2, 2); x.lineWidth = 1.8; x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = "#252525";
    let down = false;
    const pt = (e: PointerEvent) => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const d = (e: PointerEvent) => { down = true; c.setPointerCapture(e.pointerId); const [a, b] = pt(e); x.beginPath(); x.moveTo(a, b); };
    const mv = (e: PointerEvent) => { if (!down) return; const [a, b] = pt(e); x.lineTo(a, b); x.stroke(); onInk(); };
    const u = () => { down = false; };
    c.addEventListener("pointerdown", d); c.addEventListener("pointermove", mv); c.addEventListener("pointerup", u);
    return () => { c.removeEventListener("pointerdown", d); c.removeEventListener("pointermove", mv); c.removeEventListener("pointerup", u); };
  }, []);
  return <canvas ref={ref} aria-label="Tracez votre signature" />;
}

const SAT = ["Clarté des contenus", "Qualité de l'animation", "Utilité pour mon poste", "Envie de recommander"];
const EM_SESSION = "Culture Luxe · jour 1 · matin";
const hhmm = (t: number) => new Date(t).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

export function Emargement() {
  const { notify, maisons, signatures, freelancers, addSignature, log } = useStore();
  const m = maisons[0];
  const trainer = freelancers.find((f) => f.id === "pl") ?? freelancers.find((f) => f.role === "trainer");
  const trainerName = trainer ? `${trainer.first} ${trainer.last}` : "Pauline";
  const [mode, setMode] = useState<"participant" | "formateur">("participant");
  const [step, setStep] = useState(0);
  const [ink, setInk] = useState(false);
  const [tink, setTink] = useState(false);
  const [name, setName] = useState(() => (m?.participants[0] ? `${m.participants[0].first} ${m.participants[0].last}` : "Camille Martin"));
  const [notes, setNotes] = useState<number[]>([0, 0, 0, 0]);
  const [word, setWord] = useState("");
  const today = new Date().toDateString();
  const sheet = signatures.filter((s) => s.session === EM_SESSION && new Date(s.at).toDateString() === today);
  const present = sheet.filter((s) => s.role === "participant");
  const counter = sheet.find((s) => s.role === "formateur");
  const expected = m?.participants.length ?? 0;
  const already = present.some((s) => s.name.trim().toLowerCase() === name.trim().toLowerCase());
  const sign = () => {
    const n = name.trim();
    addSignature({ name: n, session: EM_SESSION, maison: m?.name, role: "participant" });
    log("admin", `${n} a émargé — ${EM_SESSION}`, "#admin-qualiopi");
    notify(`Présence signée · ${EM_SESSION} · ${hhmm(Date.now())}`);
    setStep(1);
  };
  const countersign = () => {
    addSignature({ name: trainerName, session: EM_SESSION, maison: m?.name, role: "formateur" });
    log("admin", `${trainerName} a contre-signé la feuille d'émargement — ${EM_SESSION} (${present.length} présent${present.length > 1 ? "s" : ""})`, "#admin-qualiopi");
    notify("Feuille contre-signée. Elle rejoint les preuves Qualiopi.");
  };
  const rate = () => {
    const avg = notes.reduce((a, b) => a + b, 0) / notes.length;
    log("admin", `${name.trim()} a rendu son évaluation à chaud · ${avg.toFixed(1).replace(".", ",")} / 5${word.trim() ? " · « " + word.trim().slice(0, 80) + " »" : ""}`, "#admin-qualiopi");
    notify("Merci, votre évaluation est transmise.");
    setStep(2);
  };
  const Sheet = (
    <div className="em-sheet-wrap">
      <div className="em-counter"><span className="lbl">Feuille du jour · {EM_SESSION}</span><span className="muted small">{present.length} / {expected} présents</span></div>
      <ul className="em-sheet">
        {sheet.length === 0 && <li><span /><div><span>Personne n'a encore signé ce matin.</span></div><span /></li>}
        {sheet.map((s) => (
          <motion.li key={s.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
            <Glyph.sign />
            <div><b>{s.name}</b><span>{s.role === "formateur" ? "Formateur · contre-signature" : s.maison ?? "Participant"}</span></div>
            <time>{hhmm(s.at)}</time>
          </motion.li>
        ))}
      </ul>
    </div>
  );
  return (
    <div className="solo narrow">
      <header className="solo-top"><a href="#"><Wordmark width={104} /></a>
        <div className="em-mode" role="tablist" aria-label="Mode">
          <button type="button" role="tab" aria-selected={mode === "participant"} className={mode === "participant" ? "on" : ""} onClick={() => setMode("participant")}>Participant</button>
          <button type="button" role="tab" aria-selected={mode === "formateur"} className={mode === "formateur" ? "on" : ""} onClick={() => setMode("formateur")}>Formateur</button>
        </div>
      </header>
      <AnimatePresence mode="wait">
        {mode === "formateur" && (
          <motion.section key="f" className="em" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.8, ease }}>
            <div className="eyebrow">{m?.name} · {trainerName}</div>
            <h1><Lettrine>La feuille</Lettrine> d'émargement</h1>
            <p className="lead">Les signatures arrivent ici au fil de la matinée. À la fin de la demi-journée, vous contre-signez : la feuille part dans les preuves Qualiopi.</p>
            {Sheet}
            {counter ? (
              <div className="row"><span className="tag ok">Contre-signée à {hhmm(counter.at)}</span><a className="link" href="#admin-qualiopi">Ce que voit Socrate</a></div>
            ) : (
              <>
                <div className="lbl">Votre contre-signature</div>
                <div className="sign-pad em-pad"><Pad onInk={() => setTink(true)} />{!tink && <span className="sign-hint">Signez ici, du doigt ou à la souris</span>}</div>
                <div className="row"><Button onClick={countersign} disabled={!tink || present.length === 0} icon={<Glyph.check />}>Contre-signer la feuille</Button>{present.length === 0 && <span className="muted small">Au moins une présence est nécessaire.</span>}</div>
              </>
            )}
          </motion.section>
        )}
        {mode === "participant" && step === 0 && (
          <motion.section key="s" className="em" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.8, ease }}>
            <div className="em-when"><span>Jeudi</span><b>21</b><span>janv. · matin</span></div>
            <h1><Lettrine>Signez</Lettrine> votre présence</h1>
            <p className="lead">Une signature par demi-journée. Elle part directement dans la feuille d'émargement de la session.</p>
            <label className="em-name"><span className="lbl">Votre nom</span><input value={name} onChange={(e) => setName(e.target.value)} list="em-people" autoComplete="name" /></label>
            <datalist id="em-people">{m?.participants.map((p) => <option key={p.id} value={`${p.first} ${p.last}`} />)}</datalist>
            <div className="sign-pad em-pad"><Pad onInk={() => setInk(true)} />{!ink && <span className="sign-hint">Signez ici, du doigt ou à la souris</span>}</div>
            <div className="row"><Button onClick={sign} disabled={!ink || !name.trim() || already} icon={<Glyph.sign />}>Je signe</Button><span className="muted small">{already ? "Vous avez déjà signé ce matin." : `Horodatée · ${m?.sessions[0]?.place ?? "Salon privé, Paris 8e"}`}</span></div>
            {Sheet}
          </motion.section>
        )}
        {mode === "participant" && step === 1 && (
          <motion.section key="q" className="em" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.8, ease }}>
            <div className="eyebrow">Fin de journée · 1 minute</div>
            <h1><Lettrine>Votre</Lettrine> regard sur la journée</h1>
            <div className="sat">
              {SAT.map((s, i) => (
                <div key={s} className="sat-q">
                  <span>{s}</span>
                  <div className="laurels" role="radiogroup" aria-label={s}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <motion.button key={n} type="button" role="radio" aria-checked={notes[i] === n} aria-label={n + " sur 5"} className={"leaf" + (notes[i] >= n ? " on" : "")}
                        onClick={() => setNotes((x) => x.map((v, k) => (k === i ? n : v)))} whileTap={{ scale: 0.8 }} whileHover={{ y: -3 }}>
                        <svg viewBox="0 0 24 24"><path d="M12 21c-5-3-7-8-6-14 4 1 7 4 6 14Zm0 0c5-3 7-8 6-14-4 1-7 4-6 14Z" /></svg>
                      </motion.button>
                    ))}
                  </div>
                </div>
              ))}
              <label className="sat-word"><span className="lbl">Un mot pour {trainer?.first ?? "Pauline"}</span><textarea value={word} onChange={(e) => setWord(e.target.value)} placeholder="Ce que vous retenez, ce que vous changeriez…" rows={3} /></label>
            </div>
            <div className="row"><Button onClick={rate} disabled={notes.some((n) => !n)} icon={<Glyph.arrow />}>Envoyer</Button><button type="button" className="link" onClick={() => setStep(2)}>Plus tard</button></div>
          </motion.section>
        )}
        {mode === "participant" && step === 2 && (
          <motion.section key="t" className="em center" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease }}>
            <motion.div initial={{ rotate: -30, scale: 0.6 }} animate={{ rotate: 0, scale: 1 }} transition={{ duration: 1.2, ease }}><Seal size={150} text="MERCI · CULTURE LUXE · SOCRATE INSTITUTE · " /></motion.div>
            <h1><Lettrine>Merci</Lettrine> {name.trim().split(" ")[0]}</h1>
            <p className="lead">Votre attestation de présence est prête. Le certificat suivra après la deuxième journée.</p>
            <div className="row center"><Button onClick={() => go("participant", "documents")} icon={<Glyph.arrow />}>Mes documents</Button><button type="button" className="link" onClick={() => { setStep(0); setInk(false); setName(""); }}>Une autre personne signe</button><a className="link" href="#admin-qualiopi">Ce que voit Socrate</a></div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- Trainings digitaux (CPF) : catalogue, fiches et module jouable ---------- */

export function Digital() {
  return <Elearning />;
}

/* ---------- Le champ des possibles : toutes les fonctionnalités ---------- */

type F = { t: string; d: string; href?: string };
const MAP: { space: string; who: string; Ill: (p: any) => any; items: F[] }[] = [
  { space: "Pour les Maisons", who: "Responsable formation", Ill: Facade, items: [
    { t: "Parcours du programme", d: "Six étapes, de la proposition au bilan, toujours visibles.", href: "#maison" },
    { t: "Signature en ligne", d: "Tracer, le sceau tamponne, Socrate est prévenue.", href: "#maison-documents" },
    { t: "Inscrire ses équipes", d: "Un par un ou par import de liste, invitations automatiques.", href: "#maison-participants" },
    { t: "Documents illustrés", d: "Chaque PDF porte sa couverture dessinée et le logo de la Maison.", href: "#maison-documents" },
    { t: "Logo de la Maison", d: "Importé une fois, il habille tout.", href: "#maison-reglages" },
    { t: "Bilan de session", d: "Assiduité, satisfaction, progression aux quiz, par collaborateur." },
    { t: "Factures et règlements", d: "Acomptes, relances douces, paiement par virement ou carte." },
  ] },
  { space: "Pour les participants", who: "Collaborateurs", Ill: Chandelier, items: [
    { t: "Onboarding scellé", d: "L'invitation s'ouvre, l'accès se crée en sept temps.", href: "#onboarding" },
    { t: "La journée en direct", d: "Programme heure par heure, présence en un geste.", href: "#participant" },
    { t: "Émargement signé", d: "Une signature par demi-journée, sur le téléphone.", href: "#emargement" },
    { t: "Quiz à cinq mécaniques", d: "Choix, vrai/faux, ordre, association, estimation.", href: "#quiz" },
    { t: "Classement et distinction", d: "Podium animé, distinction « Esprit Socrate ».", href: "#participant-classement" },
    { t: "Micro-formations digitales", d: "Cinq codes de l'élégance, validés un à un.", href: "#digital" },
    { t: "Certificat et fiches mémo", d: "À garder, à relire avant un rendez-vous client.", href: "#participant-documents" },
  ] },
  { space: "Pour Socrate", who: "Pauline", Ill: Column, items: [
    { t: "Vue d'ensemble", d: "Signé, sessions à venir, inscrits, satisfaction.", href: "#admin" },
    { t: "Propositions en pipeline", d: "Du premier rendez-vous à la facture.", href: "#admin-pipeline" },
    { t: "Composer une proposition", d: "Programme, journées, options : chiffrée et envoyée en une minute.", href: "#admin-proposition" },
    { t: "Le catalogue", d: "Les programmes de l'offre 2025-2026, filtrés par famille.", href: "#admin-catalogue" },
    { t: "Contenus et quiz", d: "Bibliothèque de quiz, programme heure par heure, chiffres clés.", href: "#admin-contenus" },
    { t: "Qualiopi sans ressaisie", d: "Émargements, évaluations, certificats, export des preuves.", href: "#admin-qualiopi" },
    { t: "Formateurs associés", d: "Invitation, kit, sessions confiées.", href: "#formateur" },
  ] },
  { space: "En salle", who: "Formateur", Ill: Hourglass, items: [
    { t: "Quiz projeté en live", d: "Code de salle, réponses en direct, classement animé.", href: "#live-" + "fondations-luxe" },
    { t: "Kit du formateur", d: "Déroulé minute par minute, supports, quiz prêts à lancer.", href: "#formateur-kit" },
    { t: "Jeu « Guess the bag »", d: "Reconnaître les sacs icônes à leur silhouette dessinée." },
    { t: "Retail safari", d: "Grille d'analyse de boutique remplie sur le téléphone, synthèse projetée." },
  ] },
  { space: "Les messages", who: "Tous", Ill: Envelope, items: [
    { t: "Six e-mails illustrés", d: "Invitation, rappel, proposition, convocations, certificat, formateur.", href: "#emails" },
    { t: "Relances automatiques", d: "Signature, inscriptions, évaluation à froid à J+30." },
    { t: "Rappel la veille par SMS", d: "Lieu, horaire, tenue." },
  ] },
  { space: "Demain", who: "À construire", Ill: ArchScene, items: [
    { t: "Roleplay avec une IA", d: "S'entraîner aux situations de vente difficiles, avec un retour immédiat." },
    { t: "Carte culturelle interactive", d: "Selling across cultures : codes et usages par pays de clientèle." },
    { t: "Le Cercle", d: "Conférences trimestrielles, inscriptions et replays." },
    { t: "Questionnaires DISC et EQ-i", d: "Passés en ligne, restitution illustrée." },
    { t: "Parcours d'onboarding worldwide", d: "Mini-séries, guidebook et e-learning, dans toutes les langues." },
    { t: "Connexion aux outils RH", d: "SSO, import des équipes, export SCORM vers le LMS de la Maison." },
  ] },
];

export function Features() {
  const live = MAP.reduce((n, g) => n + g.items.filter((i) => i.href).length, 0);
  const all = MAP.reduce((n, g) => n + g.items.length, 0);
  return (
    <div className="fx">
      <header className="hub-top"><a href="#"><Wordmark width={128} /></a><span className="muted">{live} fonctionnalités à essayer · {all - live} imaginées</span></header>
      <section className="fx-hero">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, ease }}>
          <div className="eyebrow">La plateforme Socrate Institute</div>
          <h1><Lettrine>Le</Lettrine> champ des possibles</h1>
          <p className="lead">Tout ce qu'on peut faire, espace par espace. Ce qui porte une flèche s'essaie tout de suite ; le reste est dessiné pour la suite.</p>
        </motion.div>
        <motion.div className="fx-seal" initial={{ opacity: 0, rotate: -60, scale: 0.7 }} animate={{ opacity: 1, rotate: 0, scale: 1 }} transition={{ duration: 1.6, ease }}><Seal size={170} /></motion.div>
      </section>
      {MAP.map((g, gi) => (
        <section key={g.space} className="fx-group">
          <motion.div className="fx-head" initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.9, ease }}>
            <span className="fx-arch"><g.Ill play={false} /></span>
            <div><span className="door-who">{g.who}</span><h2>{g.space}</h2></div>
          </motion.div>
          <div className="fx-grid">
            {g.items.map((it, k) => {
              const inner = (
                <>
                  <span className="fx-n">{String(gi + 1).padStart(2, "0")}·{k + 1}</span>
                  <b>{it.t}</b>
                  <span className="muted">{it.d}</span>
                  {it.href ? <span className="fx-go">Essayer <Glyph.arrow /></span> : <span className="fx-soon">À venir</span>}
                </>
              );
              const props = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.2 }, transition: { duration: 0.7, delay: k * 0.05, ease } };
              return it.href
                ? <motion.a key={it.t} href={it.href} className="fx-card go" {...props} whileHover={{ y: -6 }}>{inner}</motion.a>
                : <motion.div key={it.t} className="fx-card" {...props}>{inner}</motion.div>;
            })}
          </div>
        </section>
      ))}
      <footer className="hub-foot"><span className="muted">Démo · données fictives · contenus tirés de l'offre Socrate 2025-2026.</span><a className="link" href="#">Retour au sommaire</a></footer>
    </div>
  );
}

export const _unused = [Book, Balance, CalendarArch, Laurel, Medal, Head];
