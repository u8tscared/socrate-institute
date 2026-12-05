import { motion } from "motion/react";
import { useRef, useState } from "react";
import {
  Anneau, Arcade, Arche, ArchReveal, Cachet, Cartouche, Coins, Compteur, Couronne, Ecriture, Filet, Jauge, Monogramme,
  Picto, PICTO_LABELS, PICTO_NAMES, Rideau, Toile, TOKENS, monogramOf, toileCss, type FiletKind, type MonoFrame, type PictoName,
} from "./index";
import { Wordmark } from "../components/Brand";
import { useStore } from "../lib/store";
import "./langage.css";

/* #langage : le mini brand book interactif du langage visuel Socrate. */

const dl = (name: string, text: string, type = "image/svg+xml") => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
const svgOf = (el: Element | null) => {
  const svg = el?.querySelector("svg");
  if (!svg) return "";
  const c = svg.cloneNode(true) as SVGElement;
  c.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  return c.outerHTML.replace(/var\(--latte, #DCBFAA\)|var\(--latte\)/g, "#DCBFAA").replace(/var\(--ink, #252525\)|var\(--ink\)/g, "#252525")
    .replace(/var\(--sand, #F9F8F0\)/g, "#F9F8F0").replace(/var\(--clatte, #E3D3C5\)/g, "#E3D3C5").replace(/currentColor/g, "#252525");
};

const SECTIONS = [
  ["principes", "Principes"], ["couleurs", "Couleurs"], ["pictos", "Pictogrammes"], ["ornements", "Ornements"],
  ["sceaux", "Sceaux"], ["chiffres", "Monogrammes"], ["toile", "Toile"], ["mouvement", "Mouvement"],
] as const;

export default function Langage() {
  const { notify } = useStore();
  return (
    <div className="lg">
      <header className="lg-hero">
        <Toile opacity={0.07} />
        <div className="lg-hero-in">
          <a href="#" className="lg-brand" aria-label="Sommaire"><Wordmark width={130} /></a>
          <Cartouche>Brand book · édition 2027</Cartouche>
          <h1 className="lg-title"><span className="L">L</span>e langage <em>Socrate</em></h1>
          <p className="lg-lead"><Ecriture text="Un trait de graveur, un aplat de latte, une arche. Tout ce que la plateforme montre est dessiné ici, pour Socrate seulement." /></p>
          <Filet kind="grecque" width={300} delay={0.4} />
          <nav className="lg-toc" aria-label="Chapitres">
            {SECTIONS.map(([id, l], i) => <a key={id} href={"#langage-" + id} onClick={(e) => { e.preventDefault(); document.getElementById("lg-" + id)?.scrollIntoView({ behavior: "smooth" }); }}><span>{String(i + 1).padStart(2, "0")}</span>{l}</a>)}
          </nav>
        </div>
        <div className="lg-hero-art">
          <Couronne size={260}><Cachet initials="S" size={150} tone="latte" spin /></Couronne>
        </div>
      </header>

      <Chapter n={1} id="principes" title="Cinq principes">
        <div className="lg-rules">
          {[
            ["Le trait", "Charcoal, 1,25 px, à toute taille. Le trait d'une gravure, jamais celui d'une icône système.", "plume"],
            ["L'aplat", "Un seul aplat Latte par dessin. Il dit où regarder. Aucun dégradé, jamais.", "diamant"],
            ["L'arche", "La fenêtre en plein cintre est notre cadre : cartes, couvertures, transitions de page.", "colonne"],
            ["Le geste", "Tout se dessine une fois, lentement, puis se tait. Rien ne rebondit.", "sablier"],
            ["Le chiffre", "Chaque Maison reçoit son monogramme, composé à partir de son nom.", "sceau"],
          ].map(([t, d, p], i) => (
            <motion.div key={t} className="lg-rule" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.9 }}>
              <Picto name={p as PictoName} size={44} draw />
              <b>{t}</b><p>{d}</p>
            </motion.div>
          ))}
        </div>
      </Chapter>

      <Chapter n={2} id="couleurs" title="Cinq couleurs, à plat">
        <div className="lg-colors">
          {Object.entries(TOKENS.colors).map(([k, c]) => (
            <button key={k} className={"lg-color c-" + k} onClick={() => { navigator.clipboard?.writeText(c.hex); notify(`${c.name} ${c.hex} copié`); }}>
              <span className="lg-color-sw" style={{ background: c.hex }} />
              <b>{c.name}</b><code>{c.hex}</code><small>{c.role}</small>
            </button>
          ))}
        </div>
        <div className="lg-type">
          <div><span className="lg-type-s">Aa</span><small>{TOKENS.fonts.script}</small></div>
          <div><span className="lg-type-d">Aa</span><small>{TOKENS.fonts.sans}</small></div>
          <div><span className="lg-type-a">Aa</span><small>{TOKENS.fonts.text}</small></div>
        </div>
      </Chapter>

      <Chapter n={3} id="pictos" title="Quarante pictogrammes maison"><Pictos /></Chapter>
      <Chapter n={4} id="ornements" title="Filets, coins, cartouches, arches"><Ornements /></Chapter>
      <Chapter n={5} id="sceaux" title="Le cachet, généré"><Sceaux /></Chapter>
      <Chapter n={6} id="chiffres" title="Le chiffre de chaque Maison"><Chiffres /></Chapter>
      <Chapter n={7} id="toile" title="La toile Socrate"><ToileDemo /></Chapter>
      <Chapter n={8} id="mouvement" title="Compteurs et transitions"><Mouvement /></Chapter>

      <footer className="lg-foot">
        <Arcade n={9} height={56} />
        <p>Socrate Institute · langage visuel · tous les dessins sont dans <code>src/design/</code></p>
      </footer>
    </div>
  );
}

function Chapter({ n, id, title, children }: { n: number; id: string; title: string; children: React.ReactNode }) {
  return (
    <section className="lg-ch" id={"lg-" + id}>
      <div className="lg-ch-head">
        <span className="lg-ch-n">{String(n).padStart(2, "0")}</span>
        <h2>{title}</h2>
      </div>
      <Filet kind="losange" />
      <div className="lg-ch-body">{children}</div>
    </section>
  );
}

function Pictos() {
  const { notify } = useStore();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<PictoName>("malle");
  const [k, setK] = useState(0);
  const [flat, setFlat] = useState(false);
  const big = useRef<HTMLDivElement>(null);
  const list = PICTO_NAMES.filter((n) => (PICTO_LABELS[n] + n).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="lg-pictos">
      <div className="lg-picto-big" ref={big}>
        <Coins size={26} />
        <Picto key={sel + k + flat} name={sel} size={168} draw flat={flat} />
        <b>{PICTO_LABELS[sel]}</b>
        <div className="row center">
          <button className="btn ghost small" onClick={() => setK(k + 1)}><span>Redessiner</span></button>
          <button className="btn ghost small" onClick={() => setFlat(!flat)}><span>{flat ? "Avec aplat" : "Trait seul"}</span></button>
          <button className="btn solid small" onClick={() => { dl(`socrate-${sel}.svg`, svgOf(big.current)); notify(`Pictogramme ${PICTO_LABELS[sel]} téléchargé`); }}><span>SVG</span></button>
        </div>
      </div>
      <div>
        <input className="lg-search" placeholder="Chercher un pictogramme…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Chercher un pictogramme" />
        <div className="lg-picto-grid">
          {list.map((n) => (
            <button key={n} className={"lg-picto" + (sel === n ? " on" : "")} onClick={() => { setSel(n); setK(k + 1); }} title={PICTO_LABELS[n]}>
              <Picto name={n} size={32} />
              <span>{PICTO_LABELS[n]}</span>
            </button>
          ))}
        </div>
        <div className="lg-sizes">
          {[16, 20, 24, 32, 48].map((s) => <span key={s}><Picto name={sel} size={s} /><small>{s}</small></span>)}
        </div>
      </div>
    </div>
  );
}

function Ornements() {
  const [k, setK] = useState(0);
  const kinds: FiletKind[] = ["simple", "double", "losange", "laurier", "perles", "grecque"];
  return (
    <div className="lg-orn" key={k}>
      <div className="lg-filets">
        {kinds.map((f, i) => <div key={f} className="lg-filet"><small>{f}</small><Filet kind={f} delay={i * 0.12} /></div>)}
      </div>
      <div className="lg-orn-grid">
        <div className="lg-orn-card"><Coins /><Cartouche>Certificat</Cartouche><Cartouche tone="latte">Session 03</Cartouche><Cartouche tone="ink">Confidentiel</Cartouche></div>
        <Arche fill="clatte" className="lg-arche-demo"><Picto name="flacon" size={70} draw /><b>Arche</b></Arche>
        <Arche fill="ink" className="lg-arche-demo"><Picto name="couronne" size={70} draw /><b>Arche nuit</b></Arche>
        <div className="lg-orn-card col"><Arcade n={6} height={70} /><small>Arcade · façade</small></div>
      </div>
      <button className="btn ghost small" onClick={() => setK(k + 1)}><span>Rejouer les tracés</span></button>
    </div>
  );
}

function Sceaux() {
  const { notify } = useStore();
  const [ini, setIni] = useState("PP");
  const [txt, setTxt] = useState("SOCRATE INSTITUTE · CERTIFIÉ · ");
  const [tone, setTone] = useState<"latte" | "ink" | "line">("latte");
  const [date, setDate] = useState("5 déc. 2026");
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="lg-sceaux">
      <div className="lg-seal-stage" ref={ref}><Cachet key={ini + tone + txt + date} initials={ini || "S"} text={txt} tone={tone} size={240} date={date} /></div>
      <div className="lg-form">
        <label>Initiales<input value={ini} maxLength={3} onChange={(e) => setIni(e.target.value.toUpperCase())} /></label>
        <label>Devise circulaire<input value={txt} onChange={(e) => setTxt(e.target.value)} /></label>
        <label>Date<input value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <div className="row">
          {(["latte", "ink", "line"] as const).map((t) => <button key={t} className={"lg-chip" + (tone === t ? " on" : "")} onClick={() => setTone(t)}>{t === "latte" ? "Cire latte" : t === "ink" ? "Encre" : "Gravé"}</button>)}
        </div>
        <button className="btn solid small" onClick={() => { dl(`cachet-${ini || "S"}.svg`, svgOf(ref.current)); notify("Cachet téléchargé en SVG"); }}><span>Télécharger le cachet</span></button>
        <p className="muted small">Le cachet ferme les certificats, les conventions signées et le Bilan de l'année des Maisons.</p>
      </div>
    </div>
  );
}

const FRAME_L: Record<MonoFrame, string> = { arche: "Arche", losange: "Losange", medaillon: "Médaillon", blason: "Blason", octogone: "Octogone" };
const FICTIVE = ["Maison Aurèle", "Maison Verlaine", "Atelier Solvane", "Maison Odéon Mercier", "Clairval & Fils", "Maison Halcyon"];
function Chiffres() {
  const { notify } = useStore();
  const [name, setName] = useState("Maison Aurèle de Vanves");
  const [frame, setFrame] = useState<MonoFrame | undefined>(undefined);
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="lg-chiffres">
      <div className="lg-mono-stage" ref={ref}>
        <Monogramme key={name + frame} name={name || "Socrate"} size={200} frame={frame} />
      </div>
      <div className="lg-form">
        <label>Nom de la Maison<input value={name} onChange={(e) => setName(e.target.value)} /></label>
        <p className="muted small">Lettres retenues : <b>{monogramOf(name || "Socrate")}</b>. Le cadre est choisi par le nom lui-même, il reste le même à chaque visite.</p>
        <div className="row">
          {([undefined, "arche", "losange", "medaillon", "blason", "octogone"] as const).map((f) => (
            <button key={f ?? "auto"} className={"lg-chip" + (frame === f ? " on" : "")} onClick={() => setFrame(f)}>{f ? FRAME_L[f] : "Automatique"}</button>
          ))}
        </div>
        <button className="btn solid small" onClick={() => { dl(`monogramme-${monogramOf(name)}.svg`, svgOf(ref.current)); notify("Monogramme téléchargé"); }}><span>Télécharger</span></button>
      </div>
      <div className="lg-mono-row">
        {FICTIVE.map((n, i) => <button key={n} onClick={() => { setName(n); setFrame(undefined); }}><Monogramme name={n} size={78} tone={i % 3 === 1 ? "latte" : i % 3 === 2 ? "ink" : "line"} /><small>{n}</small></button>)}
      </div>
    </div>
  );
}

