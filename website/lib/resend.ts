import { Resend } from "resend";

function getResend(): Resend | null {
  if (!process.env.RESEND_API_KEY) {
    console.warn("[resend] RESEND_API_KEY not set — email sending disabled.");
    return null;
  }
  return new Resend(process.env.RESEND_API_KEY);
}

interface WelcomeEmailParams {
  email: string;
  memberNumber: number;
  isFoundingMember: boolean;
}

export async function sendWelcomeEmail({
  email,
  memberNumber,
  isFoundingMember,
}: WelcomeEmailParams) {
  const resend = getResend();
  if (!resend) return { ok: false, reason: "no_api_key" };

  const fromEmail = process.env.RESEND_FROM_EMAIL || "hello@ironpilot.pro";

  const subject = isFoundingMember
    ? `Welcome aboard — Founding Member #${memberNumber}`
    : `You're on the IronPilot waitlist`;

  const heading = isFoundingMember
    ? `Founding Member #${memberNumber} of 50`
    : `Waitlist confirmation`;

  const body = isFoundingMember
    ? `
      <p>You're in. Founding Member <strong>#${memberNumber}</strong> of 50 — and that price is locked forever.</p>
      <p>What happens next:</p>
      <ul>
        <li>This week: I'll email when the web app is live so you can upload your first flight log.</li>
        <li>Week 2-6: Android app + automatic DJI Cloud sync rolls out.</li>
        <li>Always: You have a direct line to me. Reply to any email — that's my actual inbox.</li>
      </ul>
      <p>In exchange for free-forever access, I'll occasionally ask for honest feedback. That's the deal.</p>
      <p>Fly safe,<br/>Iron Nexus<br/><em>Founder, IronPilot</em></p>
    `
    : `
      <p>Thanks for signing up. The 50 founding member spots are filled, but you're on the waitlist for the $9.99/mo Pro launch.</p>
      <p>I'll email when the app goes live this week. You'll be among the first off the waitlist.</p>
      <p>Fly safe,<br/>Iron Nexus<br/><em>Founder, IronPilot</em></p>
    `;

  try {
    const result = await resend.emails.send({
      from: `IronPilot <${fromEmail}>`,
      to: email,
      subject,
      html: emailTemplate(heading, body),
    });
    return { ok: true, id: result.data?.id };
  } catch (err) {
    console.error("[sendWelcomeEmail]", err);
    return { ok: false, reason: "send_error" };
  }
}

function emailTemplate(heading: string, bodyHtml: string): string {
  return `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>IronPilot</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; line-height: 1.6; color: #1F2630; max-width: 560px; margin: 0 auto; padding: 32px 24px; background: #ffffff;">
  <div style="border-bottom: 2px solid #F97316; padding-bottom: 16px; margin-bottom: 24px;">
    <h1 style="margin: 0; font-size: 24px; color: #0A0E14;">
      Iron<span style="color: #F97316;">Pilot</span>
    </h1>
  </div>

  <h2 style="color: #0A0E14; font-size: 20px; margin-top: 0;">${heading}</h2>

  ${bodyHtml}

  <div style="border-top: 1px solid #E2E8F0; padding-top: 16px; margin-top: 32px; font-size: 12px; color: #64748B;">
    <p style="margin: 0 0 4px;">IronPilot · Iron Nexus Technologies</p>
    <p style="margin: 0;">FAA-compliant flight logs for Part 107 pilots.</p>
  </div>
</body>
</html>
  `.trim();
}
