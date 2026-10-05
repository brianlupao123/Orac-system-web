# Deploying and running Orac Systems

One Node process serves the website, the enquiry API and the staff dashboard.

## 1. Configure
```bash
cp .env.example .env      # then edit it
```
Minimum for a real launch: `ADMIN_PASSWORD`, `SESSION_SECRET`, and the SMTP settings (`SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`, `NOTIFY_EMAIL`).
Without SMTP, enquiries are still saved and visible in the dashboard, but nobody is emailed.

Gmail: turn on 2-step verification, create an "app password", use `smtp.gmail.com`, port `587`.

## 2. Run
```bash
npm install
npm test                  # 16 backend tests
npm run build             # builds the website into dist/
npm start                 # http://localhost:4000  (site at /, staff at /admin)
```
During development use two terminals instead: `npm run server` and `npm run dev`.

## 3. Host it (pick one)

**A. A small VPS (most control, cheap)**
1. Install Node 20+, clone the project, follow steps 1 and 2.
2. Keep it alive: `npm i -g pm2 && pm2 start server/index.js --name orac && pm2 save && pm2 startup`.
3. Put Nginx or Caddy in front for HTTPS (Caddy gets certificates automatically) and set `TRUST_PROXY=1`.

**B. Docker**
```bash
docker build -t orac .
docker run -d -p 4000:4000 --env-file .env -v orac-data:/data orac
```
The `-v` volume keeps enquiries when the container is replaced.

**C. A platform (Render, Railway, Fly)**
Build command `npm install && npm run build`, start command `npm start`, add the `.env` values as environment variables, and **attach a persistent disk** and set `ENQUIRIES_FILE` to a path on it. Without a disk, free tiers wipe the file on every deploy.

## 4. Day-to-day
- Staff open `/admin`, sign in, and work each lead through new, contacted, quoted, won or lost, adding notes.
- The dashboard refreshes every 30 seconds. Emergency requests have a red edge.
- "Export CSV" gives a spreadsheet of everything.
- **Backups:** the data is one file (`server/data/enquiries.json`, or `ENQUIRIES_FILE`). Copy it daily. A `.bak` of the previous version is kept next to it.

## 5. Known limits (be honest with stakeholders)
- Storage is a JSON file. Fine for tens of enquiries a day on one server; move to a database (SQLite or Postgres) if it grows or runs on several servers.
- One shared staff password, no per-person accounts or audit trail.
- Rate limiting is in memory and resets on restart.
- Nothing has been load-tested, and this build was not run end to end where it was written. Run the checklist in README.md first.
- Personal data (names, phones, emails) is stored on that server. Decide who may access it and how long you keep it.