function ToileDemo() {
  const { notify } = useStore();
  const [o, setO] = useState(0.09);
  const [bg, setBg] = useState<"sand" | "latte" | "ink">("sand");
  return (
    <div className="lg-toile">
      <div className={"lg-toile-stage b-" + bg} style={{ backgroundImage: toileCss(bg === "ink" ? "#F9F8F0" : "#252525", "#DCBFAA", o * (bg === "ink" ? 1.6 : 1)) }}>
        <Cartouche tone={bg === "ink" ? "latte" : "line"}>Toile monogramme</Cartouche>
      </div>
      <div className="lg-form">
        <label>Intensité · {Math.round(o * 100)} %<input type="range" min={0.03} max={0.3} step={0.01} value={o} onChange={(e) => setO(+e.target.value)} /></label>
        <div className="row">{(["sand", "latte", "ink"] as const).map((b) => <button key={b} className={"lg-chip" + (bg === b ? " on" : "")} onClick={() => setBg(b)}>{b === "sand" ? "Sandy" : b === "latte" ? "Latte" : "Charcoal"}</button>)}</div>
        <button className="btn ghost small" onClick={() => {
          const svg = decodeURIComponent(toileCss(bg === "ink" ? "#F9F8F0" : "#252525", "#DCBFAA", o).slice(24, -2));
          dl("toile-socrate.svg", svg); notify("Motif de toile téléchargé");
        }}><span>Télécharger le motif</span></button>
        <p className="muted small">Un S gravé, une quadrilobe, deux losanges, en quinconce. Toujours sous 10 % d'intensité derrière du texte.</p>
      </div>
    </div>
  );
}

