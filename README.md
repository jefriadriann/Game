# Dayfolk

A browser life sim set on one street in Depok. Requires WebGL 2. Built with vanilla JS, Three.js and Vite. Use Node 24, npm ci, npm run dev. Run npm run build for a self-contained dist/index.html. For Vercel use Vite, output dist, no backend or environment variables required by the game.

## Play
Pick a look, drag to turn, choose Next, then enter a name and birthday. Use WASD, Shift to run, drag to orbit, E to interact or P for Daybook. On phones use landscape, left joystick and right action button. Walk east from home to eat at Warung Sari or work at Kopi Sore. Head south for the park. Click the speed or pause buttons to control time.

A single IndexedDB record (dayfolk / lives / home, schema 1) stores character options, position, integer minutes since July 1 2026 UTC, rupiah, needs, daily action flags and up to 80 ledger entries. Autosaves every 5 seconds and on activities or page hide. Save & exit from Daybook before closing. Storage is per browser and origin. Use one tab. File URL storage varies across browsers. Starting a replacement life overwrites the record.

## QA
Run npm test. For browser checks build first, serve dist on port 4173 (python -m http.server 4173 --directory dist), then python smoke.py with Playwright installed and a Chromium executable at /usr/bin/chromium or CHROME. Tests use isolated profiles.

## Credits
Original procedural models and generated rooftop background. Outfit by The Outfit Project Authors, Lucide icons, Three.js. See THIRD_PARTY.txt. Prices and the street layout are fictional.
