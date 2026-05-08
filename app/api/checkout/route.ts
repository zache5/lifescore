// Creates a Stripe Checkout Session for the $9.99 LifeScore action plan unlock.
// Falls back to dev-mode demo unlock when STRIPE_SECRET_KEY is not configured,
// so local development works without requiring real Stripe credentials.
//
// Body: { runId, encodedShare }
// Returns: { mode: "stripe", url } or { mode: "dev" } if Stripe not configured.

import Stripe from "stripe";

export const runtime = "nodejs";

const PRICE_USD_CENTS = 999;

export async function POST(request: Request) {
  let body: { runId?: string; encodedShare?: string } = {};
  try { body = await request.json(); } catch {}
  const { runId, encodedShare } = body;
  if (!runId || !encodedShare) {
    return Response.json({ error: "runId and encodedShare are required" }, { status: 400 });
  }

  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) {
    // No Stripe configured. Caller should fall back to dev unlock.
    return Response.json({ mode: "dev" });
  }

  const origin = request.headers.get("origin") || new URL(request.url).origin;
  const stripe = new Stripe(secret);
  // Cap metadata; Stripe limits values to 500 chars. The encoded share can be larger
  // for long answer payloads, so we only stash the run id for verification and trust
  // the client to re-attach the share hash on return.
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "usd",
          unit_amount: PRICE_USD_CENTS,
          product_data: {
            name: "LifeScore — Full action plan",
            description: "90-day roadmap, personalized calculations, sourced benchmarks, and conversation scripts. Lifetime access to your unique report.",
          },
        },
        quantity: 1,
      },
    ],
    metadata: { runId },
    success_url: `${origin}/?session_id={CHECKOUT_SESSION_ID}#r=${encodedShare}`,
    cancel_url: `${origin}/#r=${encodedShare}`,
    // Stripe collects email automatically for receipts; we re-use it for our own
    // "email me the report" flow if the user opts in after unlock.
    customer_email: undefined,
    allow_promotion_codes: true,
  });

  if (!session.url) {
    return Response.json({ error: "Stripe did not return a session URL" }, { status: 502 });
  }
  return Response.json({ mode: "stripe", url: session.url });
}
