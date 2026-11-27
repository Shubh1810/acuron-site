import posthog from 'posthog-js';

export const CONSENT_STORAGE_KEY = 'acuron-cookie-consent';

// Reads the analytics choice saved by CookieBanner. No choice yet = not granted.
export function hasAnalyticsConsent(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return raw ? JSON.parse(raw)?.analytics === true : false;
  } catch {
    return false;
  }
}

// Applies the visitor's analytics choice to PostHog. Safe to call when PostHog
// isn't initialised (e.g. no NEXT_PUBLIC_POSTHOG_KEY) — it does nothing then.
export function applyAnalyticsConsent(granted: boolean): void {
  if (!posthog.__loaded) return;
  if (granted) {
    if (!posthog.has_opted_in_capturing()) {
      posthog.opt_in_capturing();
      posthog.capture('$pageview', { $current_url: window.location.href, page_title: document.title });
    }
  } else if (!posthog.has_opted_out_capturing()) {
    posthog.opt_out_capturing();
  }
}
