/* Le moteur de la salle, côté formatrice : il tient l'état de la session (appel, activité en cours,
   réponses, points), le diffuse aux téléphones et anime les participants fictifs de la démo.
   La salle est gardée dans ce navigateur : un rechargement du cockpit ne la ferme pas. */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { QUIZ_BANK } from "../lib/content";
import { useStore } from "../lib/store";
import { POLLS, PROMPTS, SLIDES, type RosterEntry, type StepAction, type Training } from "./data";
import { cleanWord, newCode, phoneQuestions, points, solutionOf, toPhoneQ, uid, type Act, type GuestMsg, type LiveMsg, type PublicState } from "./protocol";
import { LiveLink, type LinkMode } from "./transport";

export const HOST_KEY = "socrate-live-host";
const ALIVE = 15000;

type Answer = { v: number | string; at: number };
export type Sig = { rid: string; slot: string; at: number; path: string; phone: boolean };
export type HostData = {
  code: string;
  training: Training;
  openedAt: number;
  simulate: boolean;
  roster: RosterEntry[];
  claims: Record<string, string>; // rid -> pid du téléphone
  simIn: string[];
  act: Act;
  actAt: number;
  deadline: number | null;
  quiz: { quizId: string; order: number[]; qi: number } | null;
  answers: Record<string, Answer[]>;
  gains: Record<string, number> | null;
  scores: Record<string, number>;
  sigs: Sig[];
  history: { id: string; at: number; text: string; phone?: boolean }[];
  step: number | null;
  done: number[];
  results: { at: number; label: string; lines: string[] }[];
};

export const shortName = (r: RosterEntry) => r.first + (r.last ? " " + r.last[0] + "." : "");
export const fullName = (r: RosterEntry) => (r.first + " " + r.last).trim();

export function readHost(): HostData | null {
  try { const raw = localStorage.getItem(HOST_KEY); return raw ? (JSON.parse(raw) as HostData) : null; } catch { return null; }
}

/* Une signature fictive : une boucle d'écriture tirée du prénom, pour que la feuille d'émargement
   de la démo ressemble à une vraie. */
export function fakeSignature(name: string) {
  let seed = [...name].reduce((a, c) => a + c.charCodeAt(0), 0);
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  let x = 20, d = `M${x} ${70 + rnd() * 20}`;
  const loops = 4 + Math.floor(rnd() * 3);
  for (let i = 0; i < loops; i++) {
    const w = 25 + rnd() * 25;
    d += ` C${Math.round(x + w * 0.2)} ${Math.round(20 + rnd() * 30)} ${Math.round(x + w * 0.9)} ${Math.round(20 + rnd() * 30)} ${Math.round(x + w * 0.5)} ${Math.round(70 + rnd() * 30)}`;
    x += w * 0.7;
    d += ` S${Math.round(x + 10)} ${Math.round(60 + rnd() * 25)} ${Math.round(x + 18)} ${Math.round(50 + rnd() * 30)}`;
  }
  d += ` M${Math.round(15 + rnd() * 20)} ${Math.round(100 + rnd() * 6)} L${Math.round(x)} ${Math.round(92 + rnd() * 10)}`;
  return d;
}

const archive = (h: HostData): HostData["results"] => {
  const a = h.act, all = Object.values(h.answers);
  if (a.kind === "sondage") {
    const c = a.options.map((_, k) => all.filter((x) => x[0]?.v === k).length);
    return [...h.results, { at: Date.now(), label: "Sondage · " + a.question, lines: a.options.map((o, k) => `${o} : ${c[k]}`) }];
  }
  if (a.kind === "nuage") {
    return [...h.results, { at: Date.now(), label: "Nuage de mots · " + a.prompt, lines: wordsOf(h).map(([w, n]) => `${w} : ${n}`) }];
  }
  if (a.kind === "quiz" && a.phase === "reveal") {
    const g = h.gains ?? {}, n = Object.keys(h.answers).length, ok = Object.values(g).filter((x) => x > 0).length;
    return [...h.results, { at: Date.now(), label: `Quiz · ${a.title} · Q${a.n}`, lines: [a.q.q, `${n} réponses, ${ok} justes`] }];
  }
  return h.results;
};

const wordsOf = (h: HostData): [string, number][] => {
  const m = new Map<string, number>();
  Object.values(h.answers).forEach((list) => list.forEach((x) => { const w = cleanWord(String(x.v)); if (w) m.set(w, (m.get(w) ?? 0) + 1); }));
  return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 40);
};

