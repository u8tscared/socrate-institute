import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { Lettrine, Seal, Wordmark } from "../components/Brand";
import { Glyph } from "../components/Illus";
import { Button, Tag, ease } from "../components/UI";
import { Filet, Picto } from "../design";
import { useStore } from "../lib/store";
import { POLLS, PROMPTS, SLIDES, agendaOf, fromMin, rosterOf, toMin, trainingsOf, type StepAction } from "./data";
import { fullName, shortName, useLiveHost, type HostData } from "./host";
import { QrCode, Stage } from "./kit";
import { PHONE_QUIZZES, roomUrl } from "./protocol";
import { MODE_LABEL } from "./transport";
import { registerSW } from "./notify";
import "./live.css";

/* Cockpit de session (#pilote) : la formatrice choisit sa session du jour, ouvre la salle,
   suit le déroulé minute par minute, fait l'appel et lance quiz, sondages, nuages de mots,
   pauses et diapositives. Les téléphones de la salle (#salle-<code>) reçoivent tout à l'instant. */

export default function Pilote() {
  const host = useLiveHost();
  useEffect(() => { registerSW(); }, []);
  return host.data && host.pub ? <Cockpit host={host} /> : <Picker onOpen={host.open} />;
}

function Picker({ onOpen }: { onOpen: ReturnType<typeof useLiveHost>["open"] }) {
  const { maisons } = useStore();
  const list = trainingsOf(maisons);
  return (
    <div className="lv-page">
      <header className="lv-top">
        <a href="#admin" className="lv-back" aria-label="Retour à l'espace Socrate"><Glyph.back /></a>
        <Wordmark width={110} />
        <span className="lv-top-title">Cockpit de session</span>
      </header>
      <main className="lv-pick">
        <div className="lv-pick-head">
          <Seal size={120} text="EN DIRECT · COCKPIT DE SESSION · " />
          <div>
            <div className="eyebrow">Session du jour</div>
            <h1><Lettrine>Ouvrir</Lettrine> une salle en direct</h1>
            <p className="lead">Choisissez la formation : la salle reçoit un code à quatre chiffres et un QR code. Chaque téléphone qui le scanne reçoit vos quiz, sondages et pauses en notification, à l'instant.</p>
          </div>
        </div>
        <Filet kind="losange" />
        <div className="lv-pick-grid">
          {list.map((t, i) => {
            const m = maisons.find((x) => x.id === t.maisonId)!;
            const roster = rosterOf(m, t.seats);
            return (
              <motion.article key={t.id} className="lv-pick-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08, duration: 0.7, ease }}>
                <div className="eyebrow">{t.maison} · {t.session}</div>
                <h3>{t.title}</h3>
                <p className="muted small">{t.topic}</p>
                <p className="small">{t.time} · {t.place}</p>
                <div className="lv-faces">{roster.slice(0, 7).map((r) => <span key={r.rid}>{r.first[0]}{r.last[0]}</span>)}<em>{roster.length} participants</em></div>
                <Button onClick={() => onOpen(t, roster)} icon={<Glyph.arrow />}>Ouvrir la salle</Button>
              </motion.article>
            );
          })}
        </div>
        <p className="muted small">Démonstration : les participants sont fictifs et une partie de la salle est simulée. Ouvrez la salle sur un téléphone pour la voir réagir en vrai.</p>
      </main>
    </div>
  );
}

type Host = ReturnType<typeof useLiveHost>;

