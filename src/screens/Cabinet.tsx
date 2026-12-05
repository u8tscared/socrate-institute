import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { Lettrine, Seal, Wordmark } from "../components/Brand";
import { ArchScene, Glyph } from "../components/Illus";
import { PageHead, Shell } from "../components/Shell";
import { Avatar, Button, Field, Tabs, Tag, Reveal, ease } from "../components/UI";
import { CABINET_TABLES, SUPA_KEY, SUPA_URL, supa, type CabinetTable } from "../lib/supa";
import { useStore } from "../lib/store";
import { RealBillingModule } from "../billing/real";
import { EMPTY, type Ctx, type Data, type Row } from "../cabinet/core";
import { Overview } from "../cabinet/Overview";
import { Maisons } from "../cabinet/Maisons";
import { Projects } from "../cabinet/Projects";
import { Calendar } from "../cabinet/Calendar";
import { Qualiopi } from "../cabinet/Qualiopi";
import { MySpace, TeamPage } from "../cabinet/Team";
import "../cabinet/cabinet.css";

/* L'espace réel de Socrate : les vraies Maisons, les vrais devis et factures, l'équipe.
   Rien de tout cela n'est dans le code : tout vient de la base protégée, après connexion. */

const FN = SUPA_URL + "/functions/v1/";

export default function Cabinet({ tab }: { tab: string }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<Data>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    supa.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data: sub } = supa.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);
  const load = useCallback(async () => {
    const res = await Promise.all(CABINET_TABLES.map((n) => supa.from(n).select("*")));
    const me = await supa.from("profiles").select("*").eq("id", session?.user.id ?? "").maybeSingle();
    const d = { me: me.data } as Data;
    CABINET_TABLES.forEach((n, i) => (d[n] = (res[i].data ?? []) as Row[]));
    setFailed(!!me.error || res.some((r) => r.error));
    setData(d); setLoaded(true);
  }, [session?.user.id]);
  useEffect(() => { if (session?.user.id) load(); }, [session?.user.id, load]);
  /* Le module de facturation lit et écrit seul : en le quittant, on relit la base pour les autres pages. */
  const prev = useRef(tab);
  useEffect(() => { if (prev.current.startsWith("facturation") && !tab.startsWith("facturation") && session?.user.id) load(); prev.current = tab; }, [tab]);
  /* Mise à jour immédiate à l'écran, avant la réponse de la base. */
  const patch = useCallback((t: CabinetTable, id: string, v: Row, key = "id") => setData((d) => ({ ...d, [t]: d[t].map((r) => (r[key] === id ? { ...r, ...v } : r)) })), []);

  if (!ready) return <div className="cab-wait"><Seal size={120} /></div>;
  if (!session) return <Login />;
  if (!loaded) return <div className="cab-wait"><Seal size={120} /><span className="muted small">Ouverture de l'espace…</span></div>;
  const staff = data.me && ["admin", "team"].includes(data.me.role);
  if (data.me && !staff) return <div className="cab-wait"><p className="muted">Votre espace arrive bientôt.</p><button type="button" className="link" onClick={() => supa.auth.signOut()}>Se déconnecter</button></div>;
  if (!data.me) return <div className="cab-wait"><p className="muted">Ce compte n'a pas encore d'accès. L'administratrice du cabinet peut vous en donner un.</p><button type="button" className="link" onClick={() => supa.auth.signOut()}>Se déconnecter</button></div>;
  const ctx: Ctx = { d: data, reload: load, patch };
  const [base, ...rest] = tab.split("-");
  const sub = rest.join("-");
  const review = data.bills.filter((b) => b.needs_review).length;
  const email = session.user.email ?? "";
  const mine = data.team_members.find((m) => (m.email ?? "").toLowerCase() === email.toLowerCase());
  const qTodo = data.qualiopi_items.filter((x) => ["a-faire", "a-mettre-a-jour"].includes(x.state)).length;
  return (
    <Shell
      space="cabinet"
      tab={base}
      user={{ first: mine?.first ?? email.split(/[.@]/)[0].replace(/^./, (c) => c.toUpperCase()), last: mine?.last ?? undefined, line: data.me.role === "admin" ? "Admin · données réelles" : "Équipe · données réelles" }}
      top={<span className="cab-lock"><Glyph.seal /> Espace protégé</span>}
      nav={[
        { id: "", label: "Vue d'ensemble", icon: "overview" },
        { id: "moi", label: "Mon espace", icon: "today" },
        { id: "facturation", label: "Devis et factures", icon: "documents", badge: review || undefined },
        { id: "maisons", label: "Maisons", icon: "maisons" },
        { id: "projets", label: "Projets", icon: "pipeline" },
        { id: "calendrier", label: "Calendrier", icon: "sessions" },
        { id: "equipe", label: "Équipe", icon: "trainers" },
        { id: "qualiopi", label: "Qualiopi", icon: "laurel", badge: qTodo || undefined },
        { id: "acces", label: "Accès", icon: "seal" },
        { id: "compte", label: "Mon compte", icon: "people" },
      ]}
    >
      {failed && <div className="banner cab-fail"><Glyph.seal /><div><b>Une partie des données n'a pas pu être chargée.</b><span>Rechargez la page ; si cela persiste, prévenez l'équipe technique.</span></div></div>}
      {base === "" && <Overview ctx={ctx} />}
      {base === "moi" && <MySpace ctx={ctx} email={email} />}
      {base === "facturation" && <RealBillingModule />}
      {base === "maisons" && <Maisons ctx={ctx} />}
      {base === "projets" && <Projects ctx={ctx} />}
      {base === "equipe" && <TeamPage key={sub} ctx={ctx} sub={sub} />}
      {base === "qualiopi" && <Qualiopi ctx={ctx} />}
      {base === "calendrier" && <Calendar ctx={ctx} />}
      {base === "acces" && <Access d={data} reload={load} />}
      {base === "compte" && <Account email={email} />}
    </Shell>
  );
}

