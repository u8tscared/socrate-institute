import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Maison } from "../lib/data";
import { useStore } from "../lib/store";
import { Modal } from "../components/UI";
import { Cartouche, Filet, Monogramme, Picto, Toile, monogramOf, type PictoName } from "../design";
import { download } from "../screens/maison-lib";
import { openDoc, suggestDoc } from "../docs";
import { MHead, Btn } from "./ui";
import { dateFr, editMS, uid, useMS, type MalleCat, type MalleItem } from "./state";

/* La Malle : le coffre des livrables. Elle s'ouvre, chaque compartiment range un type de pièce. */

const CATS: { id: MalleCat; label: string; p: PictoName }[] = [
  { id: "supports", label: "Supports", p: "formation" },
  { id: "videos", label: "Capsules vidéo", p: "live" },
  { id: "fiches", label: "Fiches mémo", p: "plume" },
  { id: "certificats", label: "Certificats", p: "certificat" },
  { id: "comptes-rendus", label: "Comptes rendus", p: "graphe" },
];

const page = (m: Maison, title: string, body: string) => `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${title}</title>
<style>body{font:15px/1.6 Arial,sans-serif;color:#252525;background:#F9F8F0;max-width:760px;margin:40px auto;padding:0 24px}h1{font:300 40px/1.1 "DM Sans",Arial;letter-spacing:-.02em}
.c{display:inline-block;border:1px solid rgba(37,37,37,.3);padding:6px 14px;font-size:11px;letter-spacing:.24em;text-transform:uppercase}hr{border:0;border-top:1px solid rgba(37,37,37,.2);margin:28px 0}
.cert{border:1px solid #252525;padding:6px;margin:0 0 30px;page-break-after:always}.cert>div{border:1px solid rgba(37,37,37,.3);padding:50px;text-align:center;background:#F1F0E9}.cert b{font:300 34px "DM Sans",Arial;display:block;margin:16px 0}</style></head>
<body><span class="c">Socrate Institute · ${m.name}</span><h1>${title}</h1>${body}<hr><small>Document fictif généré par la démo Socrate Institute · ${new Date().toLocaleDateString("fr-FR")}</small></body></html>`;

