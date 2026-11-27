# RupeeQ LMS Prototype

Clickable prototype of the RupeeQ LMS web app, built screen by screen from the Figma file **Final Screens**.

**Live:** https://uxmayank.github.io/rupeeq-lms-prototype/

## Structure

```
index.html                 App shell: fonts, stylesheets, #app container
css/
  tokens.css               Design tokens (mirror DS - Foundations variables)
  base.css                 Reset + text styles (h24, b14, l12, a14 …)
  components/              One file per component (text-field, button, checkbox, alert, toast)
  screens/                 One file per screen (login …)
js/
  app.js                   Hash router — registers every screen
  components/              Component behaviour (text-field, toast)
  screens/                 Screen logic (login …)
screens/                   Screen markup, loaded into #app by the router
assets/
  images/                  Logo, illustrations, screenshots
  icons/                   SVG icons exported from Figma
deploy.sh                  Commit + push to GitHub Pages
```

## Screens

| Route | Screen | Figma node |
| --- | --- | --- |
| `#login` | Login | 134:36959 |

## Adding a screen

1. `screens/<name>.html` — markup
2. `css/screens/<name>.css` — styles, linked in `index.html`
3. `js/screens/<name>.js` — `export default function init(root) {}`
4. Register it in `routes` in `js/app.js`

## Run locally

Screens are loaded with `fetch`, so open the project through a web server, not by double-clicking `index.html`. In VS Code, install **Live Server** and click **Go Live**.

## Deploy

```sh
sh deploy.sh "Describe the change"
```

GitHub Pages updates the live link in about a minute.
