import type { ProductId } from "@guiderplan/shared";
import { env } from "../config/env.ts";

const TRACK_URL = "https://business-api.tiktok.com/open_api/v1.3/event/track/";
const TIMEOUT_MS = 10_000;
// The same pixel the browser uses: see apps/web/src/lib/tiktok.ts.
const PIXEL_ID = "D7JV1R3C77U23SHA75NG";

export interface Purchase {
  orderId: string;
  paidAt: Date;
  productId: ProductId;
  productName: string;
  amountHalalas: number;
  currency: string;
  clickId: string | null;
  browserId: string | null;
  pageUrl: string;
}

/** The body of a Purchase event. It says what was bought, never who bought it. */
export function purchaseEvent(purchase: Purchase, testEventCode = "") {
  const value = purchase.amountHalalas / 100;
  return {
    event_source: "web",
    event_source_id: PIXEL_ID,
    ...(testEventCode ? { test_event_code: testEventCode } : {}),
    data: [
      {
        event: "Purchase",
        event_time: Math.floor(purchase.paidAt.getTime() / 1000),
        // TikTok drops a second event with the same id, so a repeat is never counted twice.
        event_id: purchase.orderId,
        user: {
          ...(purchase.clickId ? { ttclid: purchase.clickId } : {}),
          ...(purchase.browserId ? { ttp: purchase.browserId } : {}),
        },
        page: { url: purchase.pageUrl },
        properties: {
          currency: purchase.currency,
          value,
          content_type: "product",
          contents: [
            {
              content_id: purchase.productId,
              content_name: purchase.productName,
              quantity: 1,
              price: value,
            },
          ],
        },
      },
    ],
  };
}

export async function sendPurchase(purchase: Purchase): Promise<void> {
  const res = await fetch(TRACK_URL, {
    method: "POST",
    headers: { "Access-Token": env.tiktokAccessToken, "Content-Type": "application/json" },
    body: JSON.stringify(purchaseEvent(purchase, env.tiktokTestEventCode)),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  // TikTok can answer 200 and still refuse the event: only code 0 means it was accepted.
  const body = (await res.json().catch(() => null)) as { code?: number; message?: string } | null;
  if (!res.ok || body?.code !== 0) {
    throw new Error(`TikTok responded ${res.status}, code ${body?.code}: ${body?.message}`);
  }
}
