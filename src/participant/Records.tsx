import { motion } from "motion/react";
import { useState } from "react";
import { Wordmark } from "../components/Brand";
import { ease } from "../components/UI";
import { Cachet, Coins, Filet, Picto } from "../design";
import { useStore } from "../lib/store";
import { ME, TRAININGS, type Training } from "./data";
import { useMySignatures } from "./legacy";
import { useAct, useP } from "./state";
import { PHead, Panel, PrintView, Scribble, fmtDate } from "./ui";

/* Formations suivies, attestations, certificats et feuilles d'émargement : A4 imprimables. */

type Doc = { t: Training; kind: "attestation" | "certificat" | "emargement" | "convocation" };
const LABEL = { attestation: "Attestation de fin de formation", certificat: "Certificat", emargement: "Feuille d'émargement", convocation: "Convocation" };

function elearning() {
  try { const p = JSON.parse(localStorage.getItem("socrate-elearning-elegance") || "null"); return p ? { max: p.max ?? 0, done: !!p.doneAt } : { max: 0, done: false }; } catch { return { max: 0, done: false }; }
}

export default function Records() {
  const st = useP();
  const act = useAct();
  const [doc, setDoc] = useState<Doc | null>(null);
  const { signed } = useMySignatures();
  const el = elearning();
  const open = (d: Doc) => {
    setDoc(d);
    act({ log: `Camille Martin a ouvert ${LABEL[d.kind].toLowerCase()} · ${d.t.title}`, href: "#participant-documents" });
  };
  const hours = TRAININGS.filter((t) => t.status === "terminee").reduce((a, t) => a + t.hours, 0);

  return (
    <div className="pp-page">
      <PHead eyebrow="Mon dossier de formation" title="Formations et certificats" lead="Tout ce que vous avez suivi, signé et obtenu, prêt à imprimer ou à enregistrer en PDF." />
      <div className="pp-kpis">
        {[[String(TRAININGS.filter((t) => t.status === "terminee").length), "formations suivies"], [hours + " h", "de formation"], ["2", "certificats"], [String(signed.filter(Boolean).length + 6), "demi-journées signées"]].map(([v, l], k) => (
          <motion.div key={l} className="pp-kpi" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: k * 0.07, duration: 0.7, ease }}><b>{v}</b><span>{l}</span></motion.div>
        ))}
      </div>

      <div className="pp-trainings">
        {TRAININGS.map((t, k) => {
          const done = t.status === "terminee";
          const ev = st.evals[t.id];
          return (
            <motion.article key={t.id} className={"pp-training" + (done ? "" : " upcoming")} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + k * 0.1, duration: 0.8, ease }}>
              <div className="pp-training-arch"><Picto name={done ? "laurier" : "formation"} size={40} /></div>
              <div className="pp-training-main">
                <div className="pp-training-top"><span className={"tag " + (done ? "ok" : "wait")}>{done ? "Terminée" : "À venir"}</span><span className="muted small">{t.dates} · {t.hours} h · {t.place}</span></div>
                <h3>{t.title}</h3>
                <p className="muted small">{t.theme} · avec {t.trainer}</p>
                {done && <div className="pp-training-meta"><span>Évaluation des acquis <b>{t.score} %</b></span><span>À chaud {ev?.chaud ? <b>faite</b> : <b>à faire</b>}</span><span>À froid {ev?.froid ? <b>faite</b> : <a className="link small" href="#participant-evaluations">à faire</a>}</span></div>}
              </div>
              <div className="pp-training-docs">
                {done ? (<>
                  <button type="button" onClick={() => open({ t, kind: "certificat" })}><Picto name="certificat" size={18} flat />Certificat</button>
                  <button type="button" onClick={() => open({ t, kind: "attestation" })}><Picto name="sceau" size={18} flat />Attestation</button>
                  <button type="button" onClick={() => open({ t, kind: "emargement" })}><Picto name="emargement" size={18} flat />Émargement</button>
                </>) : (<>
                  <button type="button" onClick={() => open({ t, kind: "convocation" })}><Picto name="enveloppe" size={18} flat />Convocation</button>
                  <button type="button" onClick={() => open({ t, kind: "emargement" })}><Picto name="emargement" size={18} flat />Émargement · {signed.filter(Boolean).length}/4</button>
                  <button type="button" onClick={() => open({ t, kind: "certificat" })}><Picto name="certificat" size={18} flat />Certificat (aperçu)</button>
                </>)}
              </div>
            </motion.article>
          );
        })}
        <motion.article className="pp-training digital" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.8, ease }}>
          <div className="pp-training-arch"><Picto name="flacon" size={40} /></div>
          <div className="pp-training-main">
            <div className="pp-training-top"><span className={"tag " + (el.done ? "ok" : "neutral")}>{el.done ? "Validé" : el.max ? "En cours" : "Disponible"}</span><span className="muted small">Training digital · 10 minutes · éligible CPF</span></div>
            <h3>L'élégance à la française : les codes</h3>
            <p className="muted small">{el.done ? "Votre certificat est disponible dans le module." : `${el.max}/8 chapitres parcourus.`}</p>
          </div>
          <div className="pp-training-docs"><a href="#digital"><Picto name="fleche" size={18} flat />{el.done ? "Voir le certificat" : "Reprendre"}</a><a href="#academy"><Picto name="academy" size={18} flat />Socrate Academy</a></div>
        </motion.article>
      </div>

      <Panel title="Où sont mes documents ?" className="pp-docnote" delay={0.3}>
        <p className="muted small">Les attestations et feuilles d'émargement sont aussi transmises à la responsable formation de votre Maison et conservées par Socrate (preuves Qualiopi). Les fiches mémo sont dans la <a className="link small" href="#participant-bibliotheque">bibliothèque</a>.</p>
      </Panel>

      <PrintView open={!!doc} title={doc ? `${LABEL[doc.kind]} · ${doc.t.title}` : ""} onClose={() => setDoc(null)} landscape={doc?.kind === "certificat"}>
        {doc?.kind === "certificat" && <Certificate t={doc.t} />}
        {doc?.kind === "attestation" && <Attestation t={doc.t} />}
        {doc?.kind === "emargement" && <Sheet t={doc.t} />}
        {doc?.kind === "convocation" && <Convocation t={doc.t} />}
      </PrintView>
    </div>
  );
}

