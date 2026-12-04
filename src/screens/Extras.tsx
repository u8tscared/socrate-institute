import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Head, Lettrine, Seal, Wordmark } from "../components/Brand";
import { ArchScene, Bag, Balance, Book, CalendarArch, Chandelier, Column, Envelope, Facade, Glyph, Hourglass, Key, Laurel, Medal, Quill } from "../components/Illus";
import { Button, ease } from "../components/UI";
import { go } from "../lib/router";
import { useStore } from "../lib/store";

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

export function Emargement() {
  const { notify } = useStore();
  const [step, setStep] = useState(0);
  const [ink, setInk] = useState(false);
  const [notes, setNotes] = useState<number[]>([0, 0, 0, 0]);
  const [word, setWord] = useState("");
  const sign = () => { setStep(1); notify("Présence signée · jeudi 21 janvier, matin"); };
  return (
    <div className="solo narrow">
      <header className="solo-top"><a href="#"><Wordmark width={104} /></a><span className="muted small">Culture Luxe · jour 1</span></header>
      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.section key="s" className="em" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.8, ease }}>
            <div className="em-when"><span>Jeudi</span><b>21</b><span>janv. · matin</span></div>
            <h1><Lettrine>Signez</Lettrine> votre présence</h1>
            <p className="lead">Une signature par demi-journée. Elle part directement dans la feuille d'émargement de la session.</p>
            <div className="sign-pad em-pad"><Pad onInk={() => setInk(true)} />{!ink && <span className="sign-hint">Signez ici, du doigt ou à la souris</span>}</div>
            <div className="row"><Button onClick={sign} disabled={!ink} icon={<Glyph.sign />}>Je signe</Button><span className="muted small">Horodatée · 09:41 · Salon privé, Paris 8e</span></div>
          </motion.section>
        )}
        {step === 1 && (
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
              <label className="sat-word"><span className="lbl">Un mot pour Pauline</span><textarea value={word} onChange={(e) => setWord(e.target.value)} placeholder="Ce que vous retenez, ce que vous changeriez…" rows={3} /></label>
            </div>
            <Button onClick={() => setStep(2)} disabled={notes.some((n) => !n)} icon={<Glyph.arrow />}>Envoyer</Button>
          </motion.section>
        )}
        {step === 2 && (
          <motion.section key="t" className="em center" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease }}>
            <motion.div initial={{ rotate: -30, scale: 0.6 }} animate={{ rotate: 0, scale: 1 }} transition={{ duration: 1.2, ease: [0.34, 1.56, 0.64, 1] }}><Seal size={150} text="MERCI · CULTURE LUXE · SOCRATE INSTITUTE · " /></motion.div>
            <h1><Lettrine>Merci</Lettrine> Camille</h1>
            <p className="lead">Votre attestation de présence est prête. Le certificat suivra après la deuxième journée.</p>
            <div className="row center"><Button onClick={() => go("participant", "documents")} icon={<Glyph.arrow />}>Mes documents</Button><a className="link" href="#admin-qualiopi">Ce que voit Socrate</a></div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- Module digital : « L'élégance à la française, les codes » ---------- */

const CODES = [
  { n: "01", t: "La Retenue", q: "L'élégance ne s'impose pas : elle se devine.", Ill: Key, pts: [["Le silence choisi", "Laisser respirer l'échange : une pause vaut mieux qu'un mot."], ["La sobriété", "Un détail, jamais deux. L'excellence se murmure, elle ne se démontre pas."], ["La discrétion", "Ne jamais commenter le prix, le statut ni l'apparence d'autrui."]], check: { s: "Commenter le prix d'une pièce rassure la cliente.", a: false } },
  { n: "02", t: "Le Maintien", q: "Le corps parle avant les mots.", Ill: Column, pts: [["L'axe", "Droit sans raideur. Épaules ouvertes, menton parallèle au sol."], ["L'ancrage", "Deux appuis, aucun balancement. L'immobilité rassure."], ["Le tempo", "Toujours un pas en retrait de la cliente. Jamais pressé."]], check: { s: "On se tient un pas en retrait de la cliente.", a: true } },
  { n: "03", t: "Le Verbe", q: "Le mot juste vaut tous les superlatifs.", Ill: Quill, pts: [["Je vous en prie", "plutôt que « Pas de souci »"], ["Avec plaisir", "plutôt que « Ça marche »"], ["Une pièce d'exception", "plutôt que « Un produit top »"], ["Puis-je vous proposer…", "plutôt que « Je vous montre ? »"]], check: { s: "« Pas de souci » est une formule à éviter.", a: true } },
  { n: "04", t: "Le Geste", q: "Précis, posé, jamais pressé.", Ill: Bag, pts: [["Présenter", "La pièce se tend à deux mains, le regard sur la cliente."], ["Poser", "Sur un plateau ou un écrin, jamais à même le comptoir."], ["Emballer", "Chaque pli est un rituel : la cliente le regarde."]], check: { s: "Un geste rapide montre qu'on respecte le temps de la cliente.", a: false } },
  { n: "05", t: "L'Attention", q: "Anticiper, sans jamais s'imposer.", Ill: Chandelier, pts: [["Observer", "Ce que la cliente porte, regarde, touche : tout parle."], ["Retenir", "Un prénom, un anniversaire, une préférence."], ["S'effacer", "Savoir quand laisser la cliente seule avec la pièce."]], check: { s: "Retenir une préférence de la cliente fait partie du service.", a: true } },
];

