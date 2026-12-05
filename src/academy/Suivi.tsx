import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Glyph } from "../components/Illus";
import { Avatar, Button, Tag, ease } from "../components/UI";
import { Filet, Monogramme, Picto } from "../design";
import { ics } from "../lib/office";
import { useStore } from "../lib/store";
import { useLearner } from "./Campus";
import { Metiers } from "./Culture2";
import CvBuilder from "./Cv";
import Interview from "./Interview";
import { AcHead } from "./kit";
import LetterBuilder from "./Letter";
import { COACHS, COACH_TOPICS, MASTERCLASSES, promoById } from "./school";
import { uidS, type Learner, type Post } from "./school-store";
import { START, addDays, frDay, iso, nextWorkdays, useAcad, type CV } from "./state";

/* ==========================================================================
   L'accompagnement : masterclasses en direct, coaching, préparation carrière
   (CV, lettre, entretien simulé), fiches métiers, la promotion.
   ========================================================================== */

const pad = (n: number) => String(n).padStart(2, "0");
const at = (d: Date, time: string) => `${iso(d)}T${time.replace("h", ":")}:00`;
const plus = (d: Date, time: string, min: number) => { const [h, m] = time.split("h").map(Number); const t = h * 60 + (m || 0) + min; return `${iso(d)}T${pad(Math.floor(t / 60))}:${pad(t % 60)}:00`; };

/* ---------- Masterclasses ---------- */

export function Masterclasses() {
  const { s, set, id, learner } = useLearner();
  const { log, notify } = useStore();
  const [kind, setKind] = useState("Toutes");
  const kinds = ["Toutes", "Masterclass", "Atelier", "Classe virtuelle", "Visite"];
  const list = MASTERCLASSES.filter((m) => kind === "Toutes" || m.kind === kind);
  const toggle = (mid: string) => {
    const m = MASTERCLASSES.find((x) => x.id === mid)!;
    const cur = s.mc[mid] ?? [];
    const on = cur.includes(id);
    const left = m.seats - m.taken - cur.length;
    if (!on && left <= 0) { notify("Complet : vous êtes ajouté·e à la liste d'attente."); }
    set((x) => ({ ...x, mc: { ...x.mc, [mid]: on ? cur.filter((v) => v !== id) : [...cur, id] } }));
    if (!on) log("participant", `Socrate Academy · ${learner.first} ${learner.last} s'est inscrit·e à « ${m.t} » (${m.kind})`, "#academy-masterclasses");
    if (!on && left > 0) notify("Inscription confirmée · " + m.t);
    if (on) notify("Inscription annulée.");
  };
  const cal = (ms: typeof MASTERCLASSES) => {
    ics(ms.map((m) => { const d = addDays(new Date(), m.inDays); return { title: `${m.kind} · ${m.t}`, start: at(d, m.time), end: plus(d, m.time, m.dur), place: m.place, detail: `${m.d} Avec ${m.who}. Socrate Academy.` }; }), ms.length > 1 ? "socrate-academy-masterclasses.ics" : `socrate-academy-${ms[0].id}.ics`);
    notify("Fichier calendrier téléchargé.");
  };
  const mine = MASTERCLASSES.filter((m) => (s.mc[m.id] ?? []).includes(id));
  return (
    <>
      <AcHead kicker="Accompagnement" title="Masterclasses en direct" aside={<Button variant="ghost" disabled={!mine.length} onClick={() => cal(mine)}>Mes {mine.length} rendez-vous au calendrier</Button>}>Des professionnels du secteur, en direct ou en atelier. Inscrivez-vous, ajoutez à votre calendrier : un rappel vous est envoyé la veille.</AcHead>
      <div className="chips sa-filter">{kinds.map((k) => <button key={k} type="button" className={"chip" + (kind === k ? " on" : "")} onClick={() => setKind(k)}>{k}</button>)}</div>
      <div className="sa-mcs">
        {list.map((m, i) => { const d = addDays(new Date(), m.inDays); const reg = s.mc[m.id] ?? []; const on = reg.includes(id); const left = Math.max(0, m.seats - m.taken - reg.length + (on ? 1 : 0)); return (
          <motion.article key={m.id} className={"sa-mc" + (on ? " on" : "")} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: i * 0.05, ease }}>
            <div className="sa-mc-date"><span>{d.toLocaleDateString("fr-FR", { weekday: "short" })}</span><b>{d.getDate()}</b><span>{d.toLocaleDateString("fr-FR", { month: "short" })}</span><small>{m.time}</small></div>
            <div className="sa-mc-body">
              <div className="row"><Tag tone="latte">{m.kind}</Tag><span className="muted small">{m.dur} min · {m.place}</span></div>
              <h3>{m.t}</h3>
              <p className="muted small">{m.d}</p>
              <span className="small">Avec <b>{m.who}</b></span>
            </div>
            <div className="sa-mc-act">
              <span className="muted small">{left > 0 ? `${left} place${left > 1 ? "s" : ""}` : "Complet"}</span>
              <Button variant={on ? "ghost" : "solid"} onClick={() => toggle(m.id)}>{on ? "Se désinscrire" : left > 0 ? "S'inscrire" : "Liste d'attente"}</Button>
              {on && <button type="button" className="link" onClick={() => cal([m])}>Ajouter au calendrier</button>}
            </div>
          </motion.article>); })}
      </div>
    </>
  );
}

