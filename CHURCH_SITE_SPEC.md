# Berea Baptist Church Website: Build Spec

> Written for a coding agent (Claude Code / Codex). Read this whole file before writing code. Build in the phases below, in order. Where a decision is marked **[TBD]**, ask the owner or use the stated default and leave a `TODO(owner)` comment.

---

## 1. Goal

A fast, mobile-first church website that:

1. Tells visitors who the church is and when/where it meets.
2. Streams services live and hosts a searchable sermon archive.
3. Shows how to give (bank transfer details only, no payment gateway).
4. Is easy for 1-2 non-technical admins to keep current (sermons, events) via **Google Sheets**.
5. Can be handed over to another maintainer later, with a later phase adding a CRM.

## 2. Hard constraints

| Constraint | Detail |
|---|---|
| Budget | Free or near-free. Free-tier hosting only. Domain is bought at launch (the only paid item). |
| Audience devices | Mixed phones and desktops, often on weak or expensive mobile data. Performance is a feature. |
| Maintainers | Owner (full stack) plus 1-2 non-technical admins who only touch Google Sheets. |
| Payments | **No payment gateway.** Giving is bank details with copy buttons. Gateway is out of scope. |
| Languages | English at launch. Yoruba (`yo`) and Hausa (`ha`) routing and string structure must exist from day one; translations come later. |
| Handover | Everything must be understandable by someone else: clear README, no clever magic, church-owned accounts. |

## 3. Stack

- **Framework:** Astro (latest stable), static output (`output: 'static'`). TypeScript.
- **Styling:** Tailwind CSS or plain CSS with design tokens (CSS variables). No heavy UI frameworks. Ship near-zero client JS; use small islands only where needed (copy button, event filter, mobile nav).
- **Content:** Markdown/JSON in repo for static content; Google Sheets (published CSV) for sermons and events.
- **Hosting:** Cloudflare Pages (preferred) or Vercel, free tier. Deploys from GitHub.
- **Forms:** Web3Forms or Formspree free tier (decide at build; abstract behind one config value).
- **Video:** YouTube via a lightweight facade (e.g. `lite-youtube-embed`) using `youtube-nocookie.com`. No Facebook SDK/embeds.
- **Package manager:** pnpm or npm (pick one, document it).

## 4. Information architecture

Pages (all must exist in Phase 1):

| Route | Purpose | Data source |
|---|---|---|
| `/` | Home: static hero (headline, service times, CTAs: Plan a Visit + Watch Live), year-theme banner (title + memory verse), short pastor's welcome, latest sermon, upcoming events, "get involved" cards (groups, prayer, serve), location with map links, giving CTA | services.json, Sheet, config |
| `/visit` | **Plan a Visit / New Here?**: what to expect, service times (in-person and online), address, parking, dress, children's ministry, FAQ | Markdown + services.json |
| `/about` | Who we are, history, pastor's welcome | Markdown |
| `/beliefs` | **Optional.** Build only if the owner supplies written doctrinal text **[TBD]**. The church's yearly theme and memory verse (1 Peter 2:2 for 2026, confirmed) live in `year-theme.json` and show on Home and About regardless | Markdown |
| `/next-steps` | The 4-step path (Appendix A.6): confess your faith, membership class, baptism, become a member / attend weekly. Each step has a short explanation and an interest form | Markdown + form service |
| `/leadership` | **Pastor featured first** (photo, name, role, short bio). Other leaders (music director, secretary, etc.) secondary. The **Deaconate** (names only) sits in a collapsed "Deaconate" section using a native HTML `<details>` element (no JS) | `src/data/leaders.json` |
| `/ministries` | Ministries and auxiliary groups with description and contact (list in Appendix A.4) | `src/data/ministries.json` |
| `/sermons` | Archive: search/filter by series, speaker, date; paginated | Sheet (Sermons tab) |
| `/sermons/[slug]` | Single sermon with embedded video | Sheet |
| `/live` | Livestream page using the channel's permanent live embed | config |
| `/events` | Upcoming events (past hidden or in a collapsed "past" list), each with an **Add to calendar** (.ics) link generated at build | Sheet (Events tab) |
| `/events/[slug]` | Single event detail | Sheet |
| `/give` | Giving details (see section 7) | `src/data/giving.json` |
| `/contact` | Contact details, map link, contact form, prayer request form | config + form service |
| `/blog`, `/blog/[slug]` | Posts in Markdown content collection | Markdown |
| `/privacy` | Short plain-language privacy notice: what the forms collect, who receives it, how long it is kept. **[TBD: owner to confirm; check Nigerian data-protection requirements with someone qualified]** | Markdown |

