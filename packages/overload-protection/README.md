[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=govuk-one-login_overload-protection&metric=coverage)](https://sonarcloud.io/summary/overall?id=govuk-one-login_overload-protection)

# GOV.UK One Login Overload Protection

Express load shedding middleware for GOV.UK One Login frontends. When the Node.js event loop is lagging beyond a threshold, the middleware responds with a `503` instead of passing the request on, which helps a struggling instance recover.

It replaces [overload-protection](https://github.com/davidmarkclements/overload-protection) (MIT, unmaintained) with the approach recommended in the GOV.UK One Login team manual, using Node core `perf_hooks.monitorEventLoopDelay`. It has no runtime dependencies.

## Installation

```bash
npm install @govuk-one-login/overload-protection
```

Requires Node.js 18 or later.

## Usage

```js
const express = require("express");
const overloadProtection = require("@govuk-one-login/overload-protection");

const app = express();

app.get("/healthcheck", (req, res) => res.send("ok"));

app.use(overloadProtection());

// your routes
```

Register the middleware below your `/healthcheck` endpoint and static assets, so the healthcheck and assets are never rejected, and above your business routes, so requests are shed before any expensive work happens.

## `overloadProtection(options)`

Returns an Express middleware function.

| Option              | Type     | Default | Description                                                                                        |
| ------------------- | -------- | ------- | -------------------------------------------------------------------------------------------------- |
| `maxEventLoopDelay` | `number` | `42`    | The maximum event loop delay in milliseconds, over the last second, above which requests are shed. |
| `clientRetrySecs`   | `number` | `1`     | Seconds sent in the `Retry-After` header on a shed response. Set to `0` to omit the header.        |

The default of `42` is the same number as the default in the original `overload-protection`, but it is measured differently (see [Migrating](#6-re-tune-the-threshold)). The measurement is the maximum over the last second and includes the 20ms sampling resolution, so the same number may not shed at the same load as the original. Tune the threshold using your vital-signs `eventLoopDelay` metrics from a performance test. The healthy baseline is around 20ms, the sampling resolution.

### Behaviour

- The event loop delay is sampled every 20ms, and the histogram is reset every second, so the maximum reflects recent lag rather than all-time lag. This is the same statistic vital-signs reports as `eventLoopDelay`, so you can set the threshold just above the peaks you see in your logs.
- On each request, if the maximum delay is greater than `maxEventLoopDelay`, the middleware responds with status `503`, a `Retry-After` header (unless `clientRetrySecs` is `0`) and the JSON body `{"message":"Service unavailable"}`. `next()` is not called.
- Otherwise the request continues as normal.
- Once the event loop recovers, requests stop being shed within about a second.

## TypeScript

Type definitions are included. Express types are expected from `@types/express`.

```ts
import overloadProtection = require("@govuk-one-login/overload-protection");

app.use(overloadProtection({ maxEventLoopDelay: 42, clientRetrySecs: 1 }));
```

## Migrating from `overload-protection`

If your service uses the original [overload-protection](https://github.com/davidmarkclements/overload-protection) package, follow these steps. This is not a drop-in replacement: the call signature, options and response are different.

### 1. Swap the dependency

```bash
npm uninstall overload-protection @types/overload-protection
npm install @govuk-one-login/overload-protection
```

Types are included, so `@types/overload-protection` is no longer needed.

### 2. Update the code

Before:

```ts
import overloadProtection from "overload-protection";

app.use(
  overloadProtection("express", {
    production: process.env.NODE_ENV === "production",
    clientRetrySecs: 3,
    sampleInterval: 10,
    maxEventLoopDelay: 700,
    maxHeapUsedBytes: 0,
    maxRssBytes: 0,
    errorPropagationMode: false,
    logging: "warn",
    logStatsOnReq: false,
  }),
);
```

After:

```ts
import overloadProtection from "@govuk-one-login/overload-protection";

app.use(overloadProtection({ maxEventLoopDelay: 700, clientRetrySecs: 3 }));
```

- Remove the `"express"` first argument.
- Pass only `maxEventLoopDelay` and `clientRetrySecs`. In TypeScript, any other option is a compile error.
- A default import needs `esModuleInterop` in your `tsconfig.json`. Without it, use `import overloadProtection = require("@govuk-one-login/overload-protection");`.
- In CommonJS, use `const overloadProtection = require("@govuk-one-login/overload-protection");`.
- Call it once at startup. Each call starts its own event loop monitor.

### 3. Remove options that no longer exist

| Old option | What happens now | Why |
| ---------- | ---------------- | --- |
| `clientRetrySecs` | Kept. Same default of `1`; `0` omits the header. | Clients and load balancers still get a back-off hint. |
| `production` | Removed. The 503 body is always `{"message":"Service unavailable"}` and never exposes details. | The 503 body no longer includes diagnostic detail, so there is nothing to switch off in production. |
| `sampleInterval` | Removed. The event loop is sampled every 20ms. | `monitorEventLoopDelay` uses a fixed resolution that is set when the monitor is created. |
| `logging`, `logStatsOnReq` | Removed. Shed requests are not logged by this package. | Not supported. Log from your own middleware, or use the vital-signs `eventLoopDelay` metric. |
| `errorPropagationMode` | Removed. The middleware always responds directly with a JSON 503 and never calls `next(err)`, so your error handler and error page are not used for shed requests. | Shed requests get a direct response without running further handlers. |
| `maxHeapUsedBytes`, `maxRssBytes` | Removed. Only event loop delay is checked. | Only event loop lag is checked. Memory checks were disabled by default in the original. |

### 4. Update types

`HttpProtectionInstance` and `ProtectionConfig` no longer exist. Use Express's `RequestHandler`:

```ts
import type { RequestHandler } from "express";
import overloadProtection from "@govuk-one-login/overload-protection";

export const applyOverloadProtection = (): RequestHandler =>
  overloadProtection({ maxEventLoopDelay: 700 });
```

### 5. Check where the middleware sits

Register it below your `/healthcheck` endpoint and static assets, and above your business routes. A healthcheck that returns 503 under load can cause the load balancer to stop healthy-but-busy tasks.

### 6. Re-tune the threshold

The original package measured how late a 5–10ms timer fired. This package uses the maximum event loop delay over the last second, measured with a 20ms resolution, so the measurement includes that 20ms. The same number does not mean the same thing, so the same value may not shed at the same load. Don't copy your old `maxEventLoopDelay` across without checking it.

Use the vital-signs `eventLoopDelay` metric, which reports the same statistic, from a performance test or your CloudWatch logs. Set the threshold just above the peaks you see under normal load.

### 7. Update your tests

Unit tests that mock `overload-protection`, or assert on its options, need rewriting against the new call.

### What changes for your users

- The 503 response body is JSON: `{"message":"Service unavailable"}`. The original sent plain text.
- The `Retry-After` header is still sent (default 1 second).
- Shed requests are not logged.

## Licence

MIT. See [LICENSE](./LICENSE).
