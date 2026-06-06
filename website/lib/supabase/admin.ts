import { createClient } from "@supabase/supabase-js";

/**
 * Server-side admin client. Uses the service role key — bypasses RLS.
 * Only call from API routes, server actions, or server components.
 * NEVER import this in a 'use client' component.
 */
export function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      "Missing Supabase env vars. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
    );
  }

  return createClient(url, serviceKey, {
    auth: { persistSession: false },
  });
}

/**
 * Returns the current count of founding members and remaining spots.
 * Falls back gracefully if Supabase env isn't configured.
 */
export async function getFoundingMemberCount(): Promise<{
  count: number;
  remaining: number;
  limit: number;
}> {
  const limit = parseInt(
    process.env.NEXT_PUBLIC_FOUNDING_MEMBER_LIMIT || "50",
    10
  );

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return { count: 0, remaining: limit, limit };
  }

  try {
    const supabase = getSupabaseAdmin();
    const { count } = await supabase
      .from("waitlist")
      .select("*", { count: "exact", head: true })
      .eq("founding_member", true);

    const actual = count || 0;
    return {
      count: actual,
      remaining: Math.max(0, limit - actual),
      limit,
    };
  } catch (err) {
    console.error("[getFoundingMemberCount]", err);
    return { count: 0, remaining: limit, limit };
  }
}
