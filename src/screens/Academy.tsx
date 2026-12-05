import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { Wordmark } from "../components/Brand";
import { Glyph } from "../components/Illus";
import { ease } from "../components/UI";
import { Picto, type PictoName } from "../design";
import { Lecteur } from "./Elearning";
import { AcademyEmblem } from "../academy/kit";
import { AcademyProvider } from "../academy/state";
import { Carnet, Certificat, Dashboard, Evaluations, LessonView, ParcoursView, useLearner } from "../academy/Campus";
import { Carriere, Coaching, FichesMetiers, Masterclasses, Promo, type CarTab } from "../academy/Suivi";
import { Candidature, Confirmation, Financement, Orientation } from "../academy/Tunnel";
import { VoiePage, Vitrine } from "../academy/Vitrine";
import { lessonById } from "../academy/curriculum";
import { parcoursById } from "../academy/school";
import { markDay, pctOf, useSchool, type LearnerId } from "../academy/school-store";
import { useStore } from "../lib/store";
import "../styles/elearning.css";
import "../styles/academy.css";
import Studio from "../academy/studio/Studio";

/* ==========================================================================
   Socrate Academy · l'école en ligne des codes du luxe (B2C)
   Vitrine     #academy, #academy-talents, #academy-reconversion
   Admission   #academy-orientation, #academy-candidature, #academy-financement, #academy-confirmation
   Apprenant   #academy-campus, #academy-parcours, #academy-lecon-<id>, #academy-elegance,
               #academy-evaluations, #academy-carnet, #academy-certificat
   Studio      #academy-studio, #academy-studio-podcast, #academy-studio-fabrique (leçon narrée)
   Suivi       #academy-masterclasses, #academy-coaching, #academy-cv | lettre | entretien,
               #academy-metiers, #academy-promo
   Côté Socrate : AcademyAdminPanel (src/academy/admin.tsx).
   L'espace stagiaire interne (#stagiaire) est un autre espace.
   ========================================================================== */

const PUBLIC = ["", "talents", "reconversion", "orientation", "candidature", "financement", "confirmation"];
const LEGACY: Record<string, string> = { conseils: "parcours", culture: "parcours", revue: "parcours", glossaire: "parcours", mentorat: "coaching", evenements: "masterclasses", certificats: "certificat", carriere: "cv" };
const INTERNAL = ["bible", "charte", "statut", "onboarding"];

type NavItem = { id: string; t: string; picto: PictoName };
const NAV: { g: string; items: NavItem[] }[] = [
  { g: "Apprendre", items: [{ id: "campus", t: "Tableau de bord", picto: "graphe" }, { id: "parcours", t: "Mon parcours", picto: "formation" }, { id: "evaluations", t: "Évaluations", picto: "sceau" }, { id: "carnet", t: "Mon carnet", picto: "plume" }, { id: "certificat", t: "Certificat", picto: "certificat" }] },
  { g: "Accompagnement", items: [{ id: "masterclasses", t: "Masterclasses", picto: "live" }, { id: "coaching", t: "Coaching", picto: "bulle" }, { id: "cv", t: "Carrière", picto: "enveloppe" }, { id: "metiers", t: "Fiches métiers", picto: "boussole" }, { id: "promo", t: "Ma promotion", picto: "laurier" }] },
];

export default function Academy({ tab = "" }: { tab?: string }) {
  return <AcademyProvider><Router tab={tab} /></AcademyProvider>;
}

function Router({ tab }: { tab: string }) {
  useEffect(() => {
    if (INTERNAL.includes(tab)) location.replace(tab === "bible" || tab === "charte" ? "#stagiaire-" + tab : "#stagiaire");
    else if (LEGACY[tab]) location.replace("#academy-" + LEGACY[tab]);
  }, [tab]);
  if (tab === "elegance") return <EleganceRoute />;
  if (tab === "studio" || tab.startsWith("studio-")) return <Studio tab={tab.slice(7)} />;
  if (PUBLIC.includes(tab)) return (
    <PublicFrame tab={tab}>
      {tab === "" && <Vitrine />}
      {(tab === "talents" || tab === "reconversion") && <VoiePage key={tab} voie={tab} />}
      {tab === "orientation" && <Orientation />}
      {tab === "candidature" && <Candidature />}
      {tab === "financement" && <Financement />}
      {tab === "confirmation" && <Confirmation />}
    </PublicFrame>
  );
  return <CampusFrame tab={LEGACY[tab] ?? tab} />;
}

/* ---------- Le cadre public ---------- */

function PublicFrame({ tab, children }: { tab: string; children: ReactNode }) {
  const links = [{ id: "", t: "L'école" }, { id: "talents", t: "Talents" }, { id: "reconversion", t: "Reconversion · CPF" }, { id: "orientation", t: "Orientation" }, { id: "financement", t: "Financement" }];
  return (
    <div className="sa-app">
      <header className="sa-top">
        <a href="#academy" className="sa-brand" aria-label="Socrate Academy, accueil"><AcademyEmblem size={38} play={false} /><span><span className="L">S</span>ocrate Academy</span></a>
        <nav className="sa-top-nav" aria-label="Socrate Academy">{links.map((l) => <a key={l.id} href={"#academy" + (l.id ? "-" + l.id : "")} className={tab === l.id ? "on" : ""} aria-current={tab === l.id ? "page" : undefined}>{l.t}</a>)}</nav>
        <div className="sa-top-r"><a className="link sa-hide-s" href="#academy-campus">Espace apprenant</a><a className="btn sa-top-cta" href="#academy-candidature">Candidater</a></div>
      </header>
      <AnimatePresence mode="wait">
        <motion.main key={tab} className="sa-public" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease }}>{children}</motion.main>
      </AnimatePresence>
      <footer className="sa-foot">
        <Wordmark width={104} />
        <span className="muted small">Socrate Academy est l'école en ligne de Socrate Institute. Démonstration : organisme, intervenants, prix et codes de certification fictifs.</span>
        <a className="link" href="#">Toute la plateforme</a>
      </footer>
    </div>
  );
}

