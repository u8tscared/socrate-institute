import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ease } from "../components/UI";
import { Picto, type PictoName } from "../design";
import { ME } from "./data";
import { download } from "./files";
import { readP, resetP, setP, useAct, useP, type Notif, type PState } from "./state";
import { PHead, Panel, Toggle, rel } from "./ui";

/* Centre de notifications et préférences (langue, e-mails, notifications push, données personnelles). */

const ICON: Record<Notif["kind"], PictoName> = { session: "formation", message: "bulle", rappel: "sablier", badge: "laurier", document: "certificat", info: "etoile" };

export function Notifications() {
  const st = useP();
  const act = useAct();
  const [f, setF] = useState<"toutes" | "non-lues">("toutes");
  const list = st.notifs.filter((n) => f === "toutes" || !n.read);
  const unread = st.notifs.filter((n) => !n.read).length;
  const markAll = () => act({ change: (p) => ({ ...p, notifs: p.notifs.map((n) => ({ ...n, read: true })) }), toast: "Tout est marqué comme lu" });
  const open = (n: Notif) => { setP((p) => ({ ...p, notifs: p.notifs.map((x) => (x.id === n.id ? { ...x, read: true } : x)) })); if (n.href) location.hash = n.href.slice(1); };
  const del = (id: string) => setP((p) => ({ ...p, notifs: p.notifs.filter((x) => x.id !== id) }));
  const groups: [string, Notif[]][] = [];
  list.forEach((n) => {
    const d = (Date.now() - n.at) / 864e5;
    const g = d < 1 && new Date(n.at).getDate() === new Date().getDate() ? "Aujourd'hui" : d < 7 ? "Cette semaine" : "Plus ancien";
    const last = groups[groups.length - 1];
    if (last && last[0] === g) last[1].push(n); else groups.push([g, [n]]);
  });
  return (
    <div className="pp-page">
      <PHead eyebrow={unread ? `${unread} non lue${unread > 1 ? "s" : ""}` : "Tout est lu"} title="Notifications" lead="Sessions, messages, rappels, distinctions : tout ce qui se passe autour de votre formation.">
        <button type="button" className="btn ghost small" disabled={!unread} onClick={markAll}><span>Tout marquer comme lu</span></button>
      </PHead>
      <div className="pp-subtabs" role="tablist">
        {([["toutes", "Toutes"], ["non-lues", `Non lues · ${unread}`]] as const).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={f === k} className={f === k ? "on" : ""} onClick={() => setF(k)}>
            {f === k && <motion.span layoutId="pp-nt" className="pp-subpill" transition={{ duration: 0.5, ease }} />}<span>{l}</span>
          </button>
        ))}
      </div>
      {list.length === 0 && <div className="pp-empty"><Picto name="enveloppe" size={56} draw /><b>Rien de nouveau</b><span className="muted small">Vous êtes à jour.</span></div>}
      {groups.map(([g, ns]) => (
        <section key={g} className="pp-ngroup">
          <span className="pp-nav-title">{g}</span>
          <ul className="pp-notifs">
            <AnimatePresence initial={false}>
              {ns.map((n) => (
                <motion.li key={n.id} layout initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.45, ease }} className={n.read ? "" : "unread"}>
                  <button type="button" className="pp-notif" onClick={() => open(n)}>
                    <span className="pp-notif-ico"><Picto name={ICON[n.kind]} size={20} flat={n.read} /></span>
                    <span className="pp-notif-txt"><b>{n.title}</b><span>{n.text}</span></span>
                    <em>{rel(n.at)}</em>
                  </button>
                  <button type="button" className="pp-x" aria-label="Supprimer la notification" onClick={() => del(n.id)}>×</button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </section>
      ))}
    </div>
  );
}

