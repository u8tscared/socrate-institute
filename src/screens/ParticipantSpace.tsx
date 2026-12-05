import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Wordmark } from "../components/Brand";
import { ease } from "../components/UI";
import { ArchReveal, Picto, type PictoName } from "../design";
import { useProgress } from "../lib/quiz2";
import { ME } from "../participant/data";
import { profilePct, todos } from "../participant/derive";
import { Quiz, Ranking, Today } from "../participant/legacy";
import { dayKey, setP, useP } from "../participant/state";
import { Portrait, useT } from "../participant/ui";
import Home from "../participant/Home";
import Profile from "../participant/Profile";
import Journey from "../participant/Journey";
import Records from "../participant/Records";
import Distinctions from "../participant/Distinctions";
import Library from "../participant/Library";
import Messages from "../participant/Messages";
import Agenda from "../participant/Agenda";
import Evaluations from "../participant/Evaluations";
import { Notifications, Preferences } from "../participant/Settings";
import "../participant/participant.css";

/* Espace participant : un vrai compagnon de formation, avant, pendant et après.
   Ordinateur : barre latérale par grandes rubriques. Téléphone : barre d'onglets en bas
   et un tiroir « Plus » qui ouvre tout le reste. */

type Item = { id: string; label: string; icon: PictoName; badge?: number };

