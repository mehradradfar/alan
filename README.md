# الان (alan)

A working PWA prototype of **الان**, an inventory and sales app for shops that sell on several channels at once: in-store, Instagram, Telegram, a website, Digikala and Snapp Shop. Persian, right to left, and adaptive: each screen size gets its own layout.

Change a price or stock count once and send it to every channel. Record sales, see reports, and keep each variant's price and stock per channel.

## Run it

It's plain HTML, CSS and JavaScript: no build step and no dependencies.

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

The layout follows the width of the window:

- **Phone (under 600px):** bottom tab bar, full-screen pages, bottom sheets.
- **Tablet (600–1199px):** navigation rail on the right, pages built from cards, sheets open as dialogs.
- **Desktop (1200px and up):** a short sidebar (main pages, settings, and your account at the bottom), a top bar with search and actions, dashboards and tables, and a point-of-sale screen with a cart panel. Notifications open as a panel under the bell.

A controller panel opens from the tab on the left edge. It jumps to any screen or state, and its «نمایش» switch previews the app in a phone or tablet frame.

**Demo login:** any number starting with `09`, then the code **۴۸۲۹۱۵** (482915). Or tap «دیدن نسخه نمونه» to skip sign-in.

## Install as an app

Host the folder over HTTPS, for example with GitHub Pages (Settings → Pages → deploy from `main`, root folder). Browsers then offer "Add to Home Screen", and the service worker (`sw.js`) caches the app so it opens offline.

## What works

- **Sign-in:** phone number check, OTP with a wrong-code state, shop details, channels (connect the website and marketplaces, pick in-store, Instagram, Telegram and WhatsApp), free trial
- **Home:** today's sales, orders, net profit and average order; 7-day chart; pending sends; quick actions; low stock; recent sales
- **Products:** search, category tabs, sort and filter, merged or per-variant view
- **Product detail:** collapsing photo, a variant picker with one segmented control per attribute (colour, then size), SKU and barcode, warehouse stock, price and stock per channel with a separate price or sellable stock per variant, best-selling variants, and a send button that only appears when something changed
- **Add product** in 3 steps, with auto-generated variants and SKUs
- **Record sale:** catalog, variant picker, cart, success screen, cancel
- **Sync:** send to channels with per-channel progress (Snapp Shop fails until reconnected), pull from channels with differences to resolve, version history and restore
- **Reports:** period filter, chart, channel share, best sellers, sales list
- **Also:** pricing rules, channels, team, plans, notifications, barcode scan (simulated), AI assistant (simulated), settings
- **Demo states** (Settings, or the controller panel): offline, subscription ending, empty store, restart sign-in, reset demo data

Everything is stored in the browser's `localStorage`. Channel connections, payment, scanning and the assistant are simulated with demo data.

## Files

| File | What it holds |
|---|---|
| `index.html` | Entry page, manifest and icons |
| `styles.css` | Design tokens (Instagram neutrals, lapis accent `#3E49F5`, soft tints by meaning, channel colours), layout, adaptive breakpoints and animations |
| `core.js` | Icons, helpers, navigation stack, sheets, toasts, tab bar |
| `data.js` | Demo store, channels, pricing rules, sync and per-variant channel logic |
| `screens-a.js` | Home, products, product detail, variants and SKU, add product, send and pull, scanner, stock, assistant, notifications |
| `screens-b.js` | Reports, sales, record sale, cart, profile, channels, pricing rules, history, plans, team, settings |
| `adaptive.js` | Tablet rail, desktop sidebar and top bar, and the wide layouts for Home, Products, Product detail, Reports, Sales, Record sale and Profile |
| `ctl.js` | Desktop controller panel beside the phone |
| `ob.js` | Sign-in flow and app start |
| `sw.js`, `manifest.webmanifest` | Offline cache and install details |

## Font

The design uses **Yekan Bakh** (variable). It is a licensed font, so it is not in this repository. Put `YekanBakh-VF.woff2` in a `fonts/` folder to use it; without it the app falls back to Vazirmatn.

The Figma design lives in the alan.ir file: one page per app area, with phone, tablet and desktop frames.
