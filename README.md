# Orac Systems - React UI Prototype

This is the visual and structural prototype for the Orac Systems website upgrade. 

> **Important Boundary:** This is a visual/interaction prototype only. It uses mocked API responses for the Chatbot and Booking integrations. It does not communicate with the live `orac-ios` backend yet, per Phase 0 rules.

## WordPress / Elementor Component Mapping

To translate this prototype into the live WordPress site, use this 1:1 mapping:

| React Component | WordPress / Elementor Equivalent | Action Required in WP |
| :--- | :--- | :--- |
| `<Header>` | Astra Theme Header | Edit in Astra Customizer. Add `backdrop-filter: blur(12px)` to sticky state. Set responsive breakpoint to 921px. |
| `<HeroSlider>` | Elementor Slides Widget | Replace static Elementor hero. Use 8 slides. Use Elementor's CSS `background-image` (do not use raw `<img>` tags). Ensure `dir="ltr"`. |
| `<Industries>` | New Elementor Page (`/industries`) | Build with CSS Grid or Elementor Columns. Apply `.card-hover` CSS class to Image Boxes. |
| `<Quote>` | WPForms / Elementor Form | Add "Service Category" dropdown (16 items) to existing form. Decide whether to override WPForms 3px border-radius to match site's 100px pill buttons. |
| `<Survey>` | LatePoint Booking Widget | Currently a visual stub. **Future integration:** Embed LatePoint shortcode. You MUST override LatePoint's default blue (`#1d7bff`) to Orac's blue (`#01468b`) in LatePoint settings. |
| `<ChatWidget>` | Custom HTML Widget (Pattern A) | Currently uses local fixture data. **Future integration:** Compile as standalone React bundle `orac-chat-widget.js` and embed via `<script>` tag in Elementor's Custom HTML widget. |
| `<News>` | Elementor Posts Widget | Use Elementor Posts widget (classic skin, 3 columns). |
| `<Footer>` | Elementor Footer Template | 4-column layout. Ensure background matches exact dark hex. |

## Integration Points (Mocked)

1. **Booking Stub (`Survey.jsx` & `SlotPicker.jsx`):** Visually complete, but uses `api.js` local mocked slots. Will be replaced by LatePoint or a compiled React widget communicating with `orac-ios` via `POST /api/public/bookings` once the backend is ready.
2. **Chat Widget (`ChatWidget.jsx`):** Uses 16 local Q&A fixtures located in `api.js` covering TRU-TRAC, 3D Pavers, and Emergency contacts. Both "answered" and "no match" states are implemented. Will eventually point to `POST /api/public/faq`.

## Running the Demo

```bash
npm install
npm run dev
```

Visit `http://localhost:5173`.
