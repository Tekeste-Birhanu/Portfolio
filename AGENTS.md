# AI Agent Instructions

## Mission
Build Tekeste Birhanu’s personal portfolio as described in `docs/`. Keep it simple, secure and maintainable.

## Before coding
- Read `docs/PRD.md`, `docs/DESIGN.md`, and `docs/ARCHITECTURE.md`.
- Check which skills, plugins, tools and resources are available, and use the ones relevant to the task.
- Inspect the existing files before adding or changing anything.

## Working rules
- Work on one requested change at a time.
- Ask when an unclear point affects scope, security or user experience.
- Do not invent content, features or links.
- Avoid unnecessary dependencies and abstractions.
- Never expose secrets in code, logs or docs.
- Do not delete or overwrite work without permission.

## Before reporting work complete
- Run the configured lint, type check, tests and build.
- Report what changed, what was verified and what was not.
- Update the docs if behavior or decisions changed.

## Project-specific rules
- After completing one implementation task, stop and wait for Tekeste to review it before starting the next task.
- Explain backend work and any required account setup in clear, beginner-friendly steps.
- Use the stack and security choices in `docs/ARCHITECTURE.md`; the contact endpoint uses Cloudflare Pages Functions, not Express.
