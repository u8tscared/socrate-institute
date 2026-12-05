/* src/docs · la bibliothèque de documents Socrate.
   import { openDoc, suggestDoc, DocViewer, DOCS } from "../docs";
   openDoc("fiche-etiquette")              ouvre la visionneuse plein écran depuis n'importe quel écran
   suggestDoc("Fiches mémo · Étiquette")   → id du document le plus proche d'un intitulé libre
   Route : #documents (bibliothèque), #documents-<id> (visionneuse, lien de partage). */
export { DocViewer, openDoc, shareUrl } from "./Viewer";
export { DOCS, findDoc, suggestDoc } from "./registry";
export type { DocDef, Espace, DocType } from "./model";
