import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Lettrine } from "../components/Brand";
import { Glyph } from "../components/Illus";
import { PageHead } from "../components/Shell";
import { Button, Tag, ease } from "../components/UI";
import { Picto } from "../design/pictos";
import { CATALOGUE } from "../lib/content";
import { CLIENTS, clientName, total, type Line } from "../lib/office";
import { go } from "../lib/router";
import { useStore } from "../lib/store";
import { TODAY, nextNum, useBillActions } from "../screens/admin-connect";
import { useAnalytics } from "./Analytics";
import { DocAttestations, DocConvocations } from "./print";
import { rankTrainers } from "./Trainers";
import { createTraining } from "./Trainings";
import { addD, diffD, fr, offerDays, trainerName, type Lang } from "./data";
import { dayIndex, getAdmin, patchTraining, phase, setAdmin, useAdmin, usePeople, useSignedCheck, type ChatCard, type ChatMsg } from "./state";
import { LIVE_HREF, Money, fmtEur, showPrint } from "./ui";

/* Assistant Socrate : une IA scénarisée, sans réseau. Elle reconnaît des intentions en français
   et exécute vraiment l'action dans les données de la démo (devis, relances, émargement…). */

const N = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’']/g, " ");
const OFFER_ALIAS: [RegExp, string][] = [
  [/culture luxe|culture du luxe/, "culture-luxe"], [/etiquette/, "etiquette-francaise"], [/elegance/, "elegance-codes"], [/selling|vente intercult|across/, "selling-across-cultures"],
  [/vibrant|fondamentaux|management/, "fondamentaux-management"], [/leadership/, "fantastic-leadership"], [/emotion/, "mastering-emotional-intelligence"], [/projet|project/, "project-management-1"],
  [/marketing/, "marketing-digital"], [/disc|motivation/, "disc-wpmot"], [/image de marque|marketer/, "intelligence-image-marque"], [/parole|prise de parole/, "incarner-sa-parole"], [/ceremon|fitting/, "selling-ceremony"], [/onboarding/, "onboarding-parcours"],
];
const LANGS: [RegExp, Lang][] = [[/espagnol|spanish|madrid/, "ES"], [/anglais|english|londres/, "EN"], [/italien|milan/, "IT"], [/allemand|german/, "DE"]];
const MONTHS = ["janv", "fevr", "mars", "avr", "mai", "juin", "juil", "aout", "sept", "oct", "nov", "dec"];
const findOffer = (q: string) => OFFER_ALIAS.find(([re]) => re.test(q))?.[1];
const findClient = (q: string) => CLIENTS.find((c) => q.includes(N(c.name).replace(/^maison /, "")))?.id;
const findLang = (q: string): Lang | undefined => LANGS.find(([re]) => re.test(q))?.[1];
const findCity = (q: string) => ["paris", "lyon", "madrid", "londres", "geneve", "milan"].find((c) => q.includes(c));
const cityLabel = (c?: string) => (c === "geneve" ? "Genève" : c ? c[0].toUpperCase() + c.slice(1) : undefined);
function findDate(q: string, clock: string) {
  const m = q.match(/(\d{1,2})\s*(janv|fevr|mars|avr|mai|juin|juil|aout|sept|oct|nov|dec)/);
  if (m) { const mo = MONTHS.indexOf(m[2]); const y = mo >= 11 && +clock.slice(5, 7) === 12 ? 2026 : 2027; return `${y}-${String(mo + 1).padStart(2, "0")}-${String(+m[1]).padStart(2, "0")}`; }
  const s = q.match(/(\d{1,2})\/(\d{1,2})/);
  if (s) { const mo = +s[2]; return `${mo === 12 ? 2026 : 2027}-${String(mo).padStart(2, "0")}-${String(+s[1]).padStart(2, "0")}`; }
  if (/demain/.test(q)) return addD(clock, 1);
  if (/semaine prochaine/.test(q)) return addD(clock, 7);
  return undefined;
}

const SUGGEST = [
  "Prépare un devis Culture Luxe pour 12 personnes chez Lysandre",
  "Qui n'a pas émargé ?",
  "Relance les factures en retard",
  "Trouve un formateur hispanophone pour Madrid",
  "Quelles sont les prochaines sessions ?",
  "Planifie un Fantastic Leadership pour Céleste le 18 mars",
  "Quel est le NPS par formation ?",
  "Génère les convocations de la prochaine session",
  "Active le rappel la veille",
  "Lance le quiz en direct",
];

