# Berea Baptist Church Website

The website for **Berea Baptist Church, Surulere**. It is a fast, mobile-first Astro site built for low data usage and straightforward church handover.

## Technology

- [Astro](https://astro.build/) with static output
- TypeScript and lightweight CSS design tokens
- Google Sheets CSV at build time for sermons and events
- Cloudflare Pages or Vercel compatible deployment

## Run locally

Install dependencies:

```powershell
pnpm install
```

Start the development server:

```powershell
pnpm dev
```

Open `http://127.0.0.1:4321` in your browser.

If pnpm’s local dependency-build policy prevents `pnpm dev`, run Astro directly:

```powershell
node .\node_modules\astro\astro.js dev --host 127.0.0.1 --port 4321
```

Create a production build with:

```powershell
pnpm build
```

## Configuration

Copy `.env.example` to `.env` and fill in the values supplied by the church/hosting provider. Never commit `.env` or deploy-hook URLs.

| Variable | Purpose |
| --- | --- |
| `SITE_URL` | Final public domain |
| `SHEET_SERMONS_CSV_URL` | Published CSV URL for the Sermons Google Sheet tab |
| `SHEET_EVENTS_CSV_URL` | Published CSV URL for the Events Google Sheet tab |
| `YOUTUBE_CHANNEL_ID` | Channel ID used for the permanent live-stream embed |
| `FORM_ENDPOINT_KEY` | Form service configuration |
| `TIMEZONE` | Defaults to `Africa/Lagos` |

Without Sheet URLs or a YouTube channel ID, the site intentionally shows safe empty states rather than fake content.

## Content management

- Static site details, service schedule, leadership, ministries, giving, and the yearly theme: `src/data/`
- Sermons and events: published Google Sheet CSVs, loaded in `src/lib/sheets.ts`
- Website copy and routes: `src/pages/`
- Branding colours and spacing: `src/styles/tokens.css`

Read the guides before changing church content:

- [Handover and recovery guide](docs/README-handover.md)
- [Google Sheets admin guide](docs/admin-guide.md)
- [Streaming guide](docs/streaming.md)

## Important launch checks

- Confirm the bank details in `src/data/giving.json` with the treasurer.
- Replace the `@OWNER` placeholder in `.github/CODEOWNERS`.
- Add church-owned email, form routing, map pin, real photos, and the YouTube channel ID.
- Do not publish members’ phone numbers, birthdays, attendance figures, or private pastoral notices.
- Keep at least two church representatives as owners of the domain, GitHub repository, hosting account, Google Sheet, and form service.

## Deployment

Connect the GitHub repository to Cloudflare Pages (preferred) or Vercel. Builds run from `main`; environment variables belong in the hosting provider’s secrets/settings. `.github/workflows/scheduled-rebuild.yml` can trigger a deploy hook every hour after `DEPLOY_HOOK_URL` is added to GitHub Actions secrets.
