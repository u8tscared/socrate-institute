import { useStore } from "../lib/store";
import type { Maison } from "../lib/data";

const base = import.meta.env.BASE_URL;
/* Adresse absolue : une url() dans une variable CSS se résout depuis la feuille de style, pas depuis la page. */
const asset = (f: string) => { try { return new URL(base + f, document.baseURI).href; } catch { return base + f; } };

/* Le wordmark officiel, teinté par la couleur du texte (masque CSS sur le PNG de la charte). */
export function Wordmark({ width = 132, className = "" }: { width?: number; className?: string }) {
  return (
    <span
      className={"wordmark " + className}
      role="img"
      aria-label="Socrate institute"
      style={{ width, ["--src" as any]: `url(${asset("brand/wordmark.png")})` }}
    />
  );
}

/* La tête de Socrate de la charte, teintée elle aussi. */
export function Head({ size = 48, className = "" }: { size?: number; className?: string }) {
  return <span className={"headmark " + className} aria-hidden="true" style={{ width: size, height: size * 1.35, ["--src" as any]: `url(${asset("brand/tete.png")})` }} />;
}

/* Le sceau : texte circulaire qui tourne lentement autour de la tête. */
export function Seal({ size = 150, text = "SOCRATE INSTITUTE · KNOWLEDGE IS POWER · ", spin = true }: { size?: number; text?: string; spin?: boolean }) {
  const id = "c" + size + text.length;
  return (
    <span className="seal" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 200 200" className={spin ? "spin" : ""}>
        <defs>
          <path id={id} d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <text fontSize="15" letterSpacing="3.4" fill="currentColor" fontFamily="DM Sans">
          <textPath href={"#" + id}>{text}</textPath>
        </text>
      </svg>
      <Head size={size * 0.3} />
    </span>
  );
}

/* La signature d'une Maison : son logo importé, sinon son nom composé en capitales espacées.
   Jamais de reproduction de logo : la Maison téléverse le sien dans ses réglages. */
export function MaisonMark({ maison, size = "md" }: { maison: Maison; size?: "sm" | "md" | "lg" }) {
  const { logos } = useStore();
  const url = logos[maison.id];
  if (url) return <img className={"maison-logo " + size} src={url} alt={maison.name} />;
  return <span className={"maison-mark " + size}>{maison.name.replace(/^Maison /, "").toUpperCase()}</span>;
}

/* Lettrine Pinyon Script de la charte : première lettre d'un titre. */
export function Lettrine({ children }: { children: string }) {
  return (
    <>
      <span className="L">{children.charAt(0)}</span>
      {children.slice(1)}
    </>
  );
}
