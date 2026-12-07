# VibeSync beta site

Static one-page site (no build step, no trackers, no external requests) for GitHub Pages.

## Publish on GitHub Pages
1. Create a new **public** repo on GitHub, e.g. `vibesync-beta`. Keep the app source in its own private repo.
2. Push this folder:
   ```powershell
   git remote add origin https://github.com/<you>/vibesync-beta.git
   git push -u origin main
   ```
3. On GitHub, open the repo: **Settings → Pages → Build and deployment → Deploy from a branch → `main` / root → Save**.
   The site appears at `https://<you>.github.io/vibesync-beta/` within a minute or two.

## Add the beta APK
Don't commit the APK. On GitHub, open **Releases → Draft a new release**, tag it `v1.0.0-beta.1`, and attach `VibeSync-beta.apk`.
Then set `apkUrl` in `config.js` to
`https://github.com/<you>/vibesync-beta/releases/latest/download/VibeSync-beta.apk`
(this link always points to the newest release when the file name stays the same).

## Add the feedback form
Run `createFeedbackForm` in `log_collector.gs` (app repo, `docs/feedback/`), copy the **PREFILL** link it prints, and paste it into `feedbackUrl` in `config.js`. The page replaces `APP_VERSION` with `web <version>` and blanks `INSTALL_ID`; answers land in the Feedback tab of the tester sheet.

## Files
- `index.html`, `styles.css`, `app.js`: the page
- `config.js`: version, APK link, form link (the only file to edit for a new release)
- `media/`: the screen recordings (H.264, no audio) and posters. The demo songs and artists are made up.

## Preview locally
```powershell
python -m http.server 8931 --bind 127.0.0.1
```
Then open http://127.0.0.1:8931/. Python's test server sometimes drops parallel video downloads, so a clip may need a reload. GitHub Pages doesn't have that problem.
