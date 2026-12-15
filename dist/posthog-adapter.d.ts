declare global {
    interface Window {
        posthog: any;
    }
}
export declare function capturePostHogEvent(eventName: string, properties: Record<string, any>): void;
/**
 * posthog.identify(distinctId, userPropertiesToSet). The distinct ID is the
 * value of the field named by data-posthog-user-id-field (default "email").
 * Every identify field, the ID field included, is set as a person property,
 * so people stay findable by email in PostHog's Persons list.
 */
export declare function identifyPostHogUser(userProperties: Record<string, any>): void;
