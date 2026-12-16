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
 * value of the field named by data-posthog-user-id-field (default "email").
 * The ID is always set as the lowercase `email` person property, whatever the
 * field is called: PostHog's Persons list and existing person data use
 * `email`, and a field such as "Email" would otherwise create a second
 * property. The ID field is not also sent under its own name. Every other
 * identify field is set as a person property under its own name.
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

  const distinctId = String(id).trim();
  const personProperties: Record<string, any> = {};
  for (const key of Object.keys(userProperties)) {
    if (key !== userIdField) {
      personProperties[key] = userProperties[key];
    }
  }
  personProperties.email = distinctId;

  window.posthog.identify(distinctId, personProperties);
}
