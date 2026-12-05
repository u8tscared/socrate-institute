import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import "../styles/hub-home.css";
import { Wordmark } from "./Brand";
import { Glyph } from "./Illus";
import { Avatar, ease } from "./UI";
import { go } from "../lib/router";

export interface NavItem { id: string; label: string; icon: keyof typeof Glyph; badge?: number }

/* Le cadre des espaces Maison et Socrate : barre latérale claire, contenu aéré. */
export function Shell({ space, tab, nav, user, children, top }: {
  space: string; tab: string; nav: NavItem[]; user: { first: string; last?: string; line: string }; children: ReactNode; top?: ReactNode;
}) {
  return (
    <div className="shell">
      <aside className="side">
        <a href="#" className="side-brand" aria-label="Retour au sommaire de la démo"><Wordmark width={118} /></a>
        {top}
        <nav className="side-nav" aria-label="Navigation">
          {nav.map((n) => {
            const Icon = Glyph[n.icon];
            const on = tab === n.id;
            return (
              <a key={n.id} href={"#" + space + (n.id ? "-" + n.id : "")} className={"side-link" + (on ? " on" : "")} aria-current={on ? "page" : undefined}>
                {on && <motion.span layoutId={"side-" + space} className="side-pill" transition={{ duration: 0.6, ease }} />}
                <Icon />
                <span>{n.label}</span>
                {n.badge ? <span className="side-badge">{n.badge}</span> : null}
              </a>
            );
          })}
        </nav>
        <div className="side-user">
          <Avatar first={user.first} last={user.last} />
          <div>
            <b>{user.first} {user.last}</b>
            <span>{user.line}</span>
          </div>
        </div>
      </aside>
      <main className="main">
        <motion.div key={tab} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}>
          {children}
        </motion.div>
      </main>
    </div>
  );
}

export function PageHead({ eyebrow, title, children }: { eyebrow: string; title: ReactNode; children?: ReactNode }) {
  return (
    <header className="page-head">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
      </div>
      {children && <div className="page-actions">{children}</div>}
    </header>
  );
}

/* ---------- Le sommaire de la démo et la visite guidée ----------
   Le sommaire est toujours à portée : un menu qui liste chaque espace.
   La visite « Démo en 5 minutes » enchaîne les écrans clés ; son état vit dans sessionStorage. */

export const SOMMAIRE: { title: string; links: { href: string; label: string }[] }[] = [
  { title: "Socrate", links: [{ href: "#admin", label: "Vue d'ensemble" }, { href: "#admin-proposition", label: "Composer une proposition" }, { href: "#admin-facturation", label: "Devis et factures" }, { href: "#admin-sessions", label: "Trainings et planning" }, { href: "#admin-qualiopi", label: "Qualiopi" }, { href: "#documents", label: "Bibliothèque de documents" }] },
  { title: "Maisons et participants", links: [{ href: "#maison", label: "Espace Maison" }, { href: "#onboarding", label: "Onboarding participant" }, { href: "#participant", label: "Espace participant" }, { href: "#emails", label: "Les e-mails" }] },
  { title: "Équipe et formateurs", links: [{ href: "#stagiaire", label: "Espace équipe (stagiaires, salariés)" }, { href: "#formateur", label: "Espace formateur" }] },
  { title: "Socrate Academy, l'école", links: [{ href: "#academy", label: "La vitrine" }, { href: "#academy-candidature", label: "Candidater" }, { href: "#academy-reconversion", label: "Reconversion (CPF)" }, { href: "#admin-academy", label: "Pilotage de l'Academy" }] },
  { title: "Digital et en direct", links: [{ href: "#academy-reconversion", label: "Formations CPF (Academy)" }, { href: "#parcours", label: "Parcours Culture Luxe" }, { href: "#quiz", label: "Quiz" }, { href: "#pilote", label: "Pilote du live" }, { href: "#salle", label: "Salle de formation" }] },
  { title: "Le réel", links: [{ href: "#cabinet", label: "Espace réel protégé" }, { href: "#langage", label: "Le langage visuel" }] },
];

