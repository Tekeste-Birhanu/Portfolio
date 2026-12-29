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

`src/App.tsx` selects the portfolio page or the all-projects page. `src/pages/PortfolioPage.tsx` composes the section components; `src/pages/ProjectsPage.tsx` renders the all-projects page.

- `src/components/ui/`: shared Button, Card, Heading, Tag, and icons.
- `src/components/layout/`: SiteHeader and SiteFooter.
- `src/components/projects/`: featured carousel, featured and all-project cards, shared card actions and links, and the Details dialog.
- `src/components/sections/`: Home, Projects, About, and Contact sections.
- `src/hooks/`: section navigation and Turnstile widget lifecycle.
- `src/data/`: JSON content and `portfolio.ts`, which provides the TypeScript data types and UI adapter.
- `functions/api/contact.ts`: Cloudflare Pages contact endpoint.
- `scripts/`: content validation and the manual browser screenshot and interaction check.

`scripts/validate-content.mjs` validates the JSON files, URLs, and local asset references during build. Its errors identify the JSON filename and field path. Keep content edits in JSON; adding a project should not require a component change.

Tailwind theme tokens, base styles, and breakpoints are in `src/styles.css`; keyframes are in `src/motion.css`. Keep repeated styling in shared components and theme tokens.

## Contact API

`functions/api/contact.ts` accepts `POST /api/contact` with JSON fields `reachability`, `message`, and `turnstileToken`. It checks content type, request size, field types and lengths, verifies Turnstile server-side, then sends the message and reachability details to Telegram.

| Status | Meaning |
|---|---|
| 200 | Turnstile passed and Telegram accepted the message |
| 400 | Invalid fields or failed/expired Turnstile token |
| 413 | Request body exceeds 12,000 bytes |
| 415 | Request is not JSON |
| 429 | Cloudflare rate limit blocked a recent request |
| 502 | Turnstile or Telegram provider failure |
| 503 | Required server configuration is missing |

Responses contain safe user-facing messages and disable caching. Provider details and secrets are not returned.

## Configuration and security

- `VITE_TURNSTILE_SITE_KEY` is public and is embedded in the frontend build.
- `TURNSTILE_SECRET_KEY`, `TELEGRAM_BOT_TOKEN`, and `TELEGRAM_CHAT_ID` are server-only values. Use `.dev.vars` for local Pages Function development and encrypted Cloudflare Pages secrets in production.
- Never place server secrets in source files, `VITE_` variables, logs, or client responses.
- Validate input before provider requests. Turnstile checks submissions for automation; the zone-level rate limit below caps repeated requests separately. There is no database or login.

## Contact rate limit

Cloudflare Pages Functions do not expose the Workers Rate Limiting binding in their supported binding set. Protect `POST /api/contact` with a Cloudflare zone-level WAF rate limiting rule instead. This requires the production hostname to be proxied through the Cloudflare zone; the rule is configured outside this repository.

Starter rule for a low-volume personal contact form:

- Match the URI path `/api/contact` (and the production hostname if the zone has other sites).
- Count requests from the same client IP.
- Allow 5 requests per 10 minutes, then block that IP for 10 minutes with HTTP `429`.
- Use a JSON response such as `{"ok":false,"message":"Too many requests. Try again later."}`.

Cloudflare's Free plan allows one rate limiting rule, so check whether that rule slot is already in use. Rate limiting is an edge safeguard and may allow some excess requests while Cloudflare applies mitigation; it is not a strict global counter. The contact form shows a specific retry-later message when it receives `429`. Verify the rule on the deployed custom domain after enabling it. [Cloudflare rate limiting availability and behavior](https://developers.cloudflare.com/waf/rate-limiting-rules/).

## Local Pages Function

The Vite development server previews only the frontend. To exercise the Pages Function, build with `npm run build` and run `npx wrangler pages dev dist` with local variables configured. See the README for setup steps.