Global: header nav, footer (service times, address, socials, give link), 404 page, `sitemap.xml`, `robots.txt`, RSS for sermons and blog (nice to have).

## 5. Services and livestream

- `src/data/services.json` holds the weekly schedule, **3-4 services per week**. Schema:
  ```json
  [
    { "id": "sunday-worship", "name": "Worship Service", "recurrence": { "freq": "weekly", "day": "Sunday" }, "start": "09:00", "end": "10:45", "streamed": true },
    { "id": "midweek", "name": "Midweek Service", "recurrence": { "freq": "weekly", "day": "Wednesday" }, "start": "17:30", "end": "19:00", "streamed": false },
    { "id": "aglow-vigil", "name": "Aglow Night Vigil", "recurrence": { "freq": "monthly", "nth": "last", "day": "Friday" }, "start": "20:00", "end": null, "streamed": false }
  ]
  ```
- Home and footer render the next upcoming service computed at build time **and** a client-side "next service" countdown that degrades gracefully with no JS.
- Timezone: `Africa/Lagos` (site config).
- `recurrence` supports `weekly` (day) and `monthly` (nth: `first|second|third|fourth|last` plus day), because the church has both (e.g. the "last Friday" vigil). Generate Add-to-Calendar `.ics` files with proper `RRULE`s (e.g. `FREQ=MONTHLY;BYDAY=-1FR`). Full seed data is in Appendix A.3; `streamed` values there are **[TBD: owner confirms which services are streamed]**.
- `/live` embeds the YouTube channel's permanent live URL: `https://www.youtube-nocookie.com/embed/live_stream?channel=<CHANNEL_ID>`. Channel ID is a config value, so **no weekly link edits** are needed. Show a friendly "Not live right now, here's the latest sermon" state. Link out to the Facebook page as a secondary option.
- Streaming itself (vMix to Facebook + YouTube) is outside this repo; document it in `docs/streaming.md` for the media team.

## 6. Google Sheets as the admin CMS

One Google Sheet with tabs **Sermons**, **Events** and **Announcements**, each tab "Published to the web" as CSV. The site reads these CSV URLs **at build time**.

### 6.1 Sermons tab columns
`id` (optional; slug generated if blank) · `date` (YYYY-MM-DD) · `title` · `speaker` · `series` · `scripture` · `youtube_url` · `description` · `published` (TRUE/FALSE)

### 6.2 Events tab columns
`id` (optional) · `title` · `start` (YYYY-MM-DD HH:mm) · `end` (optional) · `location` · `category` · `description` · `image_url` (optional) · `published` (TRUE/FALSE)

### 6.2a Announcements tab columns
`title` · `body` (short plain text) · `show_from` (YYYY-MM-DD) · `show_until` (YYYY-MM-DD) · `published` (TRUE/FALSE)

Used for the short notices a weekly bulletin carries (upcoming meetings, thanksgiving preparation, and so on). Home shows active announcements; expired ones disappear automatically at build.

**Privacy rule:** the printed weekly bulletin contains members' phone numbers, birthdays, attendance figures and family notices. **Never publish the bulletin or those details as-is.** Announcements are written for the public, and anything about a named private individual (funerals, celebrations) needs that family's consent first. Do not reproduce song lyrics from the bulletin.

