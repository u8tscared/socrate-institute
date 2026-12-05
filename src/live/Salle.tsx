import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Lettrine, Seal, Wordmark } from "../components/Brand";
import { Column, Glyph, Hourglass } from "../components/Illus";
import { Art } from "../components/Quiz2Kit";
import { Button, ease } from "../components/UI";
import { Picto } from "../design";
import { go } from "../lib/router";
import { useLiveGuest } from "./guest";
import { Bars, Confetti, Podium, SLIDE_ILL, WordCloud, mmss, useLeft } from "./kit";
import { askPermission, isIOS, isStandalone, permission, registerSW, unlockAudio, type Perm } from "./notify";
import type { PublicState } from "./protocol";
import { MODE_LABEL } from "./transport";
import "./live.css";

/* La salle, côté participant (#salle ou #salle-<code>) : pensée pour un téléphone tenu d'une main. */

export default function Salle({ code }: { code: string }) {
  useEffect(() => { registerSW(); }, []);
  if (!/^\d{4}$/.test(code)) return <CodeEntry initial={code} />;
  return <Room key={code} code={code} />;
}

function CodeEntry({ initial }: { initial: string }) {
  const [v, setV] = useState(initial.replace(/\D/g, "").slice(0, 4));
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (v.length === 4) { const t = setTimeout(() => go("salle", v), 250); return () => clearTimeout(t); } }, [v]);
  return (
    <div className="lv-phone">
      <header className="lv-ph-top"><Wordmark width={96} /></header>
      <main className="lv-ph-main center">
        <Seal size={132} text="EN SALLE · SOCRATE INSTITUTE · " />
        <h1><Lettrine>Rejoindre</Lettrine> la salle</h1>
        <p className="muted">Tapez le code à quatre chiffres projeté par votre formatrice.</p>
        <label className="lv-digits" onClick={() => ref.current?.focus()}>
          {[0, 1, 2, 3].map((i) => <span key={i} className={v.length === i ? "on" : ""}>{v[i] ?? ""}</span>)}
          <input ref={ref} value={v} onChange={(e) => setV(e.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" autoComplete="one-time-code" autoFocus aria-label="Code de la salle" />
        </label>
        <p className="small muted">Ou scannez le QR code avec l'appareil photo.</p>
      </main>
    </div>
  );
}

function Room({ code }: { code: string }) {
  const g = useLiveGuest(code);
  const [waited, setWaited] = useState(false);
  const [perm, setPerm] = useState<Perm>(permission);
  useEffect(() => { const t = setTimeout(() => setWaited(true), 7000); return () => clearTimeout(t); }, []);
  const s = g.state;
  const stale = s && Date.now() - g.lastAt > 12000;

  // nom déjà pris sur un autre téléphone : on repropose la liste
  useEffect(() => {
    if (!s || !g.join?.rid) return;
    const r = s.roster.find((x) => x.rid === g.join!.rid);
    if (r?.by && r.by !== g.pid) { const t = setTimeout(() => g.setJoin(null), 2500); return () => clearTimeout(t); }
  }, [s, g.join, g.pid]);

  const enable = async () => { unlockAudio(); await registerSW(); setPerm(await askPermission()); };

  if (!s) {
    return (
      <div className="lv-phone">
        <header className="lv-ph-top"><Wordmark width={96} /><span className={"lv-mode " + g.mode}><i />{MODE_LABEL[g.mode]}</span></header>
        <main className="lv-ph-main center">
          <Seal size={132} text={`SALLE ${code} · SOCRATE INSTITUTE · `} />
          {!waited ? <h2>Recherche de la salle {code}…</h2> : (
            <>
              <h2>La salle {code} ne répond pas</h2>
              <p className="muted">Vérifiez le code projeté, ou attendez que la formatrice ouvre la salle : cette page se connectera toute seule.</p>
              <Button variant="ghost" onClick={() => go("salle")}>Changer de code</Button>
            </>
          )}
        </main>
      </div>
    );
  }
  if (s.closed) {
    return (
      <div className="lv-phone">
        <header className="lv-ph-top"><Wordmark width={96} /></header>
        <main className="lv-ph-main center">
          <Seal size={132} spin={false} />
          <h1><Lettrine>Merci</Lettrine></h1>
          <p className="muted">La salle est fermée. Votre certificat et vos fiches mémo arrivent dans votre espace participant.</p>
          <Button onClick={() => go("participant")} icon={<Glyph.arrow />}>Mon espace participant</Button>
        </main>
      </div>
    );
  }

  const joined = g.join && g.me;
  return (
    <div className="lv-phone">
      <header className="lv-ph-top">
        <Wordmark width={88} />
        <span className={"lv-mode " + (stale ? "connexion" : g.mode)}><i />{stale ? "Reconnexion…" : g.mode === "realtime" ? "En direct" : "En direct"}</span>
        {joined && <span className="lv-ph-me">{g.me!.name}<b>{(s.board.find((b) => b.rid === g.me!.rid)?.pts ?? 0).toLocaleString("fr-FR")} pts</b></span>}
      </header>

      <AnimatePresence>
        {g.alert && joined && <Banner key={g.alert.id} title={g.alert.title} body={g.alert.body} onGo={() => { g.dismiss(); document.getElementById("lv-act")?.scrollIntoView({ behavior: "smooth", block: "start" }); }} onClose={g.dismiss} />}
      </AnimatePresence>

      {!joined ? (
        <Who s={s} pid={g.pid} pending={!!g.join} onPick={(j) => { enable(); g.setJoin(j); }} />
      ) : (
        <main className="lv-ph-main">
          <div className="lv-ph-training"><span>{s.training.title}</span><span>{s.training.maison} · {s.training.session}</span></div>
          {perm !== "granted" && <NotifHint perm={perm} onEnable={enable} />}
          <div id="lv-act">
            <AnimatePresence mode="wait">
              <motion.div key={s.act.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.55, ease }}>
                <Activity s={s} g={g} />
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      )}
    </div>
  );
}

