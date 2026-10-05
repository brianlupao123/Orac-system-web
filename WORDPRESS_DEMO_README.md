# Orac Systems — WordPress Demo Prototype

A visual and interaction prototype showing how a visitor to oracsystems.co.zw could:

1. **Discover an Orac service** — browse the Services page with fictional product cards
2. **Open a booking entry point** — reach the Survey page, which shows a clear stub for LatePoint
3. **Ask a public FAQ question** — use the chat widget, which answers from local fixture data only

> **This is a demo, not a production system.** It runs entirely in the browser with mocked data. No real company data, no live API calls, no external services.

---

## Mocked vs Real — Integration Point Map

| Component | What is mocked | What it would connect to (future) | File |
|-----------|---------------|-----------------------------------|------|
| **Chat widget answers** | Keyword-matched against 7 local FAQ fixtures embedded in `src/api.js` | Local chatbot endpoint on the demo server (`/api/chat`) using `server/faqs.json` + site content. **Not** an external AI service. | `src/api.js → askChat()` |
| **Enquiry submission** | Always returns `{ ok: true, id: "DEMO-XXXX" }`. Nothing is saved. | `POST /api/public/enquiries` on the ORAC-IOS backend, which creates a Lead | `src/api.js → submitEnquiry()` |
| **Booking calendar** | **Entirely a stub.** Shows "Online Booking — Coming Soon / Powered by LatePoint — pending integration". No slot data, no dates, no working calendar. | LatePoint widget on the WordPress site, once Phase 0 discovery confirms its capabilities | `src/pages/Survey.jsx` |
| **Slot fetching** | Returns `{ enabled: false }` immediately. No server call. | Removed from demo scope. Future booking handled by LatePoint, not a custom calendar. | `src/api.js → fetchSlots()` |
| **Service/product data** | Static fictional content in `src/data/content.js` | Content from the real WordPress site | `src/data/content.js` |
| **Company contact info** | Fictional phone numbers and addresses | Real Orac Systems contact details | `src/data/content.js` |
| **WhatsApp link** | Points to a fictional number | Real Orac Systems WhatsApp number | `src/utils/whatsapp.js` |
| **Admin dashboard** | Disabled (requires `ADMIN_PASSWORD` env var) | Staff dashboard is an ORAC-IOS concern, not this demo | `server/index.js` |

---

## Running the Demo

### Static mode (no server needed — recommended for review)
```bash
npm run dev
```
Opens at `http://localhost:5173`. All API calls are mocked in-browser. The chat works, the forms "submit" with fake IDs, and the booking page shows the LatePoint stub.

### With the demo server (for full prototype experience)
```bash
npm run build
npm start
```
Opens at `http://localhost:4000`. Serves the built site and enables the real local chatbot and enquiry storage. **Still no external API calls.**

---

## Key Decisions

- **No calendar built from scratch.** The booking entry point is a visible stub, not a working calendar. This avoids duplicating LatePoint functionality before its capabilities are confirmed.
- **No authenticated routes exposed.** The ORAC Guide, internal staff data, and authenticated endpoints are not part of this demo.
- **No real company data.** All content is fictional. Phone numbers, addresses, and service descriptions are placeholders.
- **Chat answers from approved local data only.** The FAQ widget uses a fixed set of keyword-matched answers. When it doesn't know, it says so and offers a human contact route. No external AI service is used.

---

## Files Changed for Demo Handoff

| File | Change |
|------|--------|
| `src/api.js` | Replaced with fully mocked version — zero server calls |
| `src/pages/Survey.jsx` | Replaced with booking stub showing "Coming Soon / Powered by LatePoint" |
| `WORDPRESS_DEMO_README.md` | This file |
| `WORDPRESS_INTEGRATION_PHASE0_BLOCKED_REPORT.md` | Phase 0 discovery blocked report (separate deliverable) |
