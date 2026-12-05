import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Lettrine } from "../components/Brand";
import { PageHead } from "../components/Shell";
import { Button, Tag, ease } from "../components/UI";
import { Anneau, Filet, Picto } from "../design";
import { useStore } from "../lib/store";
import { BIBLE, BIBLE_QUIZ_TEAM, FIRST_DAYS, MENTIONS, ONBOARD, STATUT_STEPS } from "./content";
import { fullName, type Member } from "./data";
import { Block, Tick } from "./kit";
import { download, useMember } from "./state";

/* La Bible du stagiaire (copiée de l'Academy puis adaptée à l'équipe interne),
   le guide statut et facturation, et l'onboarding J1 → J30. */

export function BibleView({ me }: { me: Member }) {
  const [m, set] = useMember(me.id);
  const { log, notify } = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const [tag, setTag] = useState("Tous");
  const [q, setQ] = useState("");
  const [quiz, setQuiz] = useState<number[] | null>(null);
  const tags = ["Tous", ...new Set(BIBLE.map((b) => b.tag))];
  const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const list = BIBLE.filter((b) => (tag === "Tous" || b.tag === tag) && (!q || norm([b.title, b.intro, ...b.steps].join(" ")).includes(norm(q))));
  const pct = Math.round((m.bible.length / BIBLE.length) * 100);
  const name = fullName(me);
  const read = (id: string) => { if (!m.bible.includes(id)) set((x) => ({ ...x, bible: [...x.bible, id] })); };
  const submit = () => {
    if (!quiz) return;
    const good = quiz.filter((a, k) => a === BIBLE_QUIZ_TEAM[k].a).length;
    set((x) => ({ ...x, bibleQuiz: Math.max(x.bibleQuiz ?? 0, good) }));
    log("stagiaire", `${name} a passé le quiz de la Bible du stagiaire (${good}/${BIBLE_QUIZ_TEAM.length})`, "#stagiaire-bible");
    notify(good >= 5 ? `Quiz réussi : ${good} sur ${BIBLE_QUIZ_TEAM.length}.` : `${good} sur ${BIBLE_QUIZ_TEAM.length}. Relisez les modules et retentez.`);
    setQuiz(null);
  };
  const macro = (code: string) => { download("ChangerPolice.bas", `Attribute VB_Name = "ChangerPolice"\r\n${code.replace(/\n/g, "\r\n")}\r\n`); notify("Macro téléchargée : importez-la dans Visual Basic."); };
  const exportBible = () => {
    const txt = ["SOCRATE INSTITUTE · BIBLE DU STAGIAIRE", "", ...BIBLE.flatMap((b, i) => [`${i + 1}. ${b.title.toUpperCase()} (${b.tag})`, b.intro, ...b.steps.map((s) => "  – " + s), ...(b.rule ? ["  La règle d'or : " + b.rule] : []), ""])].join("\n");
    download("Bible du stagiaire - Socrate.txt", txt);
    notify("La Bible est téléchargée.");
  };

  return (
    <>
      <PageHead eyebrow="Les règles de travail de l'Institut" title={<Lettrine>Bible du stagiaire</Lettrine>}>
        <Button variant="ghost" onClick={exportBible} icon={<Picto name="telecharger" size={18} />}>Télécharger</Button>
      </PageHead>
      <div className="st-bible-top">
        <Anneau value={pct} size={92} label={`${pct} % des modules lus`}><b className="st-hero-n">{pct}<small>%</small></b></Anneau>
        <p className="muted">Les repères de l'équipe, module par module : le quotidien, le ton Socrate, le chemin d'une session, la comptabilité du mois, les outils. Ouvrir un module le marque comme lu.</p>
        <input className="st-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher : TVA, macro, imprimante…" aria-label="Chercher dans la Bible" />
      </div>
      <div className="chips st-gap">{tags.map((t) => <button key={t} type="button" className={"chip" + (tag === t ? " on" : "")} onClick={() => setTag(t)}>{t}</button>)}</div>
      <div className="st-acc-list">
        {list.length === 0 && <p className="muted">Aucun module ne répond à « {q} ».</p>}
        {list.map((b) => {
          const on = open === b.id; const done = m.bible.includes(b.id);
          return (
            <section key={b.id} className={"st-acc" + (on ? " open" : "") + (done ? " done" : "")}>
              <button type="button" className="st-acc-head" aria-expanded={on} onClick={() => { setOpen(on ? null : b.id); read(b.id); }}>
                <span className="st-acc-n">{String(BIBLE.indexOf(b) + 1).padStart(2, "0")}</span>
                <span className="st-acc-t"><span className="eyebrow">{b.tag}</span><b>{b.title}</b></span>
                {done ? <Tag tone="ok">Lu</Tag> : <Tag>{b.steps.length} points</Tag>}
                <span className="st-acc-ch" aria-hidden="true">{on ? "−" : "+"}</span>
              </button>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.div className="st-acc-body" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease }}>
                    <p className="muted">{b.intro}</p>
                    <ol>{b.steps.map((x, i) => <li key={i}><span className="st-li-n">{i + 1}</span><span>{x}</span></li>)}</ol>
                    {b.rule && <p className="st-rule"><b>La règle d'or</b>{b.rule}</p>}
                    {b.code && (
                      <div className="st-code">
                        <div className="st-code-bar"><span className="eyebrow">Macro VBA · police DM Sans</span><span className="row"><button type="button" className="link small" onClick={() => { navigator.clipboard?.writeText(b.code!); notify("Macro copiée."); }}>Copier</button><button type="button" className="link small" onClick={() => macro(b.code!)}>Télécharger .bas</button></span></div>
                        <pre><code>{b.code}</code></pre>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          );
        })}
      </div>

      <Block title="Le quiz de la Bible" aside={!quiz && <Button variant="ghost" onClick={() => setQuiz(BIBLE_QUIZ_TEAM.map(() => -1))}>{m.bibleQuiz === null ? "Commencer" : "Repasser"}</Button>}>
        <p className="muted small">{m.bibleQuiz === null ? `${BIBLE_QUIZ_TEAM.length} questions, cinq bonnes réponses pour valider.` : `Meilleur score : ${m.bibleQuiz} sur ${BIBLE_QUIZ_TEAM.length}.`}</p>
        {quiz && (
          <div className="st-quiz">
            {BIBLE_QUIZ_TEAM.map((qq, k) => (
              <fieldset key={k}><legend>{k + 1}. {qq.q}</legend>
                <div className="chips">{qq.options.map((o, i) => <button key={o} type="button" className={"chip" + (quiz[k] === i ? " on" : "")} onClick={() => setQuiz(quiz.map((v, j) => (j === k ? i : v)))}>{o}</button>)}</div>
              </fieldset>
            ))}
            <div className="row end"><button type="button" className="link" onClick={() => setQuiz(null)}>Annuler</button><Button disabled={quiz.includes(-1)} onClick={submit} icon={<Picto name="coche" size={16} />}>Valider</Button></div>
          </div>
        )}
      </Block>

      <Statut me={me} />
    </>
  );
}

/* Guide statut auto-entrepreneur et facturation (ouvert d'office pour les freelances). */
function Statut({ me }: { me: Member }) {
  const [m, set] = useMember(me.id);
  const { notify } = useStore();
  const [show, setShow] = useState(me.statut === "auto");
  const [checked, setChecked] = useState<number[]>([]);
  const pct = Math.round((m.statut.length / STATUT_STEPS.length) * 100);
  const [num, setNum] = useState({ prefix: me.last.slice(0, 3).toUpperCase() + "-", year: String(new Date().getFullYear()), n: 1 });
  const nums = Array.from({ length: 3 }, (_, k) => `${num.prefix}${num.year}-${String(num.n + k).padStart(3, "0")}`);
  const toggle = (id: string) => set((x) => ({ ...x, statut: x.statut.includes(id) ? x.statut.filter((v) => v !== id) : [...x.statut, id] }));
  const modele = () => {
    download("Modele de facture - Socrate.txt", ["FACTURE N° " + nums[0], "Date : __/__/____", "", "Émetteur : Prénom Nom, EI", "Ville", "SIRET : …", "", "Destinataire : Socrate Institute, Paris", "", "Objet : Facture <mois> <année>", "", "Quantité | Description | Prix unitaire | Total", "… h | Forfait horaire | … € | … €", "", "Sous-total : … €", "Total, cotisations absorbées (10 %) : … €", "TVA non applicable, article 293 B du CGI", "", "Mode de règlement : virement", "Conditions de règlement : à réception de facture", "En cas de retard : pénalités au taux légal et indemnité forfaitaire de 40 € pour frais de recouvrement."].join("\n"));
    notify("Modèle de facture téléchargé.");
  };
  return (
    <Block title="Statut auto-entrepreneur et facturation" aside={<button type="button" className="link small" onClick={() => setShow(!show)}>{show ? "Replier" : "Déplier le guide"}</button>} className="st-statut">
      <p className="muted small">{me.statut === "auto" ? "Votre guide pas à pas. Les montants et taux évoluent : référez-vous toujours aux sites officiels." : "Pour les membres de l'équipe en freelance. Votre statut actuel n'est pas concerné, le guide reste consultable."}</p>
      <AnimatePresence initial={false}>
        {show && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease }} style={{ overflow: "hidden" }}>
            <div className="st-statut-g">
              <ol className="st-path">
                <li className="st-path-h"><Anneau value={pct} size={56} label={`${pct} %`}><small>{pct}%</small></Anneau><span className="muted small">{m.statut.length}/{STATUT_STEPS.length} étapes</span></li>
                {STATUT_STEPS.map((x, k) => (
                  <li key={x.id} className={m.statut.includes(x.id) ? "on" : ""}>
                    <span className="st-path-n">{k + 1}</span>
                    <div><b>{x.t}</b><p className="muted small">{x.d}</p></div>
                    <Tick on={m.statut.includes(x.id)} onClick={() => toggle(x.id)} label={x.t} />
                  </li>
                ))}
              </ol>
              <div className="st-statut-side">
                <div className="st-card">
                  <h3>Les mentions de votre facture</h3>
                  <ul className="st-mentions">{MENTIONS.map((x, k) => <li key={x}><Tick size={22} on={checked.includes(k)} onClick={() => setChecked(checked.includes(k) ? checked.filter((v) => v !== k) : [...checked, k])} label={x} /><span>{x}</span></li>)}</ul>
                  <div className="row"><Tag tone={checked.length === MENTIONS.length ? "ok" : "latte"}>{checked.length}/{MENTIONS.length}</Tag><button type="button" className="link small" onClick={modele}>Télécharger un modèle</button></div>
                </div>
                <div className="st-card">
                  <h3>Votre numérotation</h3>
                  <p className="muted small">Continue, chronologique, sans trou.</p>
                  <div className="st-num">
                    <input aria-label="Préfixe" value={num.prefix} maxLength={6} onChange={(e) => setNum({ ...num, prefix: e.target.value.toUpperCase() })} />
                    <input aria-label="Année" value={num.year} maxLength={4} onChange={(e) => setNum({ ...num, year: e.target.value.replace(/\D/g, "") })} />
                    <input aria-label="Premier numéro" type="number" min={1} value={num.n} onChange={(e) => setNum({ ...num, n: Math.max(1, +e.target.value || 1) })} />
                  </div>
                  <div className="st-num-out">{nums.map((x) => <code key={x}>{x}</code>)}</div>
                </div>
                <a className="st-card st-cta" href="#stagiaire-temps"><Picto name="facture" size={30} /><div><b>Facturer Socrate</b><span className="muted small">Vos heures du mois deviennent la facture au modèle Socrate.</span></div></a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Block>
  );
}

