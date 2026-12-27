# Orac Systems public website

The public website for Orac Systems, built with React and Vite. It is meant to replace the WordPress site at
oracsystems.co.zw. Until that switch happens, WordPress is still the company's official site.

| Where | What |
|---|---|
| https://orac-system-web.vercel.app | This site, published by Vercel from `main` |
| https://oracsystems.co.zw | The current WordPress site (separate, not in this repository) |
| `brianlupao123/OracIOS` | The ORAC portal and API that receive enquiries, bookings and feedback |

Pushing any other branch makes Vercel publish a preview copy at its own address. The live site does not change.

## Pages

| Address | Page |
|---|---|
| `/` | Home |
| `/about`, `/services`, `/industries`, `/projects`, `/news`, `/contact` | Company information |
| `/quote` | Quote request, and emergency call-out with `?urgent=1` |
| `/survey` | Site survey request |
| `/feedback` | Short feedback form, opened from a QR code |
| `/admin` | Staff dashboard. Works only with the optional Node server below |

## Run it on your computer

```bash
npm install
npm run dev        # http://localhost:5173
npm test
npm run build      # finished site in dist/
```

## Where forms go

The site never says "received" unless a server confirmed it. There are two possible receivers:

1. **ORAC (the intended setup).** Set these when building the site, for example in Vercel's environment settings:

   | Setting | Value |
   |---|---|
   | `VITE_ENABLE_ORAC_IOS_SYNC` | `true` |
   | `VITE_ORAC_IOS_API_URL` | The ORAC API address, ending in `/api/leads` |
   | `VITE_GOOGLE_CLIENT_ID` | Optional. Shows "Continue with Google" to fill in name and email |

   ORAC must also allow this site's address. `scripts/preview-public-release.mjs` checks a setup before it is used.

2. **The Node server in `server/`.** Used when the first setting is off. It stores enquiries in a file and runs the
   `/admin` dashboard. Vercel does not run it. See [DEPLOY.md](DEPLOY.md).

If neither is available, forms show an error and keep what the visitor typed, and the survey page asks for a preferred
date instead of offering times.

## Changing content

- Company facts, services, projects and news are in `src/data/content.js`. All visitors see exactly that.
- Images are in `public/assets/real-images`. The pavers photo is the only one still loaded from WordPress.
- The chat answers come from `src/api.js`, and from `server/faqs.json` when the Node server is used.
- The content editor in `/admin` saves drafts in one browser. It does not publish. Export the draft and add it to
  `content.js`.

**Only publish what ORAC can prove.** Do not add client quotes, safety records, certificates or savings figures without
a source. `test/public-content.test.js` blocks the ones that were removed in December 2026. The source for the current
company facts is the company profile, `Orac Finale.pdf`.

## Management still needs to confirm

These come from the company profile, but someone at ORAC should confirm them before this becomes the official site:

1. Permission to name Zimplats, Metallon Gold, AFMINE, Freda Rebecca, ZPC, Mimosa and Arcturus.
2. That the project details listed for them are not confidential.
3. All branch phone numbers, and which WhatsApp number is watched.
4. That the emergency number is answered 24 hours a day.
5. That the TRU-TRAC distributorship is current, and "Hwesa Homes" is the right brand name.

## Other documents

- [DEPLOY.md](DEPLOY.md): running the optional Node server.
- [WORDPRESS_CONTENT_MIGRATION.md](WORDPRESS_CONTENT_MIGRATION.md): content notes for the WordPress site, October 2026.
