# GitHub Copilot / AI Agent Instructions for `sound-4-friends`

Short, actionable guidance for AI code contributors: how the app is organized, where to make changes, and examples of idiomatic edits.

## Quick facts
- Framework: React + TypeScript (Vite). Entry: `index.tsx` → `App.tsx`.
- Router: Hash-based routing (`HashRouter`) — public pages and an `/admin` section.
- State: Global podcast state is in `contexts/PodcastContext.tsx` (in-memory; no backend persistence).
- Dev commands: `npm install`, `npm run dev` (port 3000), `npm run build`, `npm run preview`.
- Env: `GEMINI_API_KEY` is read in `vite.config.ts` (set in `.env.local` if needed).

## Big picture / architecture
- Single Page App with two major surface areas:
  - Public site (Home, Episode detail, RSS preview) — components live under `pages/` and `components/`.
  - Admin UI (`/admin/*`) — pages under `pages/admin/` and `layouts/AdminLayout.tsx` for management flows.
- Data flow:
  - Initial data (episodes, podcast meta) comes from `utils/constants.ts` and is loaded into `PodcastProvider`.
  - `PodcastContext` exposes CRUD-like methods (add/update/delete) that change in-memory state only.
  - `utils/rssGenerator.ts` creates an RSS XML string from `meta` + `episodes`; the admin UI exposes this string to copy as `rss.xml`.
- Files under `upload/` are intended as static assets (images, audio) used by the app; admin upload UI simulates uploads by creating blob URLs or using example external URLs.

## Important patterns & project-specific conventions
- German content and messages are used throughout the UI — keep strings in German unless intentionally changing locale.
- Sanitization and validation is centralized:
  - `utils/security.ts` provides `sanitizeHTML`, `stripHTML`, `isValidURL`, `isValidSlug` — use these helpers for any input handling or new fields that accept HTML/URLs.
- Slugs: URL slugs are lowercase, numbers and hyphens only (`isValidSlug` regex). When creating slugs, follow the same discipline (see `EpisodeEditor` auto-generate).
- Date handling: `EpisodeEditor` stores publish dates as ISO strings with a fixed time (YYYY-MM-DD → `YYYY-MM-DDT10:00:00Z`) — mirror this when programmatically adding episodes.
- Styling: Tailwind loaded via CDN in `index.html`. Tailwind colors are extended there (`accent`, `card`, `dark`), so use these classes for consistent look.
- Routing: Because the app uses `HashRouter`, public links to episodes are `/#/episode/<slug>` — use the same when generating links consumed outside the router.

## Where to make changes (rules of thumb)
- UI changes: `components/` and `pages/`.
- Data model updates (Episode, PodcastMetadata): `types.ts` and update `utils/constants.ts` for sensible defaults and fixtures.
- Global state or cross-page logic: `contexts/PodcastContext.tsx` — update provider and hooks here, keeping the API shape stable (method names used across the admin pages).
- RSS logic: edit `utils/rssGenerator.ts` for feed format changes. Tests/changes should include example output and ensure RFC822 dates using `toUTCString()`.

## Examples of common edits
- Add a new property to episodes (e.g., `explicit: boolean`):
  1. Update `types.ts` Episode interface.
  2. Update `utils/constants.ts` default episodes to include the field.
  3. Update `EpisodeEditor` form state, validation, and `validateForm()`.
  4. Update `utils/rssGenerator.ts` to include `<itunes:explicit>` based on the new property.

- Ensure safe HTML output for show notes:
  - When rendering `content` use `dangerouslySetInnerHTML={{ __html: sanitizeHTML(content) }}` and prefer `sanitizeHTML` from `utils/security.ts`.

## Developer workflows & debugging tips
- Run locally: `npm install` then `npm run dev` (Vite runs on port 3000, host `0.0.0.0` by default per `vite.config.ts`).
- Build & preview: `npm run build` then `npm run preview` to test production bundling.
- Environment variables: add `.env.local` with `GEMINI_API_KEY=your_key` when features expect it (the key is wired into `process.env.GEMINI_API_KEY` via Vite `define`).
- Playback debugging: Audio playback is controlled in `components/AudioPlayer.tsx`. If playback errors occur, check CORS and console logs; the player uses HTMLAudioElement events and catches promise rejections in play.

## What not to assume
- Edits in admin UI do not persist to disk or a real backend — they only update in-memory state. If you implement persistence, add a clear migration path and keep the in-memory fallbacks for dev mode.
- Some file upload UIs only simulate uploads (create blob URLs); do not rely on an upload API existing.

## Testing & validation
- There are no tests currently in the repo. When adding logic:
  - Add unit tests for parsing/formatting utilities (e.g., `rssGenerator`, `security` functions).
  - When changing RSS output, validate the generated XML using the validator links shown in `pages/admin/RSSFeed.tsx`.

## Helpful file references
- App entry & routing: `index.tsx`, `App.tsx`
- Global state & types: `contexts/PodcastContext.tsx`, `types.ts`, `utils/constants.ts`
- Uploads / static assets: `upload/` folder
- SEO / RSS: `utils/rssGenerator.ts`, `pages/admin/RSSFeed.tsx`, `pages/admin/SEOPage.tsx`
- Validation & sanitization: `utils/security.ts`
- Build config / env: `vite.config.ts` (port, host, env wiring)

---
If anything here is unclear or you want the instructions to emphasize a different area (tests, accessibility, or CI), tell me which sections to expand or add and I will iterate. Thank you!