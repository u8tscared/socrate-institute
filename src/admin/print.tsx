import type { ReactNode } from "react";
import { Lettrine, Seal, Wordmark } from "../components/Brand";
import { Picto } from "../design/pictos";
import { clientName } from "../lib/office";
import { KIND_LABEL, addD, fr, frLong, hm, parseHm, trainerName, type Person, type Programme, type Trainer, type Training } from "./data";

/* Documents Qualiopi imprimables (aperçu à l'écran, puis « Enregistrer en PDF »). */

const ORG = "Socrate Institute · organisme de formation · déclaration d'activité n° 00 00 00000 00 (démo) · certifié Qualiopi au titre des actions de formation";

export function Page({ kind, children, foot }: { kind: string; children: ReactNode; foot?: string }) {
  return (
    <section className="ad-page">
      <header className="ad-page-head"><Wordmark width={120} /><span>{kind}</span></header>
      <div className="ad-page-body">{children}</div>
      <footer className="ad-page-foot">{foot ?? ORG}</footer>
    </section>
  );
}

export function schedule(p: Programme, day: number) {
  let t = parseHm(p.start);
  return (p.days[day] ?? []).map((m) => { const a = t; t += m.minutes; return { m, from: hm(a), to: hm(t) }; });
}

export function DocProgramme({ p, t, trainers }: { p: Programme; t?: Training; trainers: Trainer[] }) {
  const total = p.days.reduce((s, d) => s + d.filter((m) => m.kind !== "repas" && m.kind !== "pause").reduce((x, m) => x + m.minutes, 0), 0);
  return (
    <Page kind="Programme de formation">
      <div className="ad-doc-title"><span className="ad-doc-ill"><Picto name="formation" size={54} /></span><div><div className="eyebrow">Programme détaillé</div><h1><Lettrine>{p.title}</Lettrine></h1>
        <p>{p.days.length} journée{p.days.length > 1 ? "s" : ""} · {Math.round(total / 60)} h de formation effective{t ? ` · ${clientName(t.client)} · ${t.place} · à partir du ${frLong(t.start)} · formateur : ${trainerName(t.trainerId, trainers)}` : ""}</p></div></div>
      {p.days.map((_, d) => (
        <div key={d} className="ad-doc-day">
          <h3>Jour {d + 1}{t ? ` · ${frLong(addD(t.start, d))}` : ""}</h3>
          <table className="ad-doc-table">
            <tbody>
              {schedule(p, d).map(({ m, from, to }) => (
                <tr key={m.id}><td className="t">{from} – {to}</td><td><b>{m.title}</b><span>{m.detail}</span></td><td className="k">{KIND_LABEL[m.kind]}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
      <p className="ad-doc-note">Modalités : présentiel, pédagogie active (apports, ateliers, quiz en direct). Évaluation : quiz d'entrée et de sortie, questionnaire à chaud puis à froid (J+30). Accessibilité : nous contacter pour toute situation de handicap.</p>
    </Page>
  );
}

export function DocConvocations({ t, people, trainers }: { t: Training; people: Person[]; trainers: Trainer[] }) {
  return (
    <>
      {people.map((p) => (
        <Page key={p.id} kind="Convocation">
          <div className="ad-doc-to"><span>{p.first} {p.last}</span><span>{p.role}</span><span>{clientName(t.client)}</span></div>
          <div className="ad-doc-title"><span className="ad-doc-ill"><Picto name="enveloppe" size={54} /></span><div><div className="eyebrow">Convocation à la formation</div><h1><Lettrine>{t.title}</Lettrine></h1></div></div>
          <p>Bonjour {p.first},</p>
          <p>Nous avons le plaisir de vous convier à la formation <b>{t.title}</b>, organisée par Socrate Institute pour {clientName(t.client)}.</p>
          <dl className="ad-doc-dl">
            <dt>Dates</dt><dd>{t.days > 1 ? `Du ${frLong(t.start)} au ${frLong(addD(t.start, t.days - 1))}` : frLong(t.start)}</dd>
            <dt>Horaires</dt><dd>{t.time} (café d'accueil 30 minutes avant)</dd>
            <dt>Lieu</dt><dd>{t.place}, {t.city}</dd>
            <dt>Formateur</dt><dd>{trainerName(t.trainerId, trainers)}</dd>
            <dt>À prévoir</dt><dd>Votre téléphone chargé pour les quiz en direct. Le livret vous est remis sur place.</dd>
          </dl>
          <p>Le programme détaillé est joint. Merci de signer la feuille d'émargement à chaque demi-journée, sur papier ou en ligne.</p>
          <p className="ad-doc-sign">Pour Socrate Institute,<br /><span className="L" style={{ fontSize: 30 }}>Pauline</span></p>
        </Page>
      ))}
    </>
  );
}

export function DocEmargement({ t, people, signed }: { t: Training; people: Person[]; signed: (p: Person, d: number) => boolean }) {
  const cols = Array.from({ length: t.days }, (_, d) => d);
  return (
    <Page kind="Feuille d'émargement">
      <div className="ad-doc-title"><span className="ad-doc-ill"><Picto name="emargement" size={54} /></span><div><div className="eyebrow">Feuille d'émargement · {clientName(t.client)}</div><h1><Lettrine>{t.title}</Lettrine></h1><p>{t.place} · {t.time} · formateur : {trainerName(t.trainerId)}</p></div></div>
      <div className="ad-doc-scroll">
        <table className="ad-doc-table ad-em">
          <thead><tr><th>Participant</th>{cols.map((d) => <th key={d} colSpan={2}>{fr(addD(t.start, d), { weekday: "short", day: "numeric", month: "short" })}</th>)}</tr>
            <tr><th />{cols.map((d) => [<th key={d + "a"}>Matin</th>, <th key={d + "b"}>Après-midi</th>])}</tr></thead>
          <tbody>
            {people.map((p) => (
              <tr key={p.id}><td><b>{p.first} {p.last}</b><span>{p.role}</span></td>
                {cols.map((d) => { const ok = signed(p, d); return [<td key={d + "a"} className="sig">{ok ? <em>Signé</em> : ""}</td>, <td key={d + "b"} className="sig">{ok ? <em>Signé</em> : ""}</td>]; })}
              </tr>
            ))}
            <tr><td><b>Formateur</b><span>{trainerName(t.trainerId)}</span></td>{cols.map((d) => [<td key={d + "a"} className="sig" />, <td key={d + "b"} className="sig" />])}</tr>
          </tbody>
        </table>
      </div>
    </Page>
  );
}

export function DocAttestations({ t, people, trainers }: { t: Training; people: Person[]; trainers: Trainer[] }) {
  const hours = t.days * 7;
  return (
    <>
      {people.map((p) => (
        <Page key={p.id} kind="Attestation de fin de formation">
          <div className="ad-doc-cert">
            <Seal size={120} spin={false} />
            <div className="eyebrow">Attestation de fin de formation</div>
            <h1><Lettrine>{`${p.first} ${p.last}`}</Lettrine></h1>
            <p>a suivi la formation <b>{t.title}</b> organisée par Socrate Institute pour {clientName(t.client)}, {t.days > 1 ? `du ${frLong(t.start)} au ${frLong(addD(t.start, t.days - 1))}` : `le ${frLong(t.start)}`}, à {t.city}, soit {hours} heures.</p>
            <p>Objectifs atteints, évalués par quiz d'entrée et de sortie. Nature de l'action : action de formation (article L.6313-1 du Code du travail).</p>
            <div className="ad-doc-two"><div><span>Le formateur</span><b>{trainerName(t.trainerId, trainers)}</b></div><div><span>Pour Socrate Institute</span><b className="L" style={{ fontSize: 30 }}>Pauline</b></div></div>
          </div>
        </Page>
      ))}
    </>
  );
}
