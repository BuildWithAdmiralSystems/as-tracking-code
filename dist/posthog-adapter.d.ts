declare global {
    interface Window {
        posthog: any;
    }
}
export declare function capturePostHogEvent(eventName: string, properties: Record<string, any>): void;
/**
 * posthog.identify(distinctId, userPropertiesToSet). The distinct ID is the
 * value of the field named by data-posthog-user-id-field (default "email").
 * The ID is always set as the lowercase `email` person property, whatever the
 * field is called: PostHog's Persons list and existing person data use
 * `email`, and a field such as "Email" would otherwise create a second
 * property. The ID field is not also sent under its own name. Every other
 * identify field is set as a person property under its own name.
 */
export declare function identifyPostHogUser(userProperties: Record<string, any>): void;