### 6.3 Build-time loader requirements
- Fetch CSVs in a single loader module (`src/lib/sheets.ts`). Parse with a real CSV parser (e.g. `papaparse`), not `split(',')`.
- **Validate every row** with a schema (Zod). Rules: valid date, non-empty title, `youtube_url` must be a recognised YouTube watch/short/youtu.be URL (extract the video ID), booleans parsed strictly.
- **On invalid rows:** skip the row, print a clear warning (row number, column, reason) in the build log. **If the fetch fails entirely or zero valid rows come back from a tab that previously had rows, fail the build.** A failed build keeps the last good deployment live, which is the desired safety net.
- Slugs: `YYYY-MM-DD-title-slug`; guarantee uniqueness.
- Events: filter upcoming vs past at build time using the configured timezone.
- Sheet CSV URLs live in env vars (`SHEET_SERMONS_CSV_URL`, `SHEET_EVENTS_CSV_URL`), never hard-coded.

### 6.4 Sheet setup (document in `docs/admin-guide.md`)
- Data validation: `published` as checkbox/dropdown, `category` as dropdown, date columns as date validation, `youtube_url` checked with a regex rule.
- Admins get edit access to the Sermons, Events and Announcements tabs **only**. Protect header rows and any config tabs.
- **Never put giving details or secrets in the Sheet.**

### 6.5 Rebuild triggers
- **Scheduled:** GitHub Actions cron (every 30-60 min) calls the host's deploy hook, or a Cloudflare cron-triggered build. Keep the deploy hook URL in secrets.
- **Manual "Rebuild now":** a Google Apps Script bound to the Sheet adds a custom menu (**Site > Rebuild now**) that POSTs to the deploy hook. Store the hook URL in Script Properties, not in the code. Show a toast: "Rebuild started, changes appear in a few minutes."
- Document expected latency in the admin guide.

## 7. Giving page (security-sensitive)

- Static page rendering from `src/data/giving.json`: account name, account number, bank name, and a list of giving categories, each with a **suggested narration format**.
- **Seed values (Appendix A.7)** were transcribed from a photo of the printed brochure. **The owner/treasurer must verify the account name and number against the bank before launch.**
- **Categories (owner-supplied):** (1) **Bless the Church**, (2) **Bless a Person**, (3) **Contribute for a Need**, a list of whatever the church currently lacks. **All gifts go into the one church account; the church handles any onward distribution offline (confirmed by the owner).** The page must say so plainly (for example, "All gifts are received into the church account"), and the narration tells the finance team the purpose.
- The "needs" list lives **in `giving.json` for now** (edited by the owner only). If the church wants admins to update needs from the Sheet later, that is a deliberate owner decision: only needs' names/descriptions may come from the Sheet, **never** the account details.
- Optional extra category **[TBD]**: the bulletin mentions a monthly Global Missions Board offering (last Sunday of the month).
- Each value has a one-tap **Copy** button (Clipboard API with a `select()` fallback) and visible "Copied" confirmation. Must work without hurting page weight.
- Show a clear note: "Always confirm the account name matches [church name] before sending."
- **This is the highest-risk content on the site.** Protect it:
  - Add `.github/CODEOWNERS` so `src/data/giving.json` and `src/pages/give*` require the owner's review.
  - Branch protection on `main` (PR + owner approval) once handover happens.
  - Do not load giving data from any external/editable source.
- No payment code, no third-party scripts on this page.

## 8. Contact and prayer requests

- Contact details (address, phone, email, social links) from site config.
- **Location:** link to Google Maps directions plus an optional click-to-load map embed (do not load the embed until the user clicks, to save data).
- **Contact form** and a combined **Prayer / counselling request form** (a "request type" dropdown) via the form service, with a honeypot field and basic client + server validation. Success and error states.
- Prayer requests are sensitive: put a sentence on the form saying who receives them. Offer an "anonymous" option (name optional). Do not log submissions in the repo or analytics.
- **Recipients (owner-supplied, Appendix A.8):** the Pastor, the Pastor's wife ("Mummy Pastor"), the Secretary, and "Uncle Toyo". **[TBD: confirm names and supply email addresses]**.
- **Recommended routing:** send the form to **one church-owned shared mailbox/alias** that forwards to those people, rather than hard-coding four personal emails. Recipients can then change without code changes or form-service reconfiguration, and this survives the handover.
- Counselling requests can go to the same alias but should reach only the people the owner names.

