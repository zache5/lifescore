// Sends the user their permanent report URL via Resend.
// Expects: { email, reportUrl, score, archetype }
// Returns: { ok: true } on success, { ok: false, error } otherwise.
// No-op (returns ok:false with email-not-configured) when RESEND_API_KEY is unset.

import { Resend } from "resend";

export const runtime = "nodejs";

const FROM_ADDRESS = process.env.RESEND_FROM_EMAIL || "LifeScore <onboarding@resend.dev>";
// onboarding@resend.dev works without a verified domain (Resend test address). For
// production, set RESEND_FROM_EMAIL to something@yourdomain after verifying DNS.

export async function POST(request: Request) {
  let body: { email?: string; reportUrl?: string; score?: number; archetype?: string } = {};
  try { body = await request.json(); } catch {}
  const { email, reportUrl, score, archetype } = body;

  if (!email || !reportUrl) {
    return Response.json({ ok: false, error: "email and reportUrl are required" }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ ok: false, error: "invalid email" }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return Response.json({ ok: false, error: "email-not-configured" }, { status: 503 });
  }

  const resend = new Resend(apiKey);
  const subject = `Your LifeScore report${score != null ? ` (${score}/100)` : ""}`;
  const html = renderEmail({ reportUrl, score, archetype });
  const text = renderText({ reportUrl, score, archetype });

  try {
    const result = await resend.emails.send({
      from: FROM_ADDRESS,
      to: email,
      subject,
      html,
      text,
    });
    if (result.error) {
      return Response.json({ ok: false, error: result.error.message ?? "send failed" }, { status: 502 });
    }
    return Response.json({ ok: true });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "send failed";
    return Response.json({ ok: false, error: msg }, { status: 502 });
  }
}

function renderEmail({ reportUrl, score, archetype }: { reportUrl: string; score?: number; archetype?: string }): string {
  const safeUrl = reportUrl.replace(/"/g, "&quot;");
  const headline = score != null && archetype
    ? `Your LifeScore: ${score}/100 (${archetype})`
    : "Your LifeScore report";
  return `<!doctype html>
<html>
<body style="margin:0;padding:0;background:#faf9f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1a1a2e;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:40px 20px;">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #e8e4df;border-radius:16px;padding:40px;max-width:100%;">
        <tr><td>
          <p style="margin:0 0 8px;font-size:14px;font-weight:700;letter-spacing:-0.01em;">Life<span style="color:#4f46e5;">Score</span></p>
          <h1 style="margin:0 0 12px;font-family:Georgia,serif;font-size:28px;line-height:1.25;color:#1a1a2e;">${headline}</h1>
          <p style="margin:0 0 24px;font-size:15px;line-height:1.55;color:#4a4a68;">Your personalized 90-day plan, calculations, benchmark deep-dive, and conversation scripts are saved at the link below. Bookmark it. It works on any device.</p>
          <p style="margin:0 0 28px;">
            <a href="${safeUrl}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;padding:14px 28px;border-radius:12px;font-weight:600;font-size:15px;">Open my report</a>
          </p>
          <p style="margin:0 0 8px;font-size:12px;color:#8e8ea0;">If the button doesn't work, paste this link into your browser:</p>
          <p style="margin:0 0 24px;font-size:12px;color:#4f46e5;word-break:break-all;">${safeUrl}</p>
          <hr style="border:none;border-top:1px solid #e8e4df;margin:24px 0;">
          <p style="margin:0;font-size:11px;color:#8e8ea0;line-height:1.5;">This URL is your account. There is no login. Anyone with the link can see your full report, so don't share it publicly. If you took the assessment again, you'd get a new URL.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function renderText({ reportUrl, score, archetype }: { reportUrl: string; score?: number; archetype?: string }): string {
  const headline = score != null && archetype
    ? `Your LifeScore: ${score}/100 (${archetype})`
    : "Your LifeScore report";
  return `${headline}

Your personalized 90-day plan, calculations, benchmark deep-dive, and conversation scripts are saved at:

${reportUrl}

Bookmark it. Works on any device. This URL is your account; anyone with the link can see your report.

— LifeScore`;
}
