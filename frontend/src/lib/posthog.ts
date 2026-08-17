import posthog from "posthog-js";

let initialized = false;

// Lazy singleton: called from PostHogProvider on mount (client-only), and
// safe to call again from anywhere without re-initializing.
export function initPostHog() {
  if (initialized || typeof window === "undefined") return;
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return;

  posthog.init(key, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com",
    person_profiles: "identified_only",
    capture_pageview: true,
  });
  initialized = true;
}

export { posthog };
