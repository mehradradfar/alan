# الان (alan)

A working PWA prototype of **الان**, an inventory and sales app for shops that sell on several channels at once: in-store, Instagram, Telegram, a website, Digikala and Snapp Shop. Persian, right to left, and adaptive: each screen size gets its own layout.

Change a price or stock count once and send it to every channel. Record sales, follow how the shop is doing, and keep each variant's price and stock per channel.

## Run it

It's plain HTML, CSS and JavaScript: no build step and no dependencies.

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

Every size has the same four places: **خانه** (home and reports in one), **محصولات**, **فروش‌ها** and **فروشگاه** (channels, pricing rules, history, categories, team, subscription, settings). The layout follows the width of the window:

- **Phone (under 600px):** bottom tab bar, full-screen pages, bottom sheets. Your account opens from the avatar next to the bell on Home.
- **Tablet (600–1199px):** navigation rail on the right, pages built from cards, sheets open as dialogs.
- **Desktop (1200px and up):** a sidebar with the four places and your account at the bottom; a top bar with «ثبت فروش», a «جدید» menu and a search that opens a command palette (⌘K or Ctrl+K). Products and sales open in a side panel next to the list (↑/↓ to step, Esc to close). Stock is updated in a spreadsheet page, a new product is one page with a live preview, and sending changes is a review table where you tick what goes out. Notifications open as a panel under the bell. Shortcuts: N new product, S update stock.

A controller panel opens from the tab on the left edge. It jumps to any screen or state, and its «نمایش» switch previews the app in a phone or tablet frame.

**Demo login:** any number starting with `09`, then the code **۴۸۲۹۱۵** (482915). Or tap «دیدن نسخه نمونه» to skip sign-in.

## Install as an app

Host the folder over HTTPS, for example with GitHub Pages (Settings → Pages → deploy from `main`, root folder). Browsers then offer "Add to Home Screen", and the service worker (`sw.js`) caches the app so it opens offline.

## What works

- **Sign-in:** phone number check, OTP with a wrong-code state, shop details, channels (connect the website and marketplaces, pick in-store, Instagram, Telegram and WhatsApp), free trial
- **Home:** a period switch (today, 7 days, 30 days or a custom range); sales amount, number of sales, net profit and average sale against the period before; «نیاز به توجه» (new sales, changes waiting to send, expired connections, low stock); chart; channel share; best sellers; recent sales
- **Products:** search, category tabs, sort and filter, merged or per-variant view
- **Product detail:** collapsing photo, a variant picker with one segmented control per attribute (colour, then size), SKU and barcode, warehouse stock, price and stock per channel with a separate price or sellable stock per variant, best-selling variants, and a send button that only appears when something changed
- **Add product** in 3 steps on phones and tablets, one page on desktop, with auto-generated variants and SKUs
- **Update stock:** cards on phones and tablets; on desktop a spreadsheet of every variant with keyboard entry, a barcode scanner field (+1 per scan), category and low-stock filters, bulk add or set, and CSV import and export
- **Record sale:** catalog, variant picker, cart, success screen, cancel
- **Sync:** send to channels with per-channel progress (Snapp Shop fails until reconnected), pull from channels with differences to resolve, version history and restore
- **Sales:** today by default; a Jalali date range picker (from and to), channel filter and new/cancelled filters; new sales stay marked until you open them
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
| `screens-b.js` | Sales, record sale, cart, profile, channels, pricing rules, history, plans, team, settings |
| `adaptive.js` | Tablet rail, desktop sidebar and top bar, and the wide layouts for Products, Product detail, Sales, Record sale and Profile |
| `platform.js` | The four places, merged Home, Jalali dates and the date range picker, sales filters, فروشگاه, and the desktop tools: stock spreadsheet, side panels, one-page add product, send review, «جدید» menu, command palette |
| `ctl.js` | Desktop controller panel beside the phone |
| `ob.js` | Sign-in flow and app start |
| `sw.js`, `manifest.webmanifest` | Offline cache and install details |

## Font

The design uses **Yekan Bakh** (variable). It is a licensed font, so it is not in this repository. Put `YekanBakh-VF.woff2` in a `fonts/` folder to use it; without it the app falls back to Vazirmatn.

The Figma design lives in the alan.ir file: one page per app area, with phone, tablet and desktop frames.