export function Malle({ m }: { m: Maison }) {
  const { notify, log } = useStore();
  const s = useMS(m);
  const [open, setOpen] = useState(false);
  const [cat, setCat] = useState<MalleCat | "tout">("tout");
  const [q, setQ] = useState("");
  const [watch, setWatch] = useState<MalleItem | null>(null);
  const items = s.malle.filter((i) => (cat === "tout" || i.cat === cat) && (i.title + i.detail).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => Number(!!b.fav) - Number(!!a.fav) || b.at - a.at);

  const get = (it: MalleItem) => {
    if (it.url) { const a = document.createElement("a"); a.href = it.url; a.download = it.title; a.click(); }
    else if (it.cat === "videos") download(`${it.title}.vtt`, `WEBVTT\n\n00:00:00.000 --> 00:00:06.000\n${it.title}\n\n00:00:06.000 --> 00:00:14.000\nUne capsule Socrate Institute pour ${m.name}.\n\n00:00:14.000 --> 00:00:22.000\nRegardez, racontez, transmettez.\n`, "text/vtt");
    else if (it.cat === "certificats") download(`${it.title}.html`, page(m, it.title, m.participants.filter((p) => p.status === "confirme").map((p) =>
      `<div class="cert"><div><span class="c">Certificat de réussite</span><b>${p.first} ${p.last}</b>a suivi ${m.programme.title} (${m.programme.days} journée${m.programme.days > 1 ? "s" : ""})<br>${p.role} · ${p.boutique}<p style="font-family:'Pinyon Script',cursive;font-size:34px;margin:24px 0 0">Socrate</p></div></div>`).join("") || "<p>Aucun participant certifié pour l'instant.</p>"), "text/html");
    else if (it.cat === "comptes-rendus") download(`${it.title}.html`, page(m, it.title, `<p>${it.detail}.</p><h3>Présence</h3><ul>${m.participants.map((p) => `<li>${p.first} ${p.last} · ${p.status === "confirme" ? "présent·e" : p.status === "absent" ? "absent·e" : "non confirmé·e"}</li>`).join("")}</ul><h3>Recommandations</h3><p>Prolonger par une capsule à 30 jours et un quiz de rappel en boutique.</p>`), "text/html");
    else download(`${it.title}.html`, page(m, it.title, `<p><b>${it.detail}</b></p><p>Programme : ${m.programme.title} · ${m.programme.subtitle}.</p><ol><li>Ouverture : l'histoire de la Maison</li><li>Les icônes et leur récit</li><li>Les matières et les gestes</li><li>Mise en situation en boutique</li><li>Quiz et clôture</li></ol>`), "text/html");
    log("admin", `${m.name} a téléchargé « ${it.title} » depuis la Malle`, "#admin-maisons");
    notify(`« ${it.title} » téléchargé`);
  };
  const add = (f?: File) => {
    if (!f) return;
    const fin = (url?: string) => {
      const c: MalleCat = /\.(mp4|mov|webm)$/i.test(f.name) ? "videos" : /cert/i.test(f.name) ? "certificats" : /(cr|compte|bilan)/i.test(f.name) ? "comptes-rendus" : /fiche/i.test(f.name) ? "fiches" : "supports";
      editMS(m, (x) => ({ ...x, malle: [{ id: uid("ml"), cat: c, title: f.name, detail: "Déposé par " + m.contact.name, size: (f.size / 1024 > 1024 ? (f.size / 1048576).toFixed(1) + " Mo" : Math.max(1, Math.round(f.size / 1024)) + " Ko"), at: Date.now(), owner: "maison", url }, ...x.malle] }));
      log("admin", `${m.name} a déposé « ${f.name} » dans sa Malle`, "#admin-maisons");
      notify(`« ${f.name} » rangé dans la Malle`);
      setOpen(true); setCat(c);
    };
    if (f.size < 1_500_000) { const r = new FileReader(); r.onload = () => fin(String(r.result)); r.readAsDataURL(f); } else fin();
  };
  const fav = (it: MalleItem) => editMS(m, (x) => ({ ...x, malle: x.malle.map((i) => (i.id === it.id ? { ...i, fav: !i.fav } : i)) }));
  const del = (it: MalleItem) => { editMS(m, (x) => ({ ...x, malle: x.malle.filter((i) => i.id !== it.id) })); notify(`« ${it.title} » retiré de la Malle`); };

  return (
    <>
      <MHead eyebrow={`${s.malle.length} pièces · livrables de ${m.name}`} title="La Malle" picto="malle">
        <label className="btn small ghost m3-file"><span>Déposer une pièce</span><input type="file" onChange={(e) => add(e.target.files?.[0])} /></label>
      </MHead>
      <div className={"m3-trunk" + (open ? " open" : "")}>
        <Toile opacity={0.08} />
        <button className="m3-trunk-btn" onClick={() => setOpen(!open)} aria-expanded={open}>
          <svg viewBox="0 0 320 210" className="m3-trunk-svg" aria-hidden="true">
            <motion.g animate={{ rotateX: open ? 68 : 0, y: open ? -18 : 0 }} style={{ transformOrigin: "160px 86px", transformBox: "view-box" } as any} transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}>
              <path d="M30 86V60c0-22 18-40 40-40h180c22 0 40 18 40 40v26z" className="m3-tk-lid" />
              <path d="M80 20v66M240 20v66M30 64h260" className="m3-tk-l" />
              <path d="M140 8h40v12h-40z" className="m3-tk-l" />
            </motion.g>
            <path d="M30 86h260v104H30z" className="m3-tk-body" />
            <path d="M30 120h260M80 86v104M240 86v104" className="m3-tk-l" />
            <path d="M148 98h24v30h-24z" className="m3-tk-lock" />
            <circle cx="160" cy="113" r="3" className="m3-tk-l" />
            <path d="M40 190v8M280 190v8" className="m3-tk-l" />
          </svg>
          <span className="m3-trunk-mono"><Monogramme name={m.name} size={44} animate={false} tone="latte" /></span>
          <Cartouche tone={open ? "ink" : "latte"}>{open ? "Refermer la Malle" : "Ouvrir la Malle"}</Cartouche>
        </button>
        <div className="m3-trunk-cats">
          {CATS.map((c) => {
            const n = s.malle.filter((i) => i.cat === c.id).length;
            return (
              <button key={c.id} className={"m3-comp" + (cat === c.id ? " on" : "")} onClick={() => { setCat(c.id); setOpen(true); }}>
                <Picto name={c.p} size={30} /><b>{c.label}</b><small>{n} pièce{n > 1 ? "s" : ""}</small>
              </button>
            );
          })}
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -20, height: 0 }} animate={{ opacity: 1, y: 0, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} style={{ overflow: "hidden" }}>
            <div className="m3-malle-bar">
              <div className="m3-seg">
                <button className={cat === "tout" ? "on" : ""} onClick={() => setCat("tout")}>Tout</button>
                {CATS.map((c) => <button key={c.id} className={cat === c.id ? "on" : ""} onClick={() => setCat(c.id)}>{c.label}</button>)}
              </div>
              <input className="m3-search" placeholder="Chercher dans la Malle…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Chercher dans la Malle" />
            </div>
            <div className="m3-tags">
              {items.map((it, i) => {
                const c = CATS.find((x) => x.id === it.cat)!;
                return (
                  <motion.article key={it.id} className={"m3-tag " + it.owner} initial={{ opacity: 0, y: 30, rotate: i % 2 ? 1.5 : -1.5 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ delay: i * 0.05, duration: 0.7 }}>
                    <span className="m3-tag-hole" />
                    <div className="m3-tag-top"><Picto name={c.p} size={28} /><button className={"m3-fav" + (it.fav ? " on" : "")} onClick={() => fav(it)} aria-label="Épingler"><Picto name="etoile" size={18} flat={!it.fav} /></button></div>
                    <b>{it.title}</b>
                    <small>{it.detail}</small>
                    <div className="m3-tag-meta"><span>{c.label}</span><span>{it.size}</span><span>{dateFr(it.at)}</span></div>
                    <div className="row">
                      {it.cat === "videos" && !it.url && <button className="link" onClick={() => setWatch(it)}>Regarder</button>}
                      {!it.url && it.cat !== "videos" && <button className="link" onClick={() => { openDoc(it.cat === "certificats" ? "attestation" : it.cat === "comptes-rendus" ? "compte-rendu-session" : it.cat === "supports" ? suggestDoc(it.title, "support-culture-luxe-j1") : suggestDoc(it.title, "fiche-culture-luxe")); log("admin", `${m.name} a ouvert « ${it.title} » dans la visionneuse`, "#admin-maisons"); }}>Ouvrir</button>}
                      <button className="link" onClick={() => get(it)}>Télécharger</button>
                      {it.owner === "maison" && <button className="link" onClick={() => del(it)}>Retirer</button>}
                    </div>
                  </motion.article>
                );
              })}
              {items.length === 0 && <p className="muted">Rien dans ce compartiment.</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <Modal open={!!watch} onClose={() => setWatch(null)} label="Capsule vidéo">
        {watch && <Capsule it={watch} m={m} onClose={() => setWatch(null)} />}
      </Modal>
    </>
  );
}

/* Lecteur de capsule : une animation dessinée tient lieu de vidéo dans la démo. */
function Capsule({ it, m, onClose }: { it: MalleItem; m: Maison; onClose: () => void }) {
  const [k, setK] = useState(0);
  const lines = ["Il était une fois une malle…", `Chez ${m.name}, chaque objet a un récit.`, "À vous de le transmettre."];
  return (
    <div className="m3-capsule">
      <div className="m3-capsule-screen" key={k}>
        <Toile opacity={0.08} />
        <Picto name="malle" size={110} draw />
        {lines.map((l, i) => <motion.p key={i} initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ delay: 0.8 + i * 2.2, duration: 2.2, times: [0, 0.2, 0.8, 1] }}>{l}</motion.p>)}
        <motion.span className="m3-capsule-bar" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 7.4, ease: "linear" }} />
      </div>
      <Filet kind="simple" />
      <div className="row"><b>{it.title}</b><span className="muted small">{it.detail} · {monogramOf(m.name)}</span></div>
      <div className="row end"><Btn tone="ghost" onClick={() => setK(k + 1)}>Revoir</Btn><Btn onClick={onClose}>Fermer</Btn></div>
    </div>
  );
}
