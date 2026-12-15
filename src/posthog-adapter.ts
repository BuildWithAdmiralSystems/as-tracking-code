import { getConfig } from './config';

declare global {
  interface Window {
    posthog: any;
  }
}

function isPostHogAvailable(): boolean {
  return (
    window.posthog &&
    typeof window.posthog.capture === 'function' &&
    typeof window.posthog.identify === 'function'
  );
}

export function capturePostHogEvent(eventName: string, properties: Record<string, any>): void {
  if (!isPostHogAvailable()) {
    console.error('PostHog is not available.');
    return;
  }
  window.posthog.capture(eventName, properties);
}

/**
 * posthog.identify(distinctId, userPropertiesToSet). The distinct ID is the
 * value of the field named by data-posthog-user-id-field (default "email");
 * every other identify field is set as a person property.
 */
export function identifyPostHogUser(userProperties: Record<string, any>): void {
  if (!isPostHogAvailable()) {
    console.error('PostHog is not available.');
    return;
  }

  const userIdField = getConfig().posthogUserIdField;
  const id = userProperties[userIdField];

  // No fallback to setPersonProperties for an anonymous visitor: with
  // person_profiles 'identified_only' that would create a person profile.
  if (id === undefined || id === null || String(id).trim().length === 0) {
    console.warn(
      `PostHog: no value for the configured id field "${userIdField}" in identify properties. Identify skipped.`
    );
    return;
  }

  const personProperties: Record<string, any> = {};
  for (const key of Object.keys(userProperties)) {
    if (key !== userIdField) {
      personProperties[key] = userProperties[key];
    }
  }

  window.posthog.identify(String(id).trim(), personProperties);
}
