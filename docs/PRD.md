# Product requirements

## Product

Tekeste Birhanu’s portfolio presents his web development work and IT support experience. Visitors can review selected projects, read his background, browse all projects, and contact him.

**Users:** Recruiters, potential clients, collaborators, and other visitors.

## Scope

- Responsive portfolio with Home, Projects, About, and Contact sections.
- Featured project carousel and separate all-projects page.
- Accessible navigation and controls, responsive layouts, reduced-motion support, and contact feedback states.
- Contact delivery through a Cloudflare Pages Function, protected by Turnstile and delivered to Telegram.
- Content and assets come from the project’s JSON files and local asset folders.

Out of scope: login, database, admin tools, project editing UI, and unprovided content or links.

## User journeys

- **J-01:** Open the portfolio, navigate its sections, and understand Tekeste’s focus and experience.
- **J-02:** Browse projects, open supplied links, or view all projects.
- **J-03:** Submit a message and a way to reply, complete spam protection, and receive clear status feedback.

## Requirements

| ID | Requirement | Acceptance criteria |
|---|---|---|
| F-01 | Navigate sections | Home, Projects, About, and Contact are vertically reachable at all screen sizes. Menu navigation places headings below the fixed menu. On desktop, sections snap vertically; phones and the all-projects page do not snap. |
| F-02 | Present the introduction | Home uses the supplied portrait when available, introduction, and What I built, About me, and Get in touch actions. On phones, center the portrait and text. |
| F-03 | Present background | About contains Who I am, My tools, and Experience, using supplied profile, education, skill, and work details. |
| F-04 | Browse featured projects | Show one project at a time with screenshot, description, up to four stack tags, a count for remaining technologies, available links, and Details. Arrows, swiping, and keyboard controls stay in sync and stop at the ends. Details provides screenshots, highlights, full stack, and available links. |
| F-05 | Browse all projects | Use one column on phones, two on tablets, and three on desktop. Cards share a consistent layout and provide an accessible back action. Do not create individual project routes. |
| F-06 | Contact Tekeste | Provide the contact form and supplied Email, GitHub, Telegram, LinkedIn, and Instagram links. Show sending, success, and error states. |
| F-07 | Protect contact delivery | Validate submissions on the server, verify Turnstile, and keep Turnstile and Telegram secrets out of browser code and responses. |

## Quality requirements

- Keep the frontend lightweight; load additional project screenshots in Details as needed.
- Use readable text, keyboard-operable controls, meaningful image alternatives, visible focus, and reduced-motion support.
- Do not add a database or login.

## Open configuration

Configure Cloudflare Pages, Turnstile, and Telegram before production deployment. Use only supplied portfolio content, contact links, and project assets.
