import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseAdmin } from "@/lib/supabase";
import { sendWelcomeEmail } from "@/lib/resend";

const FOUNDING_MEMBER_LIMIT = parseInt(
  process.env.NEXT_PUBLIC_FOUNDING_MEMBER_LIMIT || "50",
  10
);

const WaitlistSchema = z.object({
  email: z.string().email("Enter a valid email").max(254),
  pilotType: z.enum(["indie", "enterprise"]).default("indie"),
});

export async function POST(req: NextRequest) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }

  const parsed = WaitlistSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message || "Invalid input" },
      { status: 400 }
    );
  }

  const { email, pilotType } = parsed.data;
  const normalizedEmail = email.toLowerCase().trim();

  let supabase;
  try {
    supabase = getSupabaseAdmin();
  } catch (err) {
    console.error("[waitlist] supabase init error", err);
    return NextResponse.json(
      { error: "Server misconfigured. Try again shortly." },
      { status: 500 }
    );
  }

  // Check for existing signup (idempotent — if they sign up twice, return their existing slot)
  const { data: existing } = await supabase
    .from("waitlist")
    .select("id, member_number, founding_member")
    .eq("email", normalizedEmail)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({
      ok: true,
      alreadyMember: true,
      memberNumber: existing.member_number,
      foundingMember: existing.founding_member,
    });
  }

  // Count current founding members to assign status
  const { count: currentCount } = await supabase
    .from("waitlist")
    .select("*", { count: "exact", head: true })
    .eq("founding_member", true);

  const isFoundingMember = (currentCount || 0) < FOUNDING_MEMBER_LIMIT;

  // Get next member_number (max + 1)
  const { data: lastMember } = await supabase
    .from("waitlist")
    .select("member_number")
    .order("member_number", { ascending: false })
    .limit(1)
    .maybeSingle();

  const memberNumber = (lastMember?.member_number || 0) + 1;

  // Insert
  const { error: insertError } = await supabase.from("waitlist").insert({
    email: normalizedEmail,
    pilot_type: pilotType,
    founding_member: isFoundingMember,
    member_number: memberNumber,
  });

  if (insertError) {
    console.error("[waitlist] insert error", insertError);
    return NextResponse.json(
      { error: "Could not save signup. Try again?" },
      { status: 500 }
    );
  }

  // Fire-and-forget welcome email (don't block the response if email is slow/fails)
  sendWelcomeEmail({
    email: normalizedEmail,
    memberNumber,
    isFoundingMember,
  }).catch((err) => console.error("[waitlist] email send failed", err));

  return NextResponse.json({
    ok: true,
    memberNumber,
    foundingMember: isFoundingMember,
  });
}
