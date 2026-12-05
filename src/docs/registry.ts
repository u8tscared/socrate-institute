import { ADMIN_DOCS } from "./content-admin";
import { FICHES } from "./content-fiches";
import { LIVRET, SUPPORT } from "./content-luxe";
import { SOCRATE_DOCS } from "./content-socrate";
import type { DocDef } from "./model";

/* La bibliothèque complète, dans l'ordre d'affichage. */
export const DOCS: DocDef[] = [...FICHES, LIVRET, SUPPORT, ...ADMIN_DOCS, ...SOCRATE_DOCS];
export const findDoc = (id: string) => DOCS.find((d) => d.id === id);

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/* Le document le plus proche d'un intitulé libre (« Fiche mémo · Étiquette », « Certificats Q1 »…). */
export function suggestDoc(text: string, fallback = "livret-culture-luxe"): string {
  const t = norm(text);
  const rules: [RegExp, string][] = [
    [/disc|profil/, "fiche-disc"], [/emotion/, "fiche-intelligence-emotionnelle"], [/etiquette|elegance|savoir-etre|codes de l/, "fiche-etiquette"],
    [/projet|retroplanning|raci/, "fiche-gestion-projet"], [/culture|selling|intercult|international/, /selling|intercult|international/.test(t) ? "fiche-selling-across-cultures" : "fiche-culture-luxe"],
    [/qualiopi|indicateur/, "kit-qualiopi"], [/reglement/, "reglement-interieur"], [/lettre de mission|mission/, "lettre-de-mission"],
    [/formateur|accueil formateur|kit/, "livret-accueil-formateur"], [/convention/, "convention-formation"], [/convocation/, "convocation"],
    [/attestation|certificat/, "attestation"], [/emargement|presence/, "feuille-emargement"], [/positionnement/, "questionnaire-positionnement"],
    [/evaluation|satisfaction|a chaud/, "evaluation-a-chaud"], [/compte|bilan|rapport|cr\b/, "compte-rendu-session"], [/programme|deroule/, "programme-culture-luxe"],
    [/support|slide|diapo|presentation/, "support-culture-luxe-j1"], [/livret|trainee|onboarding/, "livret-culture-luxe"], [/fiche|memo/, "fiche-culture-luxe"],
  ];
  for (const [re, id] of rules) if (re.test(t)) return id;
  return fallback;
}
