# WordPress Integration — Phase 0 Discovery: Blocked Report

**Date:** 2026-10-03  
**Status:** BLOCKED — cannot proceed until access is granted  
**Author:** Antigravity (automated agent)  
**Scope:** Phase 0 discovery only per `WORDPRESS_INTEGRATION_EXTERNAL_HANDOFF.md`

---

## What Phase 0 requires

Per the handoff document, Phase 0 discovery requires completing these steps before any code is written:

| # | Task | Requires |
|---|------|----------|
| 1 | Confirm WordPress administrator, hosting, backup and canonical-domain access | WordPress admin login |
| 2 | Audit LatePoint and export its current configuration | WordPress admin panel → LatePoint plugin settings |
| 3 | Confirm booking-confirmed event, booking ID semantics, cancellation/reschedule behavior, timezone handling, webhook/action-hook capabilities | LatePoint admin panel |
| 4 | Determine whether signed server-to-server delivery is available (HMAC-SHA256 preferred) | LatePoint admin panel + hosting environment details |
| 5 | Produce field and event mapping for a future `POST /api/public/bookings` | Depends on findings from steps 2–4 |
| 6 | Identify canonical public origins, consent text, retention decisions, booking-triage owner, FAQ-content owner | Requires stakeholder decisions + site access |

## What is currently missing

### Access blockers (must be resolved before any step can proceed)

| Missing access | Who can provide it | Why it's needed |
|----------------|-------------------|-----------------|
| **WordPress admin credentials** for `oracsystems.co.zw` | Orac Systems site owner / IT administrator | Required for steps 1–4. Cannot audit LatePoint, confirm hosting provider, verify backup strategy, or inspect any plugin configuration without logging into `wp-admin`. |
| **LatePoint plugin admin panel** | Whoever installed LatePoint (may be the same as the WordPress admin) | Required for steps 2–4. Cannot export booking configuration, confirm webhook/event capabilities, or assess signed-delivery support without accessing LatePoint's settings screens. |
| **Hosting provider details** (who hosts `oracsystems.co.zw`, SSH/cPanel access level) | Orac Systems IT or the web hosting account holder | Required for step 1 (backup confirmation) and step 4 (determining whether a WordPress bridge plugin can be safely deployed). |

### Stakeholder decisions (needed for step 6, not blocked on technical access)

| Decision needed | Who decides |
|-----------------|------------|
| Canonical public origin(s) — which domain(s) will call the future ORAC API? | Orac Systems management |
| Consent text for booking data collection | Orac Systems management / legal |
| Data retention period for booking records | Orac Systems management |
| Booking-triage owner — who reviews and confirms incoming bookings? | Orac Systems operations |
| FAQ-content owner — who approves the public answers shown in the chat widget? | Orac Systems marketing / management |

## What I can confirm without access

| Item | Finding |
|------|---------|
| `oracsystems.co.zw` is publicly reachable | Can be verified via HTTP request |
| The site appears to run WordPress | Can be inferred from public HTML source |
| LatePoint is listed as a WordPress booking plugin | Public product documentation exists |
| LatePoint supports webhooks in its Pro version | Per vendor documentation — but whether Orac's installation has Pro, and whether webhooks are configured, cannot be confirmed without admin access |

## What I have NOT done (and will not do until access is granted)

- ❌ No code written against any ORAC-IOS endpoint
- ❌ No booking calendar built
- ❌ No field mapping produced (depends on LatePoint config export)
- ❌ No webhook integration designed (depends on LatePoint capability confirmation)
- ❌ No assumptions made about LatePoint's actual installed version or configuration

## Recommended next steps for the user

1. **Request WordPress admin credentials** from whoever manages `oracsystems.co.zw`. Explain that you need read-only access to the LatePoint plugin settings to plan the integration.
2. **Ask specifically:** "Is LatePoint installed? Which version/tier (Free, Pro, or Custom)? Are webhooks enabled?"
3. Once access is granted, return here and I will complete the discovery report with real evidence: exported config screenshots, confirmed webhook capabilities, and a concrete field mapping.

> [!IMPORTANT]
> This report intentionally contains no invented findings. Every item marked as blocked is genuinely blocked on access that has not been provided. This is the correct Phase 0 output per the handoff document: "If access is unavailable, return a blocked report naming the exact missing access; do not invent findings or code."