export const TOUR: { href: string; t: string; say: string; sec: number }[] = [
  { href: "#admin", t: "Le cockpit de Socrate", say: "Toute l'activité en un regard : sessions, propositions, factures à relancer, et le journal de ce que font les Maisons et les participants.", sec: 35 },
  { href: "#admin-proposition", t: "Une proposition en une minute", say: "Choisir une Maison, un programme, un format : la proposition se chiffre et part à la charte.", sec: 35 },
  { href: "#maison", t: "La Maison signe et inscrit", say: "Côté client : le programme, la signature, l'inscription des collaborateurs. Ce que la Maison fait apparaît chez Socrate.", sec: 35 },
  { href: "#participant", t: "Le participant vit la journée", say: "Sur son téléphone : la journée, la présence, le quiz en direct, ses distinctions et son certificat.", sec: 35 },
  { href: "#stagiaire", t: "L'espace de l'équipe Socrate", say: "Stagiaires et salariés : tâches du jour, missions, feuille de temps qui devient une facture, documents RH à signer, Bible du stagiaire.", sec: 30 },
  { href: "#academy", t: "La Socrate Academy", say: "L'école des métiers du luxe : deux voies (Talents et Reconversion CPF), candidature en ligne, espace apprenant, jury blanc et certificat.", sec: 35 },
  { href: "#academy-entretien", t: "Le simulateur d'entretien", say: "Questions tirées au sort, chrono, réponse écrite ou à voix haute, grille d'auto-évaluation et historique.", sec: 30 },
  { href: "#pilote", t: "Le training en direct", say: "Pauline lance un quiz depuis le cockpit : les téléphones des participants sonnent, ils rejoignent d'un tap, les réponses s'affichent en direct.", sec: 40 },
  { href: "#documents", t: "Les documents, pour de vrai", say: "Fiches mémo, livret participant, support projeté, convention, attestation : tout se lit, s'imprime et se partage.", sec: 30 },
  { href: "#academy-reconversion", t: "La reconversion, éligible au CPF", say: "Un parcours certifiant et des formations digitales, achetées sur Mon Compte Formation.", sec: 25 },
  { href: "#admin-qualiopi", t: "Qualiopi sans ressaisie", say: "Émargements, évaluations, preuves : tout est rangé par indicateur, prêt pour l'audit.", sec: 30 },
];
const TKEY = "socrate-tour";
export function startTour() {
  try { sessionStorage.setItem(TKEY, JSON.stringify({ i: 0, at: Date.now() })); } catch {}
  location.hash = TOUR[0].href.slice(1);
}
function readTour(): { i: number; at: number } | null { try { const v = sessionStorage.getItem(TKEY); return v ? JSON.parse(v) : null; } catch { return null; } }

export function DemoBar() {
  const [open, setOpen] = useState(false);
  const [tour, setTour] = useState(readTour);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const on = () => { setOpen(false); setTour(readTour()); };
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  useEffect(() => { if (!tour) return; const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, [tour]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [open]);
  const move = (d: number) => {
    if (!tour) return;
    const i = tour.i + d;
    if (i < 0) return;
    if (i >= TOUR.length) { stop(); go(""); return; }
    const v = { ...tour, i };
    try { sessionStorage.setItem(TKEY, JSON.stringify(v)); } catch {}
    setTour(v);
    location.hash = TOUR[i].href.slice(1);
  };
  const stop = () => { try { sessionStorage.removeItem(TKEY); } catch {} setTour(null); };
  const step = tour ? TOUR[tour.i] : null;
  const el = tour ? Math.floor((now - tour.at) / 1000) : 0;
  const here = location.hash || "#";
  return (
    <>
      <div className="demobar">
        <span>Démo Socrate · données fictives</span>
        <button type="button" className="demobar-home" onClick={() => go("")} aria-label="Accueil de la plateforme">Accueil</button>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="true">Sommaire</button>
      </div>
      <AnimatePresence>
        {open && (
          <>
            <motion.div className="sm-veil" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.nav className="sm-menu" aria-label="Sommaire de la démo" initial={{ opacity: 0, y: -12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.45, ease }}>
              <div className="sm-head"><Wordmark width={96} /><button type="button" className="link" onClick={() => { setOpen(false); startTour(); setTour(readTour()); }}>Démo en 5 minutes</button></div>
              <div className="sm-cols">
                {SOMMAIRE.map((g) => (
                  <div key={g.title} className="sm-col">
                    <span className="sm-t">{g.title}</span>
                    {g.links.map((l) => <a key={l.href} href={l.href} className={here === l.href ? "on" : ""}>{l.label}</a>)}
                  </div>
                ))}
              </div>
              <a href="#academy" className="sm-academy"><span className="L">S</span><span>ocrate Academy</span><small>École des métiers du luxe, candidature, CPF</small></a>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {tour && step && (
          <motion.aside className="tour" aria-label="Visite guidée" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} transition={{ duration: 0.6, ease }}>
            <div className="tour-top">
              <span className="tour-k">Démo en 5 minutes · {tour.i + 1}/{TOUR.length}</span>
              <span className={"tour-clock" + (el > 300 ? " late" : "")}>{Math.floor(el / 60)}:{String(el % 60).padStart(2, "0")} / 5:00</span>
            </div>
            <div className="tour-dots">{TOUR.map((_, k) => <i key={k} className={k < tour.i ? "done" : k === tour.i ? "now" : ""} />)}</div>
            <AnimatePresence mode="wait">
              <motion.div key={tour.i} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.4, ease }}>
                <b className="tour-t">{step.t}</b>
                <p className="tour-say">{step.say}</p>
              </motion.div>
            </AnimatePresence>
            <div className="tour-act">
              <button type="button" className="link" onClick={stop}>Quitter</button>
              <span>
                <button type="button" className="tour-btn ghost" disabled={tour.i === 0} onClick={() => move(-1)} aria-label="Écran précédent"><Glyph.back /></button>
                <button type="button" className="tour-btn" onClick={() => move(1)}>{tour.i === TOUR.length - 1 ? "Terminer" : "Écran suivant"}<Glyph.arrow /></button>
              </span>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
