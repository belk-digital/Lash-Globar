import { NextResponse } from 'next/server';
import type { QuoteResponse } from '@/lib/checkout-types';
import { priceCart } from '@/lib/payments';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status, headers: { 'cache-control': 'no-store' } });

/**
 * POST /api/checkout/quote
 * Body: `{ items: { id, quantity, variant? }[] }`.
 *
 * Prices the bag on the server (catalog prices, shipping rule) WITHOUT calling Stripe. The /checkout
 * page uses it to show the totals and to set up the card form, so merely opening or editing the
 * checkout never creates a payment in Stripe. The payment itself is only created when the customer
 * presses Pay (POST /api/checkout/intent).
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail('Invalid request.', 400);
  }

  const priced = priceCart(
    Array.isArray(body) ? body : (body as { items?: unknown } | null)?.items,
  );
  if (!priced.ok) return fail(priced.error, 400);
  const { cart } = priced;

  const response: QuoteResponse = {
    subtotal: cart.subtotal,
    shipping: cart.shipping,
    total: cart.total,
  };
  return NextResponse.json(response, { headers: { 'cache-control': 'no-store' } });
}
