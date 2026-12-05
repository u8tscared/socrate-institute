import type { Bill } from "../lib/office";
import type { BClient, Settings } from "./model";

/* Une seule interface pour la facturation : la démo (état local partagé entre les espaces)
   et l'espace réel (base Supabase protégée) l'implémentent chacune. Le module n'en connaît pas d'autre. */
export interface Template { id: string; name: string; payload: Partial<Bill> }

export interface BillingSource {
  mode: "demo" | "real";
  today: string;
  who: string;                 // qui agit (pour l'historique)
  loading?: boolean;
  error?: string | null;
  bills: Bill[];
  clients: BClient[];
  templates: Template[];
  settings: Settings;
  create(b: Omit<Bill, "id">): Promise<string | null>;
  update(id: string, patch: Partial<Bill>): Promise<boolean>;
  remove?(id: string): Promise<boolean>;
  saveTemplate(name: string, payload: Partial<Bill>): Promise<void>;
  deleteTemplate(id: string): Promise<void>;
  saveSettings(s: Settings): Promise<void>;
  log(text: string, href?: string, space?: "admin" | "maison"): void;
  notify(text: string): void;
  reload?(): void;
}
