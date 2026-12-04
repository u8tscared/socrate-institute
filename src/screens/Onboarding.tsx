import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { Head, Lettrine, MaisonMark, Seal, Wordmark } from "../components/Brand";
import { ArchScene, CalendarArch, Envelope, Glyph, Hourglass, Key, Laurel } from "../components/Illus";
import { Button, Field, ease } from "../components/UI";
import { QUIZ } from "../lib/data";
import { go } from "../lib/router";
import { useStore } from "../lib/store";

/* L'onboarding du participant : de l'invitation scellée au laissez-passer.
   Six temps, chacun avec son dessin, comme les pages d'un carton d'invitation. */

const STEPS = ["Invitation", "Bienvenue", "Votre accès", "Votre profil", "Vos journées", "Échauffement", "Laissez-passer"];

const page = {
  initial: { opacity: 0, y: 40, filter: "blur(10px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 1.1, ease } },
  exit: { opacity: 0, y: -30, filter: "blur(8px)", transition: { duration: 0.6, ease } },
};
const stag = (i: number) => ({ initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0, transition: { duration: 1, delay: 0.25 + i * 0.12, ease } } });

export default function Onboarding() {
  const { maison } = useStore();
  const m = maison("verlaine");
  const [step, setStep] = useState(0);
  const [email, setEmail] = useState("camille.martin@maison-verlaine.com");
  const [pwd, setPwd] = useState("");
  const [role, setRole] = useState("Conseillère de vente");
  const [shop, setShop] = useState("Champs-Élysées");
  const [wish, setWish] = useState<string[]>(["Les sacs icônes"]);
  const [days, setDays] = useState<Record<string, boolean>>({ s1: true, s2: true });
  const next = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  return (
    <div className="ob">
      <header className="ob-top">
        <a href="#" aria-label="Sommaire de la démo"><Wordmark width={112} /></a>
        {step > 0 && (
          <div className="ob-progress" aria-label={`Étape ${step} sur ${STEPS.length - 1}`}>
            {STEPS.slice(1).map((s, i) => (
              <span key={s} className={"ob-dot" + (i + 1 <= step ? " on" : "")} title={s} />
            ))}
            <motion.span className="ob-line" animate={{ scaleX: (step - 1) / (STEPS.length - 2) }} transition={{ duration: 1.2, ease }} />
          </div>
        )}
        <span className="ob-step">{step > 0 ? `${STEPS[step]} · ${step}/${STEPS.length - 1}` : "Invitation personnelle"}</span>
      </header>

      <AnimatePresence mode="wait">
        <motion.section key={step} className="ob-page" {...page}>
          {step === 0 && <Invitation onOpen={next} maisonName={m.name} />}
          {step === 1 && (
            <div className="ob-split">
              <div className="ob-art arch-art"><ArchScene /></div>
              <div className="ob-copy">
                <motion.div {...stag(0)} className="ob-maison"><MaisonMark maison={m} /> <span>×</span> <Wordmark width={96} /></motion.div>
                <motion.h1 {...stag(1)}><Lettrine>Camille,</Lettrine><br />vous êtes conviée.</motion.h1>
                <motion.p {...stag(2)} className="lead">{m.name} vous a choisie pour suivre <b>{m.programme.title}</b>, deux journées pour entrer dans la culture du luxe : ses Maisons, ses icônes, ses codes.</motion.p>
                <motion.dl {...stag(3)} className="ob-facts">
                  <div><dt>Dates</dt><dd>21 et 22 janvier 2027</dd></div>
                  <div><dt>Lieu</dt><dd>Salon privé, {m.programme.city}</dd></div>
                  <div><dt>Avec</dt><dd>Pauline, fondatrice de Socrate</dd></div>
                </motion.dl>
                <motion.div {...stag(4)}><Button onClick={next} icon={<Glyph.arrow />}>Créer mon accès</Button></motion.div>
              </div>
            </div>
          )}
          {step === 2 && (
            <div className="ob-split">
              <div className="ob-art"><Key /></div>
              <form className="ob-copy" onSubmit={(e) => { e.preventDefault(); next(); }}>
                <motion.h1 {...stag(0)}><Lettrine>Votre</Lettrine> clé personnelle</motion.h1>
                <motion.p {...stag(1)} className="lead">Une seule adresse, la vôtre. Elle vous suivra de programme en programme.</motion.p>
                <motion.div {...stag(2)} className="stack">
                  <Field id="ob-mail" label="Adresse e-mail professionnelle" value={email} onChange={setEmail} />
                  <Field id="ob-pwd" type="password" label="Choisissez un mot de passe" value={pwd} onChange={setPwd} autoFocus />
                  <Strength value={pwd} />
                </motion.div>
                <motion.div {...stag(3)} className="row">
                  <Button type="submit" icon={<Glyph.arrow />}>Continuer</Button>
                  <button type="button" className="link" onClick={next}>Recevoir plutôt un lien par e-mail</button>
                </motion.div>
              </form>
            </div>
          )}
          {step === 3 && (
            <div className="ob-split">
              <motion.div className="ob-art ob-card-wrap" {...stag(0)}>
                <div className="idcard">
                  <div className="idcard-top"><Wordmark width={84} /><span>Participante</span></div>
                  <div className="idcard-head"><Head size={46} /></div>
                  <div className="idcard-name"><span className="L">C</span>amille Martin</div>
                  <AnimatePresence mode="wait"><motion.div key={role + shop} className="idcard-line" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{role} · {shop}</motion.div></AnimatePresence>
                  <div className="idcard-tags">{wish.map((w) => <motion.span layout key={w} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}>{w}</motion.span>)}</div>
                  <div className="idcard-foot"><MaisonMark maison={m} size="sm" /></div>
                </div>
              </motion.div>
              <div className="ob-copy">
                <motion.h1 {...stag(0)}><Lettrine>Faisons</Lettrine> connaissance</motion.h1>
                <motion.p {...stag(1)} className="lead">Pauline prépare chaque session pour les personnes présentes. Dites-lui qui vous êtes.</motion.p>
                <motion.div {...stag(2)}>
                  <div className="lbl">Votre fonction</div>
                  <Chips options={["Conseillère de vente", "Client advisor", "Manager de boutique", "Back-office"]} value={[role]} onToggle={(v) => setRole(v)} />
                </motion.div>
                <motion.div {...stag(3)}>
                  <div className="lbl">Votre boutique</div>
                  <Chips options={["Champs-Élysées", "Place Vendôme", "Saint-Honoré", "Montaigne"]} value={[shop]} onToggle={(v) => setShop(v)} />
                </motion.div>
                <motion.div {...stag(4)}>
                  <div className="lbl">Ce que vous aimeriez emporter</div>
                  <Chips options={["L'histoire des Maisons", "Les sacs icônes", "Les codes du savoir-être", "Parler de prix", "Le vocabulaire du style"]} value={wish} onToggle={(v) => setWish((w) => (w.includes(v) ? w.filter((x) => x !== v) : [...w, v]))} />
                </motion.div>
                <motion.div {...stag(5)} className="row"><Button onClick={next} icon={<Glyph.arrow />}>Continuer</Button><button className="link" type="button" onClick={back}>Retour</button></motion.div>
              </div>
            </div>
          )}
          {step === 4 && (
            <div className="ob-split">
              <div className="ob-art"><CalendarArch /></div>
              <div className="ob-copy">
                <motion.h1 {...stag(0)}><Lettrine>Vos</Lettrine> deux journées</motion.h1>
                <motion.p {...stag(1)} className="lead">Confirmez votre présence. Un imprévu plus tard ? Vous pourrez la modifier en un geste.</motion.p>
                <div className="days">
                  {m.sessions.map((s, i) => (
                    <motion.div key={s.id} {...stag(2 + i)} className={"day" + (days[s.id] ? " on" : "")}>
                      <div className="day-date"><span>{s.weekday}</span><b>{s.day}</b><span>{s.month}</span></div>
                      <div className="day-body"><b>{s.topic}</b><span>{s.time} · {s.place}</span></div>
                      <button type="button" className="switch" role="switch" aria-checked={days[s.id]} aria-label={`Présente le ${s.day} ${s.month}`} onClick={() => setDays((d) => ({ ...d, [s.id]: !d[s.id] }))}>
                        <motion.span layout className="switch-knob" transition={{ duration: 0.5, ease }} />
                      </button>
                    </motion.div>
                  ))}
                </div>
                <motion.div {...stag(4)} className="row"><Button onClick={next} icon={<Glyph.arrow />}>Je confirme</Button><button className="link" type="button" onClick={back}>Retour</button></motion.div>
              </div>
            </div>
          )}
          {step === 5 && <WarmUp onDone={next} />}
          {step === 6 && <Pass maisonId={m.id} role={role} shop={shop} />}
        </motion.section>
      </AnimatePresence>
    </div>
  );
}

