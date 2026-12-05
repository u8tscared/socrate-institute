import { createClient } from "@supabase/supabase-js";

/* La base protégée de Socrate. Ces deux valeurs sont publiques par conception :
   sans compte invité, la base ne renvoie rien (règles d'accès ligne par ligne). */
export const SUPA_URL = "https://sdeaihcpcqbqxrrbrxmx.supabase.co";
export const SUPA_KEY = "sb_publishable_olhdPQocw_8ZQSwydBwEBg_Xihwmb3Q";
export const supa = createClient(SUPA_URL, SUPA_KEY, { auth: { persistSession: true, storageKey: "socrate-session" } });

/* Toutes les tables que l'espace #cabinet lit à l'ouverture. */
export const CABINET_TABLES = [
  "clients", "groups", "projects", "bills", "freelancers", "papers", "contacts", "notes", "sessions", "staff_emails", "calendar_feeds",
  "team_members", "team_tasks", "team_planning", "team_notes", "qualiopi_items", "qualiopi_steps", "project_checks", "cabinet_settings",
  "missions", "freelancer_invoices",
] as const;
export type CabinetTable = (typeof CABINET_TABLES)[number];

/* Écritures : renvoient true si la base a accepté. */
export async function upd(table: CabinetTable, match: Record<string, unknown>, values: Record<string, unknown>) {
  let q = supa.from(table).update(values);
  for (const [k, v] of Object.entries(match)) q = q.eq(k, v as never);
  const { error } = await q;
  return !error;
}
export async function ins(table: CabinetTable, values: Record<string, unknown> | Record<string, unknown>[]) {
  const { data, error } = await supa.from(table).insert(values as never).select();
  return error ? null : ((data ?? []) as Record<string, any>[]);
}
export async function del(table: CabinetTable, match: Record<string, unknown>) {
  let q = supa.from(table).delete();
  for (const [k, v] of Object.entries(match)) q = q.eq(k, v as never);
  const { error } = await q;
  return !error;
}
