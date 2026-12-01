# RupeeQ LMS Prototype

Clickable prototype of the RupeeQ LMS web app, built screen by screen from the Figma file **Final Screens**.

**Live:** https://uxmayank.github.io/rupeeq-lms-prototype/ — type anything in both fields to sign in.

Inner pages redirect to the login page until you sign in. "Keep me logged in" remembers the session across browser restarts; otherwise it lasts until the tab closes. This is a front-end prototype with no real accounts; nothing you type is sent anywhere.

## Structure

```
index.html                 App shell: fonts, every stylesheet, #app container
partials/                  Top bar, side nav, and feature modals (partials/features/)
screens/                   Screen markup, loaded into the shell by the router
css/
  tokens/                  Design tokens in 3 tiers (see below)
    1-base.css             Tier 1 · raw palette, numbers, font
    2-semantic/            Tier 2 · colour, typography, spacing, shape, elevation, layout
    3-components/          Tier 3 · one file per DS component (button, table, toast …)
    prototype.css          Tier 3 tokens for LMS parts the DS doesn't cover yet (hand-written)
  base.css                 Reset + page defaults
  text-styles.css          DS text styles as classes (.h24, .b14, .l12, .a14 …)
  components/              One file per component (button, table, chip, modal, date-picker …)
  layout/                  App shell, top bar, side nav
  screens/                 One file per screen
  features/                Styles for feature modals (AI call analysis, obligation sheet)
js/
  app.js                   Hash router — every screen and feature is registered here
  components/              Component behaviour (icons, popover, modal, tabs, date picker …)
  screens/                 Screen logic — export default function init(root, params)
  features/                Modals opened from any screen via data-feature="<name>"
  data/                    Example data (not real customers)
assets/
  images/                  Logo, avatar, illustrations
  icons/                   SVG icons from Figma, painted with currentColor
tokens/
  figma/                   DS - Foundations export (variables + text/effect styles)
  build.mjs                Builds css/tokens/ and css/text-styles.css from the export
deploy.sh                  Commit + push to GitHub Pages
```

## Screens

| Route | Screen | Figma node |
| --- | --- | --- |
| `#login` | Login (work email) | 273:20635 |
| `#dashboard` | Performance Dashboard (+ calendar date range picker) | 192:37427, 132:10497 |
| `#team-leads` | My Team Leads (+ filter popover; `?view=all` = full-width View All with comments) | 111:9519, 111:10195 … 111:10510, 201:65028 |
| `#lead-details?id=…` | Lead Details (+ bank application, add bank, delete, toast) | 117:20623, 134:36213, 134:36182, 134:36498, 117:20809 |
| `#appointments` | Appointments (+ action / agent menus) | 117:21112, 124:2947, 124:3492 |
| `#follow-ups` | Follow ups (+ sort, filter, date) | 126:4270, 128:4929, 128:5249, 128:5591 |
| `#team-stb` | Bank Added (was Team STB) | 129:7262 |
| `#team-dnd` | Team DND | 130:7742 |
| `#faqs` | FAQs (5 tabs) | 117:28376, 117:28723, 117:28914, 117:29052, 117:29177 |
| `#scripts` | Scripts (Flexi OD, ACE English / Hindi) | 196:54394, 196:54685, 196:54960 |
| `#team-performance` | Team performance (agent spotlight, funnel, AI call analysis, lead feedback, live floor, today's rhythm) | 281:21219 |

Top bar: Notifications panel from the bell (199:56313) — All / Unread, Mark all as read, each notification opens its page.

Feature modals: Create Lead from My Team Leads (167:37106, errors 167:37177); from Lead Details: AI call analysis (134:34266, 134:34482), Obligation sheet with Add Loan / Add Card / Payment history (134:35360, 134:35314, 134:35340, 134:35554).

## Design tokens

Tokens come from the Figma file **DS - Foundations** and keep its three collections:

| Tier | Figma collection | CSS | Points to |
| --- | --- | --- | --- |
| 1 | 1 - Base (149) | `css/tokens/1-base.css` — `--color-purple-600`, `--number-16` | raw values |
| 2 | 2 - Semantics (238) | `css/tokens/2-semantic/*.css` — `--color-surface-brand`, `--space-16`, `--elevation-high` | tier 1 |
| 3 | 3 - Components (386) | `css/tokens/3-components/*.css` — `--button-primary-primary-background-default` | tier 2 |

Rules:

- Component and screen CSS use tier 3 tokens when one exists, otherwise tier 2. Never tier 1, never raw colours.
- Variable names are the WEB code syntax set on each Figma variable, so Figma Dev Mode shows the same name.
- Generated files are not edited by hand. To re-sync: paste a fresh export into `tokens/figma/*.txt`, run `node tokens/build.mjs`, then deploy.
- A token the DS doesn't have yet goes in `css/tokens/prototype.css`, pointing at a tier 2 token. Remove it once it's added to Figma.

## Conventions

- Icons: `<span class="icon" data-icon="bell"></span>` — inlined from `assets/icons/bell.svg`, coloured with CSS `color`.
- Dropdowns: trigger `data-popover="panel-id"`, panel `<div class="popover" id="panel-id" hidden>`.
- Modals: `data-modal-open="id"` / `data-modal-close`, or `openModal(id)`.
- View All: list pages call `initViewAll(root, route, params)` (js/components/view-all.js) — adds "View All →" to the table card; `#<route>?view=all` hides side nav, page header and KPIs ("Go Back" returns).
- Feature modals: any element with `data-feature="create-lead"`, `"call-analysis"` or `"obligation-sheet"`.

## Adding a screen

1. `screens/<name>.html` — markup
2. `css/screens/<name>.css` — styles, linked in `index.html`
3. `js/screens/<name>.js` — `export default function init(root, params) {}`
4. Register it in `routes` in `js/app.js` (and add a side-nav link in `partials/side-nav.html` if needed)

## Run locally

Screens are loaded with `fetch`, so open the project through a web server, not by double-clicking `index.html`. In VS Code, install **Live Server** and click **Go Live**.

## Deploy

```sh
sh deploy.sh "Describe the change"
```

GitHub Pages updates the live link in about a minute.