## 9. Internationalisation

- Use Astro's i18n routing: locales `en` (default), `yo`, `ha`. `prefixDefaultLocale: false`.
- All UI strings live in `src/i18n/{en,yo,ha}.json`. Components use a `t('key')` helper. `yo.json` and `ha.json` may be empty at launch and **fall back to English per key**.
- Ship only English in the language switcher until translations exist (config flag `ENABLED_LOCALES`).
- Content collections (blog, about) should support per-locale files with English fallback.
- Set `lang` and `hreflang` correctly.

## 10. Performance, accessibility, SEO

**Performance budget (enforce in CI with Lighthouse CI or equivalent):**
- Home page: under ~150 KB transferred on first load (excluding lazy-loaded media), LCP < 2.5 s on throttled Slow 4G / mid-range Android.
- Images: Astro `<Image>`, AVIF/WebP, explicit dimensions, lazy loading, responsive `srcset`. Hero image budget ~80 KB.
- Fonts: self-host, subset, `font-display: swap`, max 2 families / 3 weights. System font stack fallback. **Subsets must cover Yoruba and Hausa characters** (see 11.3), because the i18n routing will need them even though only English ships at launch.
- No client-side framework runtime unless an island genuinely needs it.
- YouTube only via facade; load player on click.

**Accessibility:** WCAG 2.2 AA. Semantic landmarks, visible focus, keyboard-operable nav and copy buttons, sufficient contrast, alt text, `prefers-reduced-motion` respected, touch targets >= 44px. Test with a screen reader pass on key pages.

**SEO:** unique titles/descriptions, Open Graph/Twitter cards, JSON-LD (`Church`/`Organization`, `Event` for events, `VideoObject` for sermons), canonical URLs, sitemap.

## 11. Design and theming

> Name, colours, fonts, address and references are supplied below. The logo and photos will be delivered **directly to the coding agent** by the owner: until they arrive, use neutral placeholders and keep everything token-driven so they can be dropped in without touching components.

### 11.1 Identity
- **Church name:** Berea Baptist Church
- **Logo files:** supplied by the owner later, with photos (`/public/brand/`). The print logo is a circular emblem (a building and an open book) plus a dark wordmark "BEREA / Baptist Church / Surulere". Expect it to need a light and a reversed (on-purple) version **[TBD: ask owner]**.
- **Address, service times, contacts, socials:** see Appendix A. Single source of truth: `src/data/site.ts` and `services.json`.
- **Tone:** warm, welcoming, modern, uncluttered, plain friendly language (inferred from the reference sites; owner can correct).

### 11.2 Colour tokens (owner-supplied palette)

| Token | Hex | Intended role |
|---|---|---|
| `--color-purple` | `#9900CE` | Primary brand: header, footer, hero overlay, primary buttons, links on light backgrounds |
| `--color-white` | `#FFFFFF` | Main page background, text on purple |
| `--color-gold` | `#D2AE62` | Accent: highlights, dividers, icons, buttons on purple. Use sparingly |
| `--color-bronze` | `#79614F` | Secondary: secondary headings/text on light surfaces, borders |
| `--color-sand` | `#D3CDB6` | Soft surface: alternating section backgrounds, cards |
| `--color-ink` | `#1C1423` | **Agent-proposed** near-black for body text. Not from the owner; confirm |

**Brand vs. yearly theme (confirmed by the owner):** **purple is the permanent brand colour.** The gold, bronze and sand tones were this year's (2026) theme palette, which is why the 2026 print materials show them without purple. Keep purple and white as permanent brand tokens. Define the gold/bronze/sand tones as **yearly accent tokens** (`--year-accent`, `--year-accent-dark`, `--year-surface`) in one place beside `year-theme.json`, and let `--color-gold`, `--color-bronze` and `--color-sand` alias them. Next year's theme can then change those without touching the brand colour or any component. The tree-on-a-hill artwork in the 2026 print materials is also year-specific; use it only if the owner supplies it.