/* ---------- Connexion ---------- */
function Login() {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="cab-login">
      <motion.div className="cab-art" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, ease }}><ArchScene /></motion.div>
      <motion.form className="cab-form" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease, delay: 0.2 }}
        onSubmit={async (e) => { e.preventDefault(); setBusy(true); setErr(""); const { error } = await supa.auth.signInWithPassword({ email, password: pw }); setBusy(false); if (error) setErr("Adresse ou mot de passe incorrect."); }}>
        <Wordmark width={130} />
        <div className="eyebrow">Espace Socrate · accès réservé</div>
        <h1><Lettrine>Connexion</Lettrine></h1>
        <p className="muted">Les vraies données du cabinet. Seules les personnes invitées peuvent entrer.</p>
        <Field id="cab-e" label="E-mail" type="email" value={email} onChange={setEmail} autoFocus />
        <Field id="cab-p" label="Mot de passe" type="password" value={pw} onChange={setPw} />
        <AnimatePresence>{err && <motion.p className="cab-err" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{err}</motion.p>}</AnimatePresence>
        <Button type="submit" disabled={busy || !email || !pw} icon={<Glyph.arrow />}>{busy ? "Connexion…" : "Entrer"}</Button>
        <a className="link small" href="#">Voir la démo publique</a>
      </motion.form>
    </div>
  );
}

function Account({ email }: { email: string }) {
  const { notify } = useStore();
  const [pw, setPw] = useState("");
  return (
    <>
      <PageHead eyebrow={email} title={<Lettrine>Mon compte</Lettrine>} />
      <Reveal className="card settings">
        <h2>Changer de mot de passe</h2>
        <Field id="npw" label="Nouveau mot de passe (12 caractères au moins)" type="password" value={pw} onChange={setPw} />
        <Button disabled={pw.length < 12} onClick={async () => { const { error } = await supa.auth.updateUser({ password: pw }); notify(error ? "Refusé : " + error.message : "Mot de passe changé."); if (!error) setPw(""); }} icon={<Glyph.check />}>Enregistrer</Button>
        <button type="button" className="link" onClick={() => supa.auth.signOut()}>Se déconnecter</button>
      </Reveal>
    </>
  );
}

/* ---------- Accès : qui entre, avec quel rôle ---------- */
function Access({ d, reload }: { d: Data; reload: () => void }) {
  const { notify } = useStore();
  const admin = d.me?.role === "admin";
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("team");
  const [made, setMade] = useState<{ email: string; password: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const invite = async () => {
    setBusy(true);
    const { data: s } = await supa.auth.getSession();
    const r = await fetch(FN + "inviter", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + s.session?.access_token, apikey: SUPA_KEY }, body: JSON.stringify({ email, role }) }).then((x) => x.json()).catch(() => ({ error: "Réseau" }));
    setBusy(false);
    if (r.error) return notify("Invitation impossible : " + r.error);
    setMade(r); setEmail(""); reload(); setTimeout(() => setMade(null), 120000);
  };
  return (
    <>
      <PageHead eyebrow="Chacun son compte, chacun ses droits" title={<Lettrine>Accès</Lettrine>} />
      <div className="grid-2">
        <Reveal className="card">
          <h2>L'équipe Socrate</h2>
          <ul className="paper-list">
            {d.staff_emails.map((x) => <li key={x.email}><Avatar first={x.email.charAt(0).toUpperCase()} last={x.email.split("@")[0].split(".")[1]?.charAt(0)?.toUpperCase() ?? ""} /><div><b>{x.email}</b><span>{x.role === "admin" ? "Tout voir, tout modifier, gérer les accès" : "Voir et modifier, sans supprimer ni gérer les accès"}</span></div><Tag tone={x.role === "admin" ? "dark" : "latte"}>{x.role === "admin" ? "Admin" : "Équipe"}</Tag></li>)}
          </ul>
          <p className="muted small">Les Maisons, trainers et stagiaires entrent avec l'adresse enregistrée dans leur fiche, et ne voient que ce qui les concerne.</p>
        </Reveal>
        <Reveal className="card" delay={0.1}>
          <h2>Donner un accès</h2>
          {!admin && <p className="muted">Seule l'admin peut donner un accès.</p>}
          {admin && (
            <>
              <p className="muted small">Un compte personnel par personne, plutôt que l'adresse contact partagée : on sait qui a fait quoi, et on retire un accès sans changer le mot de passe de tout le monde.</p>
              <label className="mini-field">E-mail<input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="prenom@socrate-institute.com" /></label>
              <Tabs layoutId="acc-r" value={role} onChange={setRole} items={[{ id: "team", label: "Équipe" }, { id: "admin", label: "Admin" }]} />
              <div className="row end"><Button disabled={busy || !email.includes("@")} onClick={invite} icon={<Glyph.plus />}>{busy ? "Création…" : "Créer le compte"}</Button></div>
              <AnimatePresence>{made && <motion.div className="site-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}><Glyph.check /><div><b>{made.email}</b><span className="muted">Mot de passe provisoire : <code>{made.password}</code></span><span className="muted small">À transmettre de vive voix ; il se change dans « Mon compte ». Il disparaît de l'écran dans deux minutes.</span><button type="button" className="link" onClick={() => setMade(null)}>Masquer</button></div></motion.div>}</AnimatePresence>
            </>
          )}
        </Reveal>
      </div>
    </>
  );
}
