// Verifies a Stripe Checkout Session was paid before granting unlock.
// Called from the success URL handler on the client.
// Returns: { ok: true, runId, email? } if paid, { ok: false } otherwise.

import Stripe from "stripe";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const sessionId = url.searchParams.get("session_id");
  if (!sessionId) return Response.json({ ok: false, error: "missing session_id" }, { status: 400 });

  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) {
    // Without Stripe configured we can't verify; treat as not-paid so caller can
    // surface "Stripe not configured" rather than silently unlock.
    return Response.json({ ok: false, error: "stripe-not-configured" }, { status: 503 });
  }

  try {
    const stripe = new Stripe(secret);
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== "paid") {
      return Response.json({ ok: false, error: "not-paid", payment_status: session.payment_status });
    }
    return Response.json({
      ok: true,
      runId: session.metadata?.runId ?? null,
      email: session.customer_details?.email ?? null,
      sessionId: session.id,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "verification failed";
    return Response.json({ ok: false, error: msg }, { status: 502 });
  }
}
