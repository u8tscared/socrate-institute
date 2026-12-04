import { motion } from "motion/react";
import type { ReactNode } from "react";
import { Wordmark } from "./Brand";
import { Glyph } from "./Illus";
import { Avatar, ease } from "./UI";
import { go } from "../lib/router";

export interface NavItem { id: string; label: string; icon: keyof typeof Glyph; badge?: number }

/* Le cadre des espaces Maison et Socrate : barre latérale claire, contenu aéré. */
export function Shell({ space, tab, nav, user, children, top }: {
  space: string; tab: string; nav: NavItem[]; user: { first: string; last?: string; line: string }; children: ReactNode; top?: ReactNode;
}) {
  return (
    <div className="shell">
      <aside className="side">
        <a href="#" className="side-brand" aria-label="Retour au sommaire de la démo"><Wordmark width={118} /></a>
        {top}
        <nav className="side-nav" aria-label="Navigation">
          {nav.map((n) => {
            const Icon = Glyph[n.icon];
            const on = tab === n.id;
            return (
              <a key={n.id} href={"#" + space + (n.id ? "-" + n.id : "")} className={"side-link" + (on ? " on" : "")} aria-current={on ? "page" : undefined}>
                {on && <motion.span layoutId={"side-" + space} className="side-pill" transition={{ duration: 0.6, ease }} />}
                <Icon />
                <span>{n.label}</span>
                {n.badge ? <span className="side-badge">{n.badge}</span> : null}
              </a>
            );
          })}
        </nav>
        <div className="side-user">
          <Avatar first={user.first} last={user.last} />
          <div>
            <b>{user.first} {user.last}</b>
            <span>{user.line}</span>
          </div>
        </div>
      </aside>
      <main className="main">
        <motion.div key={tab} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}>
          {children}
        </motion.div>
      </main>
    </div>
  );
}

export function PageHead({ eyebrow, title, children }: { eyebrow: string; title: ReactNode; children?: ReactNode }) {
  return (
    <header className="page-head">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
      </div>
      {children && <div className="page-actions">{children}</div>}
    </header>
  );
}

export const DemoBar = () => (
  <div className="demobar">
    <span>Démo Socrate · données fictives</span>
    <button type="button" onClick={() => go("")}>Sommaire</button>
  </div>
);