const ref = (t: Training, k: string) => `SI-${t.start.slice(0, 4)}-${k}-${t.id.slice(0, 3).toUpperCase()}042`;

function Certificate({ t }: { t: Training }) {
  const { maison } = useStore();
  const m = maison(ME.maisonId);
  const spec = t.status !== "terminee";
  return (
    <div className="pp-cert">
      <div className="pp-cert-frame"><Coins size={46} inset={14} /></div>
      {spec && <div className="pp-specimen">Spécimen</div>}
      <div className="pp-cert-in">
        <Wordmark width={150} />
        <Filet kind="laurier" width={260} />
        <div className="pp-cert-kind">Certificat de réussite</div>
        <p className="pp-cert-pre">est décerné à</p>
        <div className="pp-cert-name"><span className="L">{ME.first[0]}</span>{ME.first.slice(1)} {ME.last}</div>
        <p className="pp-cert-txt">pour avoir suivi avec succès le programme <b>{t.title}</b><br />{t.theme.toLowerCase()}, {t.hours} heures, {t.dates}, {t.place.split(",").pop()?.trim()}.</p>
        {t.score && <p className="pp-cert-score">Évaluation des acquis : {t.score} %{t.score >= 90 ? " · avec distinction" : ""}</p>}
        <div className="pp-cert-foot">
          <div><span className="pp-cert-sign">{t.trainer.split(",")[0].split(" ")[0]}</span><span>{t.trainer.includes("Pauline") ? "Fondatrice, Socrate Institute" : `${t.trainer} · formatrice associée`}</span></div>
          <Cachet initials="SI" size={118} tone="latte" date={new Date(t.end).toLocaleDateString("fr-FR", { month: "short", year: "numeric" })} />
          <div><span className="pp-cert-maison">{m.name.replace(/^Maison /, "").toUpperCase()}</span><span>pour la Maison</span></div>
        </div>
        <span className="pp-cert-ref">N° {ref(t, "C")} · vérifiable auprès de Socrate Institute</span>
      </div>
    </div>
  );
}

function DocHead({ kind, t }: { kind: string; t: Training }) {
  return (
    <header className="pp-doc-head">
      <Wordmark width={120} />
      <div><b>{kind}</b><span>Réf. {ref(t, kind[0])}</span></div>
    </header>
  );
}

