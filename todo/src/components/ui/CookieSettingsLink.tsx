"use client";

import { CONSENT_EVENT } from "@/components/ui/CookieConsent";

export default function CookieSettingsLink() {
  return (
    <button
      type="button"
      className="landing-footer-link-btn"
      onClick={() => window.dispatchEvent(new Event(CONSENT_EVENT))}
    >
      Cookies
    </button>
  );
}
