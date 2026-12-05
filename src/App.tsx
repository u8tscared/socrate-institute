import { MotionConfig } from "motion/react";
import { StoreProvider } from "./lib/store";
import { useRoute } from "./lib/router";
import { Toast } from "./components/UI";
import { DemoBar } from "./components/Shell";
import Hub from "./screens/Hub";
import Onboarding from "./screens/Onboarding";
import MaisonSpace from "./screens/MaisonSpace";
import ParticipantSpace from "./screens/ParticipantSpace";
import AdminSpace from "./screens/AdminSpace";
import Emails from "./screens/Emails";
import { Live, QuizHome, QuizPlay } from "./screens/Quizzes";
import { Digital, Emargement, Features } from "./screens/Extras";
import FreelanceSpace from "./screens/Freelance";
import Parcours from "./screens/Parcours";
import Cabinet from "./screens/Cabinet";
import Academy from "./screens/Academy";
import Langage from "./design/Langage";
import Pilote from "./live/Pilote";
import Salle from "./live/Salle";
import Documents from "./docs/Documents";

/* Une adresse par espace : #onboarding, #maison, #participant, #admin, #emails.
   L'onglet suit après un tiret : #maison-participants, #emails-certificat… */

function Screen() {
  const { space, tab } = useRoute();
  switch (space) {
    case "onboarding": return <Onboarding />;
    case "maison": return <MaisonSpace tab={tab} />;
    case "participant": return <ParticipantSpace tab={tab} />;
    case "admin": return <AdminSpace tab={tab} />;
    case "emails": return <Emails tab={tab} />;
    case "quiz": return tab ? <QuizPlay key={tab} id={tab} /> : <QuizHome />;
    case "live": return <Live key={tab} id={tab} />;
    case "emargement": return <Emargement />;
    case "digital": return <Digital />;
    case "fonctionnalites": return <Features />;
    case "parcours": return <Parcours />;
    case "cabinet": return <Cabinet tab={tab} />;
    case "academy": return <Academy tab={tab} />;
    case "langage": return <Langage />;
    case "documents": return <Documents tab={tab} />;
    case "pilote": return <Pilote />;
    case "salle": return <Salle key={tab} code={tab} />;
    case "formateur": return <FreelanceSpace key="t" role="trainer" tab={tab} />;
    case "stagiaire": return <FreelanceSpace key="s" role="stagiaire" tab={tab} />;
    default: return <Hub />;
  }
}

export default function App() {
  const { space, tab } = useRoute();
  const studio = space === "academy" && tab.startsWith("studio");
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        {space && !studio && !["onboarding", "live", "fonctionnalites", "parcours", "cabinet", "pilote", "salle"].includes(space) && <DemoBar />}
        <Screen />
        <Toast />
      </StoreProvider>
    </MotionConfig>
  );
}
