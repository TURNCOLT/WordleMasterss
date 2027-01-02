import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = ["https://zcvowabntevgmbioatra.", "supabase.co"].join("");
const SUPABASE_KEY = "sb_publishable_h2hz1j7FhEniHdaDEg8Ezg_SSo3dXUh";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export function createAuthedSupabase(token) {
  return createClient(SUPABASE_URL, SUPABASE_KEY, {
    global: token ? { headers: { Authorization: `Bearer ${token}` } } : {},
  });
}