/* ---------- Coaching et mentorat ---------- */

export function Coaching() {
  const { s, set, id, learner } = useLearner();
  const { log, notify } = useStore();
  const [coach, setCoach] = useState(COACHS[0].id);
  const [topic, setTopic] = useState(COACH_TOPICS[0]);
  const [day, setDay] = useState(iso(nextWorkdays(1)[0]));
  const [time, setTime] = useState("");
  const [note, setNote] = useState("");
  const c = COACHS.find((x) => x.id === coach)!;
  const taken = s.coaching.filter((b) => b.coach === coach && b.date === day).map((b) => b.time);
  const mine = s.coaching.filter((b) => b.learner === id).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const book = () => {
    if (!time) return;
    set((x) => ({ ...x, coaching: [...x.coaching, { id: uidS(), learner: id, coach, date: day, time, topic, note }] }));
    log("participant", `Socrate Academy · ${learner.first} ${learner.last} a réservé un coaching avec ${c.first} ${c.last} (${topic}, ${frDay(new Date(day + "T12:00"))} à ${time})`, "#academy-coaching");
    notify("Rendez-vous réservé · " + frDay(new Date(day + "T12:00")) + " à " + time);
    setTime(""); setNote("");
  };
  const cancel = (bid: string) => { set((x) => ({ ...x, coaching: x.coaching.filter((b) => b.id !== bid) })); notify("Rendez-vous annulé."); };
  const cal = (b: (typeof mine)[number]) => { const co = COACHS.find((x) => x.id === b.coach)!; const d = new Date(b.date + "T12:00"); ics([{ title: `Coaching Socrate Academy · ${b.topic}`, start: at(d, b.time), end: plus(d, b.time, 45), place: "Visio Socrate Academy", detail: `Avec ${co.first} ${co.last}. ${b.note}` }], "coaching-socrate-academy.ics"); };
  return (
    <>
      <AcHead kicker="Accompagnement" title="Coaching et mentorat">Quarante-cinq minutes en visio avec un coach de l'Academy : votre projet, un module qui résiste, la préparation du jury. Trois rendez-vous sont inclus dans chaque parcours.</AcHead>
      <div className="sa-coach">
        <div className="sa-coachs">
          {COACHS.map((x) => (
            <button key={x.id} type="button" className={"card sa-coach-card" + (coach === x.id ? " on" : "")} onClick={() => { setCoach(x.id); setTime(""); }} aria-pressed={coach === x.id}>
              <Monogramme name={`${x.first} ${x.last}`} size={56} frame="medaillon" tone={coach === x.id ? "latte" : "line"} animate={false} />
              <span><b>{x.first} {x.last}</b><span className="muted small">{x.role}</span><span className="small">{x.for}</span></span>
            </button>
          ))}
        </div>
        <div className="card sa-coach-book">
          <h3>Réserver avec {c.first}</h3>
          <label className="mini-field">Sujet<select value={topic} onChange={(e) => setTopic(e.target.value)}>{COACH_TOPICS.map((t) => <option key={t}>{t}</option>)}</select></label>
          <div className="lbl">Jour</div>
          <div className="sa-days">{nextWorkdays(8).map((d) => { const v = iso(d); return <button key={v} type="button" className={"sa-day" + (day === v ? " on" : "")} onClick={() => { setDay(v); setTime(""); }}><small>{d.toLocaleDateString("fr-FR", { weekday: "short" })}</small><b>{d.getDate()}</b></button>; })}</div>
          <div className="lbl">Heure</div>
          <div className="chips">{c.slots.map((t) => <button key={t} type="button" disabled={taken.includes(t)} className={"chip" + (time === t ? " on" : "")} onClick={() => setTime(t)}>{t}{taken.includes(t) ? " · pris" : ""}</button>)}</div>
          <label className="mini-field">Un mot pour préparer (facultatif)<textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} /></label>
          <Button onClick={book} disabled={!time} icon={<Glyph.today />}>Réserver</Button>
        </div>
      </div>
      {mine.length > 0 && (<>
        <Filet kind="perles" />
        <h3 className="sa-mt">Mes rendez-vous</h3>
        <ul className="sa-bookings">{mine.map((b) => { const co = COACHS.find((x) => x.id === b.coach)!; return <li key={b.id}><Avatar first={co.first} last={co.last} /><span><b>{b.topic}</b><span className="muted small">{co.first} {co.last} · {frDay(new Date(b.date + "T12:00"))} à {b.time}</span></span><button type="button" className="link" onClick={() => cal(b)}>Calendrier</button><button type="button" className="link" onClick={() => cancel(b.id)}>Annuler</button></li>; })}</ul>
      </>)}
    </>
  );
}

