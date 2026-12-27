# Architecture

## Overview

The site is a static React application hosted on Cloudflare Pages. A Cloudflare Pages Function handles contact submissions. There is no database, login, admin interface, or separate application server.

## Stack and commands

| Area | Implementation |
|---|---|
| UI | React, TypeScript, Vite, Tailwind CSS v4 |
| Hosting and API | Cloudflare Pages and Pages Functions |
| Spam protection and delivery | Cloudflare Turnstile and Telegram Bot API |
| Local content validation | `npm run validate:content` |
| Type check | `npm run typecheck` |
| Production build | `npm run build` (validates content, runs `tsc -b`, then Vite build) |

No separate lint or test scripts are configured.

## Data and assets

- `src/data/profile.json`: profile, navigation labels, page metadata, and home copy.
- `src/data/about.json`: profile text, education, tool groups, and experience. Experience is newest first.
- `src/data/projects.json`: descriptions, highlights, stack, screenshots, optional URLs, featured flag, and order. Featured entries appear in order in the carousel. The first image is the cover; Details shows the gallery and full stack. All entries appear on the all-projects page.
- `src/data/contacts.json`: contact methods and form copy.
- `src/data/portfolio.ts`: typed data adapter used by the UI.
- `public/images/`, `public/logos/`, and `public/project-images/`: portrait, contact icons, and project screenshots.

Reference asset filenames from JSON. Optional empty content and links are hidden. `scripts/validate-content.mjs` checks fields, URLs, and referenced files during build.

## UI structure

`src/App.tsx` contains page layout, navigation, section composition, and contact form. `src/FeaturedProjects.tsx` owns the featured carousel. `src/ProjectCard.tsx` contains project cards and the Details dialog. `src/Button.tsx` and `src/ui.tsx` provide shared controls and primitives.

Tailwind theme tokens, base styles, and breakpoints are in `src/styles.css`; keyframes are in `src/motion.css`. Keep repeated styling in shared components and theme tokens.

## Contact API

`functions/api/contact.ts` accepts `POST /api/contact` with JSON fields `reachability`, `message`, and `turnstileToken`. It checks content type, request size, field types and lengths, verifies Turnstile server-side, then sends the message and reachability details to Telegram.

| Status | Meaning |
|---|---|
| 200 | Turnstile passed and Telegram accepted the message |
| 400 | Invalid fields or failed/expired Turnstile token |
| 413 | Request body exceeds 12,000 bytes |
| 415 | Request is not JSON |
| 502 | Turnstile or Telegram provider failure |
| 503 | Required server configuration is missing |

Responses contain safe user-facing messages and disable caching. Provider details and secrets are not returned.

## Configuration and security

- `VITE_TURNSTILE_SITE_KEY` is public and is embedded in the frontend build.
- `TURNSTILE_SECRET_KEY`, `TELEGRAM_BOT_TOKEN`, and `TELEGRAM_CHAT_ID` are server-only values. Use `.dev.vars` for local Pages Function development and encrypted Cloudflare Pages secrets in production.
- Never place server secrets in source files, `VITE_` variables, logs, or client responses.
- Validate input before provider requests. Turnstile is the spam control for this version; there is no database or login.

## Local Pages Function

The Vite development server previews only the frontend. To exercise the Pages Function, build with `npm run build` and run `npx wrangler pages dev dist` with local variables configured. See the README for setup steps.