/* ---------- Le cadre de l'espace apprenant ---------- */

function Persona() {
  const [s, set] = useSchool();
  const { notify } = useStore();
  const ids: LearnerId[] = ["ines", "karim", ...(s.learners.moi ? ["moi" as const] : [])];
  return (
    <div className="sa-persona" role="group" aria-label="Voir l'espace comme">
      <span className="eyebrow">Voir comme</span>
      <div className="sa-persona-in">
        {ids.map((id) => { const l = s.learners[id]!; const on = s.viewer === id; return (
          <button key={id} type="button" className={on ? "on" : ""} aria-pressed={on} onClick={() => { set((x) => ({ ...x, viewer: id })); notify(`Vous voyez l'espace de ${l.first}.`); }}>
            {on && <motion.span layoutId="sa-persona-pill" className="sa-persona-pill" transition={{ duration: 0.5, ease }} />}
            <span className="sa-persona-t"><b>{id === "moi" ? `Vous · ${l.first}` : l.first}</b><small>{id === "ines" ? "étudiante" : id === "karim" ? "en reconversion" : "candidature"}</small></span>
          </button>); })}
      </div>
    </div>
  );
}

function CampusFrame({ tab }: { tab: string }) {
  const { learner, pr } = useLearner();
  const p = parcoursById(learner.parcours);
  const pct = pctOf(pr, p.id);
  const lesson = tab.startsWith("lecon-") ? tab.slice(6) : "";
  const cur = lesson ? "parcours" : tab;
  const [menu, setMenu] = useState(false);
  useEffect(() => setMenu(false), [tab]);
  return (
    <div className="sa-app sa-campus">
      <header className="sa-top">
        <a href="#academy" className="sa-brand" aria-label="Vitrine de la Socrate Academy"><AcademyEmblem size={38} play={false} /><span><span className="L">S</span>ocrate Academy</span></a>
        <Persona />
        <button type="button" className="sa-menu-b" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>{menu ? "Fermer" : "Menu"}</button>
      </header>
      <div className="sa-body">
        <nav className={"sa-side" + (menu ? " open" : "")} aria-label="Espace apprenant">
          <div className="sa-me">
            <span className="avatar dark">{learner.first[0]}{learner.last[0]}</span>
            <span><b>{learner.first} {learner.last}</b><span className="muted small">{learner.line}</span></span>
          </div>
          <div className="sa-me-prog"><span className="small">{p.title}</span><span className="sa-me-bar"><motion.i animate={{ scaleX: pct / 100 }} transition={{ duration: 1, ease }} /></span><span className="muted small">{pct} %</span></div>
          {NAV.map((g) => (
            <div key={g.g} className="sa-side-g">
              <span className="sa-side-gt">{g.g}</span>
              {g.items.map((x) => { const on = cur === x.id || (x.id === "cv" && (cur === "lettre" || cur === "entretien")); return (
                <a key={x.id} href={"#academy-" + x.id} className={on ? "on" : ""} aria-current={on ? "page" : undefined}>
                  {on && <motion.span layoutId="sa-side-pill" className="sa-side-pill" transition={{ duration: 0.5, ease }} />}
                  <Picto name={x.picto} size={20} /><span>{x.t}</span>
                </a>); })}
            </div>
          ))}
          <a className="sa-side-back" href="#academy"><Glyph.back />La vitrine de l'école</a>
        </nav>
        <main className="sa-main">
          <AnimatePresence mode="wait">
            <motion.div key={tab + learner.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease }}>
              {(cur === "campus" || !["parcours", "evaluations", "carnet", "certificat", "masterclasses", "coaching", "cv", "lettre", "entretien", "metiers", "promo"].includes(cur)) && <Dashboard />}
              {cur === "parcours" && (lesson ? <LessonView lid={lesson} /> : <ParcoursView />)}
              {cur === "evaluations" && <Evaluations />}
              {cur === "carnet" && <Carnet />}
              {cur === "certificat" && <Certificat />}
              {cur === "masterclasses" && <Masterclasses />}
              {cur === "coaching" && <Coaching />}
              {(cur === "cv" || cur === "lettre" || cur === "entretien") && <Carriere tab={cur as CarTab} />}
              {cur === "metiers" && <FichesMetiers />}
              {cur === "promo" && <Promo />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

/* ---------- Le module animé « Élégance à la française », intégré au parcours ---------- */

function EleganceRoute() {
  const [s, set] = useSchool();
  const { log } = useStore();
  const id = s.viewer;
  const lid = "etiquette-1";
  const done = (score: number) => {
    set((x) => ({ ...x, progress: { ...x.progress, [id]: markDay({ ...x.progress[id], done: { ...x.progress[id].done, [lid]: x.progress[id].done[lid] ?? Date.now() }, scores: { ...x.progress[id].scores, [lid]: Math.round((score / 8) * 100) } }) } }));
    const l = s.learners[id];
    if (l) log("participant", `Socrate Academy · ${l.first} ${l.last} a validé la leçon « ${lessonById(lid)?.title} »`, "#academy-lecon-" + lid);
  };
  return <Lecteur back={"#academy-lecon-" + lid} backLabel="Mon parcours" onDone={done} />;
}
