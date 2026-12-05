import { useSyncExternalStore } from "react";

/* Favoris et documents récemment ouverts, gardés dans le navigateur (comme le reste de la démo). */

type Prefs = { favs: string[]; recent: { id: string; at: number }[] };
const KEY = "socrate-docs";
let cur: Prefs = read();
const subs = new Set<() => void>();

function read(): Prefs {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || "null");
    if (p && Array.isArray(p.favs) && Array.isArray(p.recent)) return p;
  } catch { /* stockage indisponible */ }
  return { favs: ["fiche-culture-luxe", "kit-qualiopi"], recent: [] };
}
function write(p: Prefs) {
  cur = p;
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* idem */ }
  subs.forEach((f) => f());
}

export const useDocPrefs = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => cur);
export const isFav = (id: string) => cur.favs.includes(id);
export function toggleFav(id: string) {
  const on = !cur.favs.includes(id);
  write({ ...cur, favs: on ? [id, ...cur.favs] : cur.favs.filter((x) => x !== id) });
  return on;
}
export function markOpened(id: string) {
  write({ ...cur, recent: [{ id, at: Date.now() }, ...cur.recent.filter((r) => r.id !== id)].slice(0, 8) });
}
if (typeof window !== "undefined") addEventListener("storage", (e) => { if (e.key === KEY) { cur = read(); subs.forEach((f) => f()); } });
