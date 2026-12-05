import { Fragment, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { Head, Wordmark } from "../components/Brand";
import { counts, lineHT, type Bill, type Line } from "../lib/office";
import { CGV, docLabel, fDate, isInvoice, money, subtotalAt, totals, tr, validUntil, type BClient, type Settings } from "./model";

/* Les documents de Socrate, à la charte : couverture (pochette), devis, bon de commande,
   facture, facture d'acompte, avoir, conditions générales. Une page = 794 × 1123 px, soit un A4 exact à 96 ppp :
   l'aperçu à l'écran et l'impression PDF sortent du même dessin. */

export type Variant = "doc" | "commande";
export interface DocProps { b: Bill; client?: BClient; settings: Settings; variant?: Variant; cover?: boolean; cgv?: boolean }

const ARCH = "M0,160 L0,96 A96,96 0 0 1 192,96 L192,160";

/* Petit ornement : filet, arche, filet. */
function Filet() {
  return (
    <div className="blp-filet" aria-hidden="true">
      <i />
      <svg viewBox="0 0 40 22"><path d="M4,21 L4,13 A16,12 0 0 1 36,13 L36,21" fill="none" stroke="currentColor" strokeWidth="0.9" /><circle cx="20" cy="15" r="1.6" fill="currentColor" /></svg>
      <i />
    </div>
  );
}

/* Sceau de signature électronique, tamponné sur le devis. */
function SignSeal({ text }: { text: string }) {
  return (
    <svg className="blp-seal" viewBox="0 0 120 120" aria-hidden="true">
      <defs><path id="blp-seal-c" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" /></defs>
      <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth="1" />
      <circle cx="60" cy="60" r="36" fill="none" stroke="currentColor" strokeWidth="0.6" />
      <text fontSize="9.5" letterSpacing="2.2" fill="currentColor" fontFamily="DM Sans"><textPath href="#blp-seal-c">{text.toUpperCase()} · SOCRATE INSTITUTE ·</textPath></text>
      <path d="M48,62 l8,8 l16,-18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Foot({ s, b, page, of }: { s: Settings; b: Bill; page: number; of: number }) {
  const L = tr(b.lang);
  return (
    <footer className="blp-foot">
      <div>
        <b>{s.name} {s.form}</b>{s.capital && <> · {b.lang === "en" ? "share capital" : "au capital de"} {s.capital}</>} · {s.street}, {s.city} · {s.email}
        <br />
        SIREN {s.siren}{s.siret && <> · SIRET {s.siret}</>} · {s.rcs} · {b.lang === "en" ? "VAT" : "TVA intracommunautaire"} {s.vatNum}
        {s.nda && <> · {b.lang === "en" ? "Training provider no." : "Déclaration d'activité n°"} {s.nda}</>}{s.qualiopi && <> · {b.lang === "en" ? "Qualiopi certified" : "Certifié Qualiopi"}</>}
      </div>
      <span>{isInvoice(b) || b.kind === "avoir" ? "Factur-X · " : ""}{L.page} {page} {L.pages} {of}</span>
    </footer>
  );
}

const qtyText = (l: Line, lang: Bill["lang"]) => {
  let u = (lang === "en" ? tr("en").unitMap[l.unit] : null) ?? l.unit;
  if (l.qty > 1 && /^(jour|demi-journée|participant|heure|session|séance|entretien|day|half day|hour|copy|interview)$/.test(u)) u = u === "copy" ? "copies" : u + "s";
  const n = (x: number) => x.toLocaleString(lang === "en" ? "en-GB" : "fr-FR", { maximumFractionDigits: 2 });
  return `${n(l.qty)}${u ? " " + u : ""}${l.mult && l.mult !== 1 ? ` × ${n(l.mult)}` : ""}`;
};

/* ---------- Couverture : la pochette ---------- */
function Cover({ b, client, settings: s, variant, page, of }: DocProps & { page: number; of: number }) {
  const words = (b.title || docLabel(b, variant)).split(/\s*[·|]\s*/)[0];
  return (
    <section className="blp blp-cover">
      <div className="blp-cover-arch">
        <svg className="blp-cover-line" viewBox="0 0 192 160" preserveAspectRatio="none" aria-hidden="true"><path d={ARCH} fill="none" stroke="currentColor" strokeWidth="0.35" vectorEffect="non-scaling-stroke" /></svg>
        <span className="blp-cover-kind">{docLabel(b, variant)} · {b.num.startsWith("PROV-") ? tr(b.lang).draft : b.num}</span>
        <h1 className="blp-cover-title"><span className="L">{words.charAt(0)}</span>{words.slice(1)}</h1>
        {b.title.includes("·") && <span className="blp-cover-sub">{b.title.split("·").slice(1).join("·").trim()}</span>}
        <span className="blp-cover-rule" />
        <span className="blp-cover-client">{client?.name ?? ""}</span>
        <span className="blp-cover-date">{fDate(b.date, b.lang)}</span>
        <div className="blp-cover-mark"><Head size={46} /><Wordmark width={190} /></div>
      </div>
      <footer className="blp-cover-foot"><span>{s.name} · {s.street}, {s.city}</span><span>{s.web}</span><span>{page} / {of}</span></footer>
    </section>
  );
}

/* ---------- Conditions générales ---------- */
function Cgv({ b, settings: s, page, of }: DocProps & { page: number; of: number }) {
  const L = tr(b.lang);
  return (
    <section className="blp blp-cgv">
      <header className="blp-head small"><Wordmark width={110} /><span className="blp-eyebrow">{L.cgvTitle}</span></header>
      <Filet />
      <div className="blp-cgv-cols">
        {CGV[b.lang ?? "fr"].map(([t, x], i) => (
          <article key={t}><h4><span>{i + 1}</span>{t}</h4><p>{x}</p></article>
        ))}
      </div>
      <p className="blp-cgv-accept">{b.lang === "en" ? "The Client acknowledges having read and accepted these general terms of sale and service." : "Le Client reconnaît avoir pris connaissance et accepté les présentes conditions générales de vente et d'intervention."}</p>
      <Foot s={s} b={b} page={page} of={of} />
    </section>
  );
}

/* ---------- La pièce elle-même ---------- */
export function Sheet({ b, client, settings: s, variant = "doc", page = 1, of = 1, fluid }: DocProps & { page?: number; of?: number; fluid?: boolean }) {
  const L = tr(b.lang); const t = totals(b); const neg = b.kind === "avoir" ? -1 : 1;
  const po = variant === "commande";
  const draft = b.state === "brouillon" || b.num.startsWith("PROV-");
  const items = b.lines;
  const hasDisc = items.some((l) => l.discount);
  const hasVatCol = po || t.vat.length > 1 || items.some((l) => l.vat === 0);
  const cols = 5 + (hasDisc ? 1 : 0) + (hasVatCol ? 1 : 0);
  let n = 0;
  const paidStamp = isInvoice(b) && !draft && t.ttc > 0 && t.rest <= 0.005;
  const contact = b.contact ?? client?.contacts[0];
  const kindLabel = docLabel(b, variant);
  return (
    <section className={"blp blp-main" + (fluid ? " blp-fluid" : "")}>
      {draft && <div className="blp-water" aria-hidden="true">{L.draft}</div>}
      <header className="blp-head">
        <div className="blp-brand"><Wordmark width={148} /><span>{b.lang === "en" ? "Training & advisory for luxury Houses" : "Formation et conseil pour les Maisons de luxe"}</span></div>
        <div className="blp-kind">
          <span className="blp-eyebrow">{s.name}</span>
          <h1><span className="L">{kindLabel.charAt(0)}</span>{kindLabel.slice(1)}</h1>
          <b>{po ? `${L.poNum} ${b.order || "…………………"}` : draft ? L.draft : `N° ${b.num}`}</b>
        </div>
      </header>
      <Filet />
      <div className="blp-parties">
        <div>
          <span className="blp-lbl">{L.from}</span>
          <b>{s.name.toUpperCase()} {s.form}</b>
          <span>{s.street}</span><span>{s.city}</span><span>{s.email}</span>
        </div>
        <div className="blp-to">
          <span className="blp-lbl">{L.to}</span>
          <b>{client?.name ?? b.client}</b>
          {client?.group && client.group !== client.name && <span>{client.group}</span>}
          {(b.address || client?.address) && <span className="blp-pre">{b.address || client?.address}</span>}
          {!b.address && !client?.address && client?.city && <span>{client.city}</span>}
          {contact && <span>{b.lang === "en" ? "Attn." : "À l'attention de"} {contact.name}{contact.role ? `, ${contact.role}` : ""}</span>}
        </div>
      </div>
      <dl className="blp-meta">
        <div><dt>{L.issued}</dt><dd>{fDate(b.date, b.lang)}</dd></div>
        {b.kind === "devis" && !po && <div><dt>{L.valid}</dt><dd>{fDate(validUntil(b), b.lang)}</dd></div>}
        {(isInvoice(b)) && <div><dt>{L.due}</dt><dd>{b.due ? fDate(b.due, b.lang) : "—"}</dd></div>}
        {po && <div><dt>{L.poRef}</dt><dd>{b.lang === "en" ? "Quote" : "Devis"} {b.num}</dd></div>}
        {b.from && !po && <div><dt>{L.ref}</dt><dd>{b.kind === "avoir" ? L.credit(b.from) : L.fromQuote(b.from)}</dd></div>}
        {b.order && !po && <div><dt>{L.po}</dt><dd>{b.order}</dd></div>}
      </dl>
      <div className="blp-object">
        <span className="blp-lbl">{L.object}</span>
        <h2>{b.title || "—"}</h2>
        {b.notes && <p className="blp-pre">{b.notes}</p>}
      </div>
      <table className="blp-lines">
        <thead>
          <tr>
            <th className="blp-n">{po ? "Lot" : "N°"}</th><th>{L.designation}</th><th>{L.qty}</th><th>{L.pu}</th>
            {hasDisc && <th>{L.disc}</th>}{hasVatCol && <th>{L.vat}</th>}<th>{L.amount}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((l, i) => {
            const k = l.id ?? String(i);
            if (l.type === "section") return <tr key={k} className="blp-r-sec"><td colSpan={cols}><span>{l.label}</span></td></tr>;
            if (l.type === "note") return <tr key={k} className="blp-r-note"><td /><td colSpan={cols - 1} className="blp-pre">{l.label}</td></tr>;
            if (l.type === "subtotal") return <tr key={k} className="blp-r-sub"><td /><td colSpan={cols - 2}>{l.label || L.subtotal}</td><td>{money(neg * subtotalAt(items, i), b.lang)}</td></tr>;
            n++;
            const off = !counts(l);
            return (
              <tr key={k} className={(l.optional ? "blp-r-opt" : "") + (off ? " blp-r-off" : "")}>
                <td className="blp-n">{n}</td>
                <td>
                  <b>{l.label}</b>
                  {l.optional && <em className="blp-opt">{L.option}{off ? " · " + L.optionNot : ""}</em>}
                  {l.detail && <small className="blp-pre">{l.detail}</small>}
                </td>
                <td>{qtyText(l, b.lang)}</td>
                <td>{money(l.price, b.lang)}</td>
                {hasDisc && <td>{l.discount ? `−${l.discount} %` : ""}</td>}
                {hasVatCol && <td>{(l.vat ?? 20) ? `${l.vat ?? 20} %` : L.exo}</td>}
                <td>{money(neg * lineHT(l), b.lang)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="blp-bottom">
        <div className="blp-cond">
          {b.kind === "devis" && (b.deposit || b.schedule?.length) ? (
            <div className="blp-box">
              <span className="blp-lbl">{b.schedule?.length ? L.schedule : L.depositAsk}</span>
              {!!b.deposit && <div className="blp-row2"><span>{L.depositAsk} · {b.deposit} %</span><b>{money(t.ttc * b.deposit / 100, b.lang)} TTC</b></div>}
              {b.schedule?.map((x, i) => <div key={i} className="blp-row2"><span>{x.label}{x.when ? ` · ${x.when}` : ""} · {x.pct} %</span><b>{money(t.ttc * x.pct / 100, b.lang)}</b></div>)}
            </div>
          ) : null}
          <div className="blp-mentions">
            <span className="blp-lbl">{L.conditions}</span>
            {b.kind === "devis" && <p>{L.validity(b.validity ?? s.validity)}</p>}
            {b.kind !== "avoir" && <p>{b.termsText || L.payTerms(b.terms ?? s.terms)}</p>}
            {isInvoice(b) && <p>{L.late(s.ecbRate)}</p>}
            {t.exempt && <p>{L.exoText}</p>}
            {b.excluded && b.kind === "devis" && <p>{L.excluded}</p>}
          </div>
          {(isInvoice(b) || po) && (
            <div className="blp-box blp-bank">
              <span className="blp-lbl">{L.bankTitle}</span>
              {s.iban ? (<>
                {s.bank && <div className="blp-row2"><span>{L.bank}</span><b>{s.bank}</b></div>}
                <div className="blp-row2"><span>IBAN</span><b>{s.iban}</b></div>
                <div className="blp-row2"><span>BIC</span><b>{s.bic}</b></div>
                <div className="blp-row2"><span>{b.lang === "en" ? "Reference" : "Libellé"}</span><b>{b.num.startsWith("PROV-") ? "—" : b.num}</b></div>
              </>) : <p className="muted">{b.lang === "en" ? "Bank details to be set in the billing settings." : "Coordonnées bancaires à renseigner dans les réglages."}</p>}
            </div>
          )}
        </div>
        <div className="blp-totals">
          {(t.gDisc > 0.004) && <div><span>{L.grossHT}</span><b>{money(neg * t.gross, b.lang)}</b></div>}
          {(t.gDisc > 0.004) && <div><span>{L.gDisc}{b.globalDiscount ? ` · ${b.globalDiscount} %` : ""}</span><b>−{money(t.gDisc, b.lang)}</b></div>}
          <div><span>{L.netHT}</span><b>{money(neg * t.ht, b.lang)}</b></div>
          {t.vat.map((v) => <div key={v.rate}><span>{v.rate ? `${L.vatOf} ${v.rate} %` : `${L.vatOf} · ${L.exo}`}{t.vat.length > 1 ? ` (${money(neg * v.base, b.lang)})` : ""}</span><b>{money(neg * v.amount, b.lang)}</b></div>)}
          <div className="blp-big"><span>{L.ttc}</span><b>{money(neg * t.ttc, b.lang)}</b></div>
          {isInvoice(b) && t.paid > 0 && <div><span>{L.paid}</span><b>−{money(t.paid, b.lang)}</b></div>}
          {isInvoice(b) && t.paid > 0 && <div className="blp-rest"><span>{L.rest}</span><b>{money(Math.max(0, t.rest), b.lang)}</b></div>}
        </div>
      </div>
      {(b.kind === "devis" || po) && (
        <div className="blp-sign">
          <div>
            <span className="blp-lbl">{po ? L.poStamp : `${L.accept} · ${client?.name ?? ""}`}</span>
            <div className="blp-sign-box">
              {b.signature && !po ? (<>
                {b.signature.img && <img src={b.signature.img} alt="" />}
                <SignSeal text={L.stampSigned} />
                <small>{b.signature.name}{b.signature.role ? `, ${b.signature.role}` : ""} · {fDate(b.signature.at, b.lang)}</small>
              </>) : <small>{po ? `${L.poDone} …………………… · ${b.lang === "en" ? "Name" : "Nom"} ……………………` : L.acceptLine}</small>}
            </div>
          </div>
          <div>
            <span className="blp-lbl">{L.forSocrate}</span>
            <div className="blp-sign-box blp-socrate"><Head size={30} /><small>{s.signatory}</small></div>
          </div>
        </div>
      )}
      {paidStamp && <div className="blp-stamp" aria-hidden="true">{L.acquitted}</div>}
      {b.kind === "avoir" && <div className="blp-stamp blp-soft" aria-hidden="true">{L.avoir}</div>}
      <Foot s={s} b={b} page={page} of={of} />
    </section>
  );
}

/* Toutes les pages d'une pièce, dans l'ordre : couverture, pièce, conditions générales. */
export function DocPages(p: DocProps) {
  const cover = p.cover ?? p.b.cover ?? false;
  const cgv = (p.cgv ?? p.b.cgv ?? false) && (p.b.kind === "devis" || p.variant === "commande");
  const of = 1 + (cover ? 1 : 0) + (cgv ? 1 : 0);
  let i = 0;
  return (
    <>
      {cover && <Cover {...p} page={++i} of={of} />}
      <Sheet {...p} page={++i} of={of} />
      {cgv && <Cgv {...p} page={++i} of={of} />}
    </>
  );
}

/* Aperçu : les pages A4 réduites à la largeur disponible, sans rien redessiner. */
export function A4({ children, max = 1 }: { children: ReactNode; max?: number }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0.6);
  const [h, setH] = useState(800);
  useLayoutEffect(() => {
    const o = outer.current!, i = inner.current!;
    const fit = () => { const s = Math.min(max, o.clientWidth / 794); setK(s); setH(i.scrollHeight * s); };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(o); ro.observe(i);
    return () => ro.disconnect();
  }, [max]);
  return (
    <div className="bl-a4" ref={outer} style={{ height: h }}>
      <div className="bl-a4-in" ref={inner} style={{ transform: `scale(${k})` }}>{children}</div>
    </div>
  );
}

/* Impression : les pages sont rendues à part, à la racine du document, puis window.print().
   « Enregistrer au format PDF » dans la boîte d'impression donne le PDF, au format A4 exact. */
export function printDocs(node: ReactNode, title?: string) {
  const host = document.createElement("div");
  host.className = "bl-print";
  document.body.appendChild(host);
  const root = createRoot(host);
  root.render(<Fragment>{node}</Fragment>);
  document.body.classList.add("bl-printing");
  const prev = document.title;
  if (title) document.title = title;
  const done = () => {
    document.body.classList.remove("bl-printing");
    document.title = prev;
    setTimeout(() => { root.unmount(); host.remove(); }, 50);
    removeEventListener("afterprint", done);
  };
  addEventListener("afterprint", done);
  const go = () => requestAnimationFrame(() => requestAnimationFrame(() => window.print()));
  (document.fonts?.ready ?? Promise.resolve()).then(() => setTimeout(go, 120));
}

/* Petit hook utilitaire : vrai une fois monté (évite un saut d'échelle au premier rendu). */
export function useMounted() { const [m, setM] = useState(false); useEffect(() => setM(true), []); return m; }
