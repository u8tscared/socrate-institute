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
    default: return <Hub />;
  }
}

export default function App() {
  const { space } = useRoute();
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        {space && space !== "onboarding" && <DemoBar />}
        <Screen />
        <Toast />
      </StoreProvider>
    </MotionConfig>
  );
}