function Banner({ title, body, onGo, onClose }: { title: string; body: string; onGo: () => void; onClose: () => void }) {
  useEffect(() => { const t = setTimeout(onClose, 7000); return () => clearTimeout(t); }, [onClose]);
  return (
    <motion.div className="lv-banner" role="alert" initial={{ y: -120, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -120, opacity: 0 }} transition={{ duration: 0.6, ease }} drag="y" dragConstraints={{ top: 0, bottom: 0 }} onDragEnd={(_, i) => { if (i.offset.y < -30) onClose(); }}>
      <span className="lv-banner-seal"><Picto name="live" size={22} /></span>
      <div><b>{title}</b><span>{body}</span></div>
      <button className="lv-banner-go" onClick={onGo}>Participer</button>
      <motion.i className="lv-banner-time" initial={{ scaleX: 1 }} animate={{ scaleX: 0 }} transition={{ duration: 7, ease: "linear" }} />
    </motion.div>
  );
}

function NotifHint({ perm, onEnable }: { perm: Perm; onEnable: () => void }) {
  const ios = isIOS() && !isStandalone();
  if (perm === "denied") return <p className="lv-ph-note">Notifications refusées : la page vibrera et sonnera tant qu'elle reste ouverte.</p>;
  if (perm === "unsupported" || ios)
    return <p className="lv-ph-note">{ios ? "Sur iPhone : touchez Partager puis « Sur l'écran d'accueil » pour recevoir les notifications de la salle." : "Gardez cette page ouverte : elle vous préviendra à chaque activité."}</p>;
  return <button className="lv-ph-note action" onClick={onEnable}><Glyph.today /> Activer les notifications de la salle</button>;
}

/* ---------- Qui êtes-vous ? ---------- */
function Who({ s, pid, pending, onPick }: { s: PublicState; pid: string; pending: boolean; onPick: (j: { rid?: string; name?: string }) => void }) {
  const [other, setOther] = useState(false);
  const [name, setName] = useState("");
  return (
    <main className="lv-ph-main">
      <div className="lv-ph-training"><span>{s.training.title}</span><span>{s.training.maison} · {s.training.session} · {s.training.place}</span></div>
      <h1><Lettrine>Bienvenue</Lettrine></h1>
      <p className="muted">Touchez votre nom pour rejoindre la salle. Votre téléphone vous préviendra à chaque quiz, sondage ou pause.</p>
      {pending && <p className="lv-ph-note">Connexion à la salle…</p>}
      <div className="lv-who">
        {s.roster.filter((r) => !r.rid.startsWith("g-")).map((r) => {
          const taken = !!r.by && r.by !== pid;
          return (
            <motion.button key={r.rid} whileTap={{ scale: 0.97 }} disabled={taken} onClick={() => onPick({ rid: r.rid })}>
              <span className="lv-ava">{r.name[0]}</span>{r.name}{taken && <small>déjà connecté·e</small>}
            </motion.button>
          );
        })}
      </div>
      {!other ? <button className="lv-link" onClick={() => setOther(true)}>Je ne suis pas dans la liste</button> : (
        <form className="lv-other" onSubmit={(e) => { e.preventDefault(); if (name.trim()) onPick({ name: name.trim() }); }}>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Votre prénom" autoFocus maxLength={30} aria-label="Votre prénom" />
          <Button type="submit" disabled={!name.trim()}>Rejoindre</Button>
        </form>
      )}
    </main>
  );
}

