import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { MAISONS, type Doc, type Maison, type Participant, type Status } from "./data";
import { BILLS, FREELANCERS, type Bill, type Freelancer } from "./office";

/* Fil commun : chaque action d'un espace laisse une trace visible dans les autres
   (une facture envoyée par un trainer arrive dans la facturation admin, etc.). */
export interface Activity { id: string; at: number; space: "admin" | "maison" | "participant" | "formateur" | "stagiaire"; text: string; href?: string }
export interface Signature { id: string; at: number; name: string; session: string; maison?: string; role: "participant" | "formateur" }

// Démo : état partagé entre les espaces (ce qu'une Maison ajoute apparaît chez Socrate),
// gardé dans le navigateur de la personne qui regarde. Un vrai back-end remplacera ce fichier.

const KEY = "socrate-demo-v2";

const fresh = (): Omit<State, "toast"> => ({
  maisons: structuredClone(MAISONS), logos: {},
  bills: structuredClone(BILLS), freelancers: structuredClone(FREELANCERS),
  signatures: [], activity: [],
});

interface State {
  maisons: Maison[];
  logos: Record<string, string>; // id maison -> data URL du logo importé
  toast: string | null;
  bills: Bill[];
  freelancers: Freelancer[];
  signatures: Signature[];
  activity: Activity[];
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
  /* Interconnexion */
  addBill: (b: Omit<Bill, "id">) => string;
  updateBill: (id: string, patch: Partial<Bill>) => void;
  addFreelancer: (f: Freelancer) => void;
  updateFreelancer: (id: string, patch: Partial<Freelancer>) => void;
  addSignature: (s: Omit<Signature, "id" | "at">) => void;
  log: (space: Activity["space"], text: string, href?: string) => void;
  reset: () => void;
}

const Ctx = createContext<Api>(null as any);

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...fresh(), ...JSON.parse(raw), toast: null };
  } catch {}
  return { ...fresh(), toast: null };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [st, setSt] = useState<State>(load);

  useEffect(() => {
    try {
      const { toast: _t, ...keep } = st;
      localStorage.setItem(KEY, JSON.stringify(keep));
    } catch {}
  }, [st.maisons, st.logos, st.bills, st.freelancers, st.signatures, st.activity]);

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
      addBill: (b) => {
        const id = "b" + Date.now() + Math.random().toString(36).slice(2, 5);
        setSt((s) => ({ ...s, bills: [{ ...b, id } as Bill, ...s.bills] }));
        return id;
      },
      updateBill: (id, patch) => setSt((s) => ({ ...s, bills: s.bills.map((b) => (b.id === id ? { ...b, ...patch } : b)) })),
      addFreelancer: (f) => setSt((s) => ({ ...s, freelancers: [...s.freelancers.filter((x) => x.id !== f.id), f] })),
      updateFreelancer: (id, patch) => setSt((s) => ({ ...s, freelancers: s.freelancers.map((f) => (f.id === id ? { ...f, ...patch } : f)) })),
      addSignature: (sg) => setSt((s) => ({ ...s, signatures: [{ ...sg, id: "s" + Date.now(), at: Date.now() }, ...s.signatures] })),
      log: (space, text, href) =>
        setSt((s) => ({ ...s, activity: [{ id: "a" + Date.now() + Math.random().toString(36).slice(2, 5), at: Date.now(), space, text, href }, ...s.activity].slice(0, 80) })),
      reset: () => {
        try { Object.keys(localStorage).filter((k) => k.startsWith("socrate-") && k !== "socrate-session" && !k.includes("cabinet") && k !== KEY).forEach((k) => localStorage.removeItem(k)); } catch {}
        setTimeout(() => location.reload(), 400);
        setSt({ ...fresh(), toast: "Démo réinitialisée" });
      },
    };
  }, [st]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