/* ---------- Préparation carrière : on réutilise les outils de l'Academy ---------- */

const CVK = "socrate-academy-cvs";
const readCvs = (): Record<string, CV> => { try { return JSON.parse(localStorage.getItem(CVK) || "{}"); } catch { return {}; } };
function defaultCv(l: Learner): CV {
  if (l.id === "karim") return { ...START.cv, owner: "karim", first: "Karim", last: "Haddad", title: "Accueil et relation client haut de gamme", email: "karim.h@exemple.fr", city: "Paris", link: "linkedin.com/in/karim-exemple",
    summary: "Douze ans de réception dans l'hôtellerie de luxe : accueillir une clientèle internationale, anticiper, traiter les demandes délicates avec tact. Je me forme pour rejoindre une Maison comme conseiller de vente.",
    exps: [{ id: "k1", role: "Chef de réception", house: "Hôtel 5 étoiles (fictif)", place: "Paris", from: "2018", to: "2026", detail: "Équipe de huit réceptionnistes, clientèle internationale, relation avec la conciergerie et les Maisons partenaires." }, { id: "k2", role: "Réceptionniste puis assistant chef de réception", house: "Hôtel 4 étoiles (fictif)", place: "Nice", from: "2014", to: "2018", detail: "Accueil, réservations, gestion des réclamations, accueil en anglais et en arabe." }],
    edu: [{ id: "kd1", school: "Socrate Academy", degree: "Conseiller·ère de vente luxe (en cours)", year: "2027" }, { id: "kd2", school: "Lycée hôtelier (fictif)", degree: "BTS Hôtellerie", year: "2014" }],
    langs: [{ id: "kl1", name: "Français", level: "Langue maternelle" }, { id: "kl2", name: "Arabe", level: "Bilingue" }, { id: "kl3", name: "Anglais", level: "Courant (C1)" }],
    skills: "Accueil international, Gestion des réclamations, Management d'équipe, Clienteling", dreams: ["Joaillerie Vasseur", "Atelier Morel"], why: "Prolonger l'art de recevoir dans une Maison." };
  if (l.id === "ines") return { ...START.cv, owner: "ines", first: "Inès", last: "Moreau", title: "Marketing et expérience client · luxe", email: "ines.m@exemple.fr", city: "Paris", link: "linkedin.com/in/ines-exemple",
    summary: "Étudiante en master de marketing, je prépare mon entrée dans une Maison de maroquinerie ou de parfum. J'aime comprendre comment un savoir-faire se raconte au client.",
    exps: [{ id: "i1", role: "Vendeuse saisonnière", house: "Maison Lisière", place: "Paris", from: "Déc. 2025", to: "Janv. 2026", detail: "Accueil, emballage cadeau, détaxe pour la clientèle internationale." }, { id: "i2", role: "Assistante communication (stage)", house: "Agence événementielle (fictive)", place: "Paris", from: "Juin 2025", to: "Août 2025", detail: "Préparation de lancements produits et de présentations privées." }],
    edu: [{ id: "id1", school: "École de commerce (fictive)", degree: "Master Marketing (M1)", year: "2027" }, { id: "id2", school: "Socrate Academy", degree: "Prépa Luxe", year: "2026" }],
    langs: [{ id: "il1", name: "Français", level: "Langue maternelle" }, { id: "il2", name: "Anglais", level: "Courant (C1)" }, { id: "il3", name: "Mandarin", level: "Notions" }],
    skills: "Storytelling, Événementiel, Accueil client, Suite bureautique", dreams: ["Maison Céleste", "Maison Verlaine"], why: "Raconter le geste de l'artisan." };
  return { ...START.cv, owner: l.id, first: l.first, last: l.last, title: "", summary: "", exps: [], edu: [{ id: "md1", school: "Socrate Academy", degree: "En formation", year: String(new Date().getFullYear() + 1) }], dreams: [], why: "" };
}