export function Digital() {
  const [c, setC] = useState(0);
  const [seen, setSeen] = useState<number[]>([0]);
  const [ans, setAns] = useState<Record<number, boolean>>({});
  const code = CODES[c];
  const open = (k: number) => { setC(k); setSeen((s) => (s.includes(k) ? s : [...s, k])); };
  const done = Object.keys(ans).length;
  const R = 22, C = 2 * Math.PI * R;
  return (
    <div className="dg">
      <aside className="dg-side">
        <a href="#"><Wordmark width={104} /></a>
        <div>
          <div className="eyebrow">Micro-formation · savoir-être</div>
          <h2><Lettrine>L'élégance</Lettrine> à la française</h2>
          <p className="muted small">Ce que les grandes Maisons attendent de chacun, sans jamais l'écrire.</p>
        </div>
        <div className="dg-progress">
          <svg viewBox="0 0 52 52"><circle cx="26" cy="26" r={R} className="ring-bg" /><motion.circle cx="26" cy="26" r={R} className="ring-fg" strokeDasharray={C} animate={{ strokeDashoffset: C * (1 - done / CODES.length) }} transition={{ duration: 1, ease }} /></svg>
          <span><b>{done} / 5</b> codes validés</span>
        </div>
        <ol className="dg-chapters">
          {CODES.map((x, k) => (
            <li key={x.n}><button type="button" className={(k === c ? "on " : "") + (ans[k] !== undefined ? "done" : seen.includes(k) ? "seen" : "")} onClick={() => open(k)}>
              <span>{ans[k] !== undefined ? <Glyph.check /> : x.n}</span>{x.t}</button></li>
          ))}
        </ol>
      </aside>
      <main className="dg-main">
        <AnimatePresence mode="wait">
          <motion.article key={c} className="dg-code" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} transition={{ duration: 0.8, ease }}>
            <div className="dg-hero">
              <div className="dg-art"><code.Ill /></div>
              <div>
                <div className="eyebrow">Code {code.n} · 05</div>
                <h1><Lettrine>{code.t}</Lettrine></h1>
                <p className="dg-quote">« {code.q} »</p>
              </div>
            </div>
            <div className="dg-points">
              {code.pts.map(([t, d], k) => (
                <motion.div key={t} className="dg-point" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + k * 0.12, duration: 0.7, ease }}>
                  <span className="dg-roman">{["I", "II", "III", "IV"][k]}</span><b>{t}</b><span className="muted">{d}</span>
                </motion.div>
              ))}
            </div>
            <div className="dg-check">
              <div className="eyebrow">Vérifier, en un geste</div>
              <p>{code.check.s}</p>
              <div className="tf small-tf">
                {[true, false].map((v) => {
                  const picked = ans[c];
                  const cls = picked === undefined ? "" : v === code.check.a ? " good" : v === picked ? " bad" : " dim";
                  return <button key={String(v)} type="button" disabled={picked !== undefined} className={"tf-card" + cls} onClick={() => setAns((a) => ({ ...a, [c]: v }))}><span className="L">{v ? "V" : "F"}</span>{v ? "rai" : "aux"}</button>;
                })}
              </div>
              {ans[c] !== undefined && (
                <motion.div className="row" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  {c < 4 ? <Button onClick={() => open(c + 1)} icon={<Glyph.arrow />}>Code suivant</Button> : <Button onClick={() => go("quiz")} icon={<Glyph.arrow />}>Passer aux quiz Culture Luxe</Button>}
                </motion.div>
              )}
            </div>
          </motion.article>
        </AnimatePresence>
      </main>
    </div>
  );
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
    { t: "Formateurs associés", d: "Invitation, kit, sessions confiées.", href: "#admin-formateurs" },
  ] },
  { space: "En salle", who: "Formateur", Ill: Hourglass, items: [
    { t: "Quiz projeté en live", d: "Code de salle, réponses en direct, classement animé.", href: "#live-" + "fondations-luxe" },
    { t: "Kit du formateur", d: "Déroulé minute par minute, supports, quiz prêts à lancer.", href: "#admin-formateurs" },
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
