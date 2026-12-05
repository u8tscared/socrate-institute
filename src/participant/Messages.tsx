import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ease } from "../components/UI";
import { Picto } from "../design";
import { FAQ } from "./data";
import { setP, useAct, useP, type Msg } from "./state";
import { PHead, Panel, fmtDate } from "./ui";

/* Messagerie avec la formatrice et l'équipe Socrate, FAQ, demande d'adaptation (référent handicap, Qualiopi). */

const PEOPLE: Record<string, { name: string; role: string; init: string }> = {
  pauline: { name: "Pauline", role: "Formatrice · Culture Luxe", init: "P" },
  eva: { name: "Eva Marchetti", role: "Formatrice · Raconter le savoir-faire", init: "EM" },
  equipe: { name: "Équipe Socrate", role: "Questions pratiques, référent handicap", init: "S" },
};

/* Réponses de démonstration : la plateforme simule la réponse pour que la démo vive. */
function reply(id: string, text: string) {
  const t = text.toLowerCase();
  if (id === "equipe" && /handicap|aménag|adapt/.test(t)) return "Bien reçu. Notre référent handicap vous rappelle sous 48 heures, en toute confidentialité.";
  if (/retard|absen|empêch|malade/.test(t)) return "Merci de nous prévenir. Je note votre absence et nous verrons ensemble comment rattraper le contenu.";
  if (/parking|métro|accès|adresse|venir/.test(t)) return "Le salon est à cinq minutes du métro Franklin D. Roosevelt. L'adresse exacte figure sur votre convocation, dans « Formations et certificats ».";
  if (/questionnaire|positionnement/.test(t)) return "Merci ! Le questionnaire m'aide beaucoup. Prenez le temps de répondre honnêtement, il n'est pas noté.";
  if (/merci/.test(t)) return "Avec plaisir. À très bientôt.";
  return id === "pauline" ? "Merci Camille, c'est noté. J'en tiendrai compte pour préparer la session." : id === "eva" ? "Merci pour votre message, je vous réponds dans la journée." : "Merci, nous revenons vers vous très vite.";
}

