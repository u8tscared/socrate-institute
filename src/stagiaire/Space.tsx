import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Wordmark } from "../components/Brand";
import { Avatar, ease } from "../components/UI";
import { ArchReveal, Picto, type PictoName } from "../design";
import { useStore } from "../lib/store";
import { HR_DOCS, STATUT_LABEL, TEAM, fullName, type Member } from "./data";
import { EquipeProvider, useMember, useMessages } from "./state";
import Today from "./Today";
import Projects from "./Projects";
import Temps from "./Temps";
import RH from "./RH";
import { BibleView, OnboardingView } from "./Bible";
import Charte from "./Charte";
import Outils from "./Outils";
import Suivi from "./Suivi";
import Messages from "./Messages";
import "./stagiaire.css";

/* #stagiaire : l'espace de travail interne d'un membre de l'équipe Socrate
   (stagiaire, alternant, freelance, salarié). Tout est fictif et gardé dans le navigateur. */

type Item = { id: string; label: string; icon: PictoName };
const GROUPS: { title: string; items: Item[] }[] = [
  { title: "Ma journée", items: [{ id: "", label: "Aujourd'hui", icon: "agenda" }, { id: "missions", label: "Missions et rétroplanning", icon: "epingle" }, { id: "messages", label: "Messagerie d'équipe", icon: "bulle" }] },
  { title: "Administratif", items: [{ id: "temps", label: "Temps et facture", icon: "sablier" }, { id: "documents", label: "Documents et demandes", icon: "sceau" }] },
  { title: "Apprendre la maison", items: [{ id: "onboarding", label: "Mon premier mois", icon: "cle" }, { id: "bible", label: "Bible du stagiaire", icon: "plume" }, { id: "charte", label: "Charte et atelier PPT", icon: "colonne" }] },
  { title: "Ressources", items: [{ id: "outils", label: "Boîte à outils", icon: "malle" }, { id: "suivi", label: "Entretiens de suivi", icon: "comite" }] },
];
const BOTTOM: Item[] = [{ id: "", label: "Aujourd'hui", icon: "agenda" }, { id: "missions", label: "Missions", icon: "epingle" }, { id: "temps", label: "Temps", icon: "sablier" }, { id: "messages", label: "Messages", icon: "bulle" }];
const WHO = "socrate-equipe-voir";

export default function StagiaireSpace({ tab }: { tab: string }) {
  return <EquipeProvider><Inner tab={tab} /></EquipeProvider>;
}

