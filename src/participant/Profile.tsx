import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { Wordmark } from "../components/Brand";
import { Field, ease } from "../components/UI";
import { Cachet, Filet, Monogramme, Picto } from "../design";
import { useStore } from "../lib/store";
import { INTERESTS, LANGS, ME, STYLES, TRAININGS } from "./data";
import { profileFields, profilePct } from "./derive";
import { download, photoToDataUrl, vcard } from "./files";
import { qrPath } from "./qr";
import { useAct, useP, type PState } from "./state";
import { Chips, PHead, Panel, Portrait, PrintView } from "./ui";

/* Passeport Luxe : le profil du participant, ses visas (formations suivies) et sa carte de visite digitale. */

const SENIORITY = ["Moins d'un an", "1 an", "2 ans", "3 ans", "4 ans", "5 à 9 ans", "10 ans et plus"];

export default function Profile() {
  const st = useP();
  const { maisons } = useStore();
  const act = useAct();
  const [d, setD] = useState<PState["profile"]>(st.profile);
  const [flip, setFlip] = useState(false);
  const [print, setPrint] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const dirty = JSON.stringify(d) !== JSON.stringify(st.profile);
  const maison = maisons.find((m) => m.id === d.maison) ?? maisons[0];
  const pct = profilePct(d);
  const fields = profileFields(d);
  const toggle = (k: "langues" | "interets") => (v: string) => setD({ ...d, [k]: d[k].includes(v) ? d[k].filter((x) => x !== v) : [...d[k], v] });

  const onPhoto = async (f?: File) => {
    if (!f) return;
    try {
      const url = await photoToDataUrl(f);
      setD((x) => ({ ...x, photo: url }));
      act({ change: (p) => ({ ...p, profile: { ...p.profile, photo: url } }), log: "Camille Martin a ajouté une photo à son Passeport Luxe", href: "#participant-profil", toast: "Photo enregistrée" });
    } catch { act({ toast: "Cette image n'a pas pu être lue" }); }
  };
  const removePhoto = () => { setD({ ...d, photo: undefined }); act({ change: (p) => ({ ...p, profile: { ...p.profile, photo: undefined } }), toast: "Photo retirée, le monogramme la remplace" }); };
  const save = () => act({
    change: (p) => ({ ...p, profile: d }),
    log: `Camille Martin a mis à jour son Passeport Luxe (${Math.round(pct * 100)} % complété)`, href: "#participant-profil",
    toast: "Passeport enregistré",
    notif: pct >= 0.88 && profilePct(st.profile) < 0.88 ? { title: "Passeport Luxe complet", text: "Votre formatrice peut désormais préparer la session à partir de votre profil.", href: "#participant-profil", kind: "badge" } : undefined,
  });

  const card = { first: ME.first, last: ME.last, title: st.profile.poste, org: maison.name + " · " + st.profile.boutique, email: ME.email, phone: st.profile.phone, note: "Passeport Luxe · Socrate Institute" };
  const qr = qrPath(vcard(card));
  const vcf = () => { download(`${ME.first}-${ME.last}.vcf`.toLowerCase(), vcard({ ...card, photo: st.profile.photo }), "text/vcard;charset=utf-8"); act({ log: "Camille Martin a téléchargé sa carte de visite digitale (.vcf)", href: "#participant-profil", toast: "Carte de visite téléchargée (.vcf)" }); };
  const visas = TRAININGS.filter((t) => t.status === "terminee");

  return (
    <div className="pp-page">
      <PHead eyebrow={`Passeport complété à ${Math.round(pct * 100)} %`} title="Passeport Luxe" lead="Ce que vous êtes, ce que vous visez, comment vous aimez apprendre : votre formatrice prépare la session à partir de ce passeport." />

      <div className="pp-pass-layout">
        <div className="pp-pass-col">
          <motion.div className="pp-passport" initial={{ opacity: 0, rotateX: 14, y: 30 }} animate={{ opacity: 1, rotateX: 0, y: 0 }} transition={{ duration: 1.1, ease }}>
            <div className="pp-passport-top"><Wordmark width={92} /><span>Passeport Luxe</span></div>
            <div className="pp-passport-body">
              <div className="pp-passport-photo">
                {d.photo ? <img src={d.photo} alt="" /> : <Monogramme name={`${ME.first} ${ME.last}`} size={92} frame="arche" tone="latte" />}
              </div>
              <dl>
                <div><dt>Nom</dt><dd>{ME.last.toUpperCase()}</dd></div>
                <div><dt>Prénom</dt><dd>{ME.first}</dd></div>
                <div><dt>Maison</dt><dd>{maison.name}</dd></div>
                <div><dt>Poste</dt><dd>{d.poste || "—"}</dd></div>
                <div><dt>Boutique</dt><dd>{d.boutique || "—"}</dd></div>
                <div><dt>Ancienneté</dt><dd>{d.anciennete || "—"}</dd></div>
              </dl>
            </div>
            <div className="pp-passport-langs">{d.langues.map((l) => <span key={l}>{l}</span>)}</div>
            <div className="pp-passport-mrz" aria-hidden="true">P&lt;SOC{ME.last.toUpperCase()}&lt;&lt;{ME.first.toUpperCase()}&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;<br />SI2027004&lt;{maison.short}FRA&lt;&lt;{String(Math.round(pct * 100)).padStart(3, "0")}&lt;&lt;&lt;LUXE&lt;&lt;&lt;&lt;</div>
          </motion.div>

          <Panel title="Visas" aside={<span className="muted small">{visas.length} formation{visas.length > 1 ? "s" : ""} validée{visas.length > 1 ? "s" : ""}</span>} delay={0.1}>
            <div className="pp-visas">
              {visas.map((t, k) => (
                <motion.div key={t.id} className="pp-visa" initial={{ opacity: 0, scale: 1.3, rotate: -14 }} animate={{ opacity: 1, scale: 1, rotate: k % 2 ? 6 : -5 }} transition={{ delay: 0.5 + k * 0.25, duration: 0.7, ease }}>
                  <Cachet initials={t.title.split(" ").filter((w) => w.length > 2).map((w) => w[0]).join("").slice(0, 2).toUpperCase()} text={t.title.toUpperCase() + " · SOCRATE INSTITUTE · "} size={104} tone={k % 2 ? "line" : "latte"} date={new Date(t.end).toLocaleDateString("fr-FR", { month: "short", year: "numeric" })} />
                </motion.div>
              ))}
              <div className="pp-visa empty"><span>Culture Luxe</span><em>janvier 2027</em></div>
            </div>
          </Panel>

          <Panel title={pct >= 1 ? "Passeport complet" : "Pour un passeport complet"} delay={0.15}>
            <ul className="pp-fields">{fields.map(([l, ok]) => <li key={l} className={ok ? "ok" : ""}><i />{l}</li>)}</ul>
          </Panel>
        </div>

        <Panel className="pp-pass-form" title="Modifier mon passeport" delay={0.05}>
          <div className="pp-photo-row">
            <Portrait p={d} size={84} ring />
            <div className="pp-photo-act">
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onPhoto(e.target.files?.[0])} />
              <button type="button" className="btn solid small" onClick={() => fileRef.current?.click()}><span>{d.photo ? "Changer la photo" : "Importer une photo"}</span><Picto name="plus" size={16} /></button>
              {d.photo ? <button type="button" className="link small" onClick={removePhoto}>Utiliser mon monogramme</button> : <span className="muted small">Sans photo, votre monogramme dessiné vous représente.</span>}
            </div>
          </div>
          <div className="pp-form-2">
            <Field id="pf-poste" label="Poste" value={d.poste} onChange={(v) => setD({ ...d, poste: v })} />
            <Field id="pf-bout" label="Boutique ou atelier" value={d.boutique} onChange={(v) => setD({ ...d, boutique: v })} />
            <label className="pp-input"><span>Maison</span><select value={d.maison} onChange={(e) => setD({ ...d, maison: e.target.value })}>{maisons.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
            <label className="pp-input"><span>Ancienneté dans le luxe</span><select value={d.anciennete} onChange={(e) => setD({ ...d, anciennete: e.target.value })}>{SENIORITY.map((s) => <option key={s}>{s}</option>)}</select></label>
            <Field id="pf-tel" label="Téléphone professionnel" value={d.phone} onChange={(v) => setD({ ...d, phone: v })} type="tel" />
          </div>
          <div className="pp-fgroup"><span className="lbl">Langues parlées</span><Chips all={LANGS} value={d.langues} onToggle={toggle("langues")} label="Langues" /></div>
          <div className="pp-fgroup"><span className="lbl">Centres d'intérêt</span><Chips all={INTERESTS} value={d.interets} onToggle={toggle("interets")} label="Centres d'intérêt" /></div>
          <div className="pp-fgroup">
            <span className="lbl">Mes objectifs pour cette année</span>
            <textarea className="pp-textarea" rows={3} value={d.objectifs} placeholder="Par exemple : raconter l'histoire de chaque modèle phare, développer ma clientèle internationale…" onChange={(e) => setD({ ...d, objectifs: e.target.value })} />
          </div>
          <div className="pp-fgroup">
            <span className="lbl">Mon style d'apprentissage</span>
            <div className="pp-styles">
              {STYLES.map((s) => (
                <button key={s.id} type="button" className={"pp-style" + (d.style === s.id ? " on" : "")} aria-pressed={d.style === s.id} onClick={() => setD({ ...d, style: s.id })}>
                  <Picto name={({ voir: "oeil", ecouter: "podcast", faire: "aiguille", reflechir: "plume" } as const)[s.id as "voir"]} size={30} />
                  <b>{s.label}</b><span>{s.d}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="pp-save">
            <AnimatePresence>{dirty && <motion.span className="muted small" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Modifications non enregistrées</motion.span>}</AnimatePresence>
            <button type="button" className="btn solid" disabled={!dirty} onClick={save}><span>Enregistrer le passeport</span><Picto name="coche" size={18} /></button>
          </div>
        </Panel>
      </div>

      <Filet kind="grecque" className="pp-filet" />
      <section className="pp-vcard-sec">
        <div className="pp-vcard-intro">
          <div className="eyebrow">Carte de visite digitale</div>
          <h2>Un client vous demande vos coordonnées ?</h2>
          <p className="muted">Il scanne le code, votre carte s'ajoute à ses contacts. Touchez la carte pour la retourner.</p>
          <div className="row">
            <button type="button" className="btn solid small" onClick={vcf}><span>Télécharger (.vcf)</span><Picto name="telecharger" size={16} /></button>
            <button type="button" className="btn ghost small" onClick={() => { setPrint(true); act({ log: "Camille Martin a imprimé sa carte de visite digitale", href: "#participant-profil" }); }}><span>Imprimer</span></button>
          </div>
        </div>
        <button type="button" className={"pp-bcard" + (flip ? " flip" : "")} onClick={() => setFlip((f) => !f)} aria-label="Retourner la carte de visite">
          <motion.div className="pp-bcard-in" animate={{ rotateY: flip ? 180 : 0 }} transition={{ duration: 0.9, ease }}>
            <BCardFront maisonName={maison.name} p={st.profile} />
            <div className="pp-bcard-face back">
              <svg viewBox={`0 0 ${qr.size} ${qr.size}`} className="pp-qr" role="img" aria-label="QR code de la carte de visite"><rect width={qr.size} height={qr.size} fill="#F9F8F0" /><path d={qr.d} fill="#252525" /></svg>
              <span>Scannez pour ajouter {ME.first} à vos contacts</span>
            </div>
          </motion.div>
        </button>
      </section>

      <PrintView open={print} title="Carte de visite" onClose={() => setPrint(false)}>
        <div className="pp-cards-sheet">
          {Array.from({ length: 4 }, (_, k) => (
            <div key={k} className="pp-cards-pair">
              <BCardFront maisonName={maison.name} p={st.profile} />
              <div className="pp-bcard-face back flat"><svg viewBox={`0 0 ${qr.size} ${qr.size}`} className="pp-qr"><rect width={qr.size} height={qr.size} fill="#F9F8F0" /><path d={qr.d} fill="#252525" /></svg><span>Scannez pour ajouter {ME.first} à vos contacts</span></div>
            </div>
          ))}
          <p className="pp-cut">Format 85 × 55 mm · découper le long des bords</p>
        </div>
      </PrintView>
    </div>
  );
}

function BCardFront({ maisonName, p }: { maisonName: string; p: PState["profile"] }) {
  return (
    <div className="pp-bcard-face front">
      <div className="pp-bcard-top"><span className="pp-bcard-maison">{maisonName.replace(/^Maison /, "").toUpperCase()}</span><Portrait p={p} size={40} /></div>
      <div className="pp-bcard-name"><span className="L">{ME.first[0]}</span>{ME.first.slice(1)} {ME.last}</div>
      <div className="pp-bcard-role">{p.poste} · {p.boutique}</div>
      <div className="pp-bcard-foot"><span>{ME.email}</span><span>{p.phone}</span></div>
      <span className="pp-bcard-lang">{p.langues.map((l) => l.slice(0, 2).toUpperCase()).join(" · ")}</span>
    </div>
  );
}