export default function Messages() {
  const [view, setView] = useState<"fils" | "faq" | "adapter">("fils");
  return (
    <div className="pp-page">
      <PHead eyebrow="Échanger" title="Messagerie" lead="Écrivez à votre formatrice ou à l'équipe Socrate. Une question fréquente ? La réponse est peut-être déjà là." />
      <div className="pp-subtabs" role="tablist">
        {([["fils", "Conversations"], ["faq", "Questions fréquentes"], ["adapter", "Adapter ma formation"]] as const).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={view === k} className={view === k ? "on" : ""} onClick={() => setView(k)}>
            {view === k && <motion.span layoutId="pp-msg" className="pp-subpill" transition={{ duration: 0.5, ease }} />}<span>{l}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={view} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease }}>
          {view === "fils" && <Threads />}
          {view === "faq" && <Faq onAsk={() => setView("fils")} />}
          {view === "adapter" && <Adapter />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Threads() {
  const st = useP();
  const act = useAct();
  const [cur, setCur] = useState<string | null>(() => (matchMedia("(max-width: 760px)").matches ? null : "pauline"));
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [typing, setTyping] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const th = cur ? st.threads[cur] ?? [] : [];
  const seen = (id: string) => setP((p) => ({ ...p, pos: { ...p.pos, ["seen-" + id]: (p.threads[id] ?? []).filter((m) => m.from === "them").length } }));
  useEffect(() => { if (cur) seen(cur); }, [cur, th.length]);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [th.length, typing, cur]);

  const send = () => {
    if (!cur || (!text.trim() && !file)) return;
    const id = cur, body = text.trim();
    const m: Msg = { from: "me", text: body, at: Date.now(), file: file ? `${file.name} · ${Math.max(1, Math.round(file.size / 1024))} Ko` : undefined };
    act({ change: (p) => ({ ...p, threads: { ...p.threads, [id]: [...(p.threads[id] ?? []), m] } }), log: `Camille Martin a écrit à ${PEOPLE[id].name} : « ${(body || m.file || "").slice(0, 70)}${body.length > 70 ? "…" : ""} »`, href: "#admin", toast: "Message envoyé" });
    setText(""); setFile(null); setTyping(true);
    setTimeout(() => {
      setTyping(false);
      const r: Msg = { from: "them", text: reply(id, body), at: Date.now() };
      setP((p) => ({ ...p, threads: { ...p.threads, [id]: [...(p.threads[id] ?? []), r] } }));
      act({ notif: { title: `Réponse de ${PEOPLE[id].name}`, text: r.text.slice(0, 90), href: "#participant-messages", kind: "message" } });
    }, 2200);
  };
  const unread = (id: string) => Math.max(0, (st.threads[id] ?? []).filter((m) => m.from === "them").length - (st.pos["seen-" + id] ?? 0));

  return (
    <div className={"pp-chat" + (cur ? " has-cur" : "")}>
      <ul className="pp-chat-list">
        {Object.keys(PEOPLE).map((id) => {
          const last = (st.threads[id] ?? []).slice(-1)[0];
          return (
            <li key={id}><button type="button" className={cur === id ? "on" : ""} onClick={() => setCur(id)}>
              <span className={"avatar" + (id === "pauline" ? " dark" : "")}>{PEOPLE[id].init}</span>
              <span className="pp-chat-who"><b>{PEOPLE[id].name}</b><span>{last ? (last.from === "me" ? "Vous : " : "") + (last.text || last.file) : PEOPLE[id].role}</span></span>
              {unread(id) > 0 && cur !== id && <em>{unread(id)}</em>}
            </button></li>
          );
        })}
      </ul>
      {cur && (
        <div className="pp-chat-pane">
          <div className="pp-chat-head">
            <button type="button" className="pp-chat-back" onClick={() => setCur(null)} aria-label="Retour aux conversations">←</button>
            <span className={"avatar" + (cur === "pauline" ? " dark" : "")}>{PEOPLE[cur].init}</span>
            <div><b>{PEOPLE[cur].name}</b><span className="muted small">{PEOPLE[cur].role}</span></div>
          </div>
          <div className="pp-chat-msgs" aria-live="polite">
            {th.map((m, k) => {
              const day = fmtDate(m.at, { day: "numeric", month: "long" });
              const showDay = k === 0 || fmtDate(th[k - 1].at, { day: "numeric", month: "long" }) !== day;
              return (
                <div key={k} className="pp-chat-row">
                  {showDay && <span className="pp-chat-day">{day}</span>}
                  <motion.div className={"pp-bubble " + m.from} initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.45, ease }}>
                    {m.text && <span>{m.text}</span>}
                    {m.file && <span className="pp-file"><Picto name="epingle" size={14} flat />{m.file}</span>}
                    <em>{new Date(m.at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</em>
                  </motion.div>
                </div>
              );
            })}
            <AnimatePresence>{typing && <motion.div className="pp-bubble them typing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><i /><i /><i /></motion.div>}</AnimatePresence>
            <div ref={end} />
          </div>
          <form className="pp-chat-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <input ref={fileRef} type="file" hidden onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            <button type="button" className="icon-btn" aria-label="Joindre un fichier" onClick={() => fileRef.current?.click()}><Picto name="epingle" size={16} /></button>
            <div className="pp-chat-field">
              {file && <span className="pp-file">{file.name}<button type="button" aria-label="Retirer la pièce jointe" onClick={() => setFile(null)}>×</button></span>}
              <textarea rows={1} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} placeholder={`Écrire à ${PEOPLE[cur].name}…`} aria-label="Votre message" />
            </div>
            <button type="submit" className="pp-send" disabled={!text.trim() && !file} aria-label="Envoyer"><Picto name="fleche" size={18} /></button>
          </form>
        </div>
      )}
    </div>
  );
}

function Faq({ onAsk }: { onAsk: () => void }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="pp-faq">
      {FAQ.map((f, k) => (
        <div key={k} className={"pp-faq-item" + (open === k ? " open" : "")}>
          <button type="button" aria-expanded={open === k} onClick={() => setOpen(open === k ? null : k)}><span>{f.q}</span><i aria-hidden="true" /></button>
          <AnimatePresence initial={false}>
            {open === k && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease }}><p>{f.a}</p></motion.div>}
          </AnimatePresence>
        </div>
      ))}
      <div className="pp-faq-more"><span className="muted">Vous ne trouvez pas ?</span><button type="button" className="btn ghost small" onClick={onAsk}><span>Poser ma question</span><Picto name="bulle" size={16} flat /></button></div>
    </div>
  );
}

