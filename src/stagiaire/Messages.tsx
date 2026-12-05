import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Lettrine } from "../components/Brand";
import { PageHead } from "../components/Shell";
import { Avatar, Button, ease } from "../components/UI";
import { Picto } from "../design";
import { useStore } from "../lib/store";
import { CHANNELS, TEAM, fullName, type Member } from "./data";
import { kb } from "./kit";
import { useMessages } from "./state";

/* La messagerie de l'équipe : canaux communs et fil direct avec Pauline. Les messages sont gardés. */

const who = (id: string) => (id === "pauline" ? { first: "Pauline", last: "", line: "Fondatrice" } : (() => { const t = TEAM.find((x) => x.id === id); return t ? { first: t.first, last: t.last, line: t.role } : { first: "Équipe", last: "", line: "" }; })());
const time = (t: number) => { const d = new Date(t); const today = new Date().toDateString() === d.toDateString(); return today ? d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" }) + " · " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }); };
const REPLIES = ["Bien reçu, merci. Je regarde entre deux rendez-vous.", "Parfait, on en parle au point de lundi.", "Merci, c'est exactement ce qu'il fallait.", "Je suis en formation jusqu'à 17h, je vous réponds ce soir."];

export default function Messages({ me }: { me: Member }) {
  const { log, notify } = useStore();
  const { msgs, read, send, markRead } = useMessages();
  const [ch, setCh] = useState("equipe");
  const [text, setText] = useState("");
  const [file, setFile] = useState<{ name: string; size: number } | null>(null);
  const [typing, setTyping] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const key = ch === "dm" ? "dm-" + me.id : ch;
  const list = msgs.filter((x) => x.ch === key).sort((a, b) => a.at - b.at);
  const unread = (c: string) => { const k = c === "dm" ? "dm-" + me.id : c; return msgs.filter((x) => x.ch === k && x.from !== me.id && x.at > (read[me.id + ":" + k] ?? 0)).length; };
  useEffect(() => { markRead(me.id + ":" + key); end.current?.scrollIntoView({ block: "end", behavior: "smooth" }); }, [key, list.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const post = () => {
    const t = text.trim();
    if (!t && !file) return;
    send({ id: "m" + Date.now(), ch: key, from: me.id, text: t, at: Date.now(), file: file ? `${file.name} · ${kb(file.size)}` : undefined });
    if (ch === "dm") {
      log("stagiaire", `${fullName(me)} écrit à Pauline : « ${t.slice(0, 80)}${t.length > 80 ? "…" : ""} »`, "#stagiaire-messages");
      setTyping(true);
      setTimeout(() => { send({ id: "m" + Date.now() + "p", ch: key, from: "pauline", text: REPLIES[(list.length + t.length) % REPLIES.length], at: Date.now() }); setTyping(false); }, 2400);
    }
    setText(""); setFile(null);
    notify(ch === "dm" ? "Message envoyé à Pauline." : "Message publié dans « " + CHANNELS.find((c) => c.id === ch)!.label + " ».");
  };

  return (
    <>
      <PageHead eyebrow="L'équipe Socrate, au même endroit" title={<Lettrine>Messagerie</Lettrine>} />
      <div className="st-chat">
        <nav className="st-chans" aria-label="Canaux">
          {CHANNELS.map((c) => (
            <button key={c.id} type="button" className={"st-chan" + (ch === c.id ? " on" : "")} onClick={() => setCh(c.id)}>
              {c.id === "dm" ? <Avatar first="P" last="P" dark /> : <span className="st-chan-h">#</span>}
              <span><b>{c.label}</b><small>{c.detail}</small></span>
              {unread(c.id) > 0 && ch !== c.id && <em>{unread(c.id)}</em>}
            </button>
          ))}
          <div className="st-chans-team">
            <span className="lbl">L'équipe</span>
            {[{ id: "pauline", first: "Pauline", last: "", role: "Fondatrice" }, ...TEAM].map((t) => <span key={t.id} className="st-member"><i className={t.id === "pauline" || t.id === me.id || t.id === "tr" ? "on" : ""} />{t.first} {t.last}{t.id === me.id ? " (vous)" : ""}</span>)}
          </div>
        </nav>
        <section className="st-thread" aria-label="Messages">
          <header className="st-thread-h"><b>{ch === "dm" ? "Pauline" : "# " + CHANNELS.find((c) => c.id === ch)!.label}</b><span className="muted small">{CHANNELS.find((c) => c.id === ch)!.detail}</span></header>
          <div className="st-msgs">
            {list.length === 0 && <p className="muted st-msgs-empty">Aucun message pour l'instant. Écrivez le premier.</p>}
            <AnimatePresence initial={false}>
              {list.map((x, i) => {
                const p = who(x.from); const mine = x.from === me.id; const same = i > 0 && list[i - 1].from === x.from && x.at - list[i - 1].at < 600000;
                return (
                  <motion.div key={x.id} className={"st-msg" + (mine ? " mine" : "") + (same ? " same" : "")} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease }}>
                    {!mine && !same && <Avatar first={p.first} last={p.last} dark={x.from === "pauline"} />}
                    <div className="st-bubble">
                      {!same && <span className="st-msg-meta"><b>{mine ? "Vous" : p.first}</b> · {time(x.at)}</span>}
                      {x.text && <p>{x.text}</p>}
                      {x.file && <span className="st-file"><Picto name="epingle" size={16} />{x.file}</span>}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            {typing && ch === "dm" && <div className="st-typing" aria-live="polite"><i /><i /><i /><span>Pauline écrit…</span></div>}
            <div ref={end} />
          </div>
          <form className="st-compose" onSubmit={(e) => { e.preventDefault(); post(); }}>
            <label className="st-attach" aria-label="Joindre un fichier"><input type="file" onChange={(e) => { const f = e.target.files?.[0]; if (f) setFile({ name: f.name, size: f.size }); e.target.value = ""; }} /><Picto name="epingle" size={20} /></label>
            <div className="st-compose-in">
              {file && <span className="st-file">{file.name}<button type="button" aria-label="Retirer la pièce jointe" onClick={() => setFile(null)}>×</button></span>}
              <textarea rows={1} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); post(); } }} placeholder={ch === "dm" ? "Écrire à Pauline…" : "Écrire à l'équipe…"} aria-label="Votre message" />
            </div>
            <Button type="submit" disabled={!text.trim() && !file} icon={<Picto name="fleche" size={18} />}>Envoyer</Button>
          </form>
        </section>
      </div>
    </>
  );
}
