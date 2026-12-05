import { Monogramme } from "../design";

/* Le chiffre d'une personne de l'équipe : le monogramme Socrate, toujours en arche. */
export function Monogram({ first, last, small, big }: { first: string; last?: string | null; small?: boolean; big?: boolean }) {
  return (
    <span className={"cx-mono" + (small ? " small" : "") + (big ? " big" : "")}>
      <Monogramme name={`${first} ${last ?? ""}`.trim()} frame="arche" size={big ? 120 : small ? 44 : 72} tone={big ? "latte" : "line"} />
    </span>
  );
}
