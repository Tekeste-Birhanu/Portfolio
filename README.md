# Tekeste Birhanu — Portfolio

Responsive portfolio for Tekeste Birhanu’s web development and IT support work. It includes Home, Projects, About, Contact, an all-projects page, and a protected contact form.

## Stack

React, TypeScript, Vite, Tailwind CSS v4, Cloudflare Pages, Cloudflare Pages Functions, Turnstile, and Telegram. There is no database or login.

## Run locally

```sh
npm install
npm run dev
```

The Vite server previews the frontend. To run the contact function locally, configure the variables below, build, then run:

```sh
npm run build
npx wrangler pages dev dist
```

## Edit content

Edit the JSON files in `src/data/`:

- `profile.json`: name, intro, navigation, home copy, and page metadata. Portrait filename points into `public/images/`.
- `about.json`: profile, education, skills, and experience. Keep experience newest first.
- `projects.json`: project descriptions, up to three highlights, full stack, screenshots, optional URLs, featured status, and order. Screenshot filenames point into `public/project-images/`. The first image is the cover; all images appear in Details.
- `contacts.json`: supplied contact methods and form copy. Icon filenames point into `public/logos/`.

Do not add unprovided content or links. Use empty optional fields when content is unavailable. Run `npm run validate:content` to check the JSON and referenced assets.

## Checks

- `npm run validate:content` — validate content and asset references.
- `npm run typecheck` — run the TypeScript check.
- `npm run build` — validate content, compile TypeScript, and build the site.

No separate lint or test scripts are configured.

## Contact form configuration

The Pages Function is `functions/api/contact.ts`. It requires a public Turnstile site key in the frontend and three server-only values.

For local development, create `.env.local`:

```text
VITE_TURNSTILE_SITE_KEY=your-sitekey
```

Create `.dev.vars` at the project root:

```text
TURNSTILE_SECRET_KEY=your-turnstile-secret
TELEGRAM_BOT_TOKEN=your-test-bot-token
TELEGRAM_CHAT_ID=your-private-test-chat-id
```

Use Cloudflare’s [Turnstile testing keys](https://developers.cloudflare.com/turnstile/troubleshooting/testing/) for local testing. Keep the Telegram bot and chat dedicated to this portfolio’s test flow. Both local variable files are ignored by Git; never commit or share their values.

For production, configure `TURNSTILE_SECRET_KEY`, `TELEGRAM_BOT_TOKEN`, and `TELEGRAM_CHAT_ID` as encrypted Cloudflare Pages secrets. Set `VITE_TURNSTILE_SITE_KEY` as a public build variable and redeploy. Never put a secret in a `VITE_` variable.

See `docs/PRD.md`, `docs/DESIGN.md`, and `docs/ARCHITECTURE.md` for product requirements, design behavior, and implementation details.
