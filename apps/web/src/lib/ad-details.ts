import type { AdDetails } from "@guiderplan/shared";

const STORAGE_KEY = "guiderplan.ad";
// TikTok's click id stops counting after about a week.
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

/** Keeps the ad named in the page's address, for a visitor who buys later or switches language. */
export function rememberAd(): void {
  const query = new URLSearchParams(window.location.search);
  const ad: AdDetails = {
    source: query.get("utm_source") ?? undefined,
    campaign: query.get("utm_campaign") ?? undefined,
    name: query.get("utm_content") ?? undefined,
    tiktokClickId: query.get("ttclid") ?? undefined,
  };
  if (!Object.values(ad).some(Boolean)) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ad, savedAt: Date.now() }));
  } catch {
    // Storage can be blocked; the sale then counts without its ad.
  }
}

/** The ad behind this visit, plus the id TikTok's pixel gave the browser. */
export function currentAd(): AdDetails | undefined {
  let ad: AdDetails = {};
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as {
      ad: AdDetails;
      savedAt: number;
    } | null;
    if (saved && Date.now() - saved.savedAt < MAX_AGE_MS) ad = saved.ad;
  } catch {
    // Blocked or damaged storage: carry on without it.
  }
  const tiktokBrowserId = /(?:^|;\s*)_ttp=([^;]+)/.exec(document.cookie)?.[1];
  if (tiktokBrowserId) ad = { ...ad, tiktokBrowserId };
  return Object.values(ad).some(Boolean) ? ad : undefined;
}
