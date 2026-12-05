import { createContext, useContext, useId, type CSSProperties, type ReactNode } from "react";
import { Monogramme, Picto, meander, monogramOf, toileCss, type PictoName } from "../design";

/* ==========================================================================
   src/docs · les briques de mise en page des documents Socrate.
   Tout est STATIQUE (aucune animation au tracé) : une page doit être identique
   à l'écran, en miniature, à l'impression et dans le fichier téléchargé.
   Formats : A4 portrait 794 × 1123 px, A4 paysage 1123 × 794, diapositive 1280 × 720.
   ========================================================================== */

export type Format = "a4" | "a4l" | "slide";
export const SIZE: Record<Format, [number, number]> = { a4: [794, 1123], a4l: [1123, 794], slide: [1280, 720] };

export type PageInfo = { n: number; total: number; short: string; ref: string; format: Format };
export const PageCtx = createContext<PageInfo>({ n: 1, total: 1, short: "", ref: "", format: "a4" });

const pad = (n: number) => String(n).padStart(2, "0");
const L = (s: string) => <><span className="dp-L">{s.charAt(0)}</span>{s.slice(1)}</>;
export { L as Lettrine };

/* ---------- Ornements statiques ---------- */
export function Corner({ style }: { style?: CSSProperties }) {
  return (
    <svg className="dp-corner" style={style} width="44" height="44" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" aria-hidden="true">
      <path d="M2 38V14C2 7 7 2 14 2h24" /><path d="M7 38V17c0-5.5 4.5-10 10-10h21" opacity=".5" />
      <path d="M12 12l3-3 3 3-3 3z" fill="#DCBFAA" stroke="none" />
    </svg>
  );
}
export function Corners({ inset = 18 }: { inset?: number }) {
  return (
    <>
      <Corner style={{ top: inset, left: inset }} />
      <Corner style={{ top: inset, right: inset, transform: "scaleX(-1)" }} />
      <Corner style={{ bottom: inset, left: inset, transform: "scaleY(-1)" }} />
      <Corner style={{ bottom: inset, right: inset, transform: "scale(-1,-1)" }} />
    </>
  );
}

export function Rule({ kind = "losange", w }: { kind?: "losange" | "grecque" | "simple" | "laurier"; w?: number | string }) {
  if (kind === "grecque") {
    return <svg className="dp-rule-g" width={w ?? "100%"} height="11" viewBox={`0 0 ${24 * 12} 11`} preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d={meander(24)} fill="none" stroke="currentColor" strokeWidth=".8" /></svg>;
  }
  return (
    <div className="dp-rule" style={{ width: w }} aria-hidden="true">
      <i />
      {kind === "losange" && <svg width="16" height="12" viewBox="0 0 18 14"><path d="M9 1l7 6-7 6-7-6z" fill="#DCBFAA" stroke="currentColor" strokeWidth=".8" /></svg>}
      {kind === "laurier" && <svg width="44" height="16" viewBox="0 0 44 16" fill="none" stroke="currentColor" strokeWidth=".8"><path d="M4 8h14M40 8H26" /><path d="M8 8q2-4 6-4-1 4-6 4zM8 8q2 4 6 4-1-4-6-4zM36 8q-2-4-6-4 1 4 6 4zM36 8q-2 4-6 4 1-4 6-4z" fill="#DCBFAA" /><circle cx="22" cy="8" r="2" fill="currentColor" stroke="none" /></svg>}
      {kind !== "simple" && <i />}
    </div>
  );
}

