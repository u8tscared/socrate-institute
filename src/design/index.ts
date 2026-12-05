/* ==========================================================================
   src/design · LE LANGAGE VISUEL SOCRATE
   ==========================================================================
   Lire avant d'utiliser. Une seule règle : un trait Charcoal fin, un aplat Latte
   ou Clear latte, jamais de dégradé, jamais d'emoji, jamais d'icône de bibliothèque.
   Tout se dessine une fois (pathLength), rien ne rebondit. Vitrine : #langage.

   import { Picto, Filet, Cachet, Monogramme, Toile, Compteur, ArchReveal } from "../design";

   PICTOGRAMMES  <Picto name="malle" size={28} draw />        grille 32, 40 pictos (PICTO_NAMES)
                 noms : formation quiz emargement certificat facture maison participant formateur
                 agenda live academy podcast cadeau malle flacon ciseaux fil aiguille diamant
                 colonne laurier sceau plume cle sablier enveloppe epingle bourse graphe couronne
                 oeil comite boussole fleche coche plus telecharger bulle etoile
   ORNEMENTS     <Filet kind="simple|double|losange|grecque|laurier|perles" />  séparateur qui se dessine
                 <Coins /> (dans un parent position:relative)  <Coin />
                 <Cartouche tone="line|latte|ink">TEXTE</Cartouche>
                 <Arche fill="warm|latte|clatte|sand|ink|none">…</Arche>   <Arcade n={7} />
                 <Couronne size={140}>contenu</Couronne>    meander(n) → chemin de frise grecque
   SCEAUX        <Cachet initials="PP" text="…" tone="latte|ink|line" date="5 déc. 2026" spin />
                 <Monogramme name="Maison Aurèle" frame? tone="line|latte|ink" />  monogramOf(name), hashOf(s)
   FONDS         <Toile opacity={0.07} /> (absolu, parent relatif)   toileCss(ink, accent, opacity) → url() CSS
   MOUVEMENT     <Compteur to={1280} suffix=" €" />  <Anneau value={72} />  <Jauge value={40} />
                 <ArchReveal k={tab}>…</ArchReveal> transition de page en arche
                 <Rideau k={tab} /> voile Latte qui traverse l'écran au changement de page
                 <Ecriture text="…" /> phrase qui se pose mot à mot     EASE, EASE_DRAW
   TOKENS        TOKENS.colors / TOKENS.fonts
   ========================================================================== */
import "./design.css";

export { Picto, PICTOS, PICTO_NAMES, PICTO_LABELS, type PictoName } from "./pictos";
export { Filet, Coin, Coins, Cartouche, Arche, Arcade, Couronne, meander, type FiletKind } from "./ornaments";
export { Cachet, Monogramme, monogramOf, hashOf, type MonoFrame } from "./seal";
export { Toile, toileCss, Compteur, Anneau, Jauge, ArchReveal, Rideau, Ecriture, EASE, EASE_DRAW } from "./motion";

export const TOKENS = {
  colors: {
    sand: { hex: "#F9F8F0", name: "Sandy white", role: "Le fond, toujours" },
    warm: { hex: "#F1F0E9", name: "Warm grey", role: "Les surfaces" },
    clatte: { hex: "#E3D3C5", name: "Clear latte", role: "Rails, aplats secondaires" },
    latte: { hex: "#DCBFAA", name: "Latte", role: "L'unique accent, un aplat par dessin" },
    ink: { hex: "#252525", name: "Charcoal", role: "Le trait, le texte" },
  },
  fonts: {
    script: "Pinyon Script · la lettrine, le chiffre",
    sans: "DM Sans · les titres, en léger",
    text: "Arial · le texte courant",
  },
  stroke: "1,25 px à toute taille",
  ease: "cubic-bezier(0.22, 1, 0.36, 1)",
} as const;
