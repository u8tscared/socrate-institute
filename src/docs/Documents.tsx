import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { Wordmark } from "../components/Brand";
import { Cartouche, Filet, Picto, Toile } from "../design";
import { go } from "../lib/router";
import { useStore } from "../lib/store";
import { ESPACES, TYPES, typeLabel, type DocDef, type DocType, type Espace } from "./model";
import { PageCtx } from "./parts";
import { toggleFav, useDocPrefs } from "./prefs";
import { DOCS, findDoc } from "./registry";
import { DocViewer, Scaled, type DocEvent } from "./Viewer";
import "./documents.css";

/* #documents : la bibliothèque des documents Socrate. #documents-<id> ouvre directement la visionneuse. */

const EASE = [0.22, 1, 0.36, 1] as const;
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const ago = (t: number) => {
  const m = Math.round((Date.now() - t) / 60000);
  return m < 1 ? "à l'instant" : m < 60 ? `il y a ${m} min` : m < 1440 ? `il y a ${Math.round(m / 60)} h` : `il y a ${Math.round(m / 1440)} j`;
};
const SPACE_LOG: Record<Espace, "participant" | "maison" | "formateur" | "admin"> = { participant: "participant", maison: "maison", formateur: "formateur", socrate: "admin" };

function CoverThumb({ doc, width }: { doc: DocDef; width: number }) {
  const cover = useMemo(() => {
    const pages = doc.pages();
    return <PageCtx.Provider value={{ n: 1, total: pages.length, short: doc.short, ref: doc.ref, format: doc.format }}>{pages[0]}</PageCtx.Provider>;
  }, [doc]);
  return <Scaled format={doc.format} width={width}>{cover}</Scaled>;
}
const thumbW = (d: DocDef, base: number) => (d.format === "a4" ? base : d.format === "a4l" ? base * 1.38 : base * 1.5);

