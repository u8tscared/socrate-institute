import { motion, AnimatePresence } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { Balance, Book, CalendarArch, Column, Laurel, Quill } from "./Illus";
import { MaisonMark, Wordmark } from "./Brand";
import type { Doc, DocKind, Maison } from "../lib/data";
import { useStore } from "../lib/store";

export const ease = [0.22, 1, 0.36, 1] as const;

/* Apparition standard : monte en fondu, une seule fois. */
export function Reveal({ children, delay = 0, y = 26, className }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 1, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

/* Filet fin qui se dessine de gauche à droite. */
export const Rule = ({ delay = 0.2 }: { delay?: number }) => (
  <motion.span className="rule" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, delay, ease }} />
);

export function Button({ children, onClick, variant = "solid", type = "button", disabled, icon }: {
  children: ReactNode; onClick?: () => void; variant?: "solid" | "ghost" | "latte"; type?: "button" | "submit"; disabled?: boolean; icon?: ReactNode;
}) {
  return (
    <motion.button whileTap={{ scale: 0.97 }} className={"btn " + variant} type={type} onClick={onClick} disabled={disabled}>
      <span>{children}</span>
      {icon}
    </motion.button>
  );
}

export function Field({ label, value, onChange, type = "text", autoFocus, id }: {
  label: string; value: string; onChange: (v: string) => void; type?: string; autoFocus?: boolean; id: string;
}) {
  return (
    <div className="field">
      <input id={id} type={type} placeholder=" " value={value} onChange={(e) => onChange(e.target.value)} autoFocus={autoFocus} autoComplete="off" />
      <label htmlFor={id}>{label}</label>
    </div>
  );
}

export const Avatar = ({ first, last, dark }: { first: string; last?: string; dark?: boolean }) => (
  <span className={"avatar" + (dark ? " dark" : "")}>{(first[0] || "") + (last?.[0] || "")}</span>
);

export const Tag = ({ tone = "neutral", children }: { tone?: "ok" | "wait" | "neutral" | "latte" | "dark"; children: ReactNode }) => (
  <span className={"tag " + tone}>{children}</span>
);

export function Toast() {
  const { toast } = useStore();
  return (
    <div className="toast-wrap" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div className="toast" initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: 0.6, ease }}>
            <span className="toast-dot" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Modal({ open, onClose, children, label }: { open: boolean; onClose: () => void; children: ReactNode; label: string }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="modal-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={label}
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.7, ease }}
            onClick={(e) => e.stopPropagation()}
          >
            <button type="button" className="modal-x" aria-label="Fermer" onClick={onClose}>×</button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------- Couverture de document ----------
   Chaque PDF a sa couverture dessinée : la fenêtre en arche porte l'illustration du type de document,
   la signature de la Maison est en pied. C'est ce qu'on voit dans la plateforme et en tête des PDF générés. */

const KIND: Record<DocKind, { label: string; Ill: (p: any) => any }> = {
  devis: { label: "Proposition", Ill: Quill },
  convention: { label: "Convention", Ill: Column },
  facture: { label: "Facture", Ill: Balance },
  fiche: { label: "Fiche mémo", Ill: Book },
  certificat: { label: "Certificat", Ill: Laurel },
  programme: { label: "Programme", Ill: CalendarArch },
};

export function DocCover({ doc, maison, onClick, small }: { doc: Doc; maison: Maison; onClick?: () => void; small?: boolean }) {
  const k = KIND[doc.kind];
  return (
    <motion.button
      type="button"
      className={"cover" + (small ? " small" : "")}
      onClick={onClick}
      whileHover={{ y: -8, rotate: -0.6 }}
      transition={{ duration: 0.5, ease }}
      aria-label={`${k.label} : ${doc.title}`}
    >
      <span className="cover-page">
        <span className="cover-top">
          <Wordmark width={small ? 62 : 74} />
          <span className="cover-kind">{k.label}</span>
        </span>
        <span className="cover-arch">
          <k.Ill play={false} stroke={small ? 1.8 : 1.5} />
        </span>
        <span className="cover-title">{doc.title}</span>
        <span className="cover-ref">{doc.ref}</span>
        <span className="cover-foot">
          <span className="cover-x">pour</span>
          <MaisonMark maison={maison} size="sm" />
        </span>
      </span>
    </motion.button>
  );
}

/* Glissière de navigation : un trait se déplace sous l'onglet actif. */
export function Tabs<T extends string>({ value, items, onChange, layoutId }: { value: T; items: { id: T; label: string }[]; onChange: (v: T) => void; layoutId: string }) {
  return (
    <div className="tabs" role="tablist">
      {items.map((it) => (
        <button key={it.id} role="tab" aria-selected={value === it.id} className="tab" onClick={() => onChange(it.id)}>
          {value === it.id && <motion.span layoutId={layoutId} className="tab-pill" transition={{ duration: 0.55, ease }} />}
          <span>{it.label}</span>
        </button>
      ))}
    </div>
  );
}