function Cockpit({ host }: { host: Host }) {
  const h = host.data!, pub = host.pub!;
  const [project, setProject] = useState(false);
  // un quiz envoyé depuis l'écran projeté (#live) : on le lance dès l'arrivée dans le cockpit
  useEffect(() => {
    try {
      const raw = localStorage.getItem("socrate-live-pending");
      if (!raw) return;
      localStorage.removeItem("socrate-live-pending");
      host.launch(JSON.parse(raw));
    } catch {}
  }, []); // eslint-disable-line
  const names = useMemo(() => Object.fromEntries(h.roster.map((r) => [r.rid, shortName(r)])), [h.roster]);
  const url = roomUrl(h.code);
  const a = h.act;

  /* Clavier : espace ou flèche droite fait avancer le quiz, P projette, Échap quitte. */
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input,select,textarea")) return;
      if (e.key === " " || e.key === "ArrowRight") {
        if (a.kind === "quiz") { e.preventDefault(); a.phase === "question" ? host.reveal() : host.nextQuestion(); }
        else if (a.kind === "sondage" && a.phase === "open") { e.preventDefault(); host.reveal(); }
      }
      if (e.key === "p" || e.key === "P") setProject(true);
      if (e.key === "Escape") setProject(false);
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  });

  const projectOn = () => {
    setProject(true);
    document.documentElement.requestFullscreen?.().catch(() => {});
  };
  const projectOff = () => {
    setProject(false);
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  };
  useEffect(() => {
    const f = () => { if (!document.fullscreenElement) setProject(false); };
    document.addEventListener("fullscreenchange", f);
    return () => document.removeEventListener("fullscreenchange", f);
  }, []);

  return (
    <div className="lv-page">
      <header className="lv-top">
        <a href="#admin" className="lv-back" aria-label="Retour à l'espace Socrate"><Glyph.back /></a>
        <Wordmark width={110} />
        <span className="lv-top-title">Cockpit · {h.training.title} · {h.training.maison}</span>
        <span className={"lv-mode " + host.mode} title="Canal temps réel de la salle"><i />{MODE_LABEL[host.mode]}</span>
        <span className="lv-codepill">Code <b>{h.code}</b></span>
        <div className="lv-top-actions">
          <button className="btn small ghost" onClick={() => open(url, "_blank", "noopener")}><span>Téléphone d'essai</span></button>
          <button className="btn small solid" onClick={projectOn}><span>Projeter</span></button>
          <button className="btn small ghost" onClick={() => { if (confirm("Fermer la salle ? Les téléphones seront déconnectés.")) host.close(); }}><span>Fermer</span></button>
        </div>
      </header>

      <main className="lv-cockpit">
        <Agenda host={host} />

        <section className="lv-center">
          <Stage pub={pub} names={names} />
          <Controls host={host} />
          <LaunchPad host={host} />
        </section>

        <aside className="lv-side">
          <div className="lv-card lv-join">
            <QrCode text={url} size={132} />
            <div>
              <div className="eyebrow">Rejoindre</div>
              <p className="lv-join-code">{h.code}</p>
              <p className="small muted lv-join-url">{url.replace(/^https?:\/\//, "")}</p>
              <button className="lv-link" onClick={() => { navigator.clipboard?.writeText(url).then(() => {}, () => {}); }}>Copier le lien</button>
            </div>
          </div>
          <Roll host={host} />
          <Feed h={h} />
          <Exports h={h} />
        </aside>
      </main>

      <AnimatePresence>
        {project && (
          <motion.div className="lv-project" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
            <Stage pub={pub} names={names} big />
            <div className="lv-project-bar">
              <Controls host={host} dark />
              <button className="btn small ghost" onClick={projectOff}><span>Quitter la projection</span></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- Le déroulé minute par minute ---------- */
function Agenda({ host }: { host: Host }) {
  const h = host.data!;
  const steps = agendaOf(h.training);
  const start = toMin(steps[0].at);
  const clock = start + (Date.now() - h.openedAt) / 60000; // l'horloge de session part de 9h30 à l'ouverture
  const cur = h.step ?? 0;
  const delta = h.step !== null ? Math.round(toMin(steps[cur].at) + (Date.now() - h.actAt) / 60000 - clock) : 0;
  return (
    <section className="lv-agenda lv-card">
      <div className="lv-agenda-head">
        <div>
          <div className="eyebrow">Déroulé · {h.training.session}</div>
          <p className="lv-clock-s">{fromMin(clock)}</p>
        </div>
        <Tag tone={Math.abs(delta) <= 2 ? "ok" : delta > 0 ? "latte" : "wait"}>{Math.abs(delta) <= 2 ? "À l'heure" : delta > 0 ? `${delta} min d'avance` : `${-delta} min de retard`}</Tag>
      </div>
      <ol>
        {steps.map((s, i) => {
          const state = i === cur ? "now" : h.done.includes(i) || i < cur ? "done" : "next";
          const elapsed = i === cur ? Math.min(1, (Date.now() - h.actAt) / 60000 / s.dur) : 0;
          return (
            <li key={i} className={"lv-step-row " + state}>
              <time>{s.at.replace(":", "h")}</time>
              <span className="lv-dot" />
              <div>
                <b>{s.label}</b>
                <small>{s.dur} min · {s.detail}</small>
                {state === "now" && <span className="lv-prog"><motion.i animate={{ scaleX: elapsed }} transition={{ duration: 0.6 }} /></span>}
              </div>
              <button className="lv-go" onClick={() => host.launch(s.action, i)} aria-label={"Lancer : " + s.label}>{state === "now" ? "Relancer" : "Lancer"}</button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/* ---------- Les commandes de l'activité en cours ---------- */
function Controls({ host, dark }: { host: Host; dark?: boolean }) {
  const a = host.data!.act;
  return (
    <div className={"lv-controls" + (dark ? " dark" : "")}>
      {a.kind === "quiz" && a.phase === "question" && <Button onClick={host.reveal} icon={<Glyph.eye />}>Révéler la réponse</Button>}
      {a.kind === "quiz" && a.phase === "reveal" && <Button onClick={host.nextQuestion} icon={<Glyph.arrow />}>{a.n >= a.total ? "Podium final" : "Question suivante"}</Button>}
      {a.kind === "sondage" && a.phase === "open" && <Button onClick={host.reveal} icon={<Glyph.check />}>Clore le sondage</Button>}
      {a.kind === "diapo" && (
        <>
          <Button variant="ghost" disabled={a.index <= 1} onClick={() => host.launch({ kind: "diapo", slide: a.index - 2 })}>Diapositive précédente</Button>
          <Button disabled={a.index >= a.total} onClick={() => host.launch({ kind: "diapo", slide: a.index })} icon={<Glyph.arrow />}>Suivante</Button>
        </>
      )}
      {a.kind === "pause" && <Button variant="ghost" onClick={() => host.launch({ kind: "accueil" })}>Reprendre maintenant</Button>}
      {a.kind === "accueil" && <span className="lv-hint">Choisissez une activité : tous les téléphones la reçoivent en notification.</span>}
      {a.kind === "emargement" && <span className="lv-hint">Les signatures arrivent dans l'appel, à droite. Pointez à la main ceux qui n'ont pas de téléphone.</span>}
      {(a.kind === "nuage" || a.kind === "podium") && <span className="lv-hint">{a.kind === "nuage" ? "Chacun peut envoyer jusqu'à trois mots." : "Les points de la journée, toutes questions confondues."}</span>}
    </div>
  );
}

function LaunchPad({ host }: { host: Host }) {
  const [quiz, setQuiz] = useState(PHONE_QUIZZES[0]?.id ?? "");
  const [poll, setPoll] = useState(0);
  const [prompt, setPrompt] = useState(0);
  const [slide, setSlide] = useState(0);
  const [minutes, setMinutes] = useState(10);
  const go = (a: StepAction) => host.launch(a);
  return (
    <div className="lv-pad">
      <div className="lv-pad-item">
        <span className="lv-pad-k"><Picto name="quiz" /> Quiz</span>
        <select value={quiz} onChange={(e) => setQuiz(e.target.value)} aria-label="Quiz à lancer">{PHONE_QUIZZES.map((q) => <option key={q.id} value={q.id}>{q.title}</option>)}</select>
        <button className="lv-go solid" onClick={() => go({ kind: "quiz", quizId: quiz })}>Lancer</button>
      </div>
      <div className="lv-pad-item">
        <span className="lv-pad-k"><Picto name="graphe" /> Sondage</span>
        <select value={poll} onChange={(e) => setPoll(+e.target.value)} aria-label="Sondage à lancer">{POLLS.map((p, i) => <option key={i} value={i}>{p.question}</option>)}</select>
        <button className="lv-go solid" onClick={() => go({ kind: "sondage", poll })}>Lancer</button>
      </div>
      <div className="lv-pad-item">
        <span className="lv-pad-k"><Picto name="bulle" /> Nuage de mots</span>
        <select value={prompt} onChange={(e) => setPrompt(+e.target.value)} aria-label="Question du nuage">{PROMPTS.map((p, i) => <option key={i} value={i}>{p.prompt}</option>)}</select>
        <button className="lv-go solid" onClick={() => go({ kind: "nuage", prompt })}>Lancer</button>
      </div>
      <div className="lv-pad-item">
        <span className="lv-pad-k"><Picto name="colonne" /> Diapositive</span>
        <select value={slide} onChange={(e) => setSlide(+e.target.value)} aria-label="Diapositive à projeter">{SLIDES.map((s, i) => <option key={s.id} value={i}>{s.kicker} · {s.title}</option>)}</select>
        <button className="lv-go solid" onClick={() => go({ kind: "diapo", slide })}>Projeter</button>
      </div>
      <div className="lv-pad-item">
        <span className="lv-pad-k"><Picto name="sablier" /> Pause</span>
        <div className="lv-chips">{[1, 5, 10, 15].map((m) => <button key={m} className={minutes === m ? "on" : ""} onClick={() => setMinutes(m)}>{m} min</button>)}</div>
        <button className="lv-go solid" onClick={() => go({ kind: "pause", minutes })}>Lancer</button>
      </div>
      <div className="lv-pad-item">
        <span className="lv-pad-k"><Picto name="emargement" /> Salle</span>
        <div className="lv-chips">
          <button onClick={() => go({ kind: "emargement", slot: "Matin" })}>Émargement matin</button>
          <button onClick={() => go({ kind: "emargement", slot: "Après-midi" })}>Après-midi</button>
          <button onClick={() => go({ kind: "podium" })}>Podium</button>
          <button onClick={() => go({ kind: "accueil" })}>Accueil</button>
        </div>
      </div>
    </div>
  );
}

/* ---------- L'appel et l'émargement en direct ---------- */
function Roll({ host }: { host: Host }) {
  const h = host.data!;
  const slot = h.act.kind === "emargement" ? h.act.slot : h.sigs.some((s) => s.slot === "Après-midi") ? "Après-midi" : "Matin";
  const here = new Set(host.connected);
  const counts = { phone: h.roster.filter((r) => host.alive(r.rid)).length, here: here.size, signed: h.sigs.filter((s) => s.slot === slot).length };
  return (
    <div className="lv-card lv-roll">
      <div className="lv-roll-head">
        <div>
          <div className="eyebrow">Appel · émargement {slot.toLowerCase()}</div>
          <p className="small muted">{counts.here} connectés · {counts.phone} téléphone{counts.phone > 1 ? "s" : ""} réel{counts.phone > 1 ? "s" : ""} · {counts.signed} signatures</p>
        </div>
        <label className="lv-switch">
          <input type="checkbox" checked={h.simulate} onChange={(e) => host.setSimulate(e.target.checked)} />
          <i /><span>Salle simulée</span>
        </label>
      </div>
      <ul>
        {h.roster.map((r) => {
          const phone = host.alive(r.rid);
          const sig = h.sigs.find((s) => s.rid === r.rid && s.slot === slot);
          const st = r.excused ? "excused" : phone ? "phone" : here.has(r.rid) ? "sim" : "wait";
          return (
            <motion.li key={r.rid} layout className={"lv-person " + st} transition={{ duration: 0.5, ease }}>
              <span className="lv-ava">{r.first[0]}{r.last[0] ?? ""}</span>
              <div>
                <b>{fullName(r)}</b>
                <small>{r.excused ? "Absence excusée" : phone ? "Sur son téléphone" : here.has(r.rid) ? "Connecté·e (simulé)" : r.role}</small>
              </div>
              {sig ? (sig.path ? <svg className="lv-sig" viewBox="0 0 300 120" aria-label="Signature"><path d={sig.path} /></svg> : <span className="lv-sig-manual">Pointé·e</span>) : null}
              {!r.excused && <button className={"lv-tick" + (sig ? " on" : "")} onClick={() => host.markPresent(r.rid, slot)} aria-label={(sig ? "Retirer la présence de " : "Pointer présent : ") + fullName(r)}><Glyph.check /></button>}
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}

function Feed({ h }: { h: HostData }) {
  return (
    <div className="lv-card lv-feed">
      <div className="eyebrow">Fil de la session</div>
      <ul>
        <AnimatePresence initial={false}>
          {h.history.slice(0, 8).map((e) => (
            <motion.li key={e.id} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} transition={{ duration: 0.5, ease }} className={e.phone ? "phone" : ""}>
              <time>{new Date(e.at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</time>{e.text}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}

/* ---------- Exports : de vrais fichiers ---------- */
const download = (name: string, type: string, body: string) => {
  const u = URL.createObjectURL(new Blob([body], { type }));
  const el = Object.assign(document.createElement("a"), { href: u, download: name });
  document.body.appendChild(el); el.click(); el.remove();
  setTimeout(() => URL.revokeObjectURL(u), 2000);
};
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

function Exports({ h }: { h: HostData }) {
  const { notify, log } = useStore();
  const slug = `${h.training.maison}-${h.training.session}`.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const sheet = () => {
    const cell = (rid: string, slot: string) => {
      const s = h.sigs.find((x) => x.rid === rid && x.slot === slot);
      if (!s) return "<td class=e></td>";
      const when = new Date(s.at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
      return s.path ? `<td><svg viewBox="0 0 300 120" width="150" height="60"><path d="${esc(s.path)}" fill="none" stroke="#252525" stroke-width="2.2" stroke-linecap="round"/></svg><small>${when}</small></td>` : `<td>Pointé·e par la formatrice<small>${when}</small></td>`;
    };
    const rows = h.roster.map((r) => `<tr><td><b>${esc(fullName(r))}</b><small>${esc(r.role)}</small></td>${r.excused ? '<td colspan=2 class=x>Absence excusée</td>' : cell(r.rid, "Matin") + cell(r.rid, "Après-midi")}</tr>`).join("");
    const html = `<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><title>Feuille d'émargement · ${esc(h.training.title)}</title>
<style>body{font:14px/1.5 Arial,sans-serif;color:#252525;background:#F9F8F0;margin:40px}h1{font:300 30px 'DM Sans',Arial;margin:0 0 4px}p{margin:0 0 24px;color:#666}table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #ddd;padding:10px;text-align:left;vertical-align:middle}th{font-size:11px;letter-spacing:.15em;text-transform:uppercase;color:#777}small{display:block;color:#888;font-size:11px}td.e{background:#F1F0E9}td.x{color:#999;font-style:italic}@media print{body{margin:12mm;background:#fff}}</style>
<h1>Feuille d'émargement</h1><p>${esc(h.training.title)} · ${esc(h.training.maison)} · ${esc(h.training.session)} · ${esc(h.training.place)}<br>Formatrice : Pauline · signatures recueillies en direct sur téléphone (démonstration, participants fictifs)</p>
<table><thead><tr><th>Participant</th><th>Matin</th><th>Après-midi</th></tr></thead><tbody>${rows}</tbody></table></html>`;
    download(`emargement-${slug}.html`, "text/html", html);
    log("admin", `Feuille d'émargement téléchargée · ${h.training.title} · ${h.sigs.length} signatures`, "#pilote");
    notify("Feuille d'émargement téléchargée");
  };
  const csv = () => {
    const q = (s: string | number) => `"${String(s).replace(/"/g, '""')}"`;
    const names = Object.fromEntries(h.roster.map((r) => [r.rid, fullName(r)]));
    const lines = [["Classement", "Participant", "Points"].map(q).join(";")];
    Object.entries(h.scores).sort((a, b) => b[1] - a[1]).forEach(([rid, p], i) => lines.push([i + 1, names[rid] ?? "Invité", p].map(q).join(";")));
    lines.push("");
    h.results.forEach((r) => { lines.push(q(r.label)); r.lines.forEach((l) => lines.push(q(l))); lines.push(""); });
    download(`resultats-${slug}.csv`, "text/csv;charset=utf-8", "﻿" + lines.join("\n"));
    notify("Résultats de la session téléchargés");
  };
  return (
    <div className="lv-card lv-exports">
      <div className="eyebrow">Après la session</div>
      <button className="lv-link" onClick={sheet}>Feuille d'émargement signée (.html, imprimable)</button>
      <button className="lv-link" onClick={csv}>Résultats : classement, sondages, nuages (.csv)</button>
    </div>
  );
}
