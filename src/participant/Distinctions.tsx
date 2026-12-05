import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { BadgeMark } from "../components/Quiz2Kit";
import { ease } from "../components/UI";
import { Couronne, Filet, Picto } from "../design";
import { QUIZ_BANK } from "../lib/content";
import { BADGES, useProgress, type Badge } from "../lib/quiz2";
import { COLLEAGUES, LIBRARY } from "./data";
import { profilePct, todos } from "./derive";
import { setP, streakOf, uid, useAct, useP, type Challenge } from "./state";
import { PHead, Panel, fmtDate } from "./ui";

/* Badges des quiz, distinctions de l'espace, classement (écran d'origine) et défis entre collègues. */

export default function Distinctions({ ranking }: { ranking: ReactNode }) {
  const st = useP();
  const prog = useProgress();
  const act = useAct();
  const [view, setView] = useState<"badges" | "classement" | "defis">("badges");
  const readN = Object.keys(st.read).filter((k) => LIBRARY.some((l) => l.id === k)).length;
  const extra: (Badge & { on: boolean })[] = [
    { id: "passeport", label: "Passeport complet", desc: "Passeport Luxe rempli à 88 % ou plus.", letter: "P", on: profilePct(st.profile) >= 0.88 },
    { id: "prete", label: "Bien préparée", desc: "Toutes les étapes « avant » accomplies.", letter: "B", on: todos(st, prog).filter((x) => x.phase === "avant").every((x) => x.done) },
    { id: "lectrice", label: "Lectrice assidue", desc: "Trois contenus de la bibliothèque lus, vus ou écoutés.", letter: "L", on: readN >= 3 },
    { id: "fidele", label: "Fidèle", desc: "Cinq jours d'affilée dans l'espace.", letter: "F", on: streakOf(st.visits) >= 5 },
    { id: "voix", label: "Voix de la promo", desc: "Donner son avis à chaud et à froid.", letter: "V", on: Object.values(st.evals).some((e) => e.chaud && e.froid) },
    { id: "cap", label: "Cap fixé", desc: "Trois actions dans le plan 30 / 60 / 90.", letter: "C", on: st.plan.length >= 3 },
    { id: "duel", label: "Esprit d'équipe", desc: "Remporter un défi contre une ou un collègue.", letter: "D", on: st.challenges.some((c) => c.status === "gagne") },
    { id: "plume", label: "Carnet tenu", desc: "Trois notes dans votre carnet.", letter: "N", on: st.notes.length >= 3 },
  ];
  const all = [...BADGES.map((b) => ({ ...b, on: !!prog.badges[b.id] })), ...extra];
  const won = all.filter((b) => b.on).length;

  // Défis : résolus dès que le quiz a été joué après le lancement du défi.
  useEffect(() => {
    const pend = st.challenges.filter((c) => c.status === "envoye" && prog.best[c.quiz] && prog.best[c.quiz].at > c.at);
    if (!pend.length) return;
    pend.forEach((c) => {
      const mine = prog.best[c.quiz].points;
      const status: Challenge["status"] = mine > c.theirs ? "gagne" : mine < c.theirs ? "perdu" : "egalite";
      const who = COLLEAGUES.find((x) => x.id === c.colleague)?.name ?? "";
      act({ change: (p) => ({ ...p, challenges: p.challenges.map((x) => (x.id === c.id ? { ...x, mine, status } : x)) }),
        log: `Défi quiz : Camille M. ${status === "gagne" ? "l'emporte sur" : status === "perdu" ? "s'incline face à" : "fait égalité avec"} ${who} (${mine} contre ${c.theirs})`, href: "#participant-classement",
        notif: { title: status === "gagne" ? "Défi remporté" : "Défi terminé", text: `${who} · ${mine} contre ${c.theirs} points`, href: "#participant-classement", kind: "badge" } });
    });
  }, [prog, st.challenges]);

  return (
    <div className="pp-page">
      <PHead eyebrow={`${won} distinctions sur ${all.length}`} title="Distinctions" lead="Les badges des quiz, les distinctions de votre parcours, le podium et les défis lancés à vos collègues." />
      <div className="pp-subtabs" role="tablist">
        {([["badges", "Badges"], ["classement", "Classement"], ["defis", "Défis"]] as const).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={view === k} className={view === k ? "on" : ""} onClick={() => setView(k)}>
            {view === k && <motion.span layoutId="pp-sub" className="pp-subpill" transition={{ duration: 0.5, ease }} />}<span>{l}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={view} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.5, ease }}>
          {view === "badges" && (
            <div className="pp-stack">
              <div className="pp-crown"><Couronne size={170}><b className="pp-crown-n">{won}</b><span className="muted small">sur {all.length}</span></Couronne></div>
              <Panel title="Badges des quiz" aside={<a href="#quiz" className="link small">Jouer</a>}>
                <div className="pp-badges">{BADGES.map((b, k) => <div key={b.id} className={"pp-badge" + (prog.badges[b.id] ? " on" : "")}><BadgeMark badge={b} on={!!prog.badges[b.id]} size={64} delay={k * 0.05} /><b>{b.label}</b><span>{prog.badges[b.id] ? fmtDate(prog.badges[b.id], { day: "numeric", month: "short" }) : b.desc}</span></div>)}</div>
              </Panel>
              <Panel title="Distinctions du parcours">
                <div className="pp-badges">{extra.map((b, k) => <div key={b.id} className={"pp-badge" + (b.on ? " on" : "")}><BadgeMark badge={b} on={b.on} size={64} delay={k * 0.05} /><b>{b.label}</b><span>{b.desc}</span></div>)}</div>
              </Panel>
            </div>
          )}
          {view === "classement" && <div className="pp-legacy">{ranking}</div>}
          {view === "defis" && <Defis />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Defis() {
  const st = useP();
  const act = useAct();
  const prog = useProgress();
  const [who, setWho] = useState(COLLEAGUES[1].id);
  const [quiz, setQuiz] = useState(QUIZ_BANK[0].id);
  const launch = () => {
    const c = COLLEAGUES.find((x) => x.id === who)!;
    const q = QUIZ_BANK.find((x) => x.id === quiz)!;
    const max = q.questions.length * 100;
    const theirs = Math.round(max * Math.min(0.97, c.skill + (Math.random() - 0.5) * 0.16) / 10) * 10;
    const ch: Challenge = { id: uid("ch"), colleague: who, quiz, at: Date.now(), theirs, status: "envoye", dir: "lance" };
    act({ change: (p) => ({ ...p, challenges: [ch, ...p.challenges] }), log: `Camille M. a lancé un défi à ${c.name} sur « ${q.title} »`, href: "#participant-classement", toast: `Défi envoyé à ${c.name}` });
  };
  const cancel = (id: string) => setP((p) => ({ ...p, challenges: p.challenges.filter((c) => c.id !== id) }));
  return (
    <div className="pp-defis">
      <Panel title="Lancer un défi" className="pp-defi-new">
        <p className="muted small">Choisissez une ou un collègue et un quiz. Son score est déjà enregistré : à vous de le battre.</p>
        <div className="pp-defi-who">
          {COLLEAGUES.map((c) => (
            <button key={c.id} type="button" className={who === c.id ? "on" : ""} aria-pressed={who === c.id} onClick={() => setWho(c.id)}>
              <span className="avatar">{c.name.split(" ").map((x) => x[0]).join("")}</span><b>{c.name}</b><span>{c.boutique}</span>
            </button>
          ))}
        </div>
        <label className="pp-input"><span>Quiz</span><select value={quiz} onChange={(e) => setQuiz(e.target.value)}>{QUIZ_BANK.map((q) => <option key={q.id} value={q.id}>{q.title} · {q.level}</option>)}</select></label>
        <button type="button" className="btn solid small" onClick={launch}><span>Envoyer le défi</span><Picto name="fleche" size={16} /></button>
      </Panel>
      <Panel title="Mes défis">
        {st.challenges.length === 0 && <p className="muted small">Aucun défi pour l'instant.</p>}
        <ul className="pp-defi-list">
          <AnimatePresence initial={false}>
            {st.challenges.map((c) => {
              const col = COLLEAGUES.find((x) => x.id === c.colleague);
              const q = QUIZ_BANK.find((x) => x.id === c.quiz);
              return (
                <motion.li key={c.id} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.45, ease }} className={c.status}>
                  <div className="pp-defi-vs">
                    <span className="avatar dark">CM</span><i>{c.mine ?? "?"}</i><em>contre</em><i>{c.theirs}</i><span className="avatar">{col?.name.split(" ").map((x) => x[0]).join("")}</span>
                  </div>
                  <div className="pp-defi-txt">
                    <b>{c.dir === "recu" ? `${col?.name} vous défie` : `Vous défiez ${col?.name}`}</b>
                    <span className="muted small">{q?.title} · {fmtDate(c.at, { day: "numeric", month: "short" })}</span>
                  </div>
                  {c.status === "envoye" ? (
                    <div className="row" style={{ gap: 8 }}>
                      <a href={"#quiz-" + c.quiz} className="btn solid small"><span>Relever</span></a>
                      {c.dir === "lance" && <button type="button" className="pp-x" aria-label="Annuler le défi" onClick={() => cancel(c.id)}>×</button>}
                    </div>
                  ) : <span className={"tag " + (c.status === "gagne" ? "ok" : c.status === "perdu" ? "neutral" : "wait")}>{c.status === "gagne" ? "Remporté" : c.status === "perdu" ? "Perdu" : "Égalité"}</span>}
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
        {prog.runs.length === 0 && <p className="muted small">Le score retenu est votre meilleure partie complète, jouée après le lancement du défi.</p>}
      </Panel>
      <Filet kind="perles" className="pp-filet" />
    </div>
  );
}