/* ---------- L'activité en cours, au téléphone ---------- */
type G = ReturnType<typeof useLiveGuest>;

function Activity({ s, g }: { s: PublicState; g: G }) {
  const a = s.act;
  const me = g.me!.rid;
  const got = s.tally.got.includes(me);
  const left = useLeft(s.left, s.seq);
  const rank = s.board.findIndex((b) => b.rid === me);

  if (a.kind === "accueil") {
    return (
      <div className="lv-ph-card center">
        <Seal size={120} text="EN SALLE · SOCRATE INSTITUTE · " />
        <h2>{a.resume ? "La formation reprend" : `Vous êtes en salle, ${g.me!.name.split(" ")[0]}`}</h2>
        <p className="muted">{a.resume ? "Retour à votre place : la formatrice reprend." : "Gardez ce téléphone à portée de main : il vibrera à chaque nouvelle activité."}</p>
        <p className="small muted">{s.connected} personnes connectées</p>
      </div>
    );
  }
  if (a.kind === "emargement") {
    return got || g.mine[0] === "signed" ? (
      <div className="lv-ph-card center">
        <motion.span className="lv-ok-mark" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.7, ease }}><Glyph.check /></motion.span>
        <h2>Présence signée</h2>
        <p className="muted">{got ? "Reçue par la formatrice. Elle figure sur la feuille d'émargement." : "Envoi à la formatrice…"}</p>
      </div>
    ) : (
      <div className="lv-ph-card">
        <div className="eyebrow">Émargement · {a.slot}</div>
        <h2>Signez du doigt</h2>
        <SignPad onDone={g.sign} />
      </div>
    );
  }
  if (a.kind === "quiz") {
    const picked = g.mine[0];
    const gain = s.gains?.[me];
    return (
      <div className="lv-ph-card">
        <div className="lv-ph-quizmeta"><span>Question {a.n} / {a.total}</span>{a.phase === "question" && left !== null && <b>{Math.ceil(left / 1000)} s</b>}</div>
        {a.phase === "question" && left !== null && <div className="lv-ph-timer"><motion.i animate={{ scaleX: left / (a.seconds * 1000) }} transition={{ duration: 0.25, ease: "linear" }} /></div>}
        <h2 className="lv-ph-q">{a.q.q}</h2>
        {a.q.type === "image" && a.q.art && <div className="lv-ph-art"><Art id={a.q.art} /></div>}
        {a.q.type !== "estimate" ? (
          <div className="lv-ph-opts">
            {a.q.options.map((o, k) => {
              const good = a.phase === "reveal" && s.solution?.good === k;
              const mineK = picked === k;
              return (
                <motion.button key={o} whileTap={{ scale: 0.97 }} disabled={a.phase !== "question" || picked !== undefined} className={(mineK ? "mine " : "") + (good ? "good " : "") + (a.phase === "reveal" && !good ? "dim" : "")} onClick={() => g.answer(k)}>
                  <span className="lv-bar-k">{"ABCD"[k]}</span>{o}
                </motion.button>
              );
            })}
          </div>
        ) : (
          <Estimate q={a.q} disabled={a.phase !== "question" || picked !== undefined} sent={picked as number | undefined} onSend={g.answer} truth={a.phase === "reveal" ? s.solution?.answer : undefined} />
        )}
        {a.phase === "question" && picked !== undefined && <p className="lv-ph-sent">{got ? "Réponse reçue par la formatrice" : "Envoi…"} · résultat à la fin du chrono</p>}
        {a.phase === "reveal" && (
          <motion.div className={"lv-ph-result" + (gain ? " win" : "")} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
            <b>{picked === undefined ? "Pas de réponse" : gain ? `+${gain.toLocaleString("fr-FR")} points` : "Pas cette fois"}</b>
            <span>{rank >= 0 ? `Vous êtes ${rank === 0 ? "premier·ère" : `${rank + 1}e`} sur ${s.board.length}` : "Le classement se construit"}</span>
            {s.solution?.fact && <p>{s.solution.fact}</p>}
          </motion.div>
        )}
      </div>
    );
  }
  if (a.kind === "sondage") {
    const voted = g.mine[0] as number | undefined;
    return (
      <div className="lv-ph-card">
        <div className="eyebrow">Sondage {a.phase === "reveal" ? "· résultats" : ""}</div>
        <h2 className="lv-ph-q">{a.question}</h2>
        {voted === undefined && a.phase === "open" ? (
          <div className="lv-ph-opts">{a.options.map((o, k) => <motion.button key={o} whileTap={{ scale: 0.97 }} onClick={() => g.answer(k)}><span className="lv-bar-k">{"ABCD"[k]}</span>{o}</motion.button>)}</div>
        ) : (
          <>
            <Bars options={a.options} counts={s.tally.counts ?? []} compact />
            <p className="lv-ph-sent">{voted !== undefined ? `Votre vote : ${a.options[voted]}` : "Sondage clos"} · {s.tally.n} votes</p>
          </>
        )}
      </div>
    );
  }
  if (a.kind === "nuage") return <Words s={s} g={g} prompt={a.prompt} />;
  if (a.kind === "pause") {
    return (
      <div className="lv-ph-card center">
        <div className="lv-ph-ill"><Hourglass /></div>
        <div className="eyebrow">Pause</div>
        <div className="lv-clock">{left !== null ? mmss(left) : "0:00"}</div>
        <p className="muted">Retour en salle à {a.until}. Ce téléphone vous rappellera.</p>
      </div>
    );
  }
  if (a.kind === "diapo") return <SlideCard a={a} />;
  if (a.kind === "podium") {
    return (
      <div className="lv-ph-card center lv-ph-podium">
        <Confetti n={40} />
        <div className="eyebrow">Classement final</div>
        <h2>{rank >= 0 ? (rank < 3 ? `Bravo, vous êtes sur le podium` : `Vous terminez ${rank + 1}e`) : "Merci pour votre participation"}</h2>
        <Podium board={s.board} />
      </div>
    );
  }
  return null;
}

