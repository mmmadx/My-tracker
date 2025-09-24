# Dopamine Detox Tracker — PWA Starter

What's included:
- `index.html` — main app (dashboard, log, progress, settings)
- `style.css` — mobile-first styling
- `app.js` — app logic, localStorage-based tracking, relapse logging, checkpoint mentor
- `manifest.json` — PWA manifest
- `sw.js` — simple service worker for offline caching
- `icons/` — placeholder icons

## How to install (quick)
1. Upload the folder to a static host (GitHub Pages, Netlify, Vercel).  
   - GitHub Pages: create a repo, push files, enable Pages. Your site will be `https://username.github.io/repo`.
2. Open the site in Chrome (Android) or Edge/Brave on your phone.
3. In the browser menu select **Add to Home Screen** (or Install). The app will appear on your launcher and run standalone.
4. Optionally, to test locally on your computer before hosting, you can run a simple local server:
   - Python 3: `python -m http.server 8000` then open `http://localhost:8000` in browser.

## Notes & Next steps
- Data is stored locally in your browser's localStorage (private to your device).
- Want push notifications? That requires a server and VAPID keys — we can add that later.
- Want the mentor messages improved or translated into Arabic? Tell me which lines to harden or soften.

## Installable ZIP
The zip file in this package contains everything above. Host the extracted files or upload the zip to your web host.