/* Temps 0 : l'enveloppe scellée qui s'ouvre. */
function Invitation({ onOpen, maisonName }: { onOpen: () => void; maisonName: string }) {
  const [open, setOpen] = useState(false);
  const click = () => {
    setOpen(true);
    setTimeout(onOpen, 2300);
  };
  return (
    <div className="invite">
      <motion.p className="invite-from" {...stag(0)}>{maisonName} et Socrate Institute</motion.p>
      <motion.h1 className="invite-title" {...stag(1)}><Lettrine>Une</Lettrine> invitation vous attend</motion.h1>
      <div className="env">
        <Envelope open={open} />
        <motion.div className="env-letter" initial={false} animate={open ? { y: -150, opacity: 1 } : { y: 0, opacity: 0 }} transition={{ duration: 1.3, delay: 0.7, ease }}>
          <span className="L">C</span>ulture Luxe<small>21 · 22 janvier 2027</small>
        </motion.div>
        <motion.button
          type="button"
          className="wax"
          onClick={click}
          aria-label="Briser le sceau et ouvrir l'invitation"
          initial={{ scale: 0, rotate: -30 }}
          animate={open ? { scale: 1.6, opacity: 0, rotate: 25 } : { scale: 1, rotate: 0 }}
          transition={open ? { duration: 0.7, ease } : { duration: 1.2, delay: 1.4, ease: [0.34, 1.56, 0.64, 1] }}
          whileHover={{ scale: 1.08 }}
        >
          <Head size={30} />
        </motion.button>
      </div>
      <motion.p className="invite-hint" initial={{ opacity: 0 }} animate={{ opacity: open ? 0 : 1 }} transition={{ delay: open ? 0 : 2.2, duration: 1 }}>Touchez le sceau pour ouvrir</motion.p>
    </div>
  );
}

