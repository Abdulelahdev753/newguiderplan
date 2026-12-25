"use client";

import { useEffect } from "react";
import { rememberAd } from "@/lib/ad-details";

/** Notes the ad a visitor arrived from, so their order can be counted for its campaign. */
export function AdMemory() {
  useEffect(rememberAd, []);
  return null;
}