function Mouvement() {
  const [page, setPage] = useState(0);
  const pages = [
    { t: "Salon privé", p: "maison" as PictoName },
    { t: "La Malle", p: "malle" as PictoName },
    { t: "Bilan de l'année", p: "laurier" as PictoName },
  ];
  return (
    <div className="lg-mvt">
      <div className="lg-counters">
        <div><Compteur to={1284} /><small>participants formés</small></div>
        <div><Compteur to={97.4} decimals={1} suffix=" %" /><small>présence</small></div>
        <div><Compteur to={48600} suffix=" €" /><small>investis</small></div>
        <Anneau value={72} size={110} label="Avancement" />
        <div className="lg-jauges"><Jauge value={72} /><Jauge value={45} tone="latte" /><Jauge value={88} /></div>
      </div>
      <div className="lg-trans">
        <Rideau k={String(page)} />
        <div className="row">{pages.map((p, i) => <button key={i} className={"lg-chip" + (page === i ? " on" : "")} onClick={() => setPage(i)}>{p.t}</button>)}</div>
        <div className="lg-trans-stage">
          <ArchReveal k={String(page)}>
            <Arche fill={page === 1 ? "latte" : page === 2 ? "ink" : "clatte"} className="lg-trans-page">
              <Picto name={pages[page].p} size={80} draw />
              <h3>{pages[page].t}</h3>
              <small>Transition signature : l'arche s'ouvre, le voile Latte traverse.</small>
            </Arche>
          </ArchReveal>
        </div>
      </div>
    </div>
  );
}