const NEEDS = ["Mobilité, accès à la salle", "Vue", "Audition", "Troubles dys (lecture, écriture)", "Rythme, pauses supplémentaires", "Santé, traitement", "Autre besoin"];

function Adapter() {
  const st = useP();
  const act = useAct();
  const [b, setB] = useState<string[]>(st.adaptation?.besoins ?? []);
  const [details, setDetails] = useState(st.adaptation?.details ?? "");
  const [contact, setContact] = useState(st.adaptation?.contact ?? "Par message");
  const [ok, setOk] = useState(false);
  const submit = () => {
    act({
      change: (p) => ({ ...p, adaptation: { at: Date.now(), besoins: b, details, contact, status: "transmise" },
        threads: { ...p.threads, equipe: [...(p.threads.equipe ?? []), { from: "them", text: "Référent handicap : votre demande d'adaptation est bien reçue. Je vous contacte sous 48 heures, en toute confidentialité. Rien n'est transmis à votre Maison sans votre accord.", at: Date.now() + 1000 }] } }),
      log: "Demande d'adaptation (référent handicap) reçue d'une participante · Culture Luxe", href: "#admin-qualiopi",
      toast: "Demande transmise au référent handicap",
      notif: { title: "Demande d'adaptation transmise", text: "Le référent handicap vous répond sous 48 heures.", href: "#participant-messages", kind: "info" },
    });
  };
  if (st.adaptation) return (
    <Panel title="Votre demande est entre de bonnes mains" className="pp-adapt-done">
      <div className="pp-adapt-steps">
        {[["Demande transmise", fmtDate(st.adaptation.at, { day: "numeric", month: "long" }), true], ["Échange avec le référent", "sous 48 heures", false], ["Aménagement mis en place", "avant la session", false]].map(([l, d, on], k) => (
          <div key={k} className={on ? "on" : ""}><i>{k + 1}</i><b>{l}</b><span>{d}</span></div>
        ))}
      </div>
      <p className="muted small">Besoins signalés : {st.adaptation.besoins.join(", ") || "précisés dans votre message"}. Contact : {st.adaptation.contact.toLowerCase()}.</p>
      <button type="button" className="link small" onClick={() => setP((p) => ({ ...p, adaptation: undefined }))}>Modifier ma demande</button>
    </Panel>
  );
  return (
    <div className="pp-adapt">
      <Panel title="Adapter ma formation">
        <p className="muted small">Socrate adapte chaque formation aux personnes en situation de handicap ou ayant un besoin particulier, temporaire ou durable. Votre demande est lue par le seul référent handicap et reste confidentielle.</p>
        <div className="pp-fgroup"><span className="lbl">Votre besoin concerne</span>
          <div className="pp-checks">{NEEDS.map((n) => <label key={n} className={b.includes(n) ? "on" : ""}><input type="checkbox" checked={b.includes(n)} onChange={() => setB(b.includes(n) ? b.filter((x) => x !== n) : [...b, n])} /><i />{n}</label>)}</div>
        </div>
        <label className="pp-fgroup"><span className="lbl">Ce qui vous aiderait (facultatif)</span><textarea className="pp-textarea" rows={3} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Par exemple : supports en gros caractères, place près de l'écran, pauses toutes les heures…" /></label>
        <div className="pp-fgroup"><span className="lbl">Comment préférez-vous être contactée ?</span>
          <div className="pp-chips">{["Par message", "Par téléphone", "En visio"].map((c) => <button key={c} type="button" className={"pp-chip" + (contact === c ? " on" : "")} aria-pressed={contact === c} onClick={() => setContact(c)}>{c}</button>)}</div>
        </div>
        <label className="pp-consent"><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} /><span>J'accepte que ces informations soient utilisées uniquement pour organiser l'aménagement de ma formation.</span></label>
        <button type="button" className="btn solid small" disabled={!ok || (!b.length && !details.trim())} onClick={submit}><span>Envoyer au référent handicap</span><Picto name="fleche" size={16} /></button>
      </Panel>
      <Panel title="Ce que nous pouvons adapter" className="pp-adapt-side">
        <ul className="pp-fields">{["Supports agrandis ou en version audio", "Salle accessible, place réservée", "Rythme et pauses", "Temps majoré pour les quiz", "Sous-titres des vidéos", "Accompagnement individuel"].map((x) => <li key={x} className="ok"><i />{x}</li>)}</ul>
      </Panel>
    </div>
  );
}
