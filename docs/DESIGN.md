# Design specification

Use the supplied content, portrait, dark palette, and existing fonts. Center desktop content in a 1200px maximum width.

## Shared layout and navigation

- Use the fixed, full-width transparent header as a click-through layer. Only the centered navigation pill has a background: `#1A212A` at 75% opacity, 12px backdrop blur, white border at 8% opacity, and a soft dark shadow. The active item is green (`#4DAA87`).
- Keep section headings clear of the menu. Navigation clicks land at the section start; on phones, each section starts below the menu and previous-section content is not left in view.
- Desktop portfolio sections use vertical mandatory scroll snapping. Sections taller than the viewport remain scrollable. Phones and the all-projects page do not snap.
- Desktop side gutters are 64px; phone content uses 16px margins. At widths below 768px, use one column, 32px page headings, 16px body text, 13px tags, and tap targets at least 44px high. Prevent horizontal page overflow.
- Use a 44px desktop page heading and 32px phone page heading. The Home greeting retains its component-specific sizing.
- Use the shared theme colors: background `#11151B`, card `#1A212A`, chips `#2A313B`, green `#4DAA87`, text `#E8EBF0`, muted text `#A9B1BC`, and dark text on green `#0B1F18`.
- Keep focus visible, support reduced motion, and keep the active menu item synchronized with the section in view.

## Home

- On desktop, center the introduction and portrait composition vertically; keep the three actions in one row and the Scroll link near the bottom.
- On phones, center the portrait, role, greeting, introduction, and actions below the menu. Place What I built above About me and Get in touch when the actions wrap. Show the centered Scroll cue near the bottom of the section.

## Projects

- Show one featured project at a time. Desktop cards place the image on the left (65%) and vertically centered details on the right (35%); target 65svh card height. The image is centered, uncropped, padded by 24px, rounded 12px, and edged with a subtle 1px `#2A313B` border directly on the card.
- Desktop arrows overlap the card edges at vertical center. Disable Previous on the first project and Next on the last. Align All projects to the heading row’s right edge.
- On phones, put the image above the details, show a small part of the next card, and support horizontal swiping. Start content 24px below the menu. Keep cards equal in height, tags at full height, and actions at the bottom. Do not show a separate All projects button under the carousel.
- Project cards show the first four stack tags and a `+N` tag for any remaining technologies; Details shows the full stack.
- Keep mouse, trackpad, touch, and keyboard navigation synchronized. One arrow action advances exactly one project; navigation does not loop.

## About

- Use three equal cards on desktop and three full-width stacked cards on phones.
- Cards have a `#1A212A` background, 3px green top border, and 18px radius. Titles are 24px bold monospace; group headings are 13px uppercase green; item titles are 17px semibold; supporting text in Who I am and Experience is 17px muted on desktop and 18px on phones.
- Groups: Profile and Education; Web development and IT support; Learning and Work.

## Contact

- Desktop: place the heading and contact tiles in the left column, centered vertically in the section independently of the form height. Turnstile and feedback states may change the form height without moving the contact tiles. Tiles are equal square cards with 18px corners and 16px gaps; hover and keyboard focus lift them 3px and add a green border.
- Phones: order heading, form, centered contact icon row, then footer. Each icon button is 48×48px. The Cloudflare Turnstile widget must remain fully visible and usable with flexible sizing and no fixed-height clipping.
- On desktop, keep at least 48px between the navigation pill and Contact form, and between Contact content and the footer. Keep phone spacing unchanged.

## All projects and Details

- All projects uses one column on phones, two on tablets, and three on desktop. Each card wraps image and text with no gap. Give the image area 12px padding; show the full image at a consistent 16:10 ratio with 12px corners and a 1px `#2A313B` border. Text starts 12px below the image with 20px side padding. Keep cards in each row equal height and align compact actions at the bottom. Use 16px descriptions and 14px tags.
- Details uses a dismissible dialog with a visible title and close control, one image at a time, overlaid arrows, description, highlights, stack, and available links. On phones, the dialog fills the screen and uses a compact image height while preserving the full image. Close, Escape, and clicking outside dismiss it; the page behind stays fixed.
- Close control has no circular border. The dialog image viewer’s arrows disable at either end and do not loop.

## Verification targets

Use 1920×910 and 1366×650 for desktop, and 360×740, 390×844, and 430×932 for phones. Check content width, menu fit, section landing, project controls, form and Turnstile visibility, contact icon alignment, and horizontal overflow.
