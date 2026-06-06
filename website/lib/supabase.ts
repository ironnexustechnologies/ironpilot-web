// Marketing site Supabase admin client.
// Only used by API routes (waitlist, future email/payment endpoints).
// The mobile app has its own client at ironpilot-mobile/src/lib/supabase.ts.
export { getSupabaseAdmin, getFoundingMemberCount } from "./supabase/admin";
