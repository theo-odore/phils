# Phils PWA

A separate web port of the native Android app, implemented from the Kotlin Compose screens in `../android/app/src/main/java/com/phils/app`. The Android project and the landing-page previews are independent of this directory.

## Directory Structure

```text
phils-pwa/
├── public/
│   └── icons/               # PWA launcher, Apple touch, and maskable icons
├── src/
│   ├── components/
│   │   ├── cards/           # DiscoveryCard, MiniCard
│   │   ├── common/          # CatalogFold, Eyebrow, Icon, IconButton
│   │   ├── layout/          # BottomNav
│   │   └── modals/          # WhySheet recommendation dialog
│   ├── data/                # Bundled corpus (default_discoveries.json) and mood palettes (moods.json)
│   ├── styles/              # Application theme tokens and layout stylesheet (main.css)
│   ├── utils/               # Discovery normalization/search and localStorage helpers
│   ├── views/               # Discover, Search, Saved, Journey, and Detail views
│   ├── App.jsx
│   └── main.jsx
├── tests/
│   └── e2e/                 # End-to-end Puppeteer PWA verification suite (pwa.spec.mjs)
├── index.html
├── package.json
└── vite.config.js
```

## Run

```sh
npm install
npm run dev
```

Development opens on `http://127.0.0.1:4180`. To test the actual installable, offline build, stop the dev server and run:

```sh
npm run build
npm run preview
```

The production preview uses the same port. Rebuild after edits to refresh it.

## Source Parity

| Android source | PWA implementation |
| --- | --- |
| `DiscoverScreen`, `DiscoveryCard`, `CardStack` | Discover view, three-card stack, horizontal swipe, Explore and Save |
| `SearchScreen`, `SavedScreen`, `MiniCard` | Topic chips, local search, two-column results, bookmarks and empty states |
| `JourneyScreen`, `PreferencesManager` | Reading history, counts, recent cards, explored categories, appearance switch |
| `DetailScreen` | Quick Overview, default Deep Dive, seven article sections, expandable principles, thinkers, scenarios and connected ideas |
| `WhySheet`, `BottomBar`, `CatalogCorner` | Native-style recommendation sheet, floating navigation and folded corners |
| `Color.kt`, `Type.kt` | Original theme hex values, all ten mood pairs, component font sizes, spacing and radii |
| `default_discoveries.json`, `NetworkModels.kt` | All 66 bundled discoveries and the Android rich-content fallback mapping |

The UI contains no website hero, marketing navigation, or custom install banner. Install it using the browser's install/Add to Home Screen command. The standalone window displays the app UI. System status bars, system sharing dialogs and font rasterization are supplied by the device/browser; they are not drawn as imitation controls. Roboto, Noto Serif, Roboto Mono and Material icons are served locally. This is a source-based port; no connected Android device was available for a pixel-by-pixel screenshot comparison.

## Storage and API

Bookmarks, theme, the last 100 unique discoveries (most recently revisited last), and any API-fetched content persist in this browser's local storage under `phils-pwa:*`. They are separate from Android's DataStore. The discovery deck shuffles on launch, as it does in the Android repository.

The bundled corpus is available immediately. For fresh server content, copy `.env.example` to `.env.local`, set `VITE_API_BASE` to your reachable Phils API origin, and rebuild. The browser requires CORS on the API and HTTPS when the site uses HTTPS. The PWA intentionally does not hard-code the Android source's temporary tunnel and private-device addresses. An unreachable API leaves the bundled/cached content usable. Connected references absent from the local corpus report that the idea is not available rather than opening a blank detail.

## Deploy and Install

Deploy `dist/` to an HTTPS static host (or directly to Antideploy) with SPA fallback to `index.html`. Localhost is supported for development. The manifest includes the existing Android launcher icon at 192 and 512 px, an Apple touch icon, and a padded maskable icon. The service worker precaches the shell, bundled data, icons and fonts. After one successful online load, navigation, search, reading, bookmarks and theme switching work offline. Shared links use `?idea=<id>` and work offline after installation/caching.

## Verification

With the production preview running:

```sh
npm test
```

Tests use installed Edge on Windows; set `BROWSER_PATH` for another Chromium executable and `PWA_URL` for another preview URL. Tests verify browser installability, service-worker control, offline reloads and deep links, swiping, saved state, search and no-results, recommendation sheet, reading depth, principles, connected navigation, share fallback, Journey, persistent themes, and layouts at 320/393/768/1280 px. Screenshots are saved under ignored `test-results/`.

PWA references: [Vite PWA service worker strategies](https://vite-pwa-org.netlify.app/guide/service-worker-strategies-and-behaviors), [standalone display](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/display).
