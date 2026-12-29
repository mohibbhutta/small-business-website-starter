# Fieldwork Studio — Small-Business Website Starter

A complete dependency-free website template for small service businesses. The sample studio and portfolio concepts are **fictional**, not client work or claims of past results.

## Preview

Open `index.html` directly in a modern browser, or serve the files locally:

```sh
python3 -m http.server 8000
```

Then visit <http://localhost:8000>. No package install, build step, API key, database, or third-party font is required.

## Features

- Responsive navigation, service cards, a filterable concept portfolio, process and FAQ sections.
- Light, dark and system color themes, with the selection remembered locally when browser storage is available.
- Keyboard-operable navigation and filters, skip link, labeled controls, live status updates, reduced-motion preference and native FAQ disclosures.
- Local-only inquiry form: native validation, a formatted draft and copy-to-clipboard action. It deliberately **does not send messages**.
- Custom CSS/SVG artwork, no network trackers or remote assets.

## Project structure

| File | Purpose |
| --- | --- |
| `index.html` | Semantic content and page layout |
| `styles.css` | Theme tokens, responsive styling and original illustration |
| `theme.js` | Early color-preference restoration |
| `app.js` | Navigation, filtering, form drafting, clipboard and pure utility functions |
| `favicon.svg` | Local icon |
| `app.test.cjs` | Node tests for validation, filters and theme choices |
| `interaction.test.cjs` | DOM-interface mock tests for production event wiring |
| `static_check.py` | Source checks for local references and form labels |
| `browser_smoke.html` | Self-contained browser interaction/viewport checks on the live local page |

## Customize for a real business

1. Replace the Fieldwork name, page title, description, project mockups and services with your own.
2. Update the CSS variables under `:root`, the dark values, and the favicon.
3. Keep the form in local draft mode or integrate a server endpoint you control. Validate all input on the server before processing it; add spam prevention and a privacy notice as appropriate. Do not place API credentials in JavaScript.
4. Remove the fictional-demo wording only after replacing example claims with accurate business information.
5. Run the checks below and test keyboard and touch navigation, theme selection and form behavior on a phone and desktop.

## Checks

```sh
node --test *.test.cjs
python3 static_check.py
```

For an optional actual-browser smoke test, start the local server above and open <http://localhost:8000/browser_smoke.html>. The test page exercises the real page in desktop and mobile-sized frames and prints PASS/FAIL.

The automated checks cover draft validation, event wiring via a DOM-interface mock, categories, theme normalization, unique IDs, internal fragment links, labeled form fields and local assets. A manual visual and assistive-technology review should still be performed before deploying a customized site. The project does not measure real-user performance or claim a Lighthouse score.

## Privacy and limitations

The inquiry fields start disabled and are enabled only after the local submit handler has been installed; without JavaScript, no form data can be entered or submitted. All form data remains in page memory until the browser page is closed or refreshed; only the theme setting is persisted. Copying the draft sends text to the device clipboard. Clipboard access may require HTTPS or localhost; when denied, the page offers manual copy. There is no backend or real booking/email service in this starter.

Built as a practical HTML/CSS/JavaScript portfolio project with AI-assisted development. Review and adapt the code before production use.
