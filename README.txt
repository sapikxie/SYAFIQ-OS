# SYAFIQ OS — Final Build

## Files
- `index.html` — app structure and pages
- `style.css` — layout, responsive styles, Light/Dark theme
- `script.js` — existing modules plus Settings, Backup/Restore, Global Search, Reminders and PWA registration
- `manifest.json` — installable app metadata
- `sw.js` — offline cache
- `icon.svg`, `icon-192.png`, `icon-512.png` — app icons

## Run locally
1. Extract the ZIP to a folder.
2. Open the folder in VS Code.
3. Start `index.html` with the Live Server extension.
4. Keep the project files together in the same folder.

Service workers and PWA install features require `localhost` (Live Server) or HTTPS. Opening `index.html` directly with `file://` will not enable PWA/offline features.

## Data safety
The existing localStorage keys are preserved:
- `syafiqTransactions`
- `syafiqTasks`
- `syafiqProjects`
- `syafiqJournal`

New data uses:
- `syafiqSettings`
- `syafiqReminders`

Use Settings → Data Backup & Restore → Download Backup regularly. A backup JSON can be imported later. Restoring replaces the matching data in the current browser.

## Notifications limitation
Browser reminders are checked while SYAFIQ OS is open. A normal static PWA without a push-notification server cannot reliably send scheduled alerts after the app/browser has been fully closed. Enable browser notification permission from the Reminders page.

## Deploy to GitHub Pages
Upload all files from this folder to the same published repository directory. Open the HTTPS GitHub Pages URL, then use the browser's install option when available. Local browser storage does not automatically migrate between `localhost` and GitHub Pages; export a backup from one origin and import it on the other.
