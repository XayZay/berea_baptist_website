# Berea Baptist Church website handover

This is an Astro static site. Run `pnpm install` then `pnpm dev`; use `pnpm build` before deploying. Cloudflare Pages (or Vercel) builds from GitHub. Set the variables listed in `.env.example` in the host, never in the repository.

Static church data lives in `src/data`. Sermons and events come from published Google Sheet CSV URLs at build time through `src/lib/sheets.ts`. Invalid sheet rows are skipped with a warning; a failed fetch or no valid rows fails the build, retaining the last good deployment.

Before launch: replace `@OWNER` in `.github/CODEOWNERS`; verify giving data with the treasurer; add church-owned contact/form details; add the YouTube channel ID and map pin; review privacy notice; replace placeholder copy/photos; confirm all external accounts have two church owners.

If a deployment fails, check the host build log for a Sheets row warning or missing environment variable. Correct the Sheet row, then trigger a rebuild. If needed, unpublish a bad row; the prior production deployment remains live.
