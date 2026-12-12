# Learning OS — Udemy Sync (Mozilla Firefox Add-on)

Local-only Firefox Manifest V3 extension that **automatically syncs** your Udemy course progress (AWS SAA, Laravel) to your local **Learning OS** dashboard (`http://127.0.0.1:4173/api/udemy-sync`) as soon as a lecture finishes, a checkbox is ticked, or Udemy moves to the next lecture.

- Zero passwords, zero cookies, zero external servers.
- Background proxy (`background.js`) sends updates strictly to `http://127.0.0.1:4173`.
- Shows a subtle 3-second toast on Udemy when a lecture auto-syncs (`Learning OS synced: ...`).

## Install / Reload in Firefox (30 seconds)

1. Start your local Learning OS server:
   ```bash
   ./dashboard/start.sh
   ```
2. In Firefox, open **`about:debugging#/runtime/this-firefox`**.
3. Click **Load Temporary Add-on…** and select:
   `dashboard/udemy-firefox-extension/manifest.json`
   *(If already loaded, click **Reload**.)*
4. Watch Udemy normally — whenever a video ends or you tick a lecture checkbox, Learning OS updates automatically with the **next unchecked lecture** and new count.
5. You can still click the toolbar icon anytime to log session hours (e.g. `1h`) manually.
