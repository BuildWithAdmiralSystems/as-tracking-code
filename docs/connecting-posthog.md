# Connecting PostHog

This guide covers how to set up PostHog with the tracker in a Webflow project.

## Step 1: Create a PostHog Account

1. Sign up at [posthog.com](https://posthog.com)
2. Create a new project
3. Copy your **Project API Key** from **Project Settings > Project API Key**

## Step 2: Add the PostHog Snippet

> **Do NOT copy the snippet below.** PostHog updates their snippet periodically and the version shown here may be outdated. Always get the latest snippet from your own PostHog dashboard:
>
> 1. Go to **PostHog > Settings > Project > Web snippet** (or the onboarding wizard)
> 2. Copy the snippet PostHog provides — it will have your API key and correct API host pre-filled
> 3. Paste it in Webflow under **Project Settings > Custom Code > Head Code**

The snippet will look roughly like this (but always use PostHog's version):

```html
<script>
  !function(t,e){/* ...minified PostHog loader... */}(document,window.posthog||[]);
  posthog.init('YOUR_PROJECT_API_KEY', {
    api_host: 'https://us.i.posthog.com',
  });
</script>
```

The key parts are:
- `YOUR_PROJECT_API_KEY` — your actual PostHog project API key
- `api_host` — use `https://us.i.posthog.com` for US region, `https://eu.i.posthog.com` for EU region (PostHog's snippet will pre-fill this for you)

## Step 3: Add the Tracker Script

In **Project Settings > Custom Code > Footer Code**, add the tracker with PostHog enabled:

```html
<script
  src="https://cdn.jsdelivr.net/gh/your-org/as-tracking-code@latest/dist/webflow-tracker.min.js"
  data-posthog="true"
></script>
```

The tracker will verify that `window.posthog` is available before sending events. If PostHog isn't loaded, you'll see `PostHog is not available.` in the console.

## What Gets Sent to PostHog

### Events (`posthog.capture`)

All events declared with `data-event` attributes are sent to PostHog via `posthog.capture(eventName, properties)`:

- Pageview events (from `<body data-event="...">`)
- Click events (from any element with `data-event`)
- Form submission events (fields marked with `data-track` or `data-both-identify-and-track`)

Event names are sent **as-is** to PostHog — no name transformation is applied (unlike GA4, which converts spaces to underscores).

### User Identification (`posthog.identify`)

When a form is submitted with fields marked `data-identify="true"` or `data-both-identify-and-track="true"`, the tracker calls:

```js
posthog.identify(distinctId, personProperties);
```

- `distinctId` is the value of the field named by `data-posthog-user-id-field` (default `email`).
- `personProperties` holds the ID as the lowercase `email` property, plus every other identify field under its own name. They are set on the person (`$set`), so a person can be found by email in PostHog's Persons list.

With the form below, the call is `posthog.identify('jane@acme.com', { email: 'jane@acme.com', first_name: 'Jane' })`:

```html
<input name="email" data-identify="true" />
<input name="first_name" data-identify="true" />
```

The ID is always saved as the lowercase `email` person property, whatever the field is called. With `data-posthog-user-id-field="Email"` and a field named `Email`, the call is `posthog.identify('jane@acme.com', { email: 'jane@acme.com', ... })`. The field is not also sent as `Email`: PostHog's Persons list and existing person data use `email`, and a second, capitalised property would split them. If the form also has another identify field literally named `email`, the ID value wins.

If the ID field is missing or empty, the tracker does not call PostHog for identify and logs a console warning. The identify fields are not sent to PostHog; the form event itself is still captured.

Use `data-posthog-user-id-field` when the ID field has another name, for example a Webflow field named `Email`:

```html
<script
  src=".../webflow-tracker.min.js"
  data-posthog="true"
  data-posthog-user-id-field="Email"
></script>
```

Or leave the script tag alone and rename the property on the field with `data-track-as="email"` (see HOW-TO-TRACK.md, section 2.5.1). The tracker then sees a field named `email`, so the default ID field matches, and the GA4 and Customer.io ID fields (both default `email`) match it too. Webflow still receives the field as `Email`:

```html
<input name="Email" data-identify="true" data-track-as="email" />
```

> Up to v0.2.1 the tracker called `posthog.identify(userProperties)` with an object as the only argument. PostHog expects a string distinct ID there, so those identify calls did not identify the person as intended.

## PostHog + GA4 Together

You can run PostHog and GA4 simultaneously:

```html
<script
  src=".../webflow-tracker.min.js"
  data-posthog="true"
  data-ga4-id="G-XXXXXXX"
></script>
```

Both adapters receive the same events. GA4 gets its own name normalization (spaces to underscores) applied automatically.

Add `data-ga4-consent-defaults="denied"` only if you're also using the consent banner and want analytics blocked until consent is granted. If omitted, tracker events are allowed by default.

## Consent

If you're using the [consent banner](consent-banner.md), PostHog events are gated by `analytics_storage`. When the user hasn't granted consent, events are silently dropped — PostHog won't receive any data until consent is given.

## Debugging

Add `dev-mode` to the script tag to log events to the console without sending them:

```html
<script
  src=".../webflow-tracker.min.js"
  data-posthog="true"
  dev-mode
></script>
```

You'll see output like:

```
[Tracker DEV] captureEvent { eventName: "CTA Clicked", properties: { ... } }
[Tracker DEV] identifyUser { userProperties: { email: "user@example.com" } }
```