function Estimate({ q, disabled, sent, onSend, truth }: { q: { min: number; max: number; step: number; unit: string }; disabled: boolean; sent?: number; onSend: (v: number) => void; truth?: number }) {
  const [v, setV] = useState(sent ?? Math.round((q.min + q.max) / 2 / q.step) * q.step);
  return (
    <div className="lv-ph-est">
      <output>{(sent ?? v).toLocaleString("fr-FR")} <small>{q.unit}</small></output>
      <input type="range" min={q.min} max={q.max} step={q.step} value={sent ?? v} disabled={disabled} onChange={(e) => setV(+e.target.value)} aria-label="Votre estimation" />
      <div className="lv-est-scale"><span>{q.min.toLocaleString("fr-FR")}</span><span>{q.max.toLocaleString("fr-FR")}</span></div>
      {truth !== undefined && <p className="lv-ph-truth">Réponse : <b>{truth.toLocaleString("fr-FR")} {q.unit}</b></p>}
      {!disabled && <Button onClick={() => onSend(v)} icon={<Glyph.check />}>Valider</Button>}
    </div>
  );
}

function Words({ s, g, prompt }: { s: PublicState; g: G; prompt: string }) {
  const [w, setW] = useState("");
  const n = g.mine.length;
  return (
    <div className="lv-ph-card">
      <div className="eyebrow">Nuage de mots</div>
      <h2 className="lv-ph-q">{prompt}</h2>
      {n < 3 ? (
        <form className="lv-other" onSubmit={(e) => { e.preventDefault(); if (w.trim()) { g.answer(w.trim()); setW(""); } }}>
          <input value={w} onChange={(e) => setW(e.target.value)} placeholder={n ? "Un autre mot ?" : "Votre mot"} maxLength={28} aria-label="Votre mot" />
          <Button type="submit" disabled={!w.trim()}>Envoyer</Button>
        </form>
      ) : <p className="lv-ph-sent">Merci : trois mots envoyés.</p>}
      {n > 0 && <div className="lv-ph-chips">{g.mine.map((x, i) => <span key={i}>{String(x)}</span>)}</div>}
      <div className="lv-ph-cloud"><WordCloud words={s.tally.words ?? []} /></div>
    </div>
  );
}