export default function ParticipantSpace({ tab }: { tab: string }) {
  const st = useP();
  const prog = useProgress();
  const t = useT();
  const [more, setMore] = useState(false);
  const root = tab.split("-")[0];

  // Série de jours : la visite du jour est comptée une fois.
  useEffect(() => {
    const k = dayKey();
    if (!st.visits.includes(k)) setP((p) => ({ ...p, visits: [...p.visits, k].slice(-120) }));
  }, []);
  useEffect(() => setMore(false), [tab]);
  useEffect(() => { document.documentElement.lang = st.prefs.lang; return () => { document.documentElement.lang = "fr"; }; }, [st.prefs.lang]);

  const unread = st.notifs.filter((n) => !n.read).length;
  const unreadMsg = Object.entries(st.threads).reduce((a, [id, th]) => a + Math.max(0, th.filter((m) => m.from === "them").length - (st.pos["seen-" + id] ?? 0)), 0);
  const left = todos(st, prog).filter((x) => !x.done).length;

  const groups: { title: string; items: Item[] }[] = [
    { title: t("Votre espace"), items: [
      { id: "", label: t("Accueil"), icon: "maison", badge: left || undefined },
      { id: "jour", label: t("Jour J"), icon: "live" },
      { id: "parcours", label: t("Mon parcours"), icon: "boussole" },
      { id: "agenda", label: t("Agenda"), icon: "agenda" },
    ] },
    { title: t("Apprendre"), items: [
      { id: "quiz", label: t("Quiz"), icon: "quiz" },
      { id: "bibliotheque", label: t("Bibliothèque"), icon: "podcast" },
      { id: "classement", label: t("Distinctions"), icon: "laurier" },
    ] },
    { title: t("Mon dossier"), items: [
      { id: "documents", label: t("Formations et certificats"), icon: "certificat" },
      { id: "evaluations", label: t("Évaluations"), icon: "etoile", badge: st.evals.storytelling?.froid ? undefined : 1 },
      { id: "profil", label: t("Passeport Luxe"), icon: "participant" },
    ] },
    { title: t("Échanger"), items: [
      { id: "messages", label: t("Messagerie"), icon: "bulle", badge: unreadMsg || undefined },
      { id: "notifications", label: t("Notifications"), icon: "enveloppe", badge: unread || undefined },
      { id: "preferences", label: t("Préférences"), icon: "cle" },
    ] },
  ];
  const bottom: Item[] = [
    { id: "", label: t("Accueil"), icon: "maison" },
    { id: "parcours", label: t("Mon parcours"), icon: "boussole" },
    { id: "quiz", label: t("Quiz"), icon: "quiz" },
    { id: "messages", label: t("Messagerie"), icon: "bulle" },
  ];
  const href = (id: string) => "#participant" + (id ? "-" + id : "");
  const inMore = !bottom.some((b) => b.id === root);

  return (
    <div className="pp">
      <aside className="pp-side">
        <div className="pp-side-top">
          <a href="#" aria-label="Sommaire de la démo"><Wordmark width={112} /></a>
          <a href="#participant-notifications" className="pp-bell" aria-label={`Notifications, ${unread} non lues`}>
            <Picto name="enveloppe" size={20} />{unread > 0 && <motion.i key={unread} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.5, ease }}>{unread}</motion.i>}
          </a>
        </div>
        <nav className="pp-nav" aria-label="Navigation participant">
          {groups.map((g) => (
            <div key={g.title} className="pp-nav-group">
              <span className="pp-nav-title">{g.title}</span>
              {g.items.map((n) => {
                const on = root === n.id;
                return (
                  <a key={n.id} href={href(n.id)} className={"pp-link" + (on ? " on" : "")} aria-current={on ? "page" : undefined}>
                    {on && <motion.span layoutId="pp-pill" className="pp-pill" transition={{ duration: 0.6, ease }} />}
                    <Picto name={n.icon} size={20} flat={!on} />
                    <span>{n.label}</span>
                    {n.badge ? <em>{n.badge}</em> : null}
                  </a>
                );
              })}
            </div>
          ))}
          <div className="pp-nav-group pp-out">
            <span className="pp-nav-title">Socrate</span>
            <a href="#academy" className="pp-link"><Picto name="academy" size={20} flat /><span>Socrate Academy</span><b aria-hidden="true">↗</b></a>
            <a href="#digital" className="pp-link"><Picto name="formation" size={20} flat /><span>Trainings digitaux</span><b aria-hidden="true">↗</b></a>
          </div>
        </nav>
        <a href="#participant-profil" className="pp-side-me">
          <Portrait size={42} ring />
          <span><b>{ME.first} {ME.last}</b><span>Passeport complété à {Math.round(profilePct(st.profile) * 100)} %</span></span>
        </a>
      </aside>

      <header className="pp-mtop">
        <a href="#" aria-label="Sommaire de la démo"><Wordmark width={96} /></a>
        <div>
          <a href="#participant-notifications" className="pp-bell" aria-label={`Notifications, ${unread} non lues`}>
            <Picto name="enveloppe" size={20} />{unread > 0 && <i>{unread}</i>}
          </a>
          <a href="#participant-profil" aria-label="Mon Passeport Luxe"><Portrait size={36} /></a>
        </div>
      </header>

      <main className="pp-main">
        <ArchReveal k={root || "accueil"}>
          {root === "" && <Home />}
          {root === "jour" && <div className="pp-jour"><div className="pp-jour-flag"><Picto name="live" size={18} /> Aperçu du jour J · ce que vous verrez le 21 janvier</div><Today /></div>}
          {root === "parcours" && <Journey sub={tab.split("-")[1] ?? ""} />}
          {root === "agenda" && <Agenda />}
          {root === "quiz" && <Quiz />}
          {root === "bibliotheque" && <Library />}
          {root === "classement" && <Distinctions ranking={<Ranking />} />}
          {root === "documents" && <Records />}
          {root === "evaluations" && <Evaluations />}
          {root === "profil" && <Profile />}
          {root === "messages" && <Messages />}
          {root === "notifications" && <Notifications />}
          {root === "preferences" && <Preferences />}
        </ArchReveal>
      </main>

      <nav className="pp-tabbar" aria-label="Navigation principale">
        {bottom.map((n) => {
          const on = root === n.id && !more;
          return (
            <a key={n.id} href={href(n.id)} className={"pp-tb" + (on ? " on" : "")} aria-current={on ? "page" : undefined}>
              {on && <motion.span layoutId="pp-tb" className="pp-tb-pill" transition={{ duration: 0.5, ease }} />}
              <Picto name={n.icon} size={22} flat={!on} /><span>{n.label}</span>
            </a>
          );
        })}
        <button type="button" className={"pp-tb" + ((inMore || more) ? " on" : "")} aria-expanded={more} onClick={() => setMore((m) => !m)}>
          {(inMore || more) && <motion.span layoutId="pp-tb" className="pp-tb-pill" transition={{ duration: 0.5, ease }} />}
          <span className="pp-tb-dots" aria-hidden="true"><i /><i /><i /></span><span>{t("Plus")}</span>
          {unread > 0 && !more && <em>{unread}</em>}
        </button>
      </nav>

      <AnimatePresence>
        {more && (
          <>
            <motion.div className="pp-sheet-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMore(false)} />
            <motion.div className="pp-sheet" role="dialog" aria-label="Toutes les rubriques" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ duration: 0.55, ease }}>
              <span className="pp-sheet-grip" />
              {groups.map((g, gi) => (
                <div key={g.title} className="pp-sheet-group">
                  <span className="pp-nav-title">{g.title}</span>
                  <div className="pp-sheet-grid">
                    {g.items.map((n, k) => (
                      <motion.a key={n.id} href={href(n.id)} className={"pp-sheet-item" + (root === n.id ? " on" : "")} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + gi * 0.05 + k * 0.03, duration: 0.5, ease }}>
                        <Picto name={n.icon} size={26} /><span>{n.label}</span>{n.badge ? <em>{n.badge}</em> : null}
                      </motion.a>
                    ))}
                  </div>
                </div>
              ))}
              <div className="pp-sheet-out">
                <a href="#academy" className="pp-sheet-item wide"><Picto name="academy" size={26} /><span>Socrate Academy</span></a>
                <a href="#digital" className="pp-sheet-item wide"><Picto name="formation" size={26} /><span>Trainings digitaux</span></a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
