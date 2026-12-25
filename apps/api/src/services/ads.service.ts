import type { AdDetails } from "@guiderplan/shared";
import { catalog, isProductId } from "../config/catalog.ts";
import { env } from "../config/env.ts";
import { supabase } from "../lib/supabase.ts";
import { sendPurchase } from "../lib/tiktok.ts";

// Counting ads must never cost a sale, so nothing in this file throws.

/** Remembers which ad brought the buyer. */
export async function saveAdDetails(orderId: string, ad: AdDetails | undefined): Promise<void> {
  if (!ad || !Object.values(ad).some(Boolean)) return;
  try {
    const { error } = await supabase()
      .from("orders")
      .update({
        ad_source: ad.source ?? null,
        ad_campaign: ad.campaign ?? null,
        ad_name: ad.name ?? null,
        tiktok_click_id: ad.tiktokClickId ?? null,
        tiktok_browser_id: ad.tiktokBrowserId ?? null,
      })
      .eq("id", orderId);
    if (error) throw new Error(error.message);
  } catch (error) {
    console.error(`Could not save the ad details of order ${orderId}: ${String(error)}`);
  }
}

interface PaidOrder {
  status: string;
  product_id: string;
  locale: string;
  amount_halalas: number;
  currency: string;
  paid_at: string | null;
  tiktok_click_id: string | null;
  tiktok_browser_id: string | null;
  tiktok_reported_at: string | null;
}

/** Tells TikTok about a paid order, once. Safe to call again if it failed. */
export async function reportPurchase(orderId: string): Promise<void> {
  if (!env.tiktokAccessToken) return;
  try {
    const { data: order, error } = await supabase()
      .from("orders")
      .select(
        "status, product_id, locale, amount_halalas, currency, paid_at, tiktok_click_id, tiktok_browser_id, tiktok_reported_at",
      )
      .eq("id", orderId)
      .maybeSingle<PaidOrder>();
    if (error) throw new Error(error.message);
    if (!order || order.status !== "paid" || !order.paid_at || order.tiktok_reported_at) return;
    if (!isProductId(order.product_id)) return;
    // Without either id TikTok could not tell which visit this was.
    if (!order.tiktok_click_id && !order.tiktok_browser_id) return;

    await sendPurchase({
      orderId,
      paidAt: new Date(order.paid_at),
      productId: order.product_id,
      productName: catalog[order.product_id].linkName,
      amountHalalas: order.amount_halalas,
      currency: order.currency,
      clickId: order.tiktok_click_id,
      browserId: order.tiktok_browser_id,
      pageUrl: `${env.publicSiteUrl}/${order.locale}`,
    });

    const { error: updateError } = await supabase()
      .from("orders")
      .update({ tiktok_reported_at: new Date().toISOString() })
      .eq("id", orderId);
    if (updateError) throw new Error(updateError.message);
  } catch (error) {
    console.error(`Could not report order ${orderId} to TikTok: ${String(error)}`);
  }
}
