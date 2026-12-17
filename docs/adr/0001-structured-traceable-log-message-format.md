# 1. Structured traceable log message format

Date: 2026-12-16

## Status

Accepted

## Context

Support and operations need to trace a notification journey across applications from logs alone. Free-form
log messages are inconsistent and hard to search, and a push notification service handles device tokens,
endpoints and message content that must never reach logs.

## Decision

All JS files log through one utility, `src/common/helpers/logging/trace-log.js` (`logInfo`, `logWarn`,
`logDebug`, `logError`), producing bracketed messages:

`[JOURNEY][REFERENCE][ENTITY][JS_FUNCTION][MESSAGE][extra...]`

For example `[PERSISTENCE][EXAMPLE-DATA][findExampleData][SUCCESS][{"found":true}]`. The `REFERENCE` token
is omitted when no reference is known. This service does not currently log a business reference. Brackets and
line breaks in values are stripped (prevents log forging); objects are written as JSON.

**Tokens are free-form literal strings.** `JOURNEY`, `ENTITY` and `MESSAGE` are literal strings chosen per
function (upper-kebab-case recommended), held as file-local constants. There is no shared token registry.

**When to log:** significant functions (I/O, state change, access decisions, service lifecycle) log `SUCCESS`
at the end of the `try`, and `FAILURE` in the `catch` (via `logError`, which keeps the error in the ECS `err`
field), then rethrow the same error. Allowed extra data: counts, `statusCode`, `attempt`, `outcome`, provider
name and `durationMs`.

**Never log:** device or push tokens, endpoint or subscription URLs, provider API keys, notification titles,
bodies or payloads, user ids, emails or phone numbers, Authorization headers, cookies or request bodies.

## Consequences

### Positive

- Consistent, searchable, traceable logs from one small utility.
- Validation failures log only `errorType` and `issueCount`, never the raw Joi message.

### Negative / Trade-offs

- Slightly more code per instrumented function; mitigated by file-local constants.

### Compliance & Governance

- None — fully compliant. No governance exception is required.

See [ADR 0002](./0002-cdp-safe-log-messages.md) for how messages are kept safe from CDP log obfuscation and how
personal data is redacted from errors.