export function useLiveHost() {
  const { log, notify, addSignature } = useStore();
  const [data, setData] = useState<HostData | null>(readHost);
  const ref = useRef(data);
  const [mode, setMode] = useState<LinkMode>("connexion");
  const [, setTick] = useState(0);
  const seen = useRef<Record<string, number>>({});
  const link = useRef<LiveLink | null>(null);
  const seq = useRef(0);
  const pid = useRef(uid("h"));

  const commit = useCallback((next: HostData | null) => {
    ref.current = next;
    setData(next);
    try { next ? localStorage.setItem(HOST_KEY, JSON.stringify(next)) : localStorage.removeItem(HOST_KEY); } catch {}
  }, []);
  const mutate = useCallback((f: (h: HostData) => HostData) => { if (ref.current) commit(f(ref.current)); }, [commit]);

  const alive = (h: HostData, rid: string) => {
    const p = h.claims[rid];
    return !!p && Date.now() - (seen.current[p] ?? 0) < ALIVE;
  };
  const connected = (h: HostData) =>
    h.roster.filter((r) => alive(h, r.rid) || (h.simulate && !h.claims[r.rid] && h.simIn.includes(r.rid))).map((r) => r.rid);

  const toPublic = (h: HostData): PublicState => {
    const a = h.act, all = Object.entries(h.answers);
    const tally: PublicState["tally"] = { n: all.length, got: all.map(([rid]) => rid) };
    if (a.kind === "quiz" && a.q.type !== "estimate") tally.counts = a.q.options.map((_, k) => all.filter(([, x]) => x[0]?.v === k).length);
    if (a.kind === "quiz" && a.q.type === "estimate") tally.values = all.map(([, x]) => Number(x[0]?.v));
    if (a.kind === "sondage") tally.counts = a.options.map((_, k) => all.filter(([, x]) => x[0]?.v === k).length);
    if (a.kind === "nuage") tally.words = wordsOf(h);
    if (a.kind === "emargement") { const got = h.sigs.filter((s) => s.slot === a.slot).map((s) => s.rid); tally.got = got; tally.n = got.length; }
    let solution;
    if (a.kind === "quiz" && a.phase === "reveal" && h.quiz) solution = solutionOf(QUIZ_BANK.find((q) => q.id === h.quiz!.quizId)!.questions[h.quiz.order[h.quiz.qi]]);
    const names = Object.fromEntries(h.roster.map((r) => [r.rid, shortName(r)]));
    return {
      t: "state", code: h.code, seq: ++seq.current,
      training: { title: h.training.title, maison: h.training.maison, session: h.training.session, place: h.training.place },
      act: a, left: h.deadline ? Math.max(0, h.deadline - Date.now()) : null,
      roster: h.roster.filter((r) => !r.excused).map((r) => ({ rid: r.rid, name: shortName(r), by: h.claims[r.rid] })),
      tally, solution, gains: h.gains ?? undefined,
      board: Object.entries(h.scores).filter(([, p]) => p > 0).sort((x, y) => y[1] - x[1]).map(([rid, pts]) => ({ rid, name: names[rid] ?? "Invité", pts })),
      connected: connected(h).length,
      here: connected(h),
    };
  };

  const broadcast = useCallback(() => { const h = ref.current; if (h && link.current) link.current.send(toPublic(h)); }, []);

  /* ---------- gestes reçus des téléphones ---------- */
  const onGuest = useCallback((m: GuestMsg) => {
    const h = ref.current;
    if (!h) return;
    const first = !seen.current[m.pid];
    seen.current[m.pid] = Date.now();
    const ridOf = (x: HostData) => Object.keys(x.claims).find((r) => x.claims[r] === m.pid);

    if (m.t === "hello") {
      let next = h, joined: string | null = null;
      const mine = ridOf(h);
      if (m.rid && m.rid !== mine && h.roster.some((r) => r.rid === m.rid)) {
        const holder = h.claims[m.rid];
        if (!holder || Date.now() - (seen.current[holder] ?? 0) > ALIVE) {
          const claims = Object.fromEntries(Object.entries(h.claims).filter(([, p]) => p !== m.pid));
          claims[m.rid] = m.pid;
          next = { ...h, claims };
          const r = h.roster.find((x) => x.rid === m.rid)!;
          joined = fullName(r);
        }
      } else if (!m.rid && m.name && !mine) {
        const rid = "g-" + m.pid.slice(-6);
        const name = m.name.trim().slice(0, 30);
        next = { ...h, roster: [...h.roster.filter((r) => r.rid !== rid), { rid, first: name, last: "", role: "Invité·e", guest: true }], claims: { ...h.claims, [rid]: m.pid } };
        joined = name;
      }
      if (joined) {
        next = { ...next, history: [{ id: uid(), at: Date.now(), text: `${joined} a rejoint depuis son téléphone`, phone: true }, ...next.history].slice(0, 60) };
        commit(next);
        notify(`${joined} a rejoint la salle`);
      } else if (first) setTick((t) => t + 1);
      broadcast();
      return;
    }
    if (m.t === "bye") { delete seen.current[m.pid]; setTick((t) => t + 1); broadcast(); return; }

    const rid = ridOf(h);
    if (!rid || m.act !== h.act.id) return;
    const r = h.roster.find((x) => x.rid === rid)!;
    if (m.t === "answer") {
      const prev = h.answers[rid] ?? [];
      const a = h.act;
      if ((a.kind === "quiz" && (a.phase !== "question" || prev.length)) || (a.kind === "sondage" && (a.phase !== "open" || prev.length))) return;
      if (a.kind === "nuage" && (prev.length >= 3 || !cleanWord(String(m.value)))) return;
      if (a.kind !== "quiz" && a.kind !== "sondage" && a.kind !== "nuage") return;
      commit({ ...h, answers: { ...h.answers, [rid]: [...prev, { v: m.value, at: Date.now() }] } });
    }
    if (m.t === "sign" && h.act.kind === "emargement") {
      const slot = h.act.slot;
      if (h.sigs.some((s) => s.rid === rid && s.slot === slot)) return;
      commit({
        ...h,
        sigs: [...h.sigs, { rid, slot, at: Date.now(), path: m.path.slice(0, 6000), phone: true }],
        history: [{ id: uid(), at: Date.now(), text: `${fullName(r)} a signé l'émargement (${slot.toLowerCase()})`, phone: true }, ...h.history].slice(0, 60),
      });
      addSignature({ name: fullName(r), session: `${h.training.title} · ${h.training.session} · ${slot}`, maison: h.training.maison, role: "participant" });
      log("admin", `Émargement en direct : ${fullName(r)} a signé depuis son téléphone (${slot.toLowerCase()})`, "#pilote");
    }
    broadcast();
  }, [addSignature, broadcast, commit, log, notify]);

  /* ---------- le canal ---------- */
  const code = data?.code;
  const onGuestRef = useRef(onGuest);
  onGuestRef.current = onGuest;
  useEffect(() => {
    if (!code) return;
    const l = new LiveLink(code, { pid: pid.current, role: "host", name: "Formatrice" }, {
      msg: (m: LiveMsg) => { if (m.t !== "state") onGuestRef.current(m); },
      mode: setMode,
      presence: () => setTick((t) => t + 1),
    });
    link.current = l;
    setMode(l.mode);
    const t = setTimeout(broadcast, 50);
    return () => { clearTimeout(t); l.close(); link.current = null; };
  }, [code, broadcast]);

  useEffect(() => { broadcast(); }, [data, broadcast]);

  /* ---------- l'horloge : participants fictifs, fins de chrono, signes de vie ---------- */
  useEffect(() => {
    if (!code) return;
    let n = 0;
    const iv = setInterval(() => {
      const h = ref.current;
      if (!h) return;
      n++;
      let next = h;
      const now = Date.now();
      const free = h.roster.filter((r) => !r.excused && !r.guest && !h.claims[r.rid]);
      if (h.simulate) {
        const waiting = free.filter((r) => !h.simIn.includes(r.rid));
        if (waiting.length && Math.random() < 0.45) next = { ...next, simIn: [...next.simIn, waiting[0].rid] };
        const sims = free.filter((r) => next.simIn.includes(r.rid));
        const a = next.act;
        const answers = { ...next.answers };
        let changed = false, sigs = next.sigs;
        sims.forEach((r, k) => {
          const mine = answers[r.rid];
          if (a.kind === "quiz" && a.phase === "question" && !mine && Math.random() < 0.13 && next.quiz) {
            const q = QUIZ_BANK.find((x) => x.id === next.quiz!.quizId)!.questions[next.quiz.order[next.quiz.qi]];
            const sol = solutionOf(q);
            let v: number;
            if (q.type === "estimate") v = Math.round((q.answer + (Math.random() - 0.5) * (q.max - q.min) * 0.35) / q.step) * q.step;
            else v = Math.random() < 0.68 ? sol.good! : Math.floor(Math.random() * (a.q.type === "estimate" ? 1 : a.q.options.length));
            if (q.type === "estimate") v = Math.max(q.min, Math.min(q.max, v));
            answers[r.rid] = [{ v, at: now }]; changed = true;
          }
          if (a.kind === "sondage" && a.phase === "open" && !mine && Math.random() < 0.12) {
            const w = a.options.map((_, i) => (i === (k + a.question.length) % a.options.length ? 3 : 1) + (i === 0 ? 1 : 0));
            let pick = Math.random() * w.reduce((x, y) => x + y, 0), i = 0;
            while ((pick -= w[i]) > 0) i++;
            answers[r.rid] = [{ v: i, at: now }]; changed = true;
          }
          if (a.kind === "nuage" && (mine?.length ?? 0) < 2 && Math.random() < 0.09) {
            const pool = PROMPTS.find((p) => p.prompt === a.prompt)?.pool ?? PROMPTS[0].pool;
            answers[r.rid] = [...(mine ?? []), { v: pool[Math.floor(Math.random() * pool.length)], at: now }]; changed = true;
          }
          if (a.kind === "emargement" && Math.random() < 0.1 && !sigs.some((s) => s.rid === r.rid && s.slot === a.slot)) {
            sigs = [...sigs, { rid: r.rid, slot: a.slot, at: now, path: fakeSignature(r.first + r.last + a.slot), phone: false }];
          }
        });
        if (changed) next = { ...next, answers };
        if (sigs !== next.sigs) next = { ...next, sigs };
      }
      // fins de chrono
      const a = next.act;
      if (a.kind === "quiz" && a.phase === "question") {
        const conn = connected(next).length;
        if ((next.deadline && now >= next.deadline) || (conn > 0 && Object.keys(next.answers).length >= conn)) next = revealQuiz(next);
      }
      if (a.kind === "pause" && next.deadline && now >= next.deadline) {
        next = { ...next, results: archive(next), act: { kind: "accueil", id: uid("a"), resume: true }, actAt: now, deadline: null, answers: {}, gains: null, history: [{ id: uid(), at: now, text: "Fin de la pause : la salle est rappelée" }, ...next.history] };
      }
      if (next !== h) commit(next);
      else if (n % 5 === 0) broadcast(); // signe de vie toutes les ~2,5 s pour les retardataires
      if (n % 4 === 0) setTick((t) => t + 1);
    }, 500);
    return () => clearInterval(iv);
  }, [code, broadcast, commit]);

  /* ---------- les commandes de la formatrice ---------- */
  const open = useCallback((training: Training, roster: RosterEntry[]) => {
    const h: HostData = {
      code: newCode(), training, openedAt: Date.now(), simulate: true, roster, claims: {}, simIn: [],
      act: { kind: "accueil", id: uid("a") }, actAt: Date.now(), deadline: null, quiz: null, answers: {}, gains: null, scores: {},
      sigs: [], history: [{ id: uid(), at: Date.now(), text: "Salle ouverte" }], step: 0, done: [], results: [],
    };
    commit(h);
    log("admin", `Salle en direct ouverte · ${training.title} · ${training.maison} · code ${h.code}`, "#pilote");
    notify(`Salle ouverte · code ${h.code}`);
  }, [commit, log, notify]);

  const close = useCallback(() => {
    const h = ref.current;
    if (h) {
      link.current?.send({ ...toPublic(h), closed: true });
      log("admin", `Salle en direct fermée · ${h.training.title} · ${connected(h).length} connectés`, "#pilote");
    }
    commit(null);
  }, [commit, log]);

  const say = (h: HostData, text: string): HostData => ({ ...h, history: [{ id: uid(), at: Date.now(), text }, ...h.history].slice(0, 60) });

  const launch = useCallback((a: StepAction, step?: number) => {
    mutate((h0) => {
      const now = Date.now();
      let h: HostData = { ...h0, results: archive(h0), answers: {}, gains: null, deadline: null, actAt: now, step: step ?? h0.step, done: step !== undefined && !h0.done.includes(step) ? [...h0.done, step] : h0.done };
      switch (a.kind) {
        case "accueil": return say({ ...h, act: { kind: "accueil", id: uid("a") }, quiz: null }, "Retour à l'accueil");
        case "emargement": return say({ ...h, act: { kind: "emargement", id: uid("a"), slot: a.slot }, quiz: null }, `Émargement ouvert (${a.slot.toLowerCase()})`);
        case "diapo": { const s = SLIDES[a.slide] ?? SLIDES[0]; return say({ ...h, act: { kind: "diapo", id: uid("a"), slide: s, index: SLIDES.indexOf(s) + 1, total: SLIDES.length }, quiz: null }, `Diapositive · ${s.title}`); }
        case "sondage": { const p = POLLS[a.poll] ?? POLLS[0]; return say({ ...h, act: { kind: "sondage", id: uid("a"), question: p.question, options: p.options, phase: "open" }, quiz: null }, `Sondage · ${p.question}`); }
        case "nuage": { const p = PROMPTS[a.prompt] ?? PROMPTS[0]; return say({ ...h, act: { kind: "nuage", id: uid("a"), prompt: p.prompt }, quiz: null }, `Nuage de mots · ${p.prompt}`); }
        case "pause": {
          const until = new Date(now + a.minutes * 60000);
          return say({ ...h, act: { kind: "pause", id: uid("a"), minutes: a.minutes, until: `${until.getHours()}h${String(until.getMinutes()).padStart(2, "0")}` }, deadline: now + a.minutes * 60000, quiz: null }, `Pause de ${a.minutes} minutes`);
        }
        case "podium": return say({ ...h, act: { kind: "podium", id: uid("a") }, quiz: null }, "Podium projeté");
        case "quiz": {
          const order = phoneQuestions(a.quizId).slice(0, 6).map((x) => x.i);
          return say(questionAct({ ...h, quiz: { quizId: a.quizId, order, qi: 0 } }), `Quiz lancé · ${QUIZ_BANK.find((q) => q.id === a.quizId)?.title}`);
        }
      }
    });
  }, [mutate]);

  const reveal = useCallback(() => mutate((h) => {
    if (h.act.kind === "quiz" && h.act.phase === "question") return revealQuiz(h);
    if (h.act.kind === "sondage" && h.act.phase === "open") return { ...h, act: { ...h.act, phase: "reveal" } };
    return h;
  }), [mutate]);

  const nextQuestion = useCallback(() => mutate((h) => {
    if (!h.quiz) return h;
    const results = archive(h);
    if (h.quiz.qi + 1 >= h.quiz.order.length) {
      const top = Object.entries(h.scores).sort((a, b) => b[1] - a[1])[0];
      const r = top && h.roster.find((x) => x.rid === top[0]);
      if (r) log("admin", `Quiz en direct terminé · ${r ? fullName(r) : ""} en tête avec ${top[1]} points`, "#pilote");
      return say({ ...h, results, act: { kind: "podium", id: uid("a") }, quiz: null, answers: {}, gains: null, deadline: null }, "Podium final");
    }
    return questionAct({ ...h, results, answers: {}, gains: null, quiz: { ...h.quiz, qi: h.quiz.qi + 1 } });
  }), [mutate, log]);

  const setSimulate = useCallback((on: boolean) => mutate((h) => ({ ...h, simulate: on })), [mutate]);

  const markPresent = useCallback((rid: string, slot: string) => mutate((h) => {
    if (h.sigs.some((s) => s.rid === rid && s.slot === slot)) return { ...h, sigs: h.sigs.filter((s) => !(s.rid === rid && s.slot === slot)) };
    const r = h.roster.find((x) => x.rid === rid);
    return say({ ...h, sigs: [...h.sigs, { rid, slot, at: Date.now(), path: "", phone: false }] }, `${r ? fullName(r) : "Participant"} pointé·e présent·e (${slot.toLowerCase()})`);
  }), [mutate]);

  const pub = useMemo(() => (data ? toPublic(data) : null), [data, mode]); // eslint-disable-line
  return { data, pub, mode, open, close, launch, reveal, nextQuestion, setSimulate, markPresent, alive: (rid: string) => (data ? alive(data, rid) : false), connected: data ? connected(data) : [] };
}

