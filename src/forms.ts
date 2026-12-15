import { captureEvent, identifyUser, resolveConversionSendTo } from './dispatcher';
import { findClosestAncestor } from './utils';

const handleFormSubmit = (event: SubmitEvent) => {
    // Use the form that was submitted. event.submitter can be null (for example
    // on programmatic submits), and the tracker must never block or replay the
    // submission: Webflow and custom form scripts own it.
    const target = event.target as HTMLElement | null;
    if (!target) return;

    const form = findClosestAncestor(target, 'form') as HTMLFormElement | null;
    if (!form) return;

    const eventName = form.getAttribute('data-event');
    if (!eventName) return;

    const trackProperties: Record<string, any> = {};
    const identifyProperties: Record<string, any> = {};

    const formElements = form.elements;

    for (let i = 0; i < formElements.length; i++) {
        const element = formElements[i] as HTMLInputElement;

        // data-track-as sets the property name without renaming the Webflow
        // field (a rename would also change Webflow submissions and emails).
        const trackAs = (element.getAttribute('data-track-as') || '').trim();
        const key = trackAs || element.name;

        if (key) {
            const track = element.getAttribute('data-track') === 'true';
            const identify = element.getAttribute('data-identify') === 'true';
            const both = element.getAttribute('data-both-identify-and-track') === 'true';
            const parseIntAttr = element.getAttribute('data-parse-int') === 'true';
            const parseFloatAttr = element.getAttribute('data-parse-float') === 'true';

            let value: any;

            if (element.type === 'checkbox') {
                // A checkbox's value is "on" whether it is ticked or not: send its state.
                // An unticked checkbox sends false; it is not left out.
                value = element.checked;
            } else {
                value = element.value;

                if (parseIntAttr) {
                    value = parseInt(value, 10);
                } else if (parseFloatAttr) {
                    value = parseFloat(value);
                }
            }

            if (track || both) {
                trackProperties[key] = value;
            }

            if (identify || both) {
                identifyProperties[key] = value;
            }
        }
    }

    const conversionSendTo = resolveConversionSendTo(form.getAttribute('data-ga4-conversion'));

    // Always send the form event, even when no field is marked data-track.
    captureEvent(eventName, trackProperties, conversionSendTo);

    if (Object.keys(identifyProperties).length > 0) {
        identifyUser(identifyProperties);
    }
};


export const initializeFormListener = () => {
    document.addEventListener('submit', handleFormSubmit);
};