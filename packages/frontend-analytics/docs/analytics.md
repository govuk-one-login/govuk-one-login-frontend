# Analytics

This document describes the Google Analytics implementation shared across some front end codebases within Digital
Identity.

No data is gathered without user consent.

## Overview

We push analytics data to Google Analytics 4 (GA4) via a Google Tag Manager (GTM) container.

Universal Analytics (UA) has been removed. Only the GA4 container is supported.

## Implementation

Two important functions are provided from the `src/analytics/index.ts` file. They are set on the global object `window.DI`
(`appInit`, and the `window.DI.analyticsGa4` instance it creates) when the scripts are loaded in the browser:

### `appInit` function

This function sets up the `window.DI.analyticsGa4` object.
It starts the initialisation of the analytics script.

### `Analytics` object

This object contains all the methods and logic for running analytics into DI frontend app.
It creates all the different trackers and starts the cookie management script.

The constructor first creates a new Cookie manager and Page View tracker instances (`dist/docs/pageViewTracker.md`).

If GA4 is not disabled, it will:

- If the user has consented, load the GTM script (using the containerId's passed as parameters)
- activates the Form Response Tracker
  > `dist/docs/formTracker.md`
- activates the Navigation Tracker
  > `dist/docs/navigationTracker.md`

## How DCMAW wires analytics functionality into its front end

All the javascript files within `src/` are "uglified" into a single, minified `analytics.js` file.

The `analytics.js` file has to be included in the base nunjucks template (e.g: `src/views/common/layout/base.njk`) as a script,
which makes available all the javascript functions described above on the global window object in the browser.

We then call our `appInit` (`src/index.ts`) function (which is now accessible on the global window
object) in the same base nunjucks template which initialises analytics and the cookie banner. We pass the `ga4ContainerId` as a parameter, and `enableGa4Tracking` and `cookieDomain` as options;
these values can be injected by your `setLocal` middleware functions which grabs these values from the current environment.

## Experiments (A/B testing)

Pass an `experiments` array to `appInit` options (default `[]`):

```js
window.DI.appInit(
  { ga4ContainerId: "GTM-XXXX" },
  {
    enableGa4Tracking: true,
    experiments: [
      { experimentID: "Auth signing journey testing", experimentGroup: "B" },
    ],
  },
);
```

- Experiments are stored in `sessionStorage` (key `di_analytics_experiments`) so they follow the user through the session.
- `experimentID` is unique: initialising with an ID that already exists overwrites its `experimentGroup` (logged at debug level).
- Every event pushed to the `dataLayer` includes the full stored `experiments` list.
