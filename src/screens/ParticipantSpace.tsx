import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Lettrine, MaisonMark, Seal, Wordmark } from "../components/Brand";
import { Bag, Book, Chandelier, Glyph, Laurel, Medal } from "../components/Illus";
import { DocCover, Modal, Reveal, Tabs, ease } from "../components/UI";
import { QUIZ, type Doc } from "../lib/data";
import { QUIZ_BANK } from "../lib/content";
import { useStore } from "../lib/store";
import { BADGES, byMaison, individuals, useProgress } from "../lib/quiz2";
import { BadgeMark } from "../components/Quiz2Kit";
import { RunList } from "./Quizzes";
import "../styles/quiz2.css";

/* Espace participant : pensé pour le téléphone, utilisé pendant la journée de formation. */

const TABS = [
  { id: "", label: "Aujourd'hui", icon: "today" },
  { id: "quiz", label: "Quiz", icon: "quiz" },
  { id: "classement", label: "Classement", icon: "laurel" },
  { id: "documents", label: "Documents", icon: "documents" },
] as const;

export default function ParticipantSpace({ tab }: { tab: string }) {
  return (
    <div className="pspace">
      <header className="p-top">
        <a href="#" aria-label="Sommaire de la démo"><Wordmark width={104} /></a>
        <div className="p-me"><span className="p-me-txt"><b>Camille Martin</b><span>Maison Verlaine · Culture Luxe</span></span><span className="avatar dark">CM</span></div>
      </header>
      <nav className="p-tabs" aria-label="Navigation participant">
        {TABS.map((t) => {
          const Icon = Glyph[t.icon];
          const on = tab === t.id;
          return (
            <a key={t.id} href={"#participant" + (t.id ? "-" + t.id : "")} className={"p-tab" + (on ? " on" : "")} aria-current={on ? "page" : undefined}>
              {on && <motion.span layoutId="ptab" className="p-tab-pill" transition={{ duration: 0.5, ease }} />}
              <Icon />
              <span>{t.label}</span>
            </a>
          );
        })}
      </nav>
      <main className="p-body">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.6, ease }}>
            {tab === "" && <Today />}
            {tab === "quiz" && <Quiz />}
            {tab === "classement" && <Ranking />}
            {tab === "documents" && <Docs />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

function Today() {
  const { maison, setStatus } = useStore();
  const m = maison("verlaine");
  const me = m.participants.find((p) => p.id === "p1");
  const present = me?.status !== "absent";
  return (
    <div className="p-stack p-today">
      <div className="p-hello">
        <div className="eyebrow">Jeudi 21 janvier</div>
        <h1 className="p-h1"><Lettrine>Bonjour</Lettrine> Camille</h1>
      </div>
      <div className="p-event">
        <div className="p-event-ill"><Chandelier /></div>
        <div className="p-event-txt">
          <span>Jour 1 sur 2</span>
          <b><span className="L">C</span>ulture Luxe</b>
          <span>9h30 · Salon privé, {m.programme.city}</span>
        </div>
      </div>
      <div className="p-sched">
        {[["9h30", "Accueil et café", "done"], ["10h00", "L'industrie du luxe et ses Maisons", "now"], ["13h00", "Déjeuner", ""], ["14h30", "Les sacs icônes", ""], ["16h30", "Quiz en direct et remise", ""]].map(([t, l, s], i) => (
          <motion.div key={t} className={"p-slot " + s} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.08, duration: 0.7, ease }}>
            <time>{t}</time><i /><span>{l}</span>{s === "now" && <em>En cours</em>}
          </motion.div>
        ))}
      </div>
      <Presence />
      <Progression />
      <div className="p-presence">
        <span className="muted">Demain, vendredi 22</span>
        <div className="seg" role="group" aria-label="Ma présence">
          <motion.span className="seg-knob" animate={{ x: present ? "0%" : "100%" }} transition={{ duration: 0.6, ease }} />
          <button type="button" aria-pressed={present} onClick={() => setStatus("verlaine", "p1", "confirme")}>Je serai là</button>
          <button type="button" aria-pressed={!present} onClick={() => setStatus("verlaine", "p1", "absent")}>Empêchée</button>
        </div>
      </div>
      <div className="p-note"><Bag play={false} /><div><b>Bon à savoir</b><span>Tenue de boutique. Apportez une pièce de votre Maison que vous aimez présenter.</span></div></div>
    </div>
  );
}

