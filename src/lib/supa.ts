import { createClient } from "@supabase/supabase-js";

/* La base protégée de Socrate. Ces deux valeurs sont publiques par conception :
   sans compte invité, la base ne renvoie rien (règles d'accès ligne par ligne). */
export const supa = createClient(
  "https://sdeaihcpcqbqxrrbrxmx.supabase.co",
  "sb_publishable_olhdPQocw_8ZQSwydBwEBg_Xihwmb3Q",
  { auth: { persistSession: true, storageKey: "socrate-session" } },
);
