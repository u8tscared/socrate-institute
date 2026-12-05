import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Glyph } from "../components/Illus";
import { Button, ease } from "../components/UI";
import { go } from "../lib/router";
import { useStore } from "../lib/store";
import { trainingsOf } from "./data";
import { HOST_KEY, readHost, type HostData } from "./host";
import { QrCode } from "./kit";
import { roomUrl } from "./protocol";
import "./live.css";

/* Carte d'entrée du cockpit pour l'espace Socrate : la salle ouverte (code, QR) ou la prochaine
   session à ouvrir. Autonome : elle lit l'état de la salle gardé par le cockpit. */
export function LiveLaunchCard({ compact = false }: { compact?: boolean }) {
  const { maisons } = useStore();
  const [room, setRoom] = useState<HostData | null>(readHost);
  useEffect(() => {
    const f = (e: StorageEvent) => { if (!e.key || e.key === HOST_KEY) setRoom(readHost()); };
    addEventListener("storage", f);
    const t = setInterval(() => setRoom(readHost()), 3000);
    return () => { removeEventListener("storage", f); clearInterval(t); };
  }, []);
  const next = trainingsOf(maisons)[0];

  return (
    <motion.article className={"lv-launch" + (compact ? " compact" : "")} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
      <div className="lv-launch-copy">
        <div className="eyebrow">{room ? <><span className="lv-live-dot" />Salle en direct</> : "En direct"}</div>
        <h3>Cockpit de session</h3>
        {room ? (
          <p className="small">{room.training.title} · {room.training.maison}<br /><span className="muted">{room.roster.length} participants · {room.sigs.length} signatures · {Object.keys(room.scores).length ? "quiz en cours de journée" : "salle ouverte"}</span></p>
        ) : (
          <p className="small muted">{next ? `Prochaine session : ${next.title} · ${next.maison} · ${next.session}.` : "Aucune session planifiée."} Quiz, sondages, émargement et pauses arrivent en notification sur les téléphones.</p>
        )}
        <div className="row">
          <Button onClick={() => go("pilote")} icon={<Glyph.arrow />}>{room ? "Reprendre le cockpit" : "Ouvrir le cockpit"}</Button>
          {room && <button className="lv-link" onClick={() => open(roomUrl(room.code), "_blank", "noopener")}>Aperçu téléphone</button>}
        </div>
      </div>
      {room ? (
        <div className="lv-launch-qr">
          <QrCode text={roomUrl(room.code)} size={compact ? 84 : 112} />
          <span>Code <b>{room.code}</b></span>
        </div>
      ) : !compact && (
        <div className="lv-launch-phone" aria-hidden="true">
          <span className="lv-launch-notif"><Glyph.seal /><b>Quiz en direct</b><small>Question 1 sur 6</small></span>
        </div>
      )}
    </motion.article>
  );
}

export default LiveLaunchCard;
