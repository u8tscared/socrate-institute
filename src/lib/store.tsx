import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { MAISONS, type Doc, type Maison, type Participant, type Status } from "./data";

// Démo : état partagé entre les espaces (ce qu'une Maison ajoute apparaît chez Socrate),
// gardé dans le navigateur de la personne qui regarde. Un vrai back-end remplacera ce fichier.

const KEY = "socrate-demo-v1";

interface State {
  maisons: Maison[];
  logos: Record<string, string>; // id maison -> data URL du logo importé
  toast: string | null;
}

interface Api extends State {
  maison: (id: string) => Maison;
  addParticipant: (mid: string, p: Omit<Participant, "id" | "status">) => void;
  removeParticipant: (mid: string, pid: string) => void;
  setStatus: (mid: string, pid: string, s: Status) => void;
  signDoc: (mid: string, did: string) => void;
  setLogo: (mid: string, url: string | null) => void;
  addDoc: (mid: string, d: Omit<Doc, "id">, programme?: Partial<Maison["programme"]>) => void;
  notify: (t: string) => void;
  reset: () => void;
}

const Ctx = createContext<Api>(null as any);

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...JSON.parse(raw), toast: null };
  } catch {}
  return { maisons: structuredClone(MAISONS), logos: {}, toast: null };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [st, setSt] = useState<State>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ maisons: st.maisons, logos: st.logos }));
    } catch {}
  }, [st.maisons, st.logos]);

  useEffect(() => {
    if (!st.toast) return;
    const t = setTimeout(() => setSt((s) => ({ ...s, toast: null })), 3200);
    return () => clearTimeout(t);
  }, [st.toast]);

  const api = useMemo<Api>(() => {
    const editMaison = (mid: string, f: (m: Maison) => Maison) =>
      setSt((s) => ({ ...s, maisons: s.maisons.map((m) => (m.id === mid ? f(m) : m)) }));
    return {
      ...st,
      maison: (id) => st.maisons.find((m) => m.id === id) ?? st.maisons[0],
      addParticipant: (mid, p) =>
        editMaison(mid, (m) => ({
          ...m,
          step: Math.max(m.step, 2),
          participants: [{ ...p, id: "n" + Date.now(), status: "invite" }, ...m.participants],
        })),
      removeParticipant: (mid, pid) =>
        editMaison(mid, (m) => ({ ...m, participants: m.participants.filter((x) => x.id !== pid) })),
      setStatus: (mid, pid, s) =>
        editMaison(mid, (m) => ({ ...m, participants: m.participants.map((x) => (x.id === pid ? { ...x, status: s } : x)) })),
      signDoc: (mid, did) =>
        editMaison(mid, (m) => ({
          ...m,
          step: Math.max(m.step, 2),
          docs: m.docs.map((d) => (d.id === did ? { ...d, state: "signe", date: "Signé à l'instant" } : d)),
        })),
      setLogo: (mid, url) =>
        setSt((s) => {
          const logos = { ...s.logos };
          if (url) logos[mid] = url;
          else delete logos[mid];
          return { ...s, logos };
        }),
      addDoc: (mid, d, programme) =>
        editMaison(mid, (m) => ({
          ...m,
          step: d.kind === "devis" ? Math.min(m.step, 1) : m.step,
          programme: { ...m.programme, ...programme },
          docs: [{ ...d, id: "d" + Date.now() }, ...m.docs.filter((x) => !(d.kind === "devis" && x.kind === "devis" && x.state === "a-signer"))],
        })),
      notify: (t) => setSt((s) => ({ ...s, toast: t })),
      reset: () => setSt({ maisons: structuredClone(MAISONS), logos: {}, toast: "Démo réinitialisée" }),
    };
  }, [st]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
