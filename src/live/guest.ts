/* Le téléphone d'un participant : il écoute la salle, signale sa présence toutes les quelques
   secondes et prévient (bannière, notification système, vibration, son) à chaque nouvelle activité. */

import { useCallback, useEffect, useRef, useState } from "react";
import { roomUrl, uid, type Act, type GuestMsg, type PublicState } from "./protocol";
import { LiveLink, type LinkMode } from "./transport";
import { buzz, chime, systemNotify } from "./notify";

const PID_KEY = "socrate-live-pid";
/* Un identifiant par onglet : deux onglets d'un même navigateur font deux téléphones dans la démo. */
const devicePid = () => {
  try {
    let p = sessionStorage.getItem(PID_KEY);
    if (!p) { p = uid("p"); sessionStorage.setItem(PID_KEY, p); }
    return p;
  } catch { return uid("p"); }
};

export type Join = { rid?: string; name?: string };
export type Alert = { id: string; title: string; body: string };

export function describe(a: Act, s: PublicState): { title: string; body: string } {
  switch (a.kind) {
    case "quiz": return { title: `Quiz en direct · question ${a.n} sur ${a.total}`, body: a.q.q };
    case "sondage": return { title: "Sondage en direct", body: a.question };
    case "nuage": return { title: "Nuage de mots", body: a.prompt };
    case "pause": return { title: `Pause · ${a.minutes} minute${a.minutes > 1 ? "s" : ""}`, body: `Retour en salle à ${a.until}` };
    case "diapo": return { title: "Nouvelle diapositive", body: a.slide.title };
    case "emargement": return { title: `Émargement · ${a.slot.toLowerCase()}`, body: "Signez votre présence d'un geste" };
    case "podium": return { title: "Podium final", body: "Découvrez le classement de la salle" };
    default: return a.resume ? { title: "La formation reprend", body: "Retour en salle, on reprend" } : { title: s.training.title, body: "Bienvenue dans la salle" };
  }
}

export function useLiveGuest(code: string) {
  const pid = useRef(devicePid());
  const joinKey = "socrate-live-join-" + code;
  const [state, setState] = useState<PublicState | null>(null);
  const [mode, setMode] = useState<LinkMode>("connexion");
  const [lastAt, setLastAt] = useState(0);
  const [join, setJoinState] = useState<Join | null>(() => { try { return JSON.parse(sessionStorage.getItem(joinKey) ?? "null"); } catch { return null; } });
  const [mine, setMine] = useState<Record<string, (number | string)[]>>({});
  const [alert, setAlert] = useState<Alert | null>(null);
  const link = useRef<LiveLink | null>(null);
  const joinRef = useRef(join);
  joinRef.current = join;

  const hello = useCallback(() => {
    const j = joinRef.current;
    link.current?.send({ t: "hello", pid: pid.current, rid: j?.rid, name: j?.name });
  }, []);

  useEffect(() => {
    const l = new LiveLink(code, { pid: pid.current, role: "guest" }, {
      msg: (m) => {
        if (m.t !== "state" || m.code !== code) return;
        // l'ordre d'arrivée peut varier entre les deux voies : on garde le plus récent
        // (sauf si la formatrice a rechargé son cockpit et repart de zéro)
        setState((prev) => (prev && m.seq < prev.seq && m.seq > 3 && !m.closed ? prev : m));
        setLastAt(Date.now());
      },
      mode: setMode,
    });
    link.current = l;
    const t0 = setTimeout(hello, 120);
    const iv = setInterval(hello, 4000);
    const bye = () => l.send({ t: "bye", pid: pid.current });
    addEventListener("pagehide", bye);
    return () => { clearTimeout(t0); clearInterval(iv); removeEventListener("pagehide", bye); bye(); l.close(); link.current = null; };
  }, [code, hello]);

  const setJoin = useCallback((j: Join | null) => {
    setJoinState(j);
    joinRef.current = j;
    try { j ? sessionStorage.setItem(joinKey, JSON.stringify(j)) : sessionStorage.removeItem(joinKey); } catch {}
    setTimeout(hello, 0);
  }, [hello, joinKey]);

  /* Nouvelle activité : bannière, notification système, vibration, son. */
  const prevAct = useRef<string | null>(null);
  const prevPhase = useRef<string | null>(null);
  useEffect(() => {
    if (!state || state.closed) return;
    const a = state.act;
    const phase = a.kind === "quiz" || a.kind === "sondage" ? a.phase : "";
    if (prevAct.current && prevAct.current !== a.id && joinRef.current) {
      const d = describe(a, state);
      setAlert({ id: a.id, ...d });
      buzz();
      chime();
      systemNotify(d.title, d.body, roomUrl(code), "socrate-salle-" + code);
    } else if (prevAct.current === a.id && prevPhase.current === "question" && phase === "reveal") {
      buzz([60]);
    }
    prevAct.current = a.id;
    prevPhase.current = phase;
  }, [state, code]);

  const send = useCallback((m: GuestMsg) => link.current?.send(m), []);
  const answer = useCallback((value: number | string) => {
    const s = state;
    if (!s) return;
    setMine((x) => ({ ...x, [s.act.id]: [...(x[s.act.id] ?? []), value] }));
    send({ t: "answer", pid: pid.current, act: s.act.id, value });
    buzz([25]);
  }, [state, send]);
  const sign = useCallback((path: string) => {
    if (!state) return;
    setMine((x) => ({ ...x, [state.act.id]: ["signed"] }));
    send({ t: "sign", pid: pid.current, act: state.act.id, path });
    buzz([25]);
  }, [state, send]);

  // Une réponse non accusée (message perdu) est renvoyée au signe de vie suivant.
  useEffect(() => {
    if (!state) return;
    const my = state.roster.find((r) => r.by === pid.current)?.rid;
    const sent = mine[state.act.id];
    if (!my || !sent?.length || state.tally.got.includes(my) || sent[0] === "signed") return;
    const t = setTimeout(() => send({ t: "answer", pid: pid.current, act: state.act.id, value: sent[0] }), 1500);
    return () => clearTimeout(t);
  }, [state, mine, send]);

  const me = state?.roster.find((r) => r.by === pid.current) ?? null;
  return { pid: pid.current, state, mode, lastAt, join, setJoin, me, mine: state ? mine[state.act.id] ?? [] : [], answer, sign, alert, dismiss: () => setAlert(null) };
}
