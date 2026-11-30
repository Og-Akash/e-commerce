/**
 * Cashfree tells the shop about a payment here, so an order is settled even if
 * the shopper never comes back. Anyone can post to this address: only a body
 * signed with the secret key is read, and even then nothing in it is believed
 * except which order to ask Cashfree about. Repeats are harmless.
 */
import { revalidateTag } from "next/cache";
import { isSignedByCashfree } from "@/lib/server/cashfree";
import { CATALOGUE_TAG } from "@/lib/server/catalogue";
import { isOrderId, settlePayment } from "@/lib/server/orders";

const MAX_BYTES = 100_000;

export async function POST(request: Request) {
  const body = await request.text();
  if (
    body.length > MAX_BYTES ||
    !isSignedByCashfree(
      body,
      request.headers.get("x-webhook-timestamp") ?? "",
      request.headers.get("x-webhook-signature") ?? "",
    )
  ) {
    return new Response("Not signed by Cashfree.", { status: 401 });
  }
  let orderId: unknown;
  try {
    orderId = JSON.parse(body)?.data?.order?.order_id;
  } catch {
    return new Response("Not JSON.", { status: 400 });
  }
  // test messages from the dashboard name no order of ours
  if (!isOrderId(orderId)) return new Response("Nothing to do.");
  try {
    if (await settlePayment(orderId)) {
      revalidateTag(CATALOGUE_TAG, { expire: 0 });
    }
  } catch (error) {
    console.error(`Webhook for ${orderId} failed:`, (error as Error).message);
    // Cashfree sends it again later
    return new Response("Try again.", { status: 500 });
  }
  return new Response("Done.");
}