**Contrast warning (hand-estimated, verify with a contrast checker and in CI):**
- White on purple ~6.5:1, so OK for all text.
- Bronze on white ~5.8:1, OK.
- Gold on white ~2.1:1, **fails**. Never use gold as text on white or sand.
- Gold on purple ~3:1, so large text and UI elements only.
- Purple on sand ~4:1, **fails for small text**.
- Use `--color-ink` for text on gold, sand and white. For gold buttons, use ink text.
- If a darker purple is needed for small text on light surfaces, derive a deeper shade of the same hue as `--color-purple-deep` and document it. Do not alter the five base colours.

**Usage:** purple carries the brand (header, hero, footer, primary buttons), white is the default page, sand alternates section backgrounds, gold is an accent, and bronze handles supporting text and borders. Avoid gradients and heavy decoration.

### 11.3 Typography
Owner delegated the choice. Selected pairing (both open-licence, self-hosted as WOFF2):
- **Headings: Fraunces** (soft, warm serif, close in spirit to the ornate serif feel of the printed material). One weight: **700**.
- **Body/UI: Nunito Sans** (friendly, very readable on small phone screens). Weights **400** and **700**.
- That is 3 weight files total. Use `font-display: swap`, `size-adjust` fallbacks (Georgia for headings, system-ui for body) to avoid layout shift.
- **Glyph coverage is mandatory:** Yoruba needs dotted/accented letters (ẹ ọ ṣ Ẹ Ọ Ṣ, and tone-marked forms such as ọ́ ẹ̀ à á è é ì í ò ó ù ú) and Hausa needs ɓ ɗ ƙ ʼ. Subset for `latin` + `latin-ext` (and the `vietnamese` block if needed for the dotted vowels). Add a build-time or manual test page rendering these test strings and confirm nothing falls back to another font or shows broken combining marks. If a combination renders badly, swap the family (do not ship broken glyphs).

### 11.4 Reference sites and what to borrow

> These notes come from the text and structure of each homepage. Visual styling (layout, imagery, type) was **not** assessed. The owner should save screenshots of the parts they like into `docs/design-references/` with a one-line note each, and the agent should use those as the visual guide.

| Site | Borrow | Do not copy |
|---|---|---|
| **joincci.org** (Celebration Church International) | Warm "Welcome home" hero tone; "community" cards (membership classes, counselling, celebrations); lead pastor section | Campus finder (multi-campus; out of scope) |
| **mercychurchnw.com** | "New Here?" nav entry leading to Plan a Visit; hero that states service times directly; time and location block with Apple Maps and Google Maps links; latest-message block; pastor's personal invitation note; ministries grouped by age/audience (kids, teens, youth, young adults, women); "Church for everyone" cards (groups, prayer, serve); newsletter sign-up; footer with contact, socials and review link | Third-party church-platform dependencies (Church Center links) |
| **thepearl.church** | **Next Steps** section; Beliefs page; service times split into In-Person and Online; Discipleship and Resources/Devotionals pages; a dedicated Spanish-language section (the model for the Yoruba and Hausa sections); friendly welcome-team copy | Heavy mega-nav; keep the top nav to ~6 items |
| **tcnlekki.com** | **Watch Live** as a prominent nav item; weekly recurring services listed with **Add to Calendar**; embedded map and contact block; prayer/counselling request prompt; membership and connect-group calls to action; departments; sermons, blog and news sections | The 5-slide hero slider (heavy on weak data, poor accessibility; use one static hero); member login/registration (CRM phase) |

### 11.5 Features derived from the references

**Phase 1 (launch):** Plan a Visit page; Next Steps page with interest forms; Beliefs page; pastor's welcome on home; service-times block (in-person and online); Watch Live in the main nav; latest sermon on home; events with Add to Calendar (.ics); map links (Apple and Google) with click-to-load embed; ministries grouped by audience; prayer/counselling request form; optional newsletter sign-up **[TBD]**; social links; Give.

**Later phases:** member registration/login, connect-group sign-up, departments portal, devotionals/resources library, campus finder (only if relevant).