function Inner({ tab: raw }: { tab: string }) {
  const tab = raw === "factures" ? "temps" : raw;
  const [who, setWho] = useState<string>(() => { try { return localStorage.getItem(WHO) || "jb"; } catch { return "jb"; } });
  useEffect(() => { try { localStorage.setItem(WHO, who); } catch {} }, [who]);
  const me = TEAM.find((t) => t.id === who) ?? TEAM[0];
  const [m] = useMember(me.id);
  const { msgs, read } = useMessages();
  const [more, setMore] = useState(false);
  useEffect(() => { setMore(false); }, [tab]);
  const toSign = HR_DOCS.filter((d) => (!d.for || d.for.includes(me.statut)) && !m.signed[d.id]).length;
  const unread = msgs.filter((x) => x.from !== me.id && x.at > (read[me.id + ":" + x.ch] ?? 0) && (!x.ch.startsWith("dm-") || x.ch === "dm-" + me.id)).length;
  const badge = (id: string) => (id === "documents" ? toSign : id === "messages" ? unread : 0);
  const href = (id: string) => "#stagiaire" + (id ? "-" + id : "");
  const inMore = !BOTTOM.some((b) => b.id === tab);
  const switcher = (
    <div className="st-switch">
      <label htmlFor="st-who">Voir comme</label>
      <select id="st-who" value={me.id} onChange={(e) => setWho(e.target.value)}>
        {TEAM.map((t) => <option key={t.id} value={t.id}>{fullName(t)} · {t.statut === "auto" ? "freelance" : t.statut === "stage" ? "stagiaire" : t.statut === "alternance" ? "alternante" : t.statut.toUpperCase()}</option>)}
      </select>
    </div>
  );

  return (
    <div className="st-space">
      <aside className="st-side">
        <a href="#" className="st-brand" aria-label="Retour au sommaire de la démo"><Wordmark width={112} /><span>Espace équipe</span></a>
        {switcher}
        <nav className="st-nav" aria-label="Navigation de l'espace équipe">
          {GROUPS.map((g) => (
            <div key={g.title} className="st-nav-g">
              <span className="st-nav-t">{g.title}</span>
              {g.items.map((n) => {
                const on = tab === n.id;
                return (
                  <a key={n.id} href={href(n.id)} className={"st-link" + (on ? " on" : "")} aria-current={on ? "page" : undefined}>
                    {on && <motion.span layoutId="st-pill" className="st-pill" transition={{ duration: 0.55, ease }} />}
                    <Picto name={n.icon} size={20} flat={!on} />
                    <span>{n.label}</span>
                    {badge(n.id) > 0 && <em className="st-badge">{badge(n.id)}</em>}
                  </a>
                );
              })}
            </div>
          ))}
        </nav>
        <a className="st-academy" href="#academy"><span className="L">S</span><span>Découvrir la Socrate Academy, l'école</span></a>
        <div className="st-user"><Avatar first={me.first} last={me.last} /><div><b>{fullName(me)}</b><span>{STATUT_LABEL[me.statut]}</span></div></div>
      </aside>

      <header className="st-mtop">
        <a href="#" aria-label="Sommaire de la démo"><Wordmark width={92} /></a>
        {switcher}
      </header>

      <main className="st-main">
        <ArchReveal k={tab + me.id}>
          <Screen tab={tab} me={me} />
        </ArchReveal>
      </main>

      <nav className="st-tabbar" aria-label="Navigation principale">
        {BOTTOM.map((n) => {
          const on = tab === n.id && !more;
          return (
            <a key={n.id} href={href(n.id)} className={"st-tb" + (on ? " on" : "")} aria-current={on ? "page" : undefined}>
              {on && <motion.span layoutId="st-tb" className="st-tb-pill" transition={{ duration: 0.5, ease }} />}
              <Picto name={n.icon} size={22} flat={!on} /><span>{n.label}</span>
              {badge(n.id) > 0 && <em>{badge(n.id)}</em>}
            </a>
          );
        })}
        <button type="button" className={"st-tb" + (inMore || more ? " on" : "")} aria-expanded={more} onClick={() => setMore((v) => !v)}>
          {(inMore || more) && <motion.span layoutId="st-tb" className="st-tb-pill" transition={{ duration: 0.5, ease }} />}
          <span className="st-tb-dots" aria-hidden="true"><i /><i /><i /></span><span>Plus</span>
          {toSign > 0 && !more && <em>{toSign}</em>}
        </button>
      </nav>
      <AnimatePresence>
        {more && (
          <>
            <motion.div className="st-sheet-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMore(false)} />
            <motion.div className="st-sheet" role="dialog" aria-label="Toutes les rubriques" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ duration: 0.55, ease }}>
              <span className="st-sheet-grip" />
              {GROUPS.map((g) => (
                <div key={g.title} className="st-sheet-g">
                  <span className="st-nav-t">{g.title}</span>
                  <div className="st-sheet-grid">
                    {g.items.map((n) => (
                      <a key={n.id} href={href(n.id)} className={"st-sheet-i" + (tab === n.id ? " on" : "")} onClick={() => setMore(false)}>
                        <Picto name={n.icon} size={24} /><span>{n.label}</span>{badge(n.id) > 0 && <em>{badge(n.id)}</em>}
                      </a>
                    ))}
                  </div>
                </div>
              ))}
              <a className="st-academy" href="#academy"><span className="L">S</span><span>Découvrir la Socrate Academy, l'école</span></a>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function Screen({ tab, me }: { tab: string; me: Member }) {
  const { notify } = useStore();
  switch (tab) {
    case "": return <Today me={me} />;
    case "missions": return <Projects me={me} />;
    case "temps": return <Temps me={me} />;
    case "documents": return <RH me={me} />;
    case "onboarding": return <OnboardingView me={me} />;
    case "bible": return <BibleView me={me} />;
    case "charte": return <Charte me={me} />;
    case "outils": return <Outils me={me} />;
    case "suivi": return <Suivi me={me} />;
    case "messages": return <Messages me={me} />;
    default:
      return <div className="st-empty"><p className="muted">Cette rubrique n'existe pas.</p><a className="link" href="#stagiaire" onClick={() => notify("Retour à votre journée.")}>Revenir à aujourd'hui</a></div>;
  }
}