/* Chaque apprenant de la démo a son propre CV : on échange quand on change de point de vue. */
function CvSync({ l }: { l: Learner }) {
  const [s, setS] = useAcad();
  useEffect(() => {
    if (s.cv.owner === l.id) return;
    const map = readCvs();
    if (s.cv.owner) map[s.cv.owner] = s.cv;
    localStorage.setItem(CVK, JSON.stringify(map));
    const next = map[l.id] ?? defaultCv(l);
    setS((x) => ({ ...x, cv: { ...next, owner: l.id } }));
  }, [l.id]);
  useEffect(() => { if (s.cv.owner === l.id) { const map = readCvs(); map[l.id] = s.cv; try { localStorage.setItem(CVK, JSON.stringify(map)); } catch { /* ignoré */ } } }, [s.cv]);
  return null;
}

export type CarTab = "cv" | "lettre" | "entretien";
export function Carriere({ tab }: { tab: CarTab }) {
  const { learner } = useLearner();
  const [s] = useAcad();
  const ready = s.cv.owner === learner.id;
  const items: { id: CarTab; t: string; d: string }[] = [{ id: "cv", t: "CV luxe", d: "Une page, à la charte, en PDF" }, { id: "lettre", t: "Lettre de motivation", d: "Cinq temps guidés, Word et PDF" }, { id: "entretien", t: "Entretien simulé", d: "Tirage au sort, chrono, grille" }];
  return (
    <>
      <CvSync l={learner} />
      <AcHead kicker="Accompagnement" title="Préparation carrière">Se présenter comme une Maison se présente : avec sobriété et précision. L'Academy prépare vos candidatures ; elle ne diffuse pas d'offres et ne place pas ses apprenants.</AcHead>
      <nav className="sa-subnav" aria-label="Outils de carrière">{items.map((x) => <a key={x.id} href={"#academy-" + x.id} className={tab === x.id ? "on" : ""}><b>{x.t}</b><span className="muted small">{x.d}</span></a>)}</nav>
      {ready && (
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease }}>
            {tab === "cv" && <CvBuilder />}
            {tab === "lettre" && <LetterBuilder />}
            {tab === "entretien" && <Interview />}
          </motion.div>
        </AnimatePresence>
      )}
    </>
  );
}

export function FichesMetiers() {
  const { learner } = useLearner();
  return <><CvSync l={learner} /><Metiers /></>;
}

/* ---------- La promotion ---------- */

const MEMBERS: Record<string, string[]> = {
  montaigne: ["Sarah L.", "Léna P.", "Hugo M.", "Chloé B.", "Malik S.", "Anaïs R.", "Théo V.", "Jeanne K."],
  "saint-honore": ["Mehdi T.", "Nathalie G.", "Sophie D.", "Olivier F.", "Fatou N.", "Claire M.", "Bruno A.", "Elsa C."],
};