function scallop(cx: number, cy: number, r: number, n: number, depth: number) {
  let d = "";
  for (let k = 0; k <= n * 2; k++) {
    const a = (k / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    const rr = k % 2 === 0 ? r : r + depth;
    d += (k === 0 ? "M" : k % 2 ? "Q" : " ") + (cx + rr * Math.cos(a)).toFixed(2) + " " + (cy + rr * Math.sin(a)).toFixed(2);
  }
  return d + "Z";
}

/* Sceau de cire festonné, statique. */
export function Seal({ initials = "S", text = "SOCRATE INSTITUTE · KNOWLEDGE IS POWER", size = 110, tone = "latte", date, id }: { initials?: string; text?: string; size?: number; tone?: "latte" | "ink" | "line"; date?: string; id?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const fill = tone === "latte" ? "#DCBFAA" : tone === "ink" ? "#252525" : "none";
  const ink = tone === "ink" ? "#F9F8F0" : "#252525";
  const t = text.length < 34 ? (text + " · ").repeat(Math.ceil(34 / (text.length + 3))) : text + " · ";
  return (
    <svg className="dp-seal" width={size} height={size} viewBox="0 0 200 200" aria-hidden="true">
      <path d={scallop(100, 100, 90, 28, 6)} fill={fill} stroke={tone === "line" ? "#252525" : "none"} strokeWidth="1" />
      <circle cx="100" cy="100" r="80" fill="none" stroke={ink} strokeWidth="1" />
      <circle cx="100" cy="100" r="54" fill="none" stroke={ink} strokeWidth="1" />
      <circle cx="100" cy="100" r="50" fill="none" stroke={ink} strokeWidth=".5" />
      <defs><path id={"dps-" + uid} d="M100,100 m-64,0 a64,64 0 1,1 128,0 a64,64 0 1,1 -128,0" /></defs>
      <text fontSize="13" letterSpacing="2.4" fill={ink} fontFamily="DM Sans, Arial" fontWeight="500">
        <textPath href={"#dps-" + uid} textLength={Math.PI * 2 * 64 - 6} lengthAdjust="spacing">{t.toUpperCase()}</textPath>
      </text>
      <text x="100" y={date ? 112 : 118} textAnchor="middle" fontFamily="Pinyon Script, cursive" fontSize={initials.length > 2 ? 38 : 52} fill={ink}>{initials}</text>
      {date && <text x="100" y="138" textAnchor="middle" fontFamily="DM Sans, Arial" fontSize="8.5" letterSpacing="2" fill={ink}>{date.toUpperCase()}</text>}
    </svg>
  );
}

/* Arche de couverture avec un pictogramme au centre et une arcade au pied. */
export function ArchArt({ picto, w = 300, h = 380, tone = "latte", second }: { picto: PictoName; w?: number; h?: number; tone?: "latte" | "warm" | "clatte" | "ink"; second?: PictoName }) {
  const bg = tone === "latte" ? "#DCBFAA" : tone === "clatte" ? "#E3D3C5" : tone === "ink" ? "#252525" : "#F1F0E9";
  const ink = tone === "ink" ? "#F9F8F0" : "#252525";
  const r = w / 2;
  return (
    <div className="dp-archart" style={{ width: w, height: h }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
        <path d={`M0 ${h}V${r}A${r} ${r} 0 0 1 ${w} ${r}V${h}Z`} fill={bg} />
        <path d={`M10 ${h - 10}V${r}A${r - 10} ${r - 10} 0 0 1 ${w - 10} ${r}V${h - 10}Z`} fill="none" stroke={ink} strokeWidth="1" opacity=".55" />
        <path d={`M20 ${h - 20}V${r}A${r - 20} ${r - 20} 0 0 1 ${w - 20} ${r}V${h - 20}Z`} fill="none" stroke={ink} strokeWidth=".5" opacity=".35" />
        {Array.from({ length: 9 }, (_, k) => {
          const a = Math.PI + (k / 8) * Math.PI, x = r + (r - 34) * Math.cos(a), y = r + 6 + (r - 34) * Math.sin(a);
          return <path key={k} d={`M${x} ${y - 4}l4 4-4 4-4-4z`} fill={k % 2 ? ink : "none"} stroke={ink} strokeWidth=".7" opacity=".6" />;
        })}
        <path d={`M30 ${h - 46}H${w - 30}`} stroke={ink} strokeWidth=".7" opacity=".5" />
        {Array.from({ length: 7 }, (_, k) => {
          const x0 = 36 + k * ((w - 72) / 7), ww = (w - 72) / 7 - 6;
          return <path key={k} d={`M${x0 + 3} ${h - 26}V${h - 38}a${ww / 2} ${ww / 2} 0 0 1 ${ww} 0V${h - 26}`} fill="none" stroke={ink} strokeWidth=".7" opacity=".5" />;
        })}
      </svg>
      <div className="dp-archart-in" style={{ color: ink, top: r * 0.55 }}>
        <Picto name={picto} size={Math.round(w * 0.42)} stroke={1.1} />
        {second && <span className="dp-archart-2"><Picto name={second} size={Math.round(w * 0.16)} /></span>}
      </div>
    </div>
  );
}

/* ---------- La page ---------- */
export function Page({ children, tone = "sand", bare, className, style, title }: { children: ReactNode; tone?: "sand" | "warm" | "ink" | "latte" | "clatte"; bare?: boolean; className?: string; style?: CSSProperties; title?: string }) {
  const p = useContext(PageCtx);
  return (
    <section className={`dp-page f-${p.format} t-${tone} ${className ?? ""}`} style={style} aria-label={title ?? `Page ${p.n}`}>
      {!bare && (
        <header className="dp-head">
          <span className="dp-brand">SOCRATE<span>·</span>INSTITUTE</span>
          <span className="dp-headt">{p.short}</span>
        </header>
      )}
      <div className="dp-body">{children}</div>
      {!bare && (
        <footer className="dp-foot">
          <span>{p.ref}</span>
          <svg width="72" height="9" viewBox="0 0 72 10" aria-hidden="true"><path d={meander(6)} fill="none" stroke="currentColor" strokeWidth=".8" /></svg>
          <span>{pad(p.n)} / {pad(p.total)}</span>
        </footer>
      )}
    </section>
  );
}

/* Couverture illustrée d'un document A4 (portrait ou paysage). */
export function Cover({ kicker, title, sub, picto, second, meta = [], tone = "sand", art = "latte", seal, maison, note }: {
  kicker: string; title: string; sub?: string; picto: PictoName; second?: PictoName; meta?: [string, string][];
  tone?: "sand" | "warm" | "ink"; art?: "latte" | "warm" | "clatte" | "ink"; seal?: string; maison?: string; note?: string;
}) {
  const p = useContext(PageCtx);
  const land = p.format === "a4l";
  return (
    <Page bare tone={tone} className={"dp-cover" + (land ? " land" : "")} title="Couverture">
      <div className="dp-cover-toile" style={{ backgroundImage: toileCss(tone === "ink" ? "#F9F8F0" : "#252525", "#DCBFAA", tone === "ink" ? 0.1 : 0.08) }} />
      <div className="dp-cover-frame"><Corners inset={14} /></div>
      <div className="dp-cover-grid">
        <div className="dp-cover-top">
          <span className="dp-brand big">SOCRATE<span>·</span>INSTITUTE</span>
          <span className="dp-cart">{kicker}</span>
        </div>
        <div className="dp-cover-art"><ArchArt picto={picto} second={second} tone={art} w={land ? 250 : 300} h={land ? 320 : 380} /></div>
        <div className="dp-cover-text">
          <h1 className="dp-cover-title">{L(title)}</h1>
          {sub && <p className="dp-cover-sub">{sub}</p>}
          <Rule kind="laurier" w={260} />
          {meta.length > 0 && <dl className="dp-cover-meta">{meta.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
          {note && <p className="dp-cover-note">{note}</p>}
        </div>
        <div className="dp-cover-seal">
          {maison && <span className="dp-cover-mono"><Monogramme name={maison} size={58} animate={false} tone="line" /></span>}
          <Seal initials={seal ?? "S"} size={112} tone={tone === "ink" ? "latte" : "latte"} />
        </div>
      </div>
    </Page>
  );
}

/* ---------- Typographie ---------- */
export function H({ n, kicker, children }: { n?: number | string; kicker?: string; children: string }) {
  return (
    <div className="dp-h">
      {n !== undefined && <span className="dp-h-n">{typeof n === "number" ? pad(n) : n}</span>}
      <div>{kicker && <span className="dp-kicker">{kicker}</span>}<h2>{L(children)}</h2></div>
    </div>
  );
}
export const Kicker = ({ children }: { children: ReactNode }) => <span className="dp-kicker">{children}</span>;
export const Lead = ({ children }: { children: ReactNode }) => <p className="dp-lead">{children}</p>;
export const P = ({ children, small }: { children: ReactNode; small?: boolean }) => <p className={"dp-p" + (small ? " s" : "")}>{children}</p>;
export const Cols = ({ children, n = 2, gap = 28, style }: { children: ReactNode; n?: number; gap?: number; style?: CSSProperties }) => <div className="dp-cols" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gap, ...style }}>{children}</div>;
export const Box = ({ title, children, tone = "warm", picto }: { title?: string; children: ReactNode; tone?: "warm" | "latte" | "line" | "ink" | "clatte" | "sand"; picto?: PictoName }) => (
  <div className={"dp-box t-" + tone}>
    {(title || picto) && <div className="dp-box-h">{picto && <Picto name={picto} size={22} />}{title && <b>{title}</b>}</div>}
    {children}
  </div>
);
export const Quote = ({ children, by }: { children: ReactNode; by?: string }) => <blockquote className="dp-quote"><span aria-hidden="true">“</span><p>{children}</p>{by && <cite>{by}</cite>}</blockquote>;
export const List = ({ items, mark = "losange" }: { items: ReactNode[]; mark?: "losange" | "num" | "check" | "dash" }) => (
  <ul className={"dp-list m-" + mark}>{items.map((it, k) => <li key={k}>{mark === "num" && <span className="dp-num">{pad(k + 1)}</span>}{mark === "check" && <i className="dp-cb" />}<span>{it}</span></li>)}</ul>
);
export function Keys({ items, cols = 2 }: { items: [string, string][]; cols?: number }) {
  return (
    <ol className="dp-keys" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
      {items.map(([t, d], k) => <li key={t}><span className="dp-keys-n">{k + 1}</span><div><b>{t}</b><span>{d}</span></div></li>)}
    </ol>
  );
}
export function Table({ head, rows, widths, compact, zebra = true }: { head: ReactNode[]; rows: ReactNode[][]; widths?: string[]; compact?: boolean; zebra?: boolean }) {
  return (
    <table className={"dp-table" + (compact ? " c" : "") + (zebra ? " z" : "")}>
      {widths && <colgroup>{widths.map((w, k) => <col key={k} style={{ width: w }} />)}</colgroup>}
      <thead><tr>{head.map((h, k) => <th key={k}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, k) => <td key={k}>{c}</td>)}</tr>)}</tbody>
    </table>
  );
}
export const Field = ({ label, value, w }: { label: string; value?: string; w?: string }) => (
  <div className="dp-field" style={{ flexBasis: w }}><span>{label}</span><em>{value ?? ""}</em></div>
);
export const Fields = ({ children }: { children: ReactNode }) => <div className="dp-fields">{children}</div>;
export function Scale({ label, n = 5, left = "Pas du tout", right = "Tout à fait", mark }: { label: ReactNode; n?: number; left?: string; right?: string; mark?: number }) {
  return (
    <div className="dp-scale">
      <span className="dp-scale-l">{label}</span>
      <span className="dp-scale-r"><small>{left}</small>{Array.from({ length: n }, (_, k) => <i key={k} className={mark === k + 1 ? "on" : ""}>{k + 1}</i>)}<small>{right}</small></span>
    </div>
  );
}
export function Sign({ who, role, place, signed }: { who: string; role?: string; place?: string; signed?: string }) {
  return (
    <div className="dp-sign">
      <span className="dp-kicker">{who}</span>
      {role && <span className="dp-sign-role">{role}</span>}
      <div className="dp-sign-box">{signed && <span className="dp-sign-script">{signed}</span>}</div>
      <span className="dp-sign-place">{place ?? "Fait à Paris, le ……………………"}</span>
    </div>
  );
}
export const Stat = ({ v, l }: { v: string; l: string }) => <div className="dp-stat"><b>{v}</b><span>{l}</span></div>;
export const Tag = ({ children }: { children: ReactNode }) => <span className="dp-tag">{children}</span>;
export const Mono = ({ name, size = 64 }: { name: string; size?: number }) => <Monogramme name={name} size={size} animate={false} />;
export { monogramOf, Picto };
export type { PictoName };

/* ---------- Diapositive 16:9 ---------- */
export function Slide({ children, tone = "sand", layout = "", title }: { children: ReactNode; tone?: "sand" | "warm" | "ink" | "latte" | "clatte"; layout?: string; title?: string }) {
  const p = useContext(PageCtx);
  return (
    <section className={`dp-page f-slide t-${tone} ${layout}`} aria-label={title ?? `Diapositive ${p.n}`}>
      <div className="dp-slide-in">{children}</div>
      <footer className="dp-sfoot">
        <span className="dp-brand">SOCRATE<span>·</span>INSTITUTE</span>
        <span>{p.short}</span>
        <span>{pad(p.n)}</span>
      </footer>
    </section>
  );
}