function Quiz() {
  const prog = useProgress();
  return (
    <div className="p-stack">
      <div className="p-hello"><div className="eyebrow">Apprendre en jouant</div><h1 className="p-h1"><Lettrine>Vos</Lettrine> quiz</h1></div>
      <a href="#live-fondations-luxe" className="p-live"><span className="p-live-dot" /><div><b>Quiz en direct dans la salle</b><span>Code 4821 · rejoignez la partie de Pauline</span></div><Glyph.arrow /></a>
      {([1, 2] as const).map((d) => {
        const list = QUIZ_BANK.filter((q) => q.day === d);
        const done = list.filter((q) => prog.best[q.id]).length;
        return (
          <section key={d} className="p-stack q2-pday">
            <div className="section-head"><h2>Jour {d}</h2><span className="muted small">{done}/{list.length} joué{done > 1 ? "s" : ""}</span></div>
            <div className="p-quizzes">
              {list.map((q) => {
                const best = prog.best[q.id];
                const wrong = prog.wrong[q.id]?.length ?? 0;
                return (
                  <div key={q.id} className={"p-quiz-card q2-pcard" + (best ? " done" : "")}>
                    <a href={"#quiz-" + q.id} className="q2-pcard-main">
                      <span className="eyebrow">{q.level}</span><b>{q.title}</b>
                      <span className="muted small">{q.questions.length} questions{best ? ` · meilleur ${best.good}/${best.total}` : ""}</span>
                    </a>
                    {wrong > 0 && <a className="link small" href={"#quiz-revanche-" + q.id}>Rejouer mes erreurs ({wrong})</a>}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
      <a href="#digital" className="p-quiz-card dark"><span className="eyebrow">Micro-formation</span><b>L'élégance à la française : les codes</b><span className="small">5 codes · 10 minutes</span></a>
      <div className="section-head"><h2>Vos badges</h2><a className="link small" href="#quiz">Toute la banque</a></div>
      <div className="q2-pbadges">
        {BADGES.map((b) => <BadgeMark key={b.id} badge={b} on={!!prog.badges[b.id]} size={52} />)}
      </div>
      <div className="section-head"><h2>Question du jour</h2></div>
      <DailyQuestion />
    </div>
  );
}

function DailyQuestion() {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [left, setLeft] = useState(20);
  const [score, setScore] = useState(0);
  const [gain, setGain] = useState(0);
  const q = QUIZ[i % QUIZ.length];
  useEffect(() => {
    if (pick !== null) return;
    if (left <= 0) { setPick(-1); return; }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left, pick]);
  const answer = (k: number) => {
    if (pick !== null) return;
    setPick(k);
    if (k === q.ok) { const g = 60 + left * 6; setGain(g); setScore((s) => s + g); }
    else setGain(0);
  };
  const next = () => { setI(i + 1); setPick(null); setLeft(20); setGain(0); };
  const R = 26, C = 2 * Math.PI * R;
  return (
    <div className="p-stack p-quiz">
      <div className="quiz-head">
        <div><div className="eyebrow">Quiz en direct · question {(i % QUIZ.length) + 1}/{QUIZ.length}</div><b className="quiz-score">{score.toLocaleString("fr-FR")} pts</b></div>
        <div className="ring">
          <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r={R} className="ring-bg" /><motion.circle cx="32" cy="32" r={R} className="ring-fg" strokeDasharray={C} animate={{ strokeDashoffset: C * (1 - left / 20) }} transition={{ duration: 1, ease: "linear" }} /></svg>
          <b aria-label={`${left} secondes`}>{left}</b>
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.6, ease }} className="p-stack">
          <h1 className="p-q">{q.q}</h1>
          <div className="answers">
            {q.a.map((a, k) => (
              <motion.button key={a} type="button" disabled={pick !== null} className={"answer" + (pick !== null ? (k === q.ok ? " good" : k === pick ? " bad" : " dim") : "")} onClick={() => answer(k)} whileTap={{ scale: 0.97 }}>
                <span className="answer-k">{"ABCD"[k]}</span>{a}
              </motion.button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
      <AnimatePresence>
        {pick !== null && (
          <motion.div className="fact" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease }}>
            {gain > 0 && <motion.span className="gain" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}>+{gain}</motion.span>}
            <span>{pick === -1 ? "Le temps est écoulé. " : ""}{q.fact}</span>
            <button type="button" className="btn solid small" onClick={next}><span>Question suivante</span></button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Ranking() {
  const { maisons, activity } = useStore();
  const prog = useProgress();
  const [view, setView] = useState<"perso" | "maisons">("perso");
  const ps = individuals(maisons, prog);
  const houses = byMaison(ps);
  const podium = [ps[1], ps[0], ps[2]].filter(Boolean);
  const h = [70, 100, 50];
  const myRank = ps.findIndex((p) => p.me) + 1;
  const recent = activity.filter((a) => a.space === "participant" && a.text.includes(" a obtenu ")).slice(0, 5);
  return (
    <div className="p-stack p-rank q2-rank">
      <div className="p-hello"><div className="eyebrow">Classement · Culture Luxe</div><h1 className="p-h1"><Lettrine>Le</Lettrine> podium</h1></div>
      <div className="q2-rank-tabs"><Tabs<"perso" | "maisons"> value={view} onChange={setView} layoutId="prank" items={[{ id: "perso", label: "Individuel" }, { id: "maisons", label: "Par Maison" }]} /></div>
      {view === "perso" ? (
        <>
          <div className="podium">
            {podium.map((p, k) => (
              <div key={p.id} className={"pod" + (k === 1 ? " first" : "")}>
                <span className={"avatar" + (k === 1 ? " dark" : "")}>{p.name.split(" ").map((x) => x[0]).join("")}</span>
                <span className="pod-name">{p.name.split(" ")[0]}</span>
                <motion.i initial={{ height: 0 }} animate={{ height: h[k] * 1.2 }} transition={{ duration: 1.4, delay: 0.3 + k * 0.2, ease }}>{[2, 1, 3][k]}</motion.i>
              </div>
            ))}
          </div>
          <ol className="lb">
            {ps.map((p, k) => (
              <motion.li key={p.id} className={p.me ? "me" : ""} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + k * 0.05, duration: 0.6, ease }}>
                <span>{k + 1}</span><span>{p.name} <span className="muted small">· {p.maison.replace("Maison ", "")}</span></span><span>{p.points.toLocaleString("fr-FR")}</span>
              </motion.li>
            ))}
          </ol>
        </>
      ) : (
        <ol className="q2-houses">
          {houses.map((r, k) => (
            <li key={r.maison} className={r.maison === "Maison Verlaine" ? "me" : ""}>
              <span>{k + 1}</span><b>{r.maison}</b>
              <motion.i initial={{ scaleX: 0 }} animate={{ scaleX: r.avg / (houses[0]?.avg || 1) }} transition={{ duration: 1.1, ease, delay: k * 0.08 }} />
              <em>{r.avg.toLocaleString("fr-FR")} pts · {r.n} pers.</em>
            </li>
          ))}
        </ol>
      )}
      {recent.length > 0 && (
        <div className="p-stack q2-rank-recent">
          <div className="section-head"><h2>Derniers résultats</h2></div>
          <ul className="q2-runs">{recent.map((a) => <li key={a.id}><div><b>{a.text}</b><span className="muted small">{new Date(a.at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</span></div></li>)}</ul>
        </div>
      )}
      {prog.runs.length > 0 && <div className="p-stack q2-rank-mine"><div className="section-head"><h2>Mes parties</h2></div><RunList runs={prog.runs.slice(0, 4)} /></div>}
      <motion.div className="distinction" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.2, duration: 0.9, ease }}>
        <div className="distinction-ill"><Medal /></div>
        {myRank === 1
          ? <div><b>Esprit Socrate</b><span>Camille, vous êtes en tête du programme. Pauline vous remettra la distinction en fin de journée.</span></div>
          : <div><b>{myRank}<sup>e</sup> place</b><span>Encore {(ps[0].points - ps[myRank - 1].points).toLocaleString("fr-FR")} points pour la première place. Chaque quiz joué compte, la revanche aussi.</span></div>}
      </motion.div>
    </div>
  );
}

/* Émargement : lu dans l'état partagé (signatures), visible aussi côté Socrate et Maison. */
const HALF = [
  { day: 1, part: "matin", label: "Jeudi 21 · matin" },
  { day: 1, part: "après-midi", label: "Jeudi 21 · après-midi" },
  { day: 2, part: "matin", label: "Vendredi 22 · matin" },
  { day: 2, part: "après-midi", label: "Vendredi 22 · après-midi" },
];
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function useMySignatures() {
  const { signatures } = useStore();
  const mine = signatures.filter((s) => s.role === "participant" && norm(s.name).includes("camille"));
  const signed = HALF.map((h) => mine.find((s) => {
    const t = norm(s.session);
    const d = h.day === 1 ? /(jour 1|j1|21|jeudi)/.test(t) : /(jour 2|j2|22|vendredi)/.test(t);
    const p = h.part === "matin" ? t.includes("matin") : t.includes("apres");
    return d && p;
  }));
  return { mine, signed };
}

function Presence() {
  const { addSignature, log, notify } = useStore();
  const { mine, signed } = useMySignatures();
  const next = HALF.findIndex((_, k) => !signed[k]);
  const sign = () => {
    const h = HALF[next];
    addSignature({ name: "Camille Martin", session: `Culture Luxe · jour ${h.day} · ${h.part}`, maison: "verlaine", role: "participant" });
    log("participant", `Camille Martin a signé sa présence · Culture Luxe, ${h.label.toLowerCase()}`, "#participant");
    notify("Présence signée · " + h.label.toLowerCase());
  };
  return (
    <div className="q2-presence">
      <div className="q2-presence-head"><b>Émargement</b><span className="muted small">{signed.filter(Boolean).length}/{HALF.length} demi-journées signées</span></div>
      <div className="q2-halves">
        {HALF.map((h, k) => (
          <div key={h.label} className={"q2-half" + (signed[k] ? " on" : "")}>
            <span className="q2-half-dot">{signed[k] ? <Glyph.check /> : null}</span>
            <span>{h.label}</span>
            <em>{signed[k] ? new Date(signed[k]!.at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : "à signer"}</em>
          </div>
        ))}
      </div>
      {next >= 0 ? (
        <div className="row"><button type="button" className="btn solid small" onClick={sign}><span>Signer · {HALF[next].label.toLowerCase()}</span><Glyph.sign /></button><a className="link small" href="#emargement">Signer sur la feuille</a></div>
      ) : <span className="muted small">Toutes vos présences sont signées. Merci.</span>}
      {mine.length > signed.filter(Boolean).length && <span className="muted small">{mine.length} signature{mine.length > 1 ? "s" : ""} enregistrée{mine.length > 1 ? "s" : ""} à votre nom au total.</span>}
    </div>
  );
}

function Progression() {
  const prog = useProgress();
  const { signed } = useMySignatures();
  const d1 = QUIZ_BANK.filter((q) => q.day === 1), d2 = QUIZ_BANK.filter((q) => q.day === 2);
  const rows: [string, number, number, string][] = [
    ["Présence", signed.filter(Boolean).length, HALF.length, "#participant"],
    ["Quiz du jour 1", d1.filter((q) => prog.best[q.id]).length, d1.length, "#participant-quiz"],
    ["Quiz du jour 2", d2.filter((q) => prog.best[q.id]).length, d2.length, "#participant-quiz"],
    ["Badges", BADGES.filter((b) => prog.badges[b.id]).length, BADGES.length, "#quiz"],
  ];
  return (
    <div className="q2-progress">
      <b>Votre progression</b>
      {rows.map(([l, v, m, href], k) => (
        <a key={l} href={href} className="q2-prow">
          <span>{l}</span>
          <div className="q2-best-bar"><motion.i initial={{ scaleX: 0 }} animate={{ scaleX: v / m }} transition={{ duration: 1, delay: 0.2 + k * 0.1, ease }} /></div>
          <em>{v}/{m}</em>
        </a>
      ))}
    </div>
  );
}

function Docs() {
  const { maison } = useStore();
  const m = maison("verlaine");
  const [cert, setCert] = useState(false);
  const docs: Doc[] = [
    { id: "f1", kind: "fiche", title: "Les grandes Maisons", ref: "Fiche mémo · jour 1", date: "", state: "disponible" },
    { id: "f2", kind: "fiche", title: "Les sacs icônes", ref: "Fiche mémo · jour 2", date: "", state: "disponible" },
    { id: "c1", kind: "certificat", title: "Certificat Culture Luxe", ref: "Camille Martin · 2027", date: "", state: "disponible" },
  ];
  return (
    <div className="p-stack p-docs">
      <div className="p-hello"><div className="eyebrow">À garder</div><h1 className="p-h1"><Lettrine>Vos</Lettrine> documents</h1></div>
      <div className="p-covers">
        {docs.map((d) => <DocCover key={d.id} doc={d} maison={m} small onClick={() => d.kind === "certificat" && setCert(true)} />)}
      </div>
      <div className="p-note"><Book play={false} /><div><b>Fiches mémo</b><span>L'essentiel de chaque journée, à relire avant un rendez-vous client.</span></div></div>
      <Modal open={cert} onClose={() => setCert(false)} label="Certificat">
        <div className="certificate">
          <div className="cert-laurel"><Laurel /></div>
          <Wordmark width={110} />
          <div className="eyebrow">Certificat de réussite</div>
          <div className="cert-name"><span className="L">C</span>amille Martin</div>
          <p>a suivi avec distinction le programme <b>Culture Luxe</b>, les 21 et 22 janvier 2027, à Paris.</p>
          <div className="cert-foot">
            <div><span className="cert-sign">Pauline</span><span className="muted">Fondatrice, Socrate Institute</span></div>
            <Seal size={96} spin />
            <div><MaisonMark maison={m} size="sm" /><span className="muted">pour la Maison</span></div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
