import type { ReactNode } from "react";
import { Lettrine } from "../components/Brand";
import { Cartouche, Filet, Picto, type PictoName } from "../design";

/* Petits éléments communs de l'espace Maison « salon privé ». */

export function MHead({ eyebrow, title, children, picto }: { eyebrow: string; title: string; children?: ReactNode; picto?: PictoName }) {
  return (
    <header className="m3-head">
      <div className="m3-head-row">
        <div>
          <Cartouche>{eyebrow}</Cartouche>
          <h1>{picto && <Picto name={picto} size={40} draw className="m3-head-p" />}<Lettrine>{title}</Lettrine></h1>
        </div>
        {children && <div className="page-actions">{children}</div>}
      </div>
      <Filet kind="losange" />
    </header>
  );
}

export function Panel({ title, children, className, action, picto }: { title?: string; children: ReactNode; className?: string; action?: ReactNode; picto?: PictoName }) {
  return (
    <section className={"m3-panel " + (className ?? "")}>
      {title && <div className="m3-panel-h">{picto && <Picto name={picto} size={22} />}<h3>{title}</h3>{action && <span className="m3-panel-a">{action}</span>}</div>}
      {children}
    </section>
  );
}

export const Btn = ({ children, onClick, tone = "solid", picto, disabled, type = "button" }: { children: ReactNode; onClick?: () => void; tone?: "solid" | "ghost" | "latte"; picto?: PictoName; disabled?: boolean; type?: "button" | "submit" }) => (
  <button type={type} className={"btn small " + tone} onClick={onClick} disabled={disabled}>
    <span>{children}</span>{picto && <Picto name={picto} size={16} flat />}
  </button>
);

export function printHtml(title: string, body: string) {
  const w = window.open("", "_blank");
  if (!w) return false;
  w.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${title}</title>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@200;300;400;500&family=Pinyon+Script&display=swap" rel="stylesheet">
<style>body{font:14px/1.55 "DM Sans",Arial,sans-serif;color:#252525;background:#F9F8F0;margin:0;padding:48px}h1,h2{font-weight:300;letter-spacing:-.02em}
.L{font-family:"Pinyon Script",cursive;font-size:1.5em}table{width:100%;border-collapse:collapse}td,th{padding:8px 6px;border-bottom:1px solid rgba(37,37,37,.14);text-align:left}
th{font-size:11px;letter-spacing:.14em;text-transform:uppercase;font-weight:500}.r{text-align:right}.box{border:1px solid rgba(37,37,37,.22);padding:4px}.box>div{border:1px solid rgba(37,37,37,.12);padding:28px}
.tag{display:inline-block;padding:3px 10px;border-radius:99px;background:#DCBFAA;font-size:11px}@media print{body{padding:0;background:#fff}}</style></head><body>${body}
<script>setTimeout(()=>print(),600)</script></body></html>`);
  w.document.close();
  return true;
}
