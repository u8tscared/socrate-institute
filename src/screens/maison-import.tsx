import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Lettrine } from "../components/Brand";
import { Glyph } from "../components/Illus";
import { Button, Modal, Tag, ease } from "../components/UI";
import type { Maison } from "../lib/data";
import { useStore } from "../lib/store";
import { SAMPLE, TEMPLATE, download, rowsFrom, type Row } from "./maison-lib";

/* Importer une liste : fichier CSV (ou Excel enregistré en CSV), glisser-déposer ou copier-coller.
   Chaque ligne est vérifiée avant l'envoi des invitations : doublons, lignes incomplètes, places restantes. */

type Verdict = "ok" | "deja" | "double" | "incomplet" | "complet";
const LABEL: Record<Verdict, string> = { ok: "Nouveau", deja: "Déjà inscrit·e", double: "En double dans la liste", incomplet: "Incomplet", complet: "Au-delà des places" };
const TONE = { ok: "ok", deja: "neutral", double: "neutral", incomplet: "wait", complet: "wait" } as const;

export function ImportModal({ m, open, onClose }: { m: Maison; open: boolean; onClose: () => void }) {
  const { addParticipant, log, notify } = useStore();
  const [text, setText] = useState("");
  const [file, setFile] = useState("");
  const [over, setOver] = useState(false);
  const [done, setDone] = useState(0);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (open) { setText(""); setFile(""); setDone(0); setBusy(false); } }, [open]);

  const free = Math.max(0, m.programme.seats - m.participants.length);
  const rows = useMemo(() => {
    const known = new Set(m.participants.map((p) => p.email.toLowerCase()));
    const knownName = new Set(m.participants.map((p) => (p.first + " " + p.last).toLowerCase()));
    const seen = new Set<string>();
    let room = free;
    return rowsFrom(text).map((r): { r: Row; v: Verdict } => {
      const key = r.email || (r.first + " " + r.last).toLowerCase();
      let v: Verdict = "ok";
      if (!r.first || !r.last || !r.email) v = "incomplet";
      else if (known.has(r.email) || knownName.has((r.first + " " + r.last).toLowerCase())) v = "deja";
      else if (seen.has(key)) v = "double";
      else if (room <= 0) v = "complet";
      seen.add(key);
      if (v === "ok") room--;
      return { r, v };
    });
  }, [text, m.participants, free]);
  const good = rows.filter((x) => x.v === "ok");
  const count = (v: Verdict) => rows.filter((x) => x.v === v).length;

  const onFile = async (f?: File) => {
    if (!f) return;
    if (/\.(xlsx?|numbers|ods)$/i.test(f.name)) {
      notify("Enregistrez le classeur au format CSV (Fichier › Enregistrer sous › CSV), puis déposez-le ici.");
      return;
    }
    setFile(f.name); setDone(0);
    setText(await f.text());
  };

  const confirm = async () => {
    if (!good.length || busy) return;
    setBusy(true);
    // Une invitation après l'autre : chaque ligne arrive dans la liste à son tour.
    for (const { r } of good) {
      addParticipant(m.id, { first: r.first, last: r.last, email: r.email, role: r.role || "Collaborateur·rice", boutique: r.boutique || "Boutique" });
      await new Promise((ok) => setTimeout(ok, 60));
    }
    log("admin", `${m.name} a importé ${good.length} participant${good.length > 1 ? "s" : ""} pour ${m.programme.title}${file ? ` (${file})` : ""}`, "#admin-maisons");
    notify(`${good.length} invitation${good.length > 1 ? "s" : ""} envoyée${good.length > 1 ? "s" : ""}`);
    setDone(good.length); setBusy(false);
  };

  return (
    <Modal open={open} onClose={onClose} label="Importer une liste de participants">
      <div className="m2-import">
        <div className="m2-import-head">
          <div>
            <div className="eyebrow">{m.programme.title} · {free} place{free > 1 ? "s" : ""} disponible{free > 1 ? "s" : ""}</div>
            <h2><Lettrine>Importer</Lettrine> une liste</h2>
          </div>
          <button type="button" className="icon-btn" aria-label="Fermer" onClick={onClose}><Glyph.close /></button>
        </div>

        {done ? (
          <motion.div className="m2-done" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
            <span className="m2-done-mark"><Glyph.check /></span>
            <h3>{done} invitation{done > 1 ? "s" : ""} envoyée{done > 1 ? "s" : ""}</h3>
            <p className="muted">Chaque collaborateur reçoit une invitation au nom de {m.name}. Socrate voit la liste à jour dans son espace.</p>
            <div className="row center"><Button variant="ghost" onClick={() => { setText(""); setFile(""); setDone(0); }}>Importer une autre liste</Button><Button onClick={onClose} icon={<Glyph.arrow />}>Voir les participants</Button></div>
          </motion.div>
        ) : (
          <>
            <div className="m2-import-in">
              <label
                className={"m2-drop" + (over ? " over" : "")}
                onDragOver={(e) => { e.preventDefault(); setOver(true); }}
                onDragLeave={() => setOver(false)}
                onDrop={(e) => { e.preventDefault(); setOver(false); onFile(e.dataTransfer.files[0]); }}
              >
                <input ref={input} type="file" accept=".csv,.txt,.tsv,.xlsx,.xls,text/csv" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
                <Glyph.upload />
                <b>{file || "Déposez votre fichier"}</b>
                <span>CSV ou Excel enregistré en CSV · ou cliquez pour choisir</span>
              </label>
              <div className="m2-paste">
                <label htmlFor="m2-paste" className="lbl">Ou collez vos lignes</label>
                <textarea id="m2-paste" rows={5} value={text} onChange={(e) => { setText(e.target.value); setFile(""); }} placeholder={"Prénom;Nom;E-mail;Fonction;Boutique\nou simplement une adresse par ligne"} />
              </div>
            </div>
            <div className="m2-import-links">
              <button type="button" className="link" onClick={() => { download("modele-participants-socrate.csv", TEMPLATE); notify("Modèle téléchargé"); }}>Télécharger le modèle CSV</button>
              <button type="button" className="link" onClick={() => { setText(SAMPLE); setFile("exemple.csv"); }}>Essayer avec un exemple</button>
            </div>

            <AnimatePresence>
              {rows.length > 0 && (
                <motion.div className="m2-preview" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease }}>
                  <div className="m2-counts">
                    <span><b>{good.length}</b> à inviter</span>
                    {count("deja") + count("double") > 0 && <span><b>{count("deja") + count("double")}</b> doublon{count("deja") + count("double") > 1 ? "s" : ""} ignoré{count("deja") + count("double") > 1 ? "s" : ""}</span>}
                    {count("incomplet") > 0 && <span><b>{count("incomplet")}</b> à compléter</span>}
                    {count("complet") > 0 && <span><b>{count("complet")}</b> au-delà des {m.programme.seats} places</span>}
                  </div>
                  <div className="m2-table-wrap">
                    <table className="m2-table">
                      <thead><tr><th>Nom</th><th>E-mail</th><th>Fonction</th><th>Boutique</th><th>Statut</th></tr></thead>
                      <tbody>
                        {rows.map(({ r, v }, i) => (
                          <motion.tr key={i} className={v === "ok" ? "" : "off"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: Math.min(i, 12) * 0.04, duration: 0.5, ease }}>
                            <td><b>{r.first} {r.last}</b></td>
                            <td>{r.email || <em>manquant</em>}</td>
                            <td>{r.role || "—"}</td>
                            <td>{r.boutique || "—"}</td>
                            <td><Tag tone={TONE[v]}>{LABEL[v]}</Tag></td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {count("complet") > 0 && <p className="muted small">Pour ouvrir des places supplémentaires, écrivez à Socrate depuis l'onglet Organisation : la proposition sera ajustée.</p>}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="row end">
              <button type="button" className="link" onClick={onClose}>Annuler</button>
              <Button onClick={confirm} disabled={!good.length || busy} icon={<Glyph.arrow />}>
                {busy ? "Envoi des invitations…" : good.length ? `Inviter ${good.length} personne${good.length > 1 ? "s" : ""}` : "Inviter"}
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