function Strength({ value }: { value: string }) {
  const score = Math.min(4, (value.length >= 8 ? 1 : 0) + (/[A-Z]/.test(value) ? 1 : 0) + (/\d/.test(value) ? 1 : 0) + (/[^\w]/.test(value) ? 1 : 0));
  const words = ["Quelques caractères encore", "Correct", "Solide", "Très solide", "Impeccable"];
  return (
    <div className="strength">
      <div className="strength-bar"><motion.span animate={{ scaleX: value ? (score + 1) / 5 : 0 }} transition={{ duration: 0.8, ease }} /></div>
      <span>{value ? words[score] : "8 caractères au moins, une majuscule, un chiffre"}</span>
    </div>
  );
}

function Chips({ options, value, onToggle }: { options: string[]; value: string[]; onToggle: (v: string) => void }) {
  return (
    <div className="chips">
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <motion.button key={o} type="button" className={"chip" + (on ? " on" : "")} aria-pressed={on} onClick={() => onToggle(o)} whileTap={{ scale: 0.95 }}>
            {on && <motion.span layoutId={undefined} className="chip-check" initial={{ scale: 0 }} animate={{ scale: 1 }}><Glyph.check /></motion.span>}
            {o}
          </motion.button>
        );
      })}
    </div>
  );
}