export function OnboardingView({ me }: { me: Member }) {
  const [m, set] = useMember(me.id);
  const { log, notify } = useStore();
  const total = ONBOARD.reduce((a, b) => a + b.steps.length, 0);
  const done = m.onboard.length;
  const pct = Math.round((done / total) * 100);
  const name = fullName(me);
  const toggle = (id: string, label: string) => {
    const on = m.onboard.includes(id);
    set((x) => ({ ...x, onboard: on ? x.onboard.filter((v) => v !== id) : [...x.onboard, id] }));
    if (!on) { log("stagiaire", `${name} · onboarding : « ${label} »`, "#stagiaire-onboarding"); if (done + 1 === total) notify("Votre premier mois est complet. Bravo."); }
  };
  return (
    <>
      <PageHead eyebrow={`Arrivé·e le ${new Date(me.since + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}`} title={<Lettrine>Mon premier mois</Lettrine>} />
      <div className="st-bible-top">
        <Anneau value={pct} size={92} label={`${pct} % de l'onboarding`}><b className="st-hero-n">{done}<small>/{total}</small></b></Anneau>
        <p className="muted">De J1 à J30, ce qu'il faut avoir fait pour prendre sa place dans l'équipe. Chaque étape cochée apparaît dans le journal de Pauline.</p>
      </div>
      <div className="st-onb">
        <div className="st-timeline">
          {ONBOARD.map((g, gi) => {
            const gd = g.steps.filter((x) => m.onboard.includes(x.id)).length;
            return (
              <motion.section key={g.when} className={"st-tl" + (gd === g.steps.length ? " full" : "")} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: gi * 0.05, ease }}>
                <div className="st-tl-when"><b>{g.when}</b><span className="muted small">{gd}/{g.steps.length}</span></div>
                <div className="st-tl-body">
                  <h3>{g.title}</h3>
                  <ul>
                    {g.steps.map((x) => (
                      <li key={x.id} className={m.onboard.includes(x.id) ? "on" : ""}>
                        <Tick on={m.onboard.includes(x.id)} onClick={() => toggle(x.id, x.label)} label={x.label} />
                        <div><b>{x.label}</b><span className="muted small">{x.detail}</span></div>
                        {x.href ? <a className="link small" href={x.href}>Ouvrir</a> : <span />}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.section>
            );
          })}
        </div>
        <aside className="st-first">
          <span className="eyebrow">L'accueil, heure par heure</span>
          <h3>Vos deux premiers jours</h3>
          {FIRST_DAYS.map((d) => (
            <div key={d.day} className="st-first-d">
              <span className="lbl">{d.day}</span>
              <ul>{d.slots.map((s) => <li key={s.h}><time>{s.h}</time><div><b>{s.t}</b>{s.d && <span className="muted small">{s.d}</span>}</div></li>)}</ul>
            </div>
          ))}
          <Filet kind="perles" />
          <a className="link small" href="#stagiaire-suivi">Mon rapport d'étonnement, à J30</a>
        </aside>
      </div>
    </>
  );
}
