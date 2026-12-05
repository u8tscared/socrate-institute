import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Maison } from "../lib/data";
import { useStore } from "../lib/store";
import { Filet, Monogramme, Picto } from "../design";
import { Wordmark } from "../components/Brand";
import { download } from "../screens/maison-lib";
import { MHead, Btn } from "./ui";
import { actorOf, editMS, uid, useMS, type Msg } from "./state";

/* Le fil d'échanges avec Socrate : une correspondance, pas une messagerie. Socrate répond (démo). */

const REPLIES: [RegExp, string][] = [
  [/date|session|calendrier|planning/i, "Je regarde le calendrier et vous propose deux options d'ici ce soir. Vous pouvez aussi réserver directement dans l'onglet Réserver des dates."],
  [/devis|prix|budget|tarif|facture/i, "Je vous prépare un chiffrage. Vous le retrouverez dans vos Documents, et le brief guidé vous donne déjà une estimation."],
  [/support|fiche|vidéo|capsule|malle/i, "C'est rangé dans la Malle dès que c'est prêt. Je vous préviens ici."],
  [/merci/i, "Avec plaisir. Belle journée en boutique."],
];
const QUICK = ["Pouvons-nous décaler une session ?", "Pourriez-vous nous envoyer les supports ?", "Nous aimerions un devis pour une nouvelle équipe.", "Merci pour cette belle journée !"];

export function Echanges({ m }: { m: Maison }) {
  const { notify, log } = useStore();
  const s = useMS(m);
  const me = actorOf(s);
  const [txt, setTxt] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [typing, setTyping] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [s.msgs.length, typing]);
  const send = (t = txt) => {
    if (!t.trim() && !file) return;
    const msg: Msg = { id: uid("g"), at: Date.now(), from: "maison", author: me.name, text: t.trim() || "Pièce jointe", file: file ? { name: file.name, size: file.size } : undefined };
    editMS(m, (x) => ({ ...x, msgs: [...x.msgs, msg] }));
    log("admin", `${m.name} · ${me.name} écrit : « ${msg.text.slice(0, 80)} »`, "#admin-maisons");
    notify("Message envoyé à Socrate");
    setTxt(""); setFile(null);
    setTyping(true);
    setTimeout(() => {
      const r = REPLIES.find(([re]) => re.test(msg.text))?.[1] ?? "Bien reçu, je reviens vers vous dans la journée.";
      editMS(m, (x) => ({ ...x, msgs: [...x.msgs, { id: uid("g"), at: Date.now(), from: "socrate", author: "Pauline · Socrate", text: r }] }));
      setTyping(false);
    }, 2400);
  };
  const exportThread = () => {
    download(`echanges-${m.id}.txt`, s.msgs.map((x) => `[${new Date(x.at).toLocaleString("fr-FR")}] ${x.author} : ${x.text}${x.file ? ` (pièce jointe : ${x.file.name})` : ""}`).join("\n\n"), "text/plain;charset=utf-8");
    notify("Correspondance exportée");
  };
  let lastDay = "";
  return (
    <>
      <MHead eyebrow={`${s.msgs.length} messages · réponse dans la journée`} title="Échanges" picto="bulle">
        <Btn tone="ghost" picto="telecharger" onClick={exportThread}>Exporter la correspondance</Btn>
      </MHead>
      <div className="m3-thread">
        <div className="m3-thread-h"><Monogramme name={m.name} size={40} animate={false} /><Filet kind="laurier" style={{ flex: 1 }} /><Wordmark width={90} /></div>
        <div className="m3-msgs">
          {s.msgs.map((x) => {
            const day = new Date(x.at).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
            const sep = day !== lastDay; lastDay = day;
            return (
              <div key={x.id}>
                {sep && <div className="m3-day-sep"><span>{day}</span></div>}
                <motion.div className={"m3-msg " + x.from} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                  <small>{x.author} · {new Date(x.at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</small>
                  <p>{x.text}</p>
                  {x.file && <button className="m3-att" onClick={() => { download(x.file!.name.replace(/\.\w+$/, "") + ".txt", `Pièce jointe de démonstration : ${x.file!.name}`, "text/plain;charset=utf-8"); notify("Pièce jointe téléchargée"); }}><Picto name="facture" size={18} />{x.file.name}<span>{Math.round(x.file.size / 1024)} Ko</span></button>}
                </motion.div>
              </div>
            );
          })}
          <AnimatePresence>{typing && <motion.div className="m3-msg socrate typing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><small>Pauline écrit</small><p><i /><i /><i /></p></motion.div>}</AnimatePresence>
          <div ref={end} />
        </div>
        <div className="m3-quick">{QUICK.map((q) => <button key={q} onClick={() => send(q)}>{q}</button>)}</div>
        <form className="m3-compose-f" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <label className="m3-clip" aria-label="Joindre un fichier"><Picto name="aiguille" size={20} /><input type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></label>
          <div className="m3-compose-in">
            {file && <span className="m3-att-chip">{file.name}<button type="button" onClick={() => setFile(null)} aria-label="Retirer">×</button></span>}
            <textarea rows={2} placeholder={`Écrire à Socrate, en tant que ${me.name}…`} value={txt} onChange={(e) => setTxt(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} aria-label="Message" />
          </div>
          <Btn type="submit" picto="enveloppe">Envoyer</Btn>
        </form>
      </div>
    </>
  );
}
