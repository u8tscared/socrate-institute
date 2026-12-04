import { AnimatePresence, motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { Lettrine, MaisonMark, Seal, Wordmark } from "../components/Brand";
import { CalendarArch, Chandelier, Column, Envelope, Laurel, Quill } from "../components/Illus";
import { Tabs, ease } from "../components/UI";
import { go } from "../lib/router";
import { useStore } from "../lib/store";

/* Les e-mails transactionnels. Le dessin d'en-tête devient un GIF dans la vraie boîte mail
   (Outlook et Gmail affichent sa première image, déjà composée). */

type Mail = { id: string; to: string; subject: string; who: string; body: (m: any) => ReactNode };

const MAILS: Mail[] = [
  {
    id: "invitation", to: "Participant", who: "Camille Martin", subject: "Vous êtes conviée · Culture Luxe",
    body: (m) => (
      <>
        <div className="m-ill"><Envelope open /></div>
        <h1><Lettrine>Camille,</Lettrine> votre place est réservée</h1>
        <p>{m.name} vous a inscrite au programme <b>Culture Luxe</b>, les 21 et 22 janvier 2027 à Paris. Deux journées pour entrer dans la culture du luxe.</p>
        <a className="m-cta" href="#onboarding">Ouvrir mon invitation</a>
        <p className="m-small">Le lien est personnel et valable 14 jours.</p>
      </>
    ),
  },
  {
    id: "rappel", to: "Participant", who: "Camille Martin", subject: "Demain, 9h30 · Culture Luxe",
    body: (m) => (
      <>
        <div className="m-ill"><Chandelier /></div>
        <h1><Lettrine>À</Lettrine> demain, Camille</h1>
        <div className="m-table"><div><span>Rendez-vous</span><b>Jeudi 21 janvier, 9h30</b></div><div><span>Lieu</span><b>Salon privé, {m.programme.city}</b></div><div><span>Tenue</span><b>Tenue de boutique</b></div></div>
        <a className="m-cta" href="#participant">Voir ma journée</a>
        <p className="m-small">Un empêchement ? Signalez-le en un geste depuis votre espace.</p>
      </>
    ),
  },
  {
    id: "proposition", to: "Maison", who: "Sophie Laurent", subject: "Votre proposition est prête",
    body: (m) => (
      <>
        <div className="m-ill"><Quill /></div>
        <h1><Lettrine>Proposition</Lettrine> · Culture Luxe</h1>
        <div className="m-table"><div><span>Programme</span><b>2 journées</b></div><div><span>Participants</span><b>12</b></div><div><span>Dates</span><b>21 et 22 janv.</b></div><div><span>Montant</span><b>18 400 € HT</b></div></div>
        <a className="m-cta" href="#maison-documents">Consulter et signer</a>
        <p className="m-small">Signature en ligne, valable 30 jours.</p>
      </>
    ),
  },
  {
    id: "convocations", to: "Maison", who: "Sophie Laurent", subject: "Vos 6 collaborateurs sont convoqués",
    body: (m) => (
      <>
        <div className="m-ill"><CalendarArch /></div>
        <h1><Lettrine>Tout</Lettrine> est en place</h1>
        <p>Les convocations sont parties. 4 présences sont déjà confirmées, Socrate relance les autres pour vous.</p>
        <div className="m-faces">{m.participants.slice(0, 6).map((p: any) => <span key={p.id}>{p.first[0]}{p.last[0]}</span>)}</div>
        <a className="m-cta" href="#maison-participants">Suivre les réponses</a>
      </>
    ),
  },
  {
    id: "certificat", to: "Participant", who: "Camille Martin", subject: "Votre certificat Culture Luxe",
    body: () => (
      <>
        <div className="m-ill seal-ill"><Seal size={130} text="CULTURE LUXE · CERTIFICAT · SOCRATE INSTITUTE · " /></div>
        <h1><Lettrine>Félicitations,</Lettrine> Camille</h1>
        <p>Programme validé, première du classement sur 12 participants. Votre certificat et vos fiches mémo vous attendent.</p>
        <a className="m-cta" href="#participant-documents">Télécharger le certificat</a>
        <div className="m-laurel"><Laurel /></div>
      </>
    ),
  },
  {
    id: "formateur", to: "Formateur", who: "Formatrice associée", subject: "Bienvenue parmi les formateurs Socrate",
    body: () => (
      <>
        <div className="m-ill"><Column /></div>
        <h1><Lettrine>Bienvenue</Lettrine> chez Socrate</h1>
        <p>Pauline vous confie <b>Culture Luxe</b> à Madrid. Votre kit vous attend : supports, déroulé minute par minute, quiz prêts à lancer.</p>
        <a className="m-cta" href="#admin-formateurs">Ouvrir mon kit</a>
        <p className="m-small">Knowledge is Power.</p>
      </>
    ),
  },
];

export default function Emails({ tab }: { tab: string }) {
  const { maison } = useStore();
  const m = maison("verlaine");
  const cur = MAILS.find((x) => x.id === tab) ?? MAILS[0];
  const [view, setView] = useState<"desktop" | "mobile">("desktop");
  return (
    <div className="emails">
      <aside className="mail-list">
        <a href="#" className="side-brand"><Wordmark width={112} /></a>
        <div className="eyebrow">E-mails transactionnels</div>
        {MAILS.map((x) => (
          <button key={x.id} type="button" className={"mail-item" + (x.id === cur.id ? " on" : "")} onClick={() => go("emails", x.id)}>
            {x.id === cur.id && <motion.span layoutId="mail-pill" className="mail-pill" transition={{ duration: 0.5, ease }} />}
            <span className="mail-to">{x.to}</span>
            <b>{x.subject}</b>
          </button>
        ))}
      </aside>
      <main className="mail-main">
        <div className="mail-bar">
          <div><span className="muted">De</span> Socrate Institute <span className="muted">· à</span> {cur.who}<div className="mail-subj">{cur.subject}</div></div>
          <Tabs layoutId="mailview" value={view} onChange={(v) => setView(v as "desktop" | "mobile")} items={[{ id: "desktop", label: "Ordinateur" }, { id: "mobile", label: "Téléphone" }]} />
        </div>
        <motion.div className={"mail-canvas " + view} layout transition={{ duration: 0.7, ease }}>
          <AnimatePresence mode="wait">
            <motion.div key={cur.id} className="mail-doc" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.8, ease }}>
              <div className="m-head"><Wordmark width={104} /></div>
              <div className="m-body">{cur.body(m)}</div>
              <div className="m-foot">
                <span>Pour <MaisonMark maison={m} size="sm" /></span>
                <span>Socrate Institute · Paris · Organisme certifié Qualiopi</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </main>
    </div>
  );
}