/* Temps 5 : trois questions pour se mettre en jambe. Rien n'est noté. */
function WarmUp({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [good, setGood] = useState(0);
  const q = QUIZ[i];
  const answer = (k: number) => {
    if (pick !== null) return;
    setPick(k);
    if (k === q.ok) setGood((g) => g + 1);
  };
  const nextQ = () => {
    if (i === 2) return onDone();
    setI(i + 1);
    setPick(null);
  };
  return (
    <div className="ob-split">
      <div className="ob-art">
        <Hourglass />
        <div className="warm-score">{good} / 3</div>
      </div>
      <div className="ob-copy">
        <motion.div {...stag(0)} className="eyebrow">Échauffement · question {i + 1} sur 3 · rien n'est noté</motion.div>
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.7, ease }}>
            <h1 className="q-title">{q.q}</h1>
            <div className="answers">
              {q.a.map((a, k) => (
                <motion.button
                  key={a}
                  type="button"
                  className={"answer" + (pick !== null ? (k === q.ok ? " good" : k === pick ? " bad" : " dim") : "")}
                  onClick={() => answer(k)}
                  whileHover={pick === null ? { x: 6 } : undefined}
                  disabled={pick !== null}
                >
                  <span className="answer-k">{"ABCD"[k]}</span>{a}
                </motion.button>
              ))}
            </div>
            <AnimatePresence>
              {pick !== null && (
                <motion.div className="fact" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
                  <span className="L">{pick === q.ok ? "B" : "P"}</span>{pick === q.ok ? "ravo. " : "resque. "}{q.fact}
                  <div className="row" style={{ marginTop: 18 }}><Button onClick={nextQ} icon={<Glyph.arrow />}>{i === 2 ? "Voir mon laissez-passer" : "Question suivante"}</Button></div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* Temps 6 : le laissez-passer, avec une poussière latte qui retombe doucement. */
function Pass({ maisonId, role, shop }: { maisonId: string; role: string; shop: string }) {
  const { maison, notify } = useStore();
  const m = maison(maisonId);
  const dust = useMemo(() => Array.from({ length: 26 }, (_, k) => ({ x: (k * 37) % 100, d: 6 + (k % 7), s: 2 + (k % 3), delay: (k % 9) * 0.6 })), []);
  useEffect(() => { notify("Votre présence est confirmée auprès de " + m.name); }, []);
  return (
    <div className="pass-wrap">
      <div className="dust" aria-hidden="true">
        {dust.map((p, k) => (
          <motion.i key={k} style={{ left: p.x + "%", width: p.s, height: p.s }} initial={{ y: -40, opacity: 0 }} animate={{ y: 700, opacity: [0, 1, 1, 0] }} transition={{ duration: p.d, delay: p.delay, repeat: Infinity, ease: "linear" }} />
        ))}
      </div>
      <motion.div className="pass" initial={{ rotateY: -70, opacity: 0, y: 40 }} animate={{ rotateY: 0, opacity: 1, y: 0 }} transition={{ duration: 1.6, ease }}>
        <div className="pass-left">
          <div className="pass-top"><Wordmark width={92} /><span>Laissez-passer</span></div>
          <div className="pass-name"><span className="L">C</span>amille Martin</div>
          <div className="pass-role">{role} · {shop}</div>
          <div className="pass-prog"><b>{m.programme.title}</b><span>21 et 22 janvier 2027 · {m.programme.city}</span></div>
          <div className="pass-foot"><MaisonMark maison={m} size="sm" /><span>N° 0042</span></div>
        </div>
        <div className="pass-right">
          <Seal size={132} text="CULTURE LUXE · SOCRATE INSTITUTE · 2027 · " />
          <div className="pass-laurel"><Laurel /></div>
        </div>
      </motion.div>
      <motion.div className="pass-copy" {...stag(5)}>
        <h1><Lettrine>Tout</Lettrine> est prêt.</h1>
        <p className="lead">Votre laissez-passer est aussi dans votre boîte mail. On vous attend le 21 janvier à 9h30.</p>
        <div className="row center">
          <Button onClick={() => go("participant")} icon={<Glyph.arrow />}>Entrer dans mon espace</Button>
          <button type="button" className="link" onClick={() => go("emails", "invitation")}>Voir l'e-mail reçu</button>
        </div>
      </motion.div>
    </div>
  );
}
