# Upa Yoga Practices 1

A simple, calm landing page that shares two guided yoga practices and remembers
where you left off in each one.

## Files

- `index.html` — page structure (two cards + modal player)
- `styles.css` — light/dark theming, layout
- `app.js` — modal logic, YouTube IFrame API, resume-position tracking, theme toggle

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
