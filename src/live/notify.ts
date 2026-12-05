/* Prévenir le téléphone : notification système (via le service worker quand il existe),
   vibration courte et un son discret (deux notes douces, synthétisées : aucun fichier). */

let reg: Promise<ServiceWorkerRegistration | null> | null = null;

/* sw.js est servi à côté de index.html : chemin relatif, valable à la racine comme sous
   /socrate-institute/ sur GitHub Pages. Le service worker exige https (ou localhost). */
export function registerSW() {
  if (reg) return reg;
  reg = (async () => {
    if (!("serviceWorker" in navigator) || !isSecureContext) return null;
    try {
      const r = await navigator.serviceWorker.register(import.meta.env.BASE_URL + "sw.js");
      return r;
    } catch {
      return null;
    }
  })();
  return reg;
}

export type Perm = NotificationPermission | "unsupported";
export const permission = (): Perm => (typeof Notification === "undefined" ? "unsupported" : Notification.permission);

export async function askPermission(): Promise<Perm> {
  if (typeof Notification === "undefined") return "unsupported";
  if (Notification.permission !== "default") return Notification.permission;
  try { return await Notification.requestPermission(); } catch { return Notification.permission; }
}

export async function systemNotify(title: string, body: string, url: string, tag: string) {
  if (permission() !== "granted") return false;
  const opts: NotificationOptions & { renotify?: boolean; vibrate?: number[] } = {
    body, tag, renotify: true, icon: "icons/icon-192.png", badge: "icons/badge-96.png", data: { url }, vibrate: [90, 50, 90],
  };
  try {
    const r = await registerSW();
    if (r) { await r.showNotification(title, opts); return true; }
  } catch {}
  try { new Notification(title, opts); return true; } catch { return false; }
}

export const buzz = (p: number[] = [90, 50, 90]) => { try { navigator.vibrate?.(p); } catch {} };

let ctx: AudioContext | null = null;
/* Les navigateurs n'autorisent le son qu'après un geste : on l'arme au moment où l'on rejoint. */
export function unlockAudio() {
  try {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return;
    ctx = ctx ?? new AC();
    if (ctx.state === "suspended") ctx.resume();
  } catch {}
}
export function chime() {
  if (!ctx) return;
  try {
    const t = ctx.currentTime;
    [[784, 0], [1175, 0.14]].forEach(([f, d]) => {
      const o = ctx!.createOscillator(), g = ctx!.createGain();
      o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.exponentialRampToValueAtTime(0.07, t + d + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.7);
      o.connect(g).connect(ctx!.destination);
      o.start(t + d); o.stop(t + d + 0.75);
    });
  } catch {}
}

export const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
export const isStandalone = () => matchMedia("(display-mode: standalone)").matches || (navigator as any).standalone === true;