### 11.6 Layout principles
- Mobile-first. One static hero (image, headline, service times, two buttons: **Plan a Visit** and **Watch Live**). No carousels, no autoplay video.
- Primary nav (about six items): Plan a Visit, About, Ministries, Sermons, Events, Give, with **Watch Live** as a distinct button.
- Section rhythm: white and sand alternating; purple for header, hero and footer.
- Real photos of the congregation, compressed per the performance budget **[TBD: owner supplies]**.
- All colours, spacing, radius and type live in `src/styles/tokens.css`. Rebranding is a one-file change. Dark mode only if the owner asks.

### 11.7 Still needed from the owner
Logo and photos (sent directly to the agent), screenshots of the reference-site elements they like, and the other items in section 18 (YouTube channel ID and streamed services, map pin, prayer-inbox emails, group schedules, page copy).

## 12. Suggested repo structure

```
/
├─ astro.config.mjs
├─ .github/
│  ├─ CODEOWNERS
│  └─ workflows/ (ci.yml, scheduled-rebuild.yml)
├─ docs/
│  ├─ README-handover.md
│  ├─ admin-guide.md        # for non-technical admins (Sheets)
│  └─ streaming.md          # vMix -> Facebook + YouTube notes
├─ public/ (brand/, favicons, robots.txt)
├─ src/
│  ├─ components/
│  ├─ content/ (blog/, about/)
│  ├─ data/ (services.json, leaders.json, ministries.json, giving.json, site.ts)
│  ├─ i18n/ (en.json, yo.json, ha.json, utils.ts)
│  ├─ layouts/
│  ├─ lib/ (sheets.ts, youtube.ts, dates.ts)
│  ├─ pages/
│  └─ styles/ (tokens.css, global.css)
└─ .env.example
```

## 13. Environment variables (`.env.example`)

```
SITE_URL=
SHEET_SERMONS_CSV_URL=
SHEET_EVENTS_CSV_URL=
YOUTUBE_CHANNEL_ID=
FORM_ENDPOINT_KEY=
TIMEZONE=Africa/Lagos
ENABLED_LOCALES=en
```
Never commit real values. Deploy hook URLs live only in GitHub/host secrets and Apps Script properties.

## 14. Milestones and acceptance criteria

**M1: Skeleton + tokens.** Repo, Astro config, i18n routing, layout, nav/footer, tokens file, CI (build, typecheck, lint, Lighthouse). *Done when:* all routes render with placeholder content and CI is green.

**M2: Static content pages.** Home, Plan a Visit, About, Beliefs, Next Steps, Leadership, Ministries, Give, Contact, Blog, 404, with placeholder copy from JSON/Markdown. *Done when:* Giving copy buttons work, contact/prayer forms submit to the test endpoint, pages meet the performance budget.

**M3: Sheets-driven sermons and events.** Loader with validation, sermons archive + detail, events list + detail, `/live`. *Done when:* editing a row in the test Sheet and rebuilding changes the site; a deliberately broken row is skipped with a clear log; an empty/failed fetch fails the build.

**M4: Automation + admin tooling.** Scheduled rebuild, Apps Script "Rebuild now" menu, admin guide with screenshots. *Done when:* a non-technical person can add a sermon and see it live following only the guide.

**M5: Launch hardening.** Real content, SEO/JSON-LD, accessibility pass, throttled-phone test, CODEOWNERS, domain connected, analytics only if privacy-friendly (e.g. Cloudflare Web Analytics) and the owner wants it. *Done when:* the launch checklist in `docs/README-handover.md` is fully ticked.

## 15. Handover requirements

- Domain, hosting, repo, form service, and Google Sheet owned by a **church-owned email**, with at least **two people having owner access** to each.
- `docs/README-handover.md`: architecture in one page, how to run locally, env vars, how deploys work, where each kind of content lives, who to contact, and a "if the site breaks" runbook.
- `docs/admin-guide.md`: plain-language steps for adding a sermon, adding an event, un-publishing a row, using Rebuild now, and expected delay.

## 16. Out of scope (later phases)