export function Preferences() {
  const st = useP();
  const act = useAct();
  const pr = st.prefs;
  const set = (patch: Partial<PState["prefs"]>, toast?: string, log?: string) => act({ change: (p) => ({ ...p, prefs: { ...p.prefs, ...patch } }), toast, log, href: "#participant-preferences" });
  const perm = typeof Notification !== "undefined" ? Notification.permission : "unsupported";
  const push = async (on: boolean) => {
    if (!on) return set({ push: false }, "Notifications push désactivées");
    if (typeof Notification === "undefined") return set({ push: false }, "Ce navigateur ne propose pas les notifications");
    const r = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
    if (r === "granted") set({ push: true }, "Notifications push activées", "Camille Martin a activé les notifications push");
    else set({ push: false }, "Autorisation refusée par le navigateur");
  };
  const test = () => act({ notif: { title: "Notification d'essai", text: "Voici à quoi ressemblera un rappel de Socrate.", href: "#participant-notifications", kind: "info" }, toast: perm === "granted" && pr.push ? "Notification envoyée" : "Ajoutée au centre de notifications" });
  const exportData = () => {
    const d = readP();
    download("mes-donnees-socrate.json", JSON.stringify({ participant: `${ME.first} ${ME.last}`, exporte_le: new Date().toISOString(), ...d, profile: { ...d.profile, photo: d.profile.photo ? "(image incluse dans l'espace)" : undefined } }, null, 2), "application/json");
    act({ toast: "Vos données sont téléchargées (.json)", log: "Camille Martin a exporté ses données personnelles (RGPD)", href: "#participant-preferences" });
  };
  const EMAILS: [string, string, string][] = [["sessions", "Sessions et convocations", "Dates, lieux, changements de programme"], ["messages", "Messages", "Quand votre formatrice vous répond"], ["rappels", "Rappels", "Plan d'action, évaluations, échéances"], ["nouveautes", "Nouveautés", "Épisodes du podcast, nouvelles fiches"]];
  return (
    <div className="pp-page">
      <PHead eyebrow="Réglages" title="Préférences" lead="Langue, e-mails, notifications et données personnelles." />
      <div className="pp-prefs">
        <Panel title="Langue de l'espace">
          <div className="pp-seg" role="group" aria-label="Langue">
            {([["fr", "Français"], ["en", "English"]] as const).map(([k, l]) => (
              <button key={k} type="button" aria-pressed={pr.lang === k} className={pr.lang === k ? "on" : ""} onClick={() => set({ lang: k }, k === "en" ? "Navigation switched to English" : "Navigation en français", `Camille Martin a choisi la langue ${k === "en" ? "anglaise" : "française"}`)}>
                {pr.lang === k && <motion.span layoutId="pp-lang" className="pp-subpill" transition={{ duration: 0.5, ease }} />}<span>{l}</span>
              </button>
            ))}
          </div>
          <span className="muted small">La navigation et les titres changent aussitôt. Les contenus de formation restent dans leur langue d'origine.</span>
        </Panel>
        <Panel title="E-mails">
          {EMAILS.map(([k, l, h]) => <Toggle key={k} on={!!pr.email[k]} label={l} hint={h} onChange={(v) => set({ email: { ...pr.email, [k]: v } }, v ? `E-mails « ${l.toLowerCase()} » activés` : `E-mails « ${l.toLowerCase()} » désactivés`)} />)}
          <label className="pp-input"><span>Récapitulatif</span><select value={pr.digest} onChange={(e) => set({ digest: e.target.value as any }, "Récapitulatif mis à jour")}><option value="jour">Chaque jour</option><option value="semaine">Chaque semaine</option><option value="jamais">Jamais</option></select></label>
        </Panel>
        <Panel title="Notifications sur cet appareil">
          <Toggle on={pr.push && perm === "granted"} label="Notifications push" hint={perm === "denied" ? "Bloquées dans les réglages du navigateur" : perm === "unsupported" ? "Non disponibles dans ce navigateur" : "Rappels et messages, même espace fermé"} onChange={push} />
          <Toggle on={pr.quiet} label="Ne pas déranger le soir" hint="Rien entre 20h et 8h" onChange={(v) => set({ quiet: v }, v ? "Silence le soir activé" : "Silence le soir désactivé")} />
          <button type="button" className="btn ghost small" onClick={test}><span>Envoyer une notification d'essai</span><Picto name="enveloppe" size={16} flat /></button>
        </Panel>
        <Panel title="Mes données">
          <p className="muted small">Vos réponses aux questionnaires ne sont lues que par votre formatrice. Votre Maison voit votre assiduité, vos attestations et, de façon agrégée, les résultats du groupe.</p>
          <div className="row">
            <button type="button" className="btn ghost small" onClick={exportData}><span>Télécharger mes données</span><Picto name="telecharger" size={16} /></button>
            <button type="button" className="link small" onClick={() => { if (confirm("Réinitialiser votre espace participant de démonstration ?")) { resetP(); act({ toast: "Espace participant réinitialisé" }); } }}>Réinitialiser la démo</button>
          </div>
        </Panel>
      </div>
    </div>
  );
}