export default function Documents({ tab }: { tab: string }) {
  const { log } = useStore();
  const prefs = useDocPrefs();
  const [espace, setEspace] = useState<Espace | "tous">("tous");
  const [type, setType] = useState<DocType | "tous">("tous");
  const [q, setQ] = useState("");
  const [onlyFav, setOnlyFav] = useState(false);
  const small = typeof window !== "undefined" && innerWidth < 640;

  const list = DOCS.filter((d) =>
    (espace === "tous" || d.espace.includes(espace)) && (type === "tous" || d.type === type) && (!onlyFav || prefs.favs.includes(d.id)) &&
    (!q || norm(d.title + " " + d.sub + " " + d.keywords + " " + typeLabel(d.type)).includes(norm(q))));
  const recent = prefs.recent.map((r) => ({ ...r, d: findDoc(r.id) })).filter((r) => r.d).slice(0, 6) as { id: string; at: number; d: DocDef }[];
  const pagesTotal = useMemo(() => DOCS.reduce((n, d) => n + d.pages().length, 0), []);
  const typesHere = TYPES.filter((t) => DOCS.some((d) => d.type === t.id && (espace === "tous" || d.espace.includes(espace))));

  const onEvent = (e: DocEvent, d: DocDef) => {
    if (e === "open") return;
    const verb = e === "print" ? "a imprimé" : e === "download" ? "a téléchargé" : "a partagé le lien de";
    log(SPACE_LOG[d.espace[0]], `Bibliothèque : quelqu'un ${verb} « ${d.title} »`, "#documents-" + d.id);
  };
  const fav = (d: DocDef) => toggleFav(d.id);

  return (
    <div className="dl">
      <header className="dl-hero">
        <Toile opacity={0.06} />
        <div className="dl-hero-in">
          <a href="#" className="dl-brand" aria-label="Sommaire de la démo"><Wordmark width={120} /></a>
          <Cartouche>La bibliothèque</Cartouche>
          <h1 className="dl-title"><span className="L">L</span>es documents</h1>
          <p className="dl-lead">Fiches mémo, livrets, supports projetés, programmes, conventions, attestations, kit Qualiopi : chaque document se lit ici, page par page, s'imprime en PDF et se partage d'un lien.</p>
          <div className="dl-stats">
            <span><b>{DOCS.length}</b> documents</span><i /><span><b>{pagesTotal}</b> pages mises en page</span><i /><span><b>{prefs.favs.length}</b> favoris</span>
          </div>
        </div>
        <div className="dl-hero-art" aria-hidden="true">
          {DOCS.filter((d) => ["livret-culture-luxe", "support-culture-luxe-j1", "fiche-etiquette"].includes(d.id)).map((d, i) => (
            <motion.button key={d.id} type="button" tabIndex={-1} className={"dl-fan k" + i} onClick={() => go("documents", d.id)}
              initial={{ opacity: 0, y: 40, rotate: 0 }} animate={{ opacity: 1, y: 0, rotate: [-7, 4, -1][i] }} transition={{ delay: 0.2 + i * 0.15, duration: 1.1, ease: EASE }}>
              <CoverThumb doc={d} width={thumbW(d, 150)} />
            </motion.button>
          ))}
        </div>
      </header>

      <nav className="dl-spaces" aria-label="Espaces">
        {[{ id: "tous" as const, label: "Tous les espaces", picto: "malle" as const, line: "La bibliothèque complète" }, ...ESPACES].map((s) => {
          const n = s.id === "tous" ? DOCS.length : DOCS.filter((d) => d.espace.includes(s.id)).length;
          const on = espace === s.id;
          return (
            <button key={s.id} type="button" className={"dl-space" + (on ? " on" : "")} aria-pressed={on} onClick={() => { setEspace(s.id); setType("tous"); }}>
              {on && <motion.span layoutId="dl-space" className="dl-space-bg" transition={{ duration: 0.6, ease: EASE }} />}
              <Picto name={s.picto} size={30} />
              <b>{s.label}</b>
              <small>{n} document{n > 1 ? "s" : ""} · {s.line}</small>
            </button>
          );
        })}
      </nav>

      <div className="dl-bar">
        <div className="dl-chips" role="group" aria-label="Type de document">
          <button type="button" className={type === "tous" ? "on" : ""} onClick={() => setType("tous")}>Tous les types</button>
          {typesHere.map((t) => <button key={t.id} type="button" className={type === t.id ? "on" : ""} onClick={() => setType(t.id)}>{t.label}</button>)}
        </div>
        <div className="dl-bar-r">
          <button type="button" className={"dl-favbtn" + (onlyFav ? " on" : "")} aria-pressed={onlyFav} onClick={() => setOnlyFav(!onlyFav)}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill={onlyFav ? "#DCBFAA" : "none"} stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z" /></svg>
            Favoris
          </button>
          <label className="dl-search"><Picto name="oeil" size={16} flat /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher un document, un thème…" aria-label="Rechercher un document" /></label>
        </div>
      </div>

      {recent.length > 0 && !q && (
        <section className="dl-recent" aria-label="Récemment ouverts">
          <div className="dl-sec-h"><span className="dl-kicker">Récemment ouverts</span><Filet kind="simple" /></div>
          <div className="dl-recent-row">
            {recent.map(({ d, at }) => (
              <button key={d.id} type="button" className="dl-rc" onClick={() => go("documents", d.id)}>
                <span className="dl-rc-th"><CoverThumb doc={d} width={thumbW(d, 44)} /></span>
                <span className="dl-rc-t"><b>{d.title}</b><small>{typeLabel(d.type)} · {ago(at)}</small></span>
              </button>
            ))}
          </div>
        </section>
      )}

      <section aria-label="Documents">
        <div className="dl-sec-h"><span className="dl-kicker">{list.length} document{list.length > 1 ? "s" : ""}{espace !== "tous" ? " · espace " + ESPACES.find((e) => e.id === espace)!.label : ""}</span><Filet kind="losange" /></div>
        {list.length === 0 && (
          <div className="dl-empty"><Picto name="malle" size={56} /><p>{onlyFav ? "Aucun favori ici. Touchez l'étoile d'un document pour le retrouver." : "Aucun document ne correspond à cette recherche."}</p><button type="button" className="link" onClick={() => { setQ(""); setOnlyFav(false); setType("tous"); setEspace("tous"); }}>Tout afficher</button></div>
        )}
        <div className="dl-grid">
          <AnimatePresence mode="popLayout">
            {list.map((d, i) => {
              const on = prefs.favs.includes(d.id);
              const n = d.pages().length;
              return (
                <motion.article key={d.id} layout className="dl-card" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ delay: Math.min(i, 10) * 0.04, duration: 0.6, ease: EASE }}>
                  <button type="button" className="dl-card-open" onClick={() => go("documents", d.id)} aria-label={`Ouvrir ${d.title}`}>
                    <span className={"dl-plinth f-" + d.format}><span className="dl-thumb"><CoverThumb doc={d} width={thumbW(d, small ? 104 : 138)} /></span></span>
                    <span className="dl-card-k">{typeLabel(d.type)} · {n} {d.format === "slide" ? "diapositives" : "pages"}</span>
                    <b>{d.title}</b>
                    <span className="dl-card-s">{d.sub}</span>
                    <span className="dl-card-sp">{d.espace.map((e) => <i key={e}>{ESPACES.find((x) => x.id === e)!.label.split(" ")[0]}</i>)}</span>
                  </button>
                  <button type="button" className={"dl-star" + (on ? " on" : "")} aria-pressed={on} aria-label={on ? "Retirer des favoris" : "Ajouter aux favoris"} onClick={() => fav(d)}>
                    <svg viewBox="0 0 24 24" width="18" height="18" fill={on ? "#DCBFAA" : "none"} stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z" /></svg>
                  </button>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      </section>

      <footer className="dl-foot">
        <Filet kind="grecque" width={260} />
        <p>Raccourcis de la visionneuse : flèches pour tourner les pages, + et − pour zoomer, L pour le mode lecture, M pour les miniatures, Ctrl P pour le PDF, Échap pour fermer.</p>
      </footer>

      {tab && <DocViewer key={tab} id={tab} onClose={() => go("documents")} onEvent={onEvent} onNavigate={(id) => go("documents", id)} />}
    </div>
  );
}
