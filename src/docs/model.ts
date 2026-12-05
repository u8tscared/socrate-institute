import type { ReactElement } from "react";
import type { PictoName } from "../design";
import type { Format } from "./parts";

/* Un document de la bibliothèque Socrate : métadonnées + pages réellement mises en page. */

export type Espace = "participant" | "maison" | "formateur" | "socrate";
export type DocType = "fiche" | "livret" | "support" | "programme" | "administratif" | "evaluation" | "qualite" | "modele";

export interface DocDef {
  id: string;
  title: string;
  short: string;          // titre court du bandeau de page
  sub: string;            // une phrase de description
  espace: Espace[];       // les espaces où il est rangé
  type: DocType;
  format: Format;
  picto: PictoName;
  ref: string;            // référence documentaire (pied de page)
  updated: string;        // date de version, lisible
  keywords: string;       // pour la recherche et le rapprochement
  pages: () => ReactElement[];
}

export const ESPACES: { id: Espace; label: string; picto: PictoName; line: string }[] = [
  { id: "participant", label: "Participant", picto: "participant", line: "Fiches mémo, livret, supports" },
  { id: "maison", label: "Maison", picto: "maison", line: "Programme, convention, comptes rendus" },
  { id: "formateur", label: "Formateur", picto: "formateur", line: "Kit d'animation, lettre de mission" },
  { id: "socrate", label: "Socrate · Qualiopi", picto: "sceau", line: "Qualité, règlement, preuves" },
];

export const TYPES: { id: DocType; label: string }[] = [
  { id: "fiche", label: "Fiche mémo" },
  { id: "livret", label: "Livret" },
  { id: "support", label: "Support de formation" },
  { id: "programme", label: "Programme" },
  { id: "administratif", label: "Administratif" },
  { id: "evaluation", label: "Évaluation" },
  { id: "qualite", label: "Qualité · Qualiopi" },
  { id: "modele", label: "Modèle" },
];
export const typeLabel = (t: DocType) => TYPES.find((x) => x.id === t)?.label ?? t;
