declare global {
    interface Window {
        posthog: any;
    }
}
export declare function capturePostHogEvent(eventName: string, properties: Record<string, any>): void;
/**
 * posthog.identify(distinctId, userPropertiesToSet). The distinct ID is the
 * value of the field named by data-posthog-user-id-field (default "email");
 * every other identify field is set as a person property.
 */
export declare function identifyPostHogUser(userProperties: Record<string, any>): void;
