/* Le fil temps réel de la salle.
   Deux voies ouvertes en même temps, sans configuration :
   1. Supabase Realtime (broadcast + presence) sur le canal « live-<code> » : d'un appareil à l'autre ;
   2. BroadcastChannel : entre onglets d'un même appareil, et en secours si Supabase est injoignable.
   Chaque message porte un identifiant : celui qui arrive par les deux voies n'est lu qu'une fois.
   Rien n'est écrit en base : le canal ne transporte que des données de démonstration. */

import type { RealtimeChannel } from "@supabase/supabase-js";
import { supa } from "../lib/supa";
import { uid, type LiveMsg } from "./protocol";

export type LinkMode = "connexion" | "realtime" | "local";

type Envelope = { mid: string; from: string; msg: LiveMsg };

export class LiveLink {
  mode: LinkMode = "connexion";
  private bc: BroadcastChannel | null = null;
  private ch: RealtimeChannel | null = null;
  private seen = new Set<string>();
  private order: string[] = [];
  private closed = false;
  private fallbackTimer: number | undefined;
  private online = new Set<string>();

  constructor(
    readonly code: string,
    readonly self: { pid: string; role: "host" | "guest"; name?: string },
    private on: { msg: (m: LiveMsg) => void; mode?: (m: LinkMode) => void; presence?: (keys: string[]) => void },
  ) {
    if (typeof BroadcastChannel !== "undefined") {
      this.bc = new BroadcastChannel("socrate-live-" + code);
      this.bc.onmessage = (e) => this.deliver(e.data as Envelope);
    }
    try {
      const ch = supa.channel("live-" + code, { config: { broadcast: { self: false, ack: false }, presence: { key: self.pid } } });
      ch.on("broadcast", { event: "live" }, ({ payload }) => this.deliver(payload as Envelope));
      ch.on("presence", { event: "sync" }, () => {
        this.online = new Set(Object.keys(ch.presenceState()));
        this.on.presence?.([...this.online]);
      });
      ch.subscribe((status) => {
        if (this.closed) return;
        if (status === "SUBSCRIBED") {
          this.setMode("realtime");
          ch.track({ role: self.role, name: self.name ?? "", at: Date.now() }).catch(() => {});
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
          this.setMode("local");
        }
      });
      this.ch = ch;
    } catch {
      this.setMode("local");
    }
    // Sans réponse de Supabase en quelques secondes : on bascule sur la voie locale (Supabase
    // continue d'essayer en arrière-plan et reprend la main dès qu'il répond).
    this.fallbackTimer = window.setTimeout(() => { if (this.mode === "connexion") this.setMode("local"); }, 3500);
  }

  private setMode(m: LinkMode) {
    if (this.mode === m) return;
    this.mode = m;
    this.on.mode?.(m);
  }

  private deliver(env: Envelope | undefined) {
    if (!env || !env.mid || env.from === this.self.pid || this.seen.has(env.mid)) return;
    this.seen.add(env.mid);
    this.order.push(env.mid);
    if (this.order.length > 400) this.seen.delete(this.order.shift() as string);
    this.on.msg(env.msg);
  }

  send(msg: LiveMsg) {
    if (this.closed) return;
    const env: Envelope = { mid: uid(), from: this.self.pid, msg };
    try { this.bc?.postMessage(env); } catch {}
    if (this.ch && this.mode === "realtime") this.ch.send({ type: "broadcast", event: "live", payload: env }).catch(() => {});
  }

  /* Téléphones présents d'après Supabase Presence (vide en mode local : la salle compte alors
     sur les signes de vie « hello » envoyés toutes les quelques secondes). */
  presence() { return [...this.online]; }

  close() {
    this.closed = true;
    clearTimeout(this.fallbackTimer);
    try { this.bc?.close(); } catch {}
    if (this.ch) { const ch = this.ch; ch.untrack().catch(() => {}); supa.removeChannel(ch).catch(() => {}); }
  }
}

export const MODE_LABEL: Record<LinkMode, string> = {
  connexion: "Connexion…",
  realtime: "En direct · tous appareils",
  local: "En direct · cet appareil",
};
