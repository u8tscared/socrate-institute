import { useEffect, useState } from "react";

// Routage par ancre simple (#maison, #maison-participants…) : c'est la seule forme
// que la page de démo partage avec l'URL, et elle marche sur n'importe quel hébergement statique.

export type Route = { space: string; tab: string };

function parse(): Route {
  const h = decodeURIComponent(location.hash.slice(1));
  const [space = "", ...rest] = h.split("-");
  return { space, tab: rest.join("-") };
}

export function useRoute(): Route {
  const [r, setR] = useState(parse);
  useEffect(() => {
    const on = () => {
      setR(parse());
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    };
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  return r;
}

export const go = (space: string, tab?: string) => {
  location.hash = tab ? `${space}-${tab}` : space;
};
