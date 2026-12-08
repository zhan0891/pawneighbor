# PawNeighbor — clickable high-fidelity prototype

**Trusted care, close to home.** A C2C pet care marketplace prototype connecting busy pet owners in Ottawa with local sitters.
MAD9034 Major Project · Assignment 6 (Mid-Term: Prototype), Algonquin College.

- **Live demo:** https://zhan0891.github.io/pawneighbor/
- **Design system:** https://zhan0891.github.io/pawneighbor/design-system
- **Research, decisions & test log:** https://zhan0891.github.io/pawneighbor/process
- **Usability testing (A7/A8):** https://zhan0891.github.io/pawneighbor/testing
- **Final presentation (A8):** https://zhan0891.github.io/pawneighbor/presentation

> Everything in this prototype is fictional demo data: sitters, reviews, ratings, verification badges, prices (illustrative CAD) and messages. There is no backend, payment, account or real communication. Sitter replies are scripted and labelled "simulated".

## Test task (main scenario)

> You unexpectedly need to work late tonight. Find and book a trustworthy nearby pet sitter who is available this evening. Make sure the sitter knows how to care for your pets, then check the care update.

Happy path: Splash → Home → **Find a sitter** → guided search (3 steps) → Results (verified filter, sort) → Sitter profile → **Book** → Booking details (time, pets, instructions, price breakdown) → Request sent → Booking detail → (Alex accepts via *Demo controls*) → Care update.

The scenario always takes place "today" with a demo clock that starts at 4:20 PM Ottawa time, so the "tonight" booking works whenever the prototype is opened.

## Screens & routes

| Route | Screen |
|---|---|
| `/` | Splash + loading → Home |
| `/home` | Simplified home: one “Find a sitter” action, a “Need care tonight?” shortcut, next step for an active booking, how-it-works guide |
| `/find` | Guided search — one question per step (service → when → pets) with progress |
| `/search` | Results with “Verified only” and sort; “Edit” returns to the guided search. State lives in the URL so Back preserves it |
| `/sitters/:id` | Sitter profile (verification explainer, availability, services, reviews, sticky Book / Message) |
| `/booking/new` | Booking details (validation, price breakdown, loading/double-submit guard) |
| `/booking/confirmation` | Request sent |
| `/bookings`, `/bookings/:id` | Upcoming / Past; status, progress, cancel modal, demo controls |
| `/bookings/:id/update` | Care update (photo, checklist, note, timestamp) |
| `/messages`, `/messages/:id` | Conversations and chat with simulated replies |
| `/profile` | Maya, My Pets, links to docs, reset demo data |
| `/testing` | Assignment 7 usability testing documentation: test plan, script, NDA, note-taking template (printable) |
| `/presentation` | Final presentation (A8): 10 slides, ← → / F full screen / N speaker notes; testing slide reads results from `/testing` |
| `/design-system` | Visual style guide with live components and computed contrast ratios |
| `/process` | Research → decisions trace, Assignment 5 feedback → changes, classmate test log, limitations |

## Run locally

Requires Node 20+.

```bash
npm install
npm run dev          # http://localhost:5173/pawneighbor/
npm run typecheck
npm run build        # outputs dist/ (+ 404.html for deep links on GitHub Pages)
npm run test:e2e     # Playwright: main flow, deep links, empty state, corrupt storage
```

The first `test:e2e` run may need `npx playwright install chromium`.

## Navigation & language

On desktop every page has a left sidebar: Prototype · Design system · Research & process · Usability testing · Final presentation, plus the language switch and “Reset demo data”. On phones the doc pages use a menu button instead.

The whole site switches between **English (default)** and **简体中文** (sidebar, Home header or Profile). The choice is remembered in the browser.

## Visual direction

"Mint Calm" (direction A of four explored in a side-by-side comparison during design): mint/teal palette, rounded Nunito headings with Inter body, pill buttons, soft cards, and logo concept 1 ("Rounded paw"). Every control is a custom component — listbox dropdowns, day-strip date picker, slider, checkboxes, radios, switches — following WAI-ARIA patterns with keyboard support.

## Tech

Vite + React 19 + TypeScript + Tailwind CSS v4 + React Router + Lucide icons. Shared typed mock data in `src/lib/mock-data.ts`; app state in a React context persisted to `localStorage` under a versioned key (`pawneighbor:state`), with fallback to seed data if storage is missing or corrupt. Reset from Profile or the desktop side panel.

Deployed with GitHub Actions to GitHub Pages (`.github/workflows/deploy.yml`). `index.html` is copied to `404.html` so direct links such as `/pawneighbor/home` load the app.

## Credits

- Fonts: [Nunito](https://fonts.google.com/specimen/Nunito) and [Inter](https://rsms.me/inter/) via Fontsource, SIL Open Font License 1.1.
- Icons: [Lucide](https://lucide.dev), ISC License.
- Logo, sitter portraits and pet illustrations: original SVG artwork made for this prototype.
- Persona photos (Maya Chen, Alex Morgan): stock photos supplied by the student, cropped to face and pet. Source/licence: to be confirmed.

## Known limitations

- Prototype only: no real accounts, payments, notifications, maps or messaging; verification badges are demo content.
- Sample "photos" are illustrations rather than photographs.
- Acceptance and visit completion are simulated with labelled demo controls. There is no sitter-side app.
- Assignment 5 classmate feedback (Rachel, Jack, Elv) has been addressed; the changes have not yet been retested with this version.
- Screen-reader testing (VoiceOver/TalkBack) has not been done; keyboard and focus behaviour were checked during development.
- GitHub Pages serves deep links through `404.html`, so a direct link returns HTTP 404 status while still rendering the page correctly.