- **CRM:** member records, groups, attendance. Needs its own spec; keep the Sheet-loader and content layers cleanly separated so a CRM can replace the Sheet later.
- Payment gateway (only if the church gets verified).
- Full Yoruba and Hausa translations (structure exists, content later).
- Member login/registration, connect-group sign-up portals, or any user-generated content (interest forms only for now).
- Campus finder (only relevant if the church has multiple campuses).

## 17. Working agreements for the coding agent

- Prefer boring, well-documented solutions; this will be handed to someone else.
- Small, reviewable commits per milestone; descriptive messages.
- Ask before adding any dependency that ships client-side JS above ~10 KB.
- Never hard-code secrets, account numbers (other than placeholder data), or Sheet URLs.
- Use clearly fake placeholder content (e.g. `0000000000`) until the owner supplies real data.
- When a **[TBD]** blocks progress, use the stated default, leave `TODO(owner)`, and list all open TODOs at the end of each milestone.

## 18. Open items and blockers

| Item | Blocks | Status |
|---|---|---|
| **YouTube account/channel** (owner must create it, enable live streaming, which can take up to 24 hours to activate) | `/live` page, YouTube sermon embeds, the vMix simulcast | **Owner action pending.** Owner asked to be reminded |
| **YouTube channel ID**, which services are streamed, **Google Maps pin** for the address | `/live`, `/visit`, `/contact` | Waiting on the YouTube account |
| **Logo and photos** | Final branding, hero, leadership page | Owner sends directly to the agent, last |
| **Prayer/counselling recipient emails** (and the "Mummy Pastor" name) | Forms routing | Owner will send later |
| **Domain** | `SITE_URL`, hosting connection | Purchased; registration pending. Confirm it is registered under a **church-owned** account, with a second owner |
| **Auxiliary-group schedules and descriptions** | `/ministries` | Owner to supply |
| **Next Steps copy**, **Plan a Visit details** (dress, parking, children), **About text** | `/next-steps`, `/visit`, `/about` | Owner to supply |
| **Written doctrinal text** | `/beliefs` (optional page) | Owner to say whether it exists |

**Agent rule:** where an item is blocked, build the feature with config-driven placeholders (for example `YOUTUBE_CHANNEL_ID` unset shows the "Not live right now" state), leave a `TODO(owner)`, and list these blockers at the end of every milestone. Never invent values.

---

## Appendix A: Seed content (owner-supplied)

> Transcribed from photos of the printed brochure and the weekly bulletin, plus the owner's messages. **Treat as a first draft and verify against the church** (photo-reading can introduce typos, especially in names and numbers).

### A.1 Identity and contacts
- **Church:** Berea Baptist Church, Surulere
- **Address:** 1-3 Ishau Adewale Street, Off Modupe Johnson Crescent, Off Adeniran Ogunsanya Street, Surulere, Lagos, Nigeria
- **Socials (confirmed):** Facebook `@baptistberea`; Instagram `@baptistberea`; Twitter/X `@baptistberea_` (note the trailing underscore). YouTube channel: **[TBD: owner is still creating the account; see section 18]**.
- **Contact method for the public:** prefer one church contact (shared email and/or WhatsApp number) over individual personal numbers. **[TBD: owner supplies]**.

### A.2 Yearly theme (`src/data/year-theme.json`, updated each year)
```json
{
  "year": 2026,
  "title": "My Year of Spiritual Development",
  "tagline": "Growing in the Spirit",
  "longTitle": "My Year of Spiritual Development: Growing in the Gifts and the Fruits of the Holy Spirit",
  "verseRef": "1 Peter 2:2",
  "verse": "As newborn babes, desire the sincere milk of the word, that ye may grow thereby."
}
```
Render on Home as a banner and on `/about`. Keep this file separate from the doctrinal statement of faith.

