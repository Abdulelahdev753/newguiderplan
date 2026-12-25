import Script from "next/script";
import { TIKTOK_PIXEL_ID } from "@/lib/tiktok";

// TikTok's own base code, unchanged except for the first line. A visit that began on the download
// page keeps that page's address, private token included, in the browser's records, so the pixel
// stays out until the next full page load.
const baseCode = `
if (!/\\/download/.test((performance.getEntriesByType("navigation")[0] || {}).name || "")) {
!function (w, d, t) {
  w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=document.createElement("script");n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};
  ttq.load("${TIKTOK_PIXEL_ID}");
  ttq.page();
}(window, document, "ttq");
}`;

/**
 * Lets TikTok link a visit to the ad behind it. Only the home page renders this: the download
 * page's address carries the buyer's token. Development visits are not reported.
 */
export function TikTokPixel() {
  if (process.env.NODE_ENV !== "production") return null;
  return <Script id="tiktok-pixel" dangerouslySetInnerHTML={{ __html: baseCode }} />;
}