function questionAct(h: HostData): HostData {
  const z = h.quiz!;
  const quiz = QUIZ_BANK.find((q) => q.id === z.quizId)!;
  const q = quiz.questions[z.order[z.qi]];
  const seconds = q.type === "estimate" ? 25 : 20;
  return { ...h, act: { kind: "quiz", id: uid("a"), quizId: quiz.id, title: quiz.title, n: z.qi + 1, total: z.order.length, q: toPhoneQ(q), phase: "question", seconds }, actAt: Date.now(), deadline: Date.now() + seconds * 1000 };
}

function revealQuiz(h: HostData): HostData {
  if (h.act.kind !== "quiz" || !h.quiz) return h;
  const q = QUIZ_BANK.find((x) => x.id === h.quiz!.quizId)!.questions[h.quiz.order[h.quiz.qi]];
  const dl = h.deadline ?? Date.now(), span = h.act.seconds * 1000;
  const gains: Record<string, number> = {};
  Object.entries(h.answers).forEach(([rid, list]) => { const x = list[0]; if (x) gains[rid] = points(q, x.v, (dl - x.at) / span); });
  const scores = { ...h.scores };
  Object.entries(gains).forEach(([rid, g]) => (scores[rid] = (scores[rid] ?? 0) + g));
  return { ...h, act: { ...h.act, phase: "reveal" }, deadline: null, gains, scores };
}