function Attestation({ t }: { t: Training }) {
  const { maison } = useStore();
  const m = maison(ME.maisonId);
  return (
    <div className="pp-doc">
      <DocHead kind="Attestation de fin de formation" t={t} />
      <Filet kind="double" />
      <p>Socrate Institute, organisme de formation (déclaration d'activité n° 00 00 00000 00 · données de démonstration), atteste que :</p>
      <div className="pp-doc-who"><span><span className="L">{ME.first[0]}</span>{ME.first.slice(1)} {ME.last}</span><small>{m.name} · Conseillère de vente</small></div>
      <p>a suivi l'action de formation suivante :</p>
      <table className="pp-doc-table"><tbody>
        <tr><th>Intitulé</th><td>{t.title} · {t.theme}</td></tr>
        <tr><th>Nature de l'action</th><td>Action de formation (article L. 6313-1 du Code du travail)</td></tr>
        <tr><th>Dates</th><td>{t.dates}</td></tr>
        <tr><th>Durée</th><td>{t.hours} heures, soit {t.days} journée{t.days > 1 ? "s" : ""} · en présentiel</td></tr>
        <tr><th>Lieu</th><td>{t.place}</td></tr>
        <tr><th>Formatrice ou formateur</th><td>{t.trainer}</td></tr>
        <tr><th>Assiduité</th><td>{t.halves.length}/{t.halves.length} demi-journées émargées</td></tr>
      </tbody></table>
      <h4>Objectifs pédagogiques</h4>
      <ul className="pp-doc-list">{t.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
      <h4>Résultats de l'évaluation des acquis</h4>
      <p>Quiz et mises en situation : <b>{t.score ?? "—"} %</b>. Objectifs {t.score && t.score >= 70 ? "atteints" : "en cours d'acquisition"}.</p>
      <div className="pp-doc-sign">
        <div><span>Fait à Paris, le {fmtDate(t.end + "T12:00")}</span><span className="pp-cert-sign">Pauline</span><span>Fondatrice, Socrate Institute</span></div>
        <Cachet initials="SI" size={104} tone="line" />
      </div>
      <footer className="pp-doc-foot">Socrate Institute · organisme certifié Qualiopi au titre des actions de formation · document de démonstration, données fictives</footer>
    </div>
  );
}

function Sheet({ t }: { t: Training }) {
  const { signatures } = useMySignatures2();
  const live = t.status !== "terminee";
  return (
    <div className="pp-doc">
      <DocHead kind="Feuille d'émargement" t={t} />
      <Filet kind="double" />
      <div className="pp-doc-grid2"><span><b>Formation</b>{t.title}</span><span><b>Dates</b>{t.dates}</span><span><b>Lieu</b>{t.place}</span><span><b>Formatrice ou formateur</b>{t.trainer}</span></div>
      <div className="pp-doc-scroll">
        <table className="pp-doc-table sheet">
          <thead><tr><th>Demi-journée</th><th>Participante</th><th>Heure</th><th>Signature</th></tr></thead>
          <tbody>
            {t.halves.map((h, k) => {
              const s = live ? signatures[k] : { at: new Date(t.start + (k % 2 ? "T13:58" : "T09:24")).getTime() };
              return (
                <tr key={h}><td>{h}</td><td>{ME.first} {ME.last}</td><td>{s ? new Date(s.at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : "—"}</td><td>{s ? <Scribble name={ME.first + k} w={110} /> : <span className="muted small">à signer</span>}</td></tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="pp-doc-sign">
        <div><span>Contresigné par la formatrice ou le formateur</span>{live ? <span className="muted small">après la session</span> : <Scribble name={t.trainer} w={130} />}<span>{t.trainer}</span></div>
        <Cachet initials="SI" size={96} tone="line" />
      </div>
      <footer className="pp-doc-foot">Signatures électroniques horodatées · preuves conservées par Socrate Institute (Qualiopi, indicateur 11) · données fictives</footer>
    </div>
  );
}
function useMySignatures2() { const { signed } = useMySignatures(); return { signatures: signed }; }

function Convocation({ t }: { t: Training }) {
  return (
    <div className="pp-doc">
      <DocHead kind="Convocation" t={t} />
      <Filet kind="double" />
      <p>Chère {ME.first},</p>
      <p>Nous avons le plaisir de vous convier à la formation <b>{t.title}</b>, organisée par Socrate Institute pour votre Maison.</p>
      <table className="pp-doc-table"><tbody>
        <tr><th>Dates</th><td>{t.dates}</td></tr><tr><th>Horaires</th><td>9h30 – 17h30 (accueil café dès 9h15)</td></tr>
        <tr><th>Lieu</th><td>{t.place}</td></tr><tr><th>Animée par</th><td>{t.trainer}</td></tr><tr><th>Tenue</th><td>Tenue de boutique</td></tr>
      </tbody></table>
      <h4>Pour bien préparer</h4>
      <ul className="pp-doc-list"><li>Remplir le questionnaire de positionnement avant le 14 janvier</li><li>Lire la fiche « Les grands groupes et leurs Maisons »</li><li>Apporter une pièce de votre Maison que vous aimez présenter</li></ul>
      <p>Besoin d'un aménagement ? Notre référent handicap est joignable depuis votre espace, rubrique Messagerie.</p>
      <div className="pp-doc-sign"><div><span>À très bientôt,</span><span className="pp-cert-sign">Pauline</span><span>Fondatrice, Socrate Institute</span></div><Cachet initials="SI" size={96} tone="latte" /></div>
      <footer className="pp-doc-foot">Socrate Institute · document de démonstration, données fictives</footer>
    </div>
  );
}