export function Assistant() {
  const { chat, prompt, trainings, trainers, clock, present } = useAdmin();
  const st = useStore();
  const { bills, addBill, log, notify } = st;
  const act = useBillActions();
  const people = usePeople();
  const signed = useSignedCheck();
  const a = useAnalytics();
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const push = (m: Omit<ChatMsg, "id" | "at">) => setAdmin((s) => ({ ...s, chat: [...s.chat, { ...m, id: "c" + Date.now() + Math.random().toString(36).slice(2, 5), at: Date.now() }].slice(-60) }));

  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [chat.length, busy]);
  useEffect(() => { if (prompt) { setAdmin((s) => ({ ...s, prompt: "" })); send(prompt); } }, []); // eslint-disable-line

  function think(raw: string): { text: string; card?: ChatCard } {
    const q = N(raw);
    const cur = trainings.find((t) => phase(t, clock) === "encours");
    const upcoming = trainings.filter((t) => phase(t, clock) === "avenir").sort((x, y) => diffD(x.start, y.start));
    const named = trainings.find((t) => { const w = N(t.title).split(/[^a-z]+/).filter((x) => x.length > 4); return w.some((x) => q.includes(x)) && (!findClient(q) || t.client === findClient(q)); });

    // Mode présentation
    if (/mode presentation|masque|cache les montants|affiche les montants|montre les montants/.test(q)) {
      const on = !/affiche|montre|desactive|quitte/.test(q);
      setAdmin((s) => ({ ...s, present: on }));
      log("admin", on ? "Mode présentation activé (assistant)" : "Mode présentation désactivé (assistant)");
      return { text: on ? "C'est fait : les montants sont masqués partout dans l'espace Socrate. Dites « affiche les montants » pour les revoir." : "Les montants sont de nouveau visibles." };
    }
    // Automatisations
    if (/(active|desactive|coupe|allume|mets en pause|arrete|reactive)/.test(q) && /(automat|rappel|convoc|chaud|froid|relance|attestation|brief|veille|j-7|j\+1|j\+30)/.test(q)) {
      const key = /veille|rappel/.test(q) ? "rappel" : /convoc|j-7/.test(q) ? "convocation" : /chaud|j\+1/.test(q) ? "chaud" : /froid|j\+30/.test(q) ? "froid" : /relance|factur/.test(q) ? "relance" : /attestation/.test(q) ? "attestation" : /brief/.test(q) ? "brief" : null;
      const r = getAdmin().rules.find((x) => x.key === key);
      if (r) {
        const on = !/desactive|coupe|pause|arrete/.test(q);
        setAdmin((s) => ({ ...s, rules: s.rules.map((x) => (x.id === r.id ? { ...x, on } : x)) }));
        log("admin", `Automatisation « ${r.label} » ${on ? "activée" : "désactivée"} (assistant)`, "#admin-automatisations");
        return { text: `« ${r.label} » est ${on ? "activée" : "en pause"}. Quand ${r.when}, ${on ? "je m'occupe de" : "je ne ferai plus :"} ${r.then}.`, card: { kind: "links", links: [{ label: "Voir les automatisations", href: "#admin-automatisations" }] } };
      }
    }
    // Devis
    if (/devis|proposition|chiffr|cotation/.test(q)) {
      const offerId = findOffer(q) ?? "culture-luxe";
      const o = CATALOGUE.find((x) => x.id === offerId)!;
      const nm = q.match(/(\d+)\s*(personnes|participants|pers|stagiaires|collaborat|conseill|vendeu|client advisor)/) ?? q.match(/pour (\d+)/);
      const n = nm ? Math.min(60, Math.max(1, +nm[1])) : 10;
      const client = findClient(q) ?? "lysandre";
      const days = offerDays(o);
      const lang = findLang(q);
      const lines: Line[] = [
        { label: `${o.title}, ${days} journée${days > 1 ? "s" : ""} en présentiel`, qty: days, unit: "jour", price: 4600 },
        ...(n > 8 ? [{ label: "Participants au-delà de 8", qty: n - 8, unit: "pers.", price: 240 }] : []),
        { label: "Livret participant imprimé", qty: n, unit: "ex.", price: 45 },
        { label: "Ingénierie et adaptation aux codes de la Maison", qty: 1, unit: "forfait", price: 1800 * days },
        ...(lang && lang !== "FR" ? [{ label: `Animation en ${lang === "EN" ? "anglais" : lang === "ES" ? "espagnol" : lang === "IT" ? "italien" : "allemand"}`, qty: 1, unit: "forfait", price: Math.round(460 * days) }] : []),
      ];
      const num = nextNum(bills, "D");
      const id = addBill({ kind: "devis", num, client, title: `${o.title} · ${n} participants`, date: TODAY, state: "brouillon", lines });
      const ht = lines.reduce((s, l) => s + l.qty * l.price, 0);
      log("admin", `Devis ${num} préparé par l'assistant : ${o.title}, ${n} participants, ${clientName(client)}`, "#admin-facturation");
      notify(`Devis ${num} prêt en brouillon.`);
      return { text: `Voici le devis ${num} pour ${clientName(client)} : ${o.title}, ${days} jour${days > 1 ? "s" : ""}, ${n} participants. ${present ? "Montant masqué (mode présentation)." : `Total ${fmtEur(ht)} HT.`} Il est en brouillon dans la facturation ; je peux l'envoyer.`, card: { kind: "bill", billId: id } };
    }
    // Émargement
    if (/emarg|pas signe|n a pas signe|absent|qui manque|present/.test(q)) {
      const t = (named && phase(named, clock) !== "avenir" ? named : null) ?? cur ?? trainings.filter((x) => phase(x, clock) === "passee").sort((x, y) => diffD(y.start, x.start))[0];
      if (!t) return { text: "Aucune session en cours ni passée à vérifier." };
      const d = dayIndex(t, clock);
      const miss = people(t).filter((p) => !signed(t, p, d));
      if (!miss.length) return { text: `Tout le monde a émargé pour ${t.title}, jour ${d + 1}. Rien à relancer.` };
      return { text: `${miss.length} personne${miss.length > 1 ? "s n'ont" : " n'a"} pas encore émargé · ${t.title} (${clientName(t.client)}), jour ${d + 1} : ${miss.map((p) => `${p.first} ${p.last}`).join(", ")}.`, card: { kind: "missing", tid: t.id } };
    }
    // Relance des factures
    if (/relanc|impaye|en retard|retard de paiement/.test(q) && /factur|paie|impaye|retard|client/.test(q)) {
      const late = bills.filter((b) => b.state === "en-retard");
      if (!late.length) return { text: "Aucune facture en retard. Bravo : tout est réglé ou dans les temps." };
      late.forEach((b) => act.remind(b));
      const sum = late.reduce((s, b) => s + total(b), 0);
      return { text: `J'ai relancé ${late.length} facture${late.length > 1 ? "s" : ""} en retard${present ? "" : ` (${fmtEur(sum)} HT au total)`} : ${late.map((b) => `${b.num} chez ${clientName(b.client)}`).join(", ")}. Un e-mail courtois est parti, la date de relance est notée.`, card: { kind: "links", links: [{ label: "Ouvrir la facturation", href: "#admin-facturation" }] } };
    }
    // Planifier une session
    if (/planifi|nouvelle session|cree une session|programme une session|organise/.test(q)) {
      const offerId = findOffer(q) ?? "culture-luxe";
      const o = CATALOGUE.find((x) => x.id === offerId)!;
      const client = findClient(q) ?? "lysandre";
      const c = CLIENTS.find((x) => x.id === client)!;
      const city = cityLabel(findCity(q)) ?? c.city;
      const lang = findLang(q) ?? (city === "Madrid" ? "ES" : city === "Londres" ? "EN" : "FR");
      const start = findDate(q, clock) ?? addD(clock, 21);
      const best = rankTrainers(trainers, trainings, { family: o.family, lang, city, start, days: offerDays(o) })[0];
      const id = createTraining({ offerId, client, start, city, seats: 10, trainerId: best && !best.conflict ? best.t.id : "", lang, title: o.title.replace(/\s*\(.*\)/, "") });
      log("admin", `Session planifiée par l'assistant : ${o.title} pour ${clientName(client)}, le ${fr(start)}`, "#admin-session-" + id);
      notify("Session planifiée.");
      return { text: `Session créée : ${o.title} pour ${clientName(client)}, le ${fr(start, { weekday: "long", day: "numeric", month: "long" })} à ${city}, en ${lang}. ${best && !best.conflict ? `Je l'ai confiée à ${trainerName(best.t.id, trainers)} (${best.score} % de correspondance).` : "Aucun formateur disponible : à confier."} Programme et logistique sont prêts.`, card: { kind: "links", links: [{ label: "Ouvrir la fiche", href: "#admin-session-" + id }, { label: "Voir le planning", href: "#admin-planning" }] } };
    }
    // Formateur
    if (/formateur|formatrice|trainer|animer|anime|qui peut|hispanophone|anglophone|italophone/.test(q)) {
      const open = named ?? (/a confier|sans formateur/.test(q) ? trainings.find((t) => !t.trainerId && phase(t, clock) !== "passee") : undefined);
      if (open) {
        const o = CATALOGUE.find((x) => x.id === open.offerId);
        const r = rankTrainers(trainers, trainings, { family: o?.family ?? "", lang: open.lang, city: open.city, start: open.start, days: open.days, except: open.id });
        return { text: `Pour ${open.title} (${fr(open.start)}, ${open.city}), voici les meilleurs profils :`, card: { kind: "trainers", tid: open.id, ids: r.slice(0, 3).map((x) => x.t.id) } };
      }
      const lang = findLang(q) ?? (/hispan/.test(q) ? "ES" : /anglo/.test(q) ? "EN" : /italo/.test(q) ? "IT" : "FR");
      const city = cityLabel(findCity(q)) ?? (lang === "ES" ? "Madrid" : lang === "EN" ? "Londres" : "Paris");
      const offerId = findOffer(q);
      const fam = CATALOGUE.find((x) => x.id === offerId)?.family ?? "Culture luxe";
      const start = findDate(q, clock) ?? addD(clock, 30);
      const r = rankTrainers(trainers, trainings, { family: fam, lang, city, start, days: 2 });
      return { text: `Besoin compris : ${fam}, en ${lang}, à ${city}, vers le ${fr(start)}. Classement :`, card: { kind: "trainers", ids: r.slice(0, 3).map((x) => x.t.id) } };
    }
    // Quiz en direct
    if (/quiz|live|en direct|pilote|projet/.test(q)) {
      log("admin", "Quiz en direct demandé à l'assistant");
      return { text: `Le pilotage en direct est prêt${cur ? ` pour ${cur.title}` : ""} : projection, code de salle et réponses sur téléphone.`, card: { kind: "links", links: [{ label: "Ouvrir le pilotage", href: LIVE_HREF }, { label: "Bibliothèque de quiz", href: "#admin-contenus" }] } };
    }
    // Convocations
    if (/convoc/.test(q)) {
      const t = named ?? upcoming[0];
      if (!t) return { text: "Aucune session à venir." };
      const ps = people(t);
      patchTraining(t.id, (x) => ({ ...x, done: { ...x.done, convocation: Date.now() } }));
      log("admin", `${ps.length} convocations générées par l'assistant · ${t.title}`, "#admin-session-" + t.id);
      setTimeout(() => showPrint(`Convocations · ${t.title}`, <DocConvocations t={t} people={ps} trainers={trainers} />), 400);
      return { text: `${ps.length} convocations générées pour ${t.title} (${fr(t.start)}). Je vous ouvre l'aperçu imprimable.`, card: { kind: "links", links: [{ label: "Ouvrir la fiche", href: "#admin-session-" + t.id }] } };
    }
    // Attestations
    if (/attestation|certificat/.test(q)) {
      const t = named ?? trainings.filter((x) => phase(x, clock) === "passee").sort((x, y) => diffD(y.start, x.start))[0];
      if (!t) return { text: "Aucune session terminée." };
      const ps = people(t);
      patchTraining(t.id, (x) => ({ ...x, done: { ...x.done, attestation: Date.now() } }));
      setTimeout(() => showPrint(`Attestations · ${t.title}`, <DocAttestations t={t} people={ps} trainers={trainers} />), 400);
      return { text: `${ps.length} attestations prêtes pour ${t.title}.` };
    }
    // Chiffre d'affaires
    if (/chiffre d affaire|\bca\b|combien.*(factur|gagn|encaiss)|revenu/.test(q)) {
      if (present) return { text: "Mode présentation actif : je garde les montants pour moi. Dites « affiche les montants »." };
      return { text: `Chiffre d'affaires facturé : ${fmtEur(a.ca)} HT. Par Maison : ${a.maisons.map((m) => `${m.k} ${fmtEur(m.v)}`).join(" · ")}.`, card: { kind: "links", links: [{ label: "Analytics", href: "#admin-analytics" }] } };
    }
    // NPS
    if (/nps|satisf|note|avis/.test(q)) {
      return { text: `NPS global ${a.nps === null ? "—" : (a.nps > 0 ? "+" : "") + a.nps} sur ${a.npsN} réponses. ${a.offers.filter((o) => o.npsV !== null).map((o) => `${o.k} : ${o.npsV! > 0 ? "+" : ""}${o.npsV}`).join(" · ")}. Présence moyenne ${a.pres} %, progression quiz +${a.gain} points.`, card: { kind: "links", links: [{ label: "Analytics", href: "#admin-analytics" }] } };
    }
    // Prochaines sessions
    if (/prochain|a venir|planning|agenda|semaine|session|calendrier/.test(q)) {
      return { text: cur ? `En ce moment : ${cur.title} (${clientName(cur.client)}), jour ${dayIndex(cur, clock) + 1}. Ensuite :` : "Les prochaines sessions :", card: { kind: "list", rows: upcoming.slice(0, 5).map((t) => ({ a: `${fr(t.start)} · ${t.title}`, b: `${clientName(t.client)} · ${t.city} · ${trainerName(t.trainerId, trainers)}`, href: "#admin-session-" + t.id })) } };
    }
    if (/bonjour|salut|hello|merci/.test(q)) return { text: /merci/.test(q) ? "Avec plaisir, Pauline." : "Bonjour Pauline. Que puis-je préparer pour vous ?" };
    return { text: "Je n'ai pas compris, mais voici ce que je sais faire : préparer un devis, dire qui n'a pas émargé, relancer les factures, planifier une session, trouver un formateur, générer convocations et attestations, donner le NPS ou le CA, régler les automatisations, lancer un quiz.", card: { kind: "links", links: SUGGEST.slice(0, 4).map((s) => ({ label: s, href: "ask:" + s })) } };
  }

  function send(text: string) {
    const t = text.trim();
    if (!t || busy) return;
    push({ who: "me", text: t });
    setQ("");
    setBusy(true);
    setTimeout(() => {
      try { const r = think(t); push({ who: "ai", ...r }); } catch { push({ who: "ai", text: "Un imprévu : je n'ai pas pu terminer cette action." }); }
      setBusy(false);
    }, 650 + Math.min(900, t.length * 12));
  }

  const dictate = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { notify("La dictée n'est pas disponible dans ce navigateur."); return; }
    const r = new SR(); r.lang = "fr-FR"; r.interimResults = false;
    r.onresult = (e: any) => { const x = e.results[0][0].transcript; setQ(x); send(x); };
    r.onend = () => setListening(false);
    setListening(true); r.start();
  };

  return (
    <>
      <PageHead eyebrow="Sans réseau · agit vraiment dans la plateforme" title={<Lettrine>Assistant Socrate</Lettrine>}>
        {chat.length > 0 && <Button variant="ghost" onClick={() => setAdmin((s) => ({ ...s, chat: [] }))} icon={<Glyph.close />}>Effacer</Button>}
      </PageHead>
      <div className="ad-chat">
        <div className="ad-chat-log" aria-live="polite">
          {chat.length === 0 && (
            <div className="ad-chat-hello">
              <Picto name="bulle" size={56} draw />
              <h2>Bonjour Pauline.</h2>
              <p className="muted">Demandez en français, comme à une assistante. Je prépare, je relance, je planifie, et chaque action se retrouve dans la plateforme.</p>
            </div>
          )}
          <AnimatePresence initial={false}>
            {chat.map((m) => (
              <motion.div key={m.id} className={"ad-msg " + m.who} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease }}>
                {m.who === "ai" && <span className="ad-msg-av" aria-hidden="true">S</span>}
                <div className="ad-msg-body">
                  <p>{m.text}</p>
                  {m.card && <Card card={m.card} onAsk={send} />}
                </div>
              </motion.div>
            ))}
            {busy && <motion.div key="busy" className="ad-msg ai" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><span className="ad-msg-av" aria-hidden="true">S</span><div className="ad-msg-body ad-typing"><i /><i /><i /></div></motion.div>}
          </AnimatePresence>
          <div ref={end} />
        </div>
        <div className="ad-chat-sugg">{SUGGEST.map((s) => <button key={s} type="button" className="chip" onClick={() => send(s)} disabled={busy}>{s}</button>)}</div>
        <form className="ad-chat-in" onSubmit={(e) => { e.preventDefault(); send(q); }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="« Prépare un devis Culture Luxe pour 12 personnes »" aria-label="Votre demande" />
          <button type="button" className={"icon-btn" + (listening ? " on" : "")} onClick={dictate} aria-label="Dicter"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg></button>
          <Button type="submit" disabled={busy || !q.trim()} icon={<Glyph.arrow />}>Envoyer</Button>
        </form>
      </div>
    </>
  );

  function Card({ card, onAsk }: { card: ChatCard; onAsk: (s: string) => void }) {
    if (card.kind === "bill") {
      const b = bills.find((x) => x.id === card.billId);
      if (!b) return null;
      return (
        <div className="ad-card-bill">
          <div><span className="eyebrow">{b.num}</span><b>{b.title}</b><span className="muted">{clientName(b.client)}</span></div>
          <ul>{b.lines.map((l, i) => <li key={i}><span>{l.label}</span><span>{l.qty} {l.unit}</span><Money v={l.qty * l.price} /></li>)}</ul>
          <div className="ad-card-foot"><span>Total HT <b><Money v={total(b)} /></b></span><Tag tone={b.state === "envoye" ? "wait" : "neutral"}>{b.state === "envoye" ? "Envoyé" : "Brouillon"}</Tag></div>
          <div className="row">{b.state === "brouillon" && <button type="button" className="btn solid" onClick={() => act.send(b)}><span>Envoyer à {clientName(b.client)}</span><Glyph.arrow /></button>}<button type="button" className="link" onClick={() => { try { localStorage.setItem("socrate-bill", b.id); } catch {} go("admin", "facturation"); }}>Ouvrir dans la facturation</button></div>
        </div>
      );
    }
    if (card.kind === "missing") {
      const t = trainings.find((x) => x.id === card.tid);
      if (!t) return null;
      const d = dayIndex(t, clock);
      const miss = people(t).filter((p) => !signed(t, p, d));
      return (
        <div className="ad-card-list">
          {miss.length === 0 && <p className="muted">Tout le monde a émargé.</p>}
          {miss.map((p) => (
            <div key={p.id} className="ad-card-row"><span><b>{p.first} {p.last}</b><em className="muted">{p.role}</em></span>
              <button type="button" className="link" onClick={() => { patchTraining(t.id, (x) => ({ ...x, signed: { ...x.signed, [`${p.id}@${d}`]: Date.now() } })); log("participant", `${p.first} ${p.last} a émargé · ${t.title}, jour ${d + 1}`, "#admin-session-" + t.id); notify(`${p.first} marqué·e présent·e.`); }}>Marquer présent·e</button></div>
          ))}
          {miss.length > 0 && <div className="row"><button type="button" className="btn latte" onClick={() => { log("admin", `Rappel d'émargement envoyé à ${miss.length} participants · ${t.title}`, "#admin-session-" + t.id); notify(`Rappel SMS envoyé à ${miss.length} personne${miss.length > 1 ? "s" : ""}.`); }}><span>Relancer par SMS</span></button><a className="link" href={"#admin-session-" + t.id}>Fiche session</a></div>}
        </div>
      );
    }
    if (card.kind === "trainers") {
      const t = card.tid ? trainings.find((x) => x.id === card.tid) : undefined;
      return (
        <div className="ad-card-list">
          {card.ids.map((id) => { const tr = trainers.find((x) => x.id === id)!; return (
            <div key={id} className="ad-card-row"><span><b>{trainerName(id, trainers)}</b><em className="muted">{tr.city} · {tr.langs.join(" ")} · {tr.skills.slice(0, 2).join(", ")}</em></span>
              {t ? (t.trainerId === id ? <Tag tone="ok">Confié</Tag> : <button type="button" className="link" onClick={() => { patchTraining(t.id, (x) => ({ ...x, trainerId: id })); log("admin", `${trainerName(id, trainers)} anime ${t.title} (assistant)`, "#admin-session-" + t.id); notify(`${t.title} confiée à ${trainerName(id, trainers)}.`); }}>Confier</button>) : <a className="link" href="#admin-formateurs">Profil</a>}</div>
          ); })}
        </div>
      );
    }
    if (card.kind === "list") return <div className="ad-card-list">{card.rows.map((r, i) => <a key={i} className="ad-card-row" href={r.href}><span><b>{r.a}</b><em className="muted">{r.b}</em></span><Glyph.arrow /></a>)}</div>;
    return <div className="row ad-card-links">{card.links.map((l) => l.href.startsWith("ask:") ? <button key={l.href} type="button" className="chip" onClick={() => onAsk(l.href.slice(4))}>{l.label}</button> : <a key={l.href} className="chip" href={l.href}>{l.label}</a>)}</div>;
  }
}
