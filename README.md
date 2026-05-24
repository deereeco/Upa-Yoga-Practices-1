# Upa Yoga Practices 1

A simple, calm landing page that shares two guided yoga practices and remembers
where you left off in each one.

## Files

- `index.html` — page structure (two cards + modal player)
- `styles.css` — light/dark theming, layout
- `app.js` — modal logic, YouTube IFrame API, resume-position tracking, theme toggle
- `manifest.webmanifest`, `sw.js`, `icon.svg`, `icon-maskable.svg` — PWA support (installable, no caching, no offline)

## Run locally

The YouTube IFrame API is more reliable over `http://` than `file://`. From the
repo root:

```
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Deploy to GitHub Pages

1. Push to `main`.
2. In the repo on GitHub: **Settings → Pages**.
3. **Source**: Deploy from a branch — **Branch**: `main`, **Folder**: `/ (root)`.
4. Save. The page will be live at `https://<your-user>.github.io/Upa-Yoga-Practices-1/` within a minute.

## Install as an app

Once the page is live (over HTTPS via GitHub Pages), it can be installed so it appears in your OS app search:

- **Chrome / Edge (Windows, macOS, Linux):** an install icon shows up in the URL bar (or in the ⋮ menu → "Install Upa Yoga Practices 1…"). Click it.
- **Safari 16+ (macOS):** Share menu → "Add to Dock".
- **iOS Safari:** Share → "Add to Home Screen".
- **Android Chrome:** ⋮ menu → "Install app" (or the in-page install banner).

After installing, search your OS launcher (Spotlight on macOS, Start Menu on Windows, app drawer on mobile) for **"Upa Yoga"** — the app will appear and open in its own window.

Note: the service worker is intentionally passthrough — there's no offline support and no caching. Every visit fetches the latest from the network.