### A.3 Services and weekly activities
| Activity | When | Notes |
|---|---|---|
| Worship Service | Sundays 9:00-10:45 am | Primary service; **[TBD streamed?]** |
| Sunday School | Sundays 10:45-11:20 am | Membership Class meets at this same time |
| Discipleship Lifestyle | Sundays 11:20-11:55 am | Teaching time |
| Midweek Service | Wednesdays 5:30-7:00 pm | Bible study and midweek prayer, physical gathering |
| When Saints Pray | Saturdays 7:00-8:00 am | Morning prayer |
| Choir Practice | Saturdays 5:00 pm | Listed on the brochure |
| Aglow Night Vigil | Last Friday of the month, from 8:00 pm | Monthly |
| Workers' Prayer Gathering | Sundays 8:45-9:00 am | In the bulletin, workers only: **[TBD: show publicly?]** |
| Global Missions Board offering | Last Sunday of each month | Bulletin item; see giving |

Auxiliary groups (names confirmed by the owner): **Men's Missionary Unit (MMU)**, **Women's Missionary Service (WMS)**, **Girls' Auxiliary (G.A.)**, **Royal Ambassadors (R.A.)**, **Sunbeam**, and **Youths**. The bulletin says they meet after service on certain Sundays. **[TBD: owner supplies each group's meeting schedule and a short description]**

### A.4 Ministries (brochure)
Music Ministry; Children Ministry; Teens Ministry; Media & Publicity; Beautification; Utility Committee; Sunday School; Missions & Evangelism; Prayer Ministry; Ushers & Welcome Team. Plus the auxiliary groups in A.3.

### A.5 Leadership (names and roles from the brochure)
- Rev. Dr. Olajide Ayoola-Abolade: Pastor
- Pastor Toyosi Ayoola-Abolade: Music Director
- Mrs. Oluwakemi Shodeinde: Secretary
- Pastor Mrs. G. Ayoola-Abolade: appears in the bulletin (leads "Prayer Rain"). **[TBD: confirm role/title]**
- Deacons/Deaconesses (printed): Dns. Funmi Enitan; Dns. Damilola Onyenucheya; Dns. Mosunmola Oyeyemi; Dns. Abiodun Adekogbe; Dn. Tolulope Kehinde; Dns. Comfort Wahuma. Show names only, inside the collapsed "Deaconate" section on `/leadership`.
- **Phone numbers are printed on the brochure but must NOT be published for individuals** until the owner confirms each person agrees. Public web pages get scraped for spam.

### A.6 Next steps (path shown on `/next-steps`)
1. **Confess your faith / accept Jesus**, through conversations with the pastors or team.
2. **Membership Class**: Sundays during the Sunday School slot (10:45-11:20 am).
3. **Baptism.**
4. **Become a member and attend church weekly.**

Each step needs a short plain-language explanation **[TBD: owner supplies copy]** and a "tell us you're interested" form routed to the shared alias.

### A.7 Giving seed (`src/data/giving.json`)
```json
{
  "accountName": "Berea Baptist Church",
  "bank": "First Bank of Nigeria",
  "accountNumber": "2003861060",
  "categories": [
    { "id": "bless-church", "label": "Bless the Church", "narration": "CHURCH - [Your name]" },
    { "id": "bless-person", "label": "Bless a Person", "narration": "BLESS - [Person's name] - [Your name]" },
    { "id": "need", "label": "Contribute for a Need", "narration": "NEED - [Need name] - [Your name]" }
  ],
  "needs": []
}
```
All three categories go to the same church account; people handle any onward distribution offline. Narration formats are suggestions **[TBD: confirm wording with the finance team]**. **Verify the account details with the treasurer before launch.**

### A.8 Prayer and counselling recipients
Pastor (Rev. Dr. Olajide Ayoola-Abolade), "Mummy Pastor" **[TBD: name]**, the Secretary (Mrs. Oluwakemi Shodeinde), and "Uncle Toyo" (presumably Pastor Toyosi Ayoola-Abolade; **[TBD: confirm]**). Route via one shared church-owned alias (see section 8).

### A.9 Do not publish
Members' birthdays and phone numbers, attendance statistics, family notices such as funerals (without the family's consent), song lyrics (copyright), individual leaders' phone numbers (without consent), and anything with identifiable children's photos unless the parents agree.
