import type { ProductId } from "@guiderplan/shared";

// The "guiderplan" pixel in TikTok Events Manager. Not a secret: every visitor's browser sees it.
export const TIKTOK_PIXEL_ID = "D7JV1R3C77U23SHA75NG";

export type TrackedGuide = { id: ProductId; name: string; priceSar: number };

type TikTokEvent = "ViewContent" | "InitiateCheckout";

declare global {
  interface Window {
    ttq?: { track: (event: TikTokEvent, properties: Record<string, unknown>) => void };
  }
}

/** Tells TikTok which guide a visitor looked at or began to buy. Never pass a buyer's details. */
export function trackGuide(event: TikTokEvent, { id, name, priceSar }: TrackedGuide): void {
  try {
    // Missing in development, and wherever an ad blocker removed it.
    window.ttq?.track(event, {
      contents: [
        {
          content_id: id,
          content_type: "product",
          content_name: name,
          quantity: 1,
          price: priceSar,
        },
      ],
      value: priceSar,
      currency: "SAR",
    });
  } catch {
    // Tracking must never get in the way of a sale.
  }
}
