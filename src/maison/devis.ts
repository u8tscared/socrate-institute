import type { Maison } from "../lib/data";
import type { Line } from "../lib/office";
import type { Brief } from "./state";

/* Devis indicatif d'un brief : barème public de démonstration, purement fictif. */

export const AMBITIONS = {
  essentiel: { label: "Essentiel", day: 2400, d: "Un formateur, supports Socrate, quiz live." },
  signature: { label: "Signature", day: 3400, d: "Supports aux codes de la Maison, capsules vidéo, fiche mémo." },
  prestige: { label: "Prestige", day: 4800, d: "Contenus sur mesure, intervenant expert, cérémonie de remise." },
} as const;

export const OBJECTIFS: { id: string; p: "diamant" | "plume" | "cle" | "boussole" | "couronne" | "comite"; modules: string[] }[] = [
  { id: "Transmettre l'histoire des icônes", p: "plume", modules: ["L'histoire de la Maison", "Les icônes et leur récit", "Raconter en boutique", "Quiz des icônes"] },
  { id: "Élever l'art de recevoir", p: "cle", modules: ["Le cérémonial d'accueil", "Lire un client", "Le salon privé", "Mises en situation"] },
  { id: "Maîtriser les matières et savoir-faire", p: "diamant", modules: ["Les matières nobles", "Les gestes d'atelier", "Vocabulaire et toucher", "Atelier sensoriel"] },
  { id: "Vendre à une clientèle internationale", p: "boussole", modules: ["Codes culturels", "Langues et politesses", "Clientèle voyageuse", "Jeux de rôle"] },
  { id: "Former les managers de boutique", p: "couronne", modules: ["Le management vibrant", "Coacher sur le terrain", "Rituels d'équipe", "Plan d'action"] },
  { id: "Préparer un lancement de collection", p: "comite", modules: ["L'intention de la collection", "Les pièces clés", "Le récit de lancement", "Répétition générale"] },
];

export function quoteOf(b: Brief): { lines: Line[]; ht: number } {
  const a = AMBITIONS[b.ambition];
  const groups = Math.max(1, Math.ceil(b.effectif / 12));
  const days = b.sessions * groups;
  const lines: Line[] = [
    { label: "Conception pédagogique et adaptation aux codes de la Maison", qty: 1, unit: "forfait", price: b.ambition === "prestige" ? 4800 : b.ambition === "signature" ? 2800 : 1200 },
    { label: `Animation · ${b.sessions} journée${b.sessions > 1 ? "s" : ""} × ${groups} groupe${groups > 1 ? "s" : ""} (${b.format.toLowerCase()})`, qty: days, unit: "jour", price: a.day },
    { label: `Supports et fiches mémo · ${b.effectif} participants`, qty: b.effectif, unit: "participant", price: b.ambition === "essentiel" ? 35 : 60 },
    { label: "Quiz live et certificats", qty: 1, unit: "forfait", price: 450 },
  ];
  if (b.ambition !== "essentiel") lines.push({ label: "Capsules vidéo de rappel à 30 jours", qty: 2, unit: "capsule", price: 900 });
  if (b.ambition === "prestige") lines.push({ label: "Cérémonie de remise des certificats", qty: 1, unit: "forfait", price: 1800 });
  if (b.langue !== "Français") lines.push({ label: `Adaptation en ${b.langue.toLowerCase()}`, qty: 1, unit: "forfait", price: 1400 });
  if (/distance|live/i.test(b.format)) lines.push({ label: "Régie live à distance", qty: days, unit: "jour", price: 350 });
  const ht = lines.reduce((s, l) => s + l.qty * l.price, 0);
  return { lines, ht };
}

export const quoteHtml = (m: Maison, title: string, ref: string, b: Brief) => {
  const { lines, ht } = quoteOf(b);
  const o = OBJECTIFS.find((x) => x.id === b.objectif);
  return `<div class="box"><div>
<p style="letter-spacing:.24em;font-size:11px;text-transform:uppercase">Socrate Institute · proposition indicative · ${ref}</p>
<h1><span class="L">${title.charAt(0)}</span>${title.slice(1)}</h1>
<p>Pour ${m.name} · ${b.public} · ${b.effectif} participants · ${b.periode}</p>
<h2>Programme</h2><ol>${(o?.modules ?? []).map((x) => `<li>${x}</li>`).join("")}</ol>
<h2>Devis indicatif</h2><table><tr><th>Désignation</th><th class="r">Qté</th><th class="r">Prix</th><th class="r">Total HT</th></tr>
${lines.map((l) => `<tr><td>${l.label}</td><td class="r">${l.qty}</td><td class="r">${l.price.toLocaleString("fr-FR")} €</td><td class="r">${(l.qty * l.price).toLocaleString("fr-FR")} €</td></tr>`).join("")}
<tr><th colspan="3">Total HT</th><th class="r">${ht.toLocaleString("fr-FR")} €</th></tr><tr><td colspan="3">TVA 20 %</td><td class="r">${(ht * 0.2).toLocaleString("fr-FR")} €</td></tr>
<tr><th colspan="3">Total TTC</th><th class="r">${(ht * 1.2).toLocaleString("fr-FR")} €</th></tr></table>
<p style="font-size:12px;opacity:.7">Devis indicatif, non contractuel. Socrate vous adresse la proposition définitive sous 48 heures.</p></div></div>`;
};
