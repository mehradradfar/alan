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

The four tabs are **پیشخوان** (dashboard), **محصولات**, **فروش‌ها** and **پروفایل**. The look follows a 60/30/10 rule: neutral grey and white surfaces, black for the selected item, and lapis `#3E49F5` only for main buttons. Bars that stay in place while you scroll are see-through glass.

- **Sign-in:** phone number check, OTP with a wrong-code state, shop details, channels (connect the website and marketplaces, pick in-store, Instagram, Telegram and WhatsApp), free trial
- **پیشخوان:** today's sales, count, net profit and average sale; 7-day line chart (hover on desktop, slide a finger on mobile to read each day) with a bar option; channel share as a pie; low stock, best sellers (top 5), channel sync, recent sales. Switch between shops from the shop name.
- **Products:** search, category tabs, sort and filter, list or grid
- **Product page:** photo and name stay on top; colour tabs and size chips choose the variant and everything below follows it (base price for that variant, stock, SKU, barcode, low-stock alert, price and stock per channel, stock history, best-selling variants). «به‌روزرسانی موجودی» opens from here.
- **Add product** in 3 steps: photo, name, category and subcategory (public categories plus your own, «+ دسته من»); variants with typeable stock and automatic or manual SKU; base price with an optional price per variant, and channels
- **Stock update:** three modes, ورود کالا (receive), شمارش انبار (count) and کسر از موجودی (write off), with a note, barcode scan and a history of every change
- **Sales:** one search, filter by status (all, unreviewed, cancelled) and by channel; a 30-day card opens the full report (period, KPIs, daily chart, channel and category split, best days)
- **Record sale:** catalog with stock, variant picker, cart priced by the chosen channel, success screen, cancel
- **Sync:** «ارسال تغییرات» as cards, one per product, with what changes in each channel; reconnect Snapp Shop; pull from channels; version history
- **Channels:** cards with products, pending changes and last send; add a channel; turn manual channels on or off
- **Settings:** theme picker (light, dark, automatic), low-stock alert as a number or a percent (each product can override it), automatic stock sync
- **Desktop:** sidebar, a search icon next to the bell (or ⌘K) that finds products, sale numbers and actions, and a «جدید» menu with every action the phone has
- **Also:** pricing rules, categories, Excel import and export with a sample file, several shops per account, team, plans, notifications, barcode scan (simulated), AI assistant (simulated)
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
| `v3.js` | The Dec 1 version, loaded after `adaptive.js`: پیشخوان, sales with the 30-day report, product page with variant tabs, stock update, 3-step add product, categories, send and channel cards, settings, global search, store switcher, glass bars, and the data migration (variant prices, subcategories, low-stock threshold, stock history) |
| `ctl.js` | Desktop controller panel beside the phone |
| `ob.js` | Sign-in flow and app start |
| `sw.js`, `manifest.webmanifest` | Offline cache and install details |

## Font

The design uses **Yekan Bakh** (variable). It is a licensed font, so it is not in this repository. Put `YekanBakh-VF.woff2` in a `fonts/` folder to use it; without it the app falls back to Vazirmatn.

The Figma design lives in the alan.ir file: one page per app area, each with a «۱۰ آذر» board of phone, tablet and desktop frames built from this prototype, plus the matching components. Older frames are on the Archive page.