export function Promo() {
  const { s, set, id, learner } = useLearner();
  const { log, notify } = useStore();
  const [tab, setTab] = useState<"fil" | "entraide">("fil");
  const [txt, setTxt] = useState("");
  const [reply, setReply] = useState<Record<string, string>>({});
  const promo = promoById(learner.promo);
  const me = `${learner.first} ${learner.last}`;
  const posts = s.feed.filter((p) => p.kind === tab);
  const post = () => {
    if (!txt.trim()) return;
    const p: Post = { id: uidS(), at: Date.now(), by: me, role: promo?.name, kind: tab, t: txt.trim(), replies: [], thanks: [] };
    set((x) => ({ ...x, feed: [p, ...x.feed] }));
    if (tab === "entraide") log("participant", `Socrate Academy · ${me} a posé une question à sa promotion : « ${txt.trim().slice(0, 60)}${txt.trim().length > 60 ? "…" : ""} »`, "#academy-promo");
    setTxt(""); notify(tab === "fil" ? "Publié sur le fil de la promotion." : "Question posée à la promotion.");
  };
  const answer = (pid: string) => {
    const v = (reply[pid] ?? "").trim(); if (!v) return;
    set((x) => ({ ...x, feed: x.feed.map((p) => (p.id === pid ? { ...p, replies: [...p.replies, { by: me, t: v, at: Date.now() }] } : p)) }));
    setReply((r) => ({ ...r, [pid]: "" })); notify("Réponse publiée.");
  };
  const thank = (pid: string) => set((x) => ({ ...x, feed: x.feed.map((p) => (p.id === pid ? { ...p, thanks: p.thanks.includes(id) ? p.thanks.filter((t) => t !== id) : [...p.thanks, id] } : p)) }));
  const members = MEMBERS[learner.promo] ?? MEMBERS.montaigne;
  const rel = (t: number) => { const m = Math.round((Date.now() - t) / 60000); return m < 60 ? `il y a ${Math.max(1, m)} min` : m < 1440 ? `il y a ${Math.round(m / 60)} h` : `il y a ${Math.round(m / 1440)} j`; };
  return (
    <>
      <AcHead kicker={promo?.name ?? "Ma promotion"} title="Ma promotion">Le fil de la promotion, et l'entraide : une question, et quelqu'un qui est passé par là vous répond. Les intervenants y passent aussi.</AcHead>
      <div className="sa-promo">
        <div>
          <div className="seg sa-seg" role="tablist">{(["fil", "entraide"] as const).map((k) => <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{k === "fil" ? "Le fil" : "Entraide"}</button>)}</div>
          <div className="card sa-compose">
            <textarea rows={2} value={txt} onChange={(e) => setTxt(e.target.value)} placeholder={tab === "fil" ? "Partager une visite, une lecture, une réussite…" : "Poser une question à la promotion…"} aria-label="Votre message" />
            <div className="row end"><Button onClick={post} disabled={!txt.trim()}>{tab === "fil" ? "Publier" : "Demander"}</Button></div>
          </div>
          <AnimatePresence initial={false}>
            {posts.map((p) => (
              <motion.article key={p.id} layout className="card sa-post" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease }}>
                <header><Avatar first={p.by.split(" ")[0]} last={p.by.split(" ")[1] ?? ""} dark={p.by === me} /><span><b>{p.by}</b><span className="muted small">{p.role} · {rel(p.at)}</span></span>{p.kind === "entraide" && <Tag tone={p.replies.length ? "ok" : "wait"}>{p.replies.length ? "Répondu" : "En attente"}</Tag>}</header>
                <p>{p.t}</p>
                {p.replies.length > 0 && <ul className="sa-replies">{p.replies.map((r, i) => <li key={i}><b>{r.by}</b> {r.t}</li>)}</ul>}
                <footer>
                  <button type="button" className={"sa-thanks" + (p.thanks.includes(id) ? " on" : "")} onClick={() => thank(p.id)} aria-pressed={p.thanks.includes(id)}><Picto name="laurier" size={18} />Merci{p.thanks.length ? ` · ${p.thanks.length}` : ""}</button>
                  <form className="sa-reply" onSubmit={(e) => { e.preventDefault(); answer(p.id); }}><input value={reply[p.id] ?? ""} onChange={(e) => setReply((r) => ({ ...r, [p.id]: e.target.value }))} placeholder="Répondre…" aria-label="Répondre" /><button type="submit" className="link">Envoyer</button></form>
                </footer>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
        <aside className="card sa-members">
          <h3>{promo?.name}</h3>
          <p className="muted small">{members.length + 1} apprenants · du {promo ? new Date(promo.start + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) : ""} au {promo ? new Date(promo.end + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) : ""}</p>
          <ul>{[me, ...members].map((m) => <li key={m}><Avatar first={m.split(" ")[0]} last={m.split(" ")[1] ?? ""} dark={m === me} /><span>{m}{m === me ? " (vous)" : ""}</span></li>)}</ul>
        </aside>
      </div>
    </>
  );
}
