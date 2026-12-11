"use client";

import { useEffect } from "react";

const CONSENT_KEY = "cookie-consent";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Optional, consent-gated analytics. Nothing loads unless:
 *  1. the visitor accepted tracking (cookie "cookie-consent" = "all"), and
 *  2. the relevant env var is configured (NEXT_PUBLIC_GA_ID /
 *     NEXT_PUBLIC_CLARITY_ID).
 */
export default function Analytics() {
  useEffect(() => {
    let consented = false;
    try {
      consented = localStorage.getItem(CONSENT_KEY) === "all";
    } catch {
      /* ignore */
    }
    if (!consented) return;

    const gaId = process.env.NEXT_PUBLIC_GA_ID;
    const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID;

    if (gaId) {
      const gtagScript = document.createElement("script");
      gtagScript.async = true;
      gtagScript.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
      document.head.appendChild(gtagScript);

      window.dataLayer = window.dataLayer || [];
      const gtag = (...args: unknown[]) => {
        window.dataLayer!.push(args);
      };
      window.gtag = gtag;
      gtag("js", new Date());
      gtag("config", gaId);
    }

    if (clarityId) {
      const clarityScript = document.createElement("script");
      clarityScript.async = true;
      clarityScript.src = `https://www.clarity.ms/tag/${clarityId}`;
      document.head.appendChild(clarityScript);
    }
  }, []);

  return null;
}