/* La diapositive au téléphone, avec un carnet : on garde la diapo pour la relire après. */
function SlideCard({ a }: { a: Extract<PublicState["act"], { kind: "diapo" }> }) {
  const KEY = "socrate-salle-notes";
  const [notes, setNotes] = useState<{ title: string; points: string[] }[]>(() => { try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; } });
  const kept = notes.some((n) => n.title === a.slide.title);
  const keep = () => {
    const next = kept ? notes.filter((n) => n.title !== a.slide.title) : [...notes, { title: a.slide.title, points: a.slide.points }];
    setNotes(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  };
  const dl = () => {
    const txt = "Mes notes · Socrate Institute\n\n" + notes.map((n) => `${n.title}\n${n.points.map((p) => "  · " + p).join("\n")}`).join("\n\n");
    const u = URL.createObjectURL(new Blob([txt], { type: "text/plain;charset=utf-8" }));
    Object.assign(document.createElement("a"), { href: u, download: "mes-notes-socrate.txt" }).click();
    setTimeout(() => URL.revokeObjectURL(u), 2000);
  };
  const Ill = useMemo(() => SLIDE_ILL[a.slide.ill] ?? Column, [a.slide.ill]);
  return (
    <div className="lv-ph-card">
      <div className="lv-ph-ill small"><Ill /></div>
      <div className="eyebrow">{a.slide.kicker} · {a.index} / {a.total}</div>
      <h2>{a.slide.title}</h2>
      <ol className="lv-ph-points">{a.slide.points.map((p, k) => <li key={p}><em>{k + 1}</em>{p}</li>)}</ol>
      <div className="row">
        <Button variant={kept ? "latte" : "ghost"} onClick={keep}>{kept ? "Gardée dans mes notes" : "Garder dans mes notes"}</Button>
        {notes.length > 0 && <button className="lv-link" onClick={dl}>Télécharger mes notes ({notes.length})</button>}
      </div>
    </div>
  );
}

/* Signature au doigt : un tracé SVG compact (quelques centaines d'octets) envoyé à la formatrice. */
function SignPad({ onDone }: { onDone: (path: string) => void }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [path, setPath] = useState("");
  const drawing = useRef(false);
  const last = useRef<[number, number] | null>(null);
  const pt = (e: React.PointerEvent) => {
    const r = cv.current!.getBoundingClientRect();
    return [Math.round(((e.clientX - r.left) / r.width) * 300), Math.round(((e.clientY - r.top) / r.height) * 120)] as [number, number];
  };
  useEffect(() => {
    const c = cv.current!;
    const ctx = c.getContext("2d")!;
    c.width = 600; c.height = 240;
    ctx.clearRect(0, 0, 600, 240);
    ctx.strokeStyle = "#252525"; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.lineJoin = "round";
    const p = new Path2D(path.replace(/(\d+)/g, (n) => String(+n * 2)));
    ctx.stroke(p);
  }, [path]);
  return (
    <div className="lv-sign">
      <canvas
        ref={cv}
        onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture(e.pointerId); drawing.current = true; const p = pt(e); last.current = p; setPath((d) => d + `M${p[0]} ${p[1]} `); }}
        onPointerMove={(e) => {
          if (!drawing.current) return;
          const p = pt(e), l = last.current!;
          if (Math.hypot(p[0] - l[0], p[1] - l[1]) < 3) return;
          last.current = p;
          setPath((d) => d + `L${p[0]} ${p[1]} `);
        }}
        onPointerUp={() => (drawing.current = false)}
        onPointerCancel={() => (drawing.current = false)}
        aria-label="Zone de signature"
      />
      <span className="lv-sign-line">Signature</span>
      <div className="row">
        <button className="lv-link" onClick={() => setPath("")} disabled={!path}>Effacer</button>
        <Button onClick={() => onDone(path.trim())} disabled={path.length < 20} icon={<Glyph.sign />}>Je signe</Button>
      </div>
    </div>
  );
}
