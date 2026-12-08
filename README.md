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

- **Phone (under 600px):** bottom tab bar, full-screen pages, bottom sheets; a search button next to the bell on the dashboard opens the same search (products, sale numbers, actions, barcode) with «انصراف» to close.
- **Tablet (600–1199px):** navigation rail on the right (the selected item's pill wraps its icon and label), pages built from cards, sheets open as dialogs.
- **Desktop (1200px and up):** a short sidebar (داشبورد, محصولات, گزارش, سفارش‌ها; your account at the bottom opens a menu with حساب کاربری, کانال‌های فروش, تنظیمات and خروج) that collapses to icons with the button beside the shop name, a top bar with search and actions, and pages built from cards.

A controller panel opens from the tab on the left edge. It jumps to any screen or state, and its «نمایش» switch previews the app in a phone or tablet frame.

**Demo login:** any number starting with `09`, then the code **۴۸۲۹۱۵** (482915). Or tap «دیدن نسخه نمونه» to skip sign-in.

## Install as an app

Host the folder over HTTPS, for example with GitHub Pages (Settings → Pages → deploy from `main`, root folder). Browsers then offer "Add to Home Screen", and the service worker (`sw.js`) caches the app so it opens offline.

## What works

The five tabs are **داشبورد** (dashboard), **محصولات**, **گزارش**, **سفارش‌ها** and **پروفایل**. The look follows a 60/30/10 rule: neutral grey and white surfaces, black for the selected item, and lapis `#3E49F5` only for main buttons. Bars that stay in place while you scroll are see-through glass.

- **Dec 8 round:** «فروش» became «سفارش» everywhere it means an order or order money (ثبت سفارش, سفارش‌ها, میانگین هر سفارش, مبلغ سفارش‌ها). «گزارش» is its own tab, above سفارش‌ها (no longer a card inside the orders tab); channels and settings moved under the avatar. The dashboard has one period for the whole page (امروز, ۷, ۳۰ or ۹۰ روز; KPIs, chart, channel share and best sellers follow it, each compared with the previous period up to the same hour) and recent orders sit above low stock and best sellers; the donut ring itself is tappable. Categories go any number of levels deep (پوشاک › تی‌شرت › آستین کوتاه). Add product: «مشخصات» removed, an optional «شرح کالا», «تنوع» and «دیگر ویژگی‌ها» (جنس removed), an optional purchase price (used for net profit, also per variant), and per-variant channel settings in the last step (sold or not, separate price, sellable stock cap); on tablet and desktop the steps sit beside the form and the buttons at the end of the card. Dollar and gold rates come from the rates service: read-only, «به‌روزرسانی الان», and an automatic refresh every 24/12/6/4/2/1 hours or a custom number of hours or minutes. Email is optional at sign-up; the profile says the account is not complete until it is added, and starting a plan asks for it. Lighter borders and dividers.
- **Sign-in:** phone number check, OTP with a wrong-code state, shop details, channels (connect the website and marketplaces, pick in-store, Instagram, Telegram and WhatsApp), free trial. On desktop the form sits beside a brand panel (what الان does, a sample of today's sales and the connected channels); on tablet the brand sits above a form card
- **داشبورد:** today's sales, count, net profit and average sale, each compared with yesterday up to the same hour; four quick actions (ثبت سفارش, محصول جدید, به‌روزرسانی موجودی, دستیار هوشمند); a sales chart for ۷, ۳۰ or ۹۰ days (۹۰ days shows one point per week; the axis always shows the first day of the range and today) beside the line/bar switch, filling the height of its row (hover on desktop, slide a finger on mobile to read each day); channel share as a thin donut with rounded ends in clear channel colours (hover lifts a part; tap a part or a channel and its icon, amount, count and average show in the middle, sized to stay inside the ring, and the card keeps its size; the ring shows exactly the parts the legend lists: up to six, with small channels and the rest as «دیگر»; the legend is compact so the card stays short); low stock (its «به‌روزرسانی موجودی» opens the stock update with every low-stock variant already in the list), best sellers (top 5), channel status, recent sales. On desktop the cards sit on one 3-column grid so their edges line up, with the same 20px gap across and down. Switch between shops from the shop name.
- **Products:** search, category tabs with «مدیریت دسته‌ها» at the end (create and edit categories and subcategories; also in پروفایل › دسته‌بندی‌ها), sort and filter, products or variants view (each icon explains its view on hover), and a banner for live discounts in both views (rows carry no discount badges; the desktop table gives the product column less room and the price more); discounts and stock update sit side by side (header icons on phones, buttons on desktop)
- **Edit a product:** «ویرایش محصول» on the product page reopens the three steps filled in (photos, name, category, specs, variants with SKU and barcode, prices, channels); «کانال‌های این محصول» turns each online channel on or off
- **Discounts (تخفیف‌ها):** a percent or a fixed amount on all products or a picked set (its own page: products, or categories and subcategories); all channels or some; from now or for a date range. Listed as active, scheduled and ended. Sale prices follow them automatically; online channels get them with «ارسال تغییرات». Open from the % button on Products, the product page («تخفیف» row), Profile, or «تخفیف جدید» in the + / «جدید» menu. On desktop the list is a table; the editor is one column with the save button in a bar at the bottom (no preview block)
- **Product page:** on phones one column; on tablet and desktop the product (photo, name, total stock, variant count, channels) and the colour tabs and size chips sit in one card (a side column on desktop), and the chosen variant shows as four tiles (base price, stock, discount, low-stock alert) with its SKU, barcode and value details in two columns beside it, then price per channel and stock history. Colour tabs (with the colour's swatch) and size chips sit on one panel with the variant's data, and everything below them (info, price per channel, stock history) follows the selected variant (base price for that variant, stock, SKU, barcode, value details such as the colour code or measurements, low-stock alert, price and stock per channel, stock history, best-selling variants). «به‌روزرسانی موجودی» opens from here.
- **Base price by currency:** the shop picks its currency once while it is created (تومان, دلار or طلا, grams of 18k gold); every new product uses it, and a product can use another («قیمت این محصول با ارز دیگر» in the price step, or «قیمت پایه» on the product page for the whole product or one variant), with the toman amount at today's rate. «ارز پایه فروشگاه» in Settings changes the shop's currency for new products; «نرخ ارز و طلا» in Settings holds the dollar and gold rates, and saving new rates reprices those products for every channel. The demo «کیف دوشی چرم» is priced in dollars
- **Add product** in 3 steps: up to 8 photos («افزودن عکس» opens the phone's choose-or-take-photo menu; drag and drop on desktop; remove any photo; the first is the main one), name, category and subcategory (public categories plus your own, «+ دسته من»); variants with typeable stock and automatic or manual SKU, and optional details on each value (tap a value: colour code from a palette or as hex, and any title + value, such as width and length for a size); base price (thousand separators while typing) with an optional price per variant, and channels
- **Stock update:** two tabs, شمارش (set each variant's real stock) and اکسل (download the current stock, change «موجودی جدید», upload, preview). شمارش starts with an empty update list, so it works with thousands of SKUs: add variants by searching (name, SKU or barcode, results drop down), by scanning (each scan adds the variant, or +1, and closes the scanner), or with «انتخاب محصولات» (by category and subcategory, low stock, «انتخاب همه»); «موجودی کم» and «همه تنوع‌ها» load those in one tap. The list is grouped by product with −/+ or a typed number, and a product can be taken off the list. From a product page the list starts with its variants. On tablet and desktop the list sits beside a summary card (in the list, changed, +/−) with «بررسی و ثبت», which opens a review of every change with an optional note before saving; a history of every change
- **Sales:** the last ۳۰ days by default; a date filter (امروز, دیروز, ۷ روز, ۳۰ روز, این ماه, همه, or a Jalali calendar range), a channel filter (several at once) and status (all, unreviewed, cancelled). On phones the date and channel are two icon buttons beside the status control; search looks through every date; a 30-day card (amount on one line, the change as a small chip and the sale count, with the trend line under it on phones) opens the full report (period, KPIs, daily chart, channel and category split, best days)
- **Record sale** in two steps: ۱ choose products (on phones it first asks دستی or اسکن بارکد; catalog with stock and discount tags, variant picker, cart priced by the chosen channel, discount and shipping, plus any number of optional «هزینه دیگر» lines with a title and amount, kept on the sale, its detail and invoice), ۲ buyer details, all optional (name, mobile, city, postal code, address, note; a modal on desktop), then the success screen
- **Sale detail:** one summary card (channel, date and time, status, final amount, item count), the items with totals, then «جزئیات ثبت» and «خریدار» as two-column fact grids (on desktop these two sit in a side column). It covers status and amount, how it was recorded (channel, دستی / اسکن بارکد / سفارش آنلاین, who recorded it, when), the buyer in full, items and totals, «مشاهده فاکتور» (invoice to copy or share), and a ⋯ menu to copy the sale as text or cancel it
- **Sync:** when changes wait to go out, a thin «ارسال تغییرات» bar sits at the top of every page, on every screen size; it opens a modal with one card per product (what changes in each channel). Each change can be sent on its own or cancelled (cancel keeps the channel as it is: a new listing is turned off, a price stays as the channel has it); «انصراف» closes the modal, «ارسال به N کانال» sends everything, and «توقف ارسال» stops partway, keeping what was not sent. Reconnect Snapp Shop; pull from channels; version history
- **Channels:** cards with products, pending changes and last send (details open in a modal on tablet and desktop); add a channel; turn manual channels on or off
- **Settings:** theme picker (light, dark, automatic), low-stock alert as a number or a percent (each product can override it), automatic stock sync
- **Barcode:** phones and tablets use the camera; desktop uses a barcode scanner device (USB or Bluetooth). The scanner icon is icon-only everywhere; on desktop it carries a small green check while the scanner is ready, and a scan works even without opening its dialog. A scan adds the item where you are (sale → cart, stock update → its list) and closes the scanner; on Products, in search or anywhere else it opens that product's page
- **Desktop:** sidebar, a search button next to the bell showing its shortcut (⌘K on Mac, Ctrl K on Windows) that finds products, sale numbers and actions, with a scanner icon inside, and a «جدید» menu with محصول جدید, به‌روزرسانی موجودی, دستیار هوشمند and تخفیف جدید («ثبت سفارش» is its own button). The phone and tablet + menu has the four dashboard quick actions plus تخفیف جدید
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
| `v3.js` | The Dec 1 version, loaded after `adaptive.js`: dashboard, sales with date, channel and status filters and the 30-day report, product page with variant tabs, stock update, 3-step add product, categories, send and channel cards, settings, global search, store switcher, glass bars, and the data migration (variant prices, subcategories, low-stock threshold, stock history) |
| `v5.js` | Dec 8 round: order wording, report tab, avatar menu, page-wide dashboard period, multi-level categories, add-product description/purchase price/per-variant channels, automatic rates, email |
| `v4.js` | The Dec 2 round, loaded after `v3.js`: داشبورد rename and icon, rail and collapsible sidebar, the record-sale chooser, buyer fields, sale detail and invoice, value details, the photo picker with drag and drop, money formatting, discounts, product edit, the desktop barcode scanner, the chart period and donut, the «ارسال تغییرات» bar and modal with per-change send and cancel, sign-in on big screens, base price by currency with the shop's own currency, and the data migration (buyers, how each sale was recorded, colour codes, six months of demo sales) |
| `ctl.js` | Desktop controller panel beside the phone |
| `ob.js` | Sign-in flow and app start |
| `sw.js`, `manifest.webmanifest` | Offline cache and install details |

## Font

The design uses **Yekan Bakh** (variable). It is a licensed font, so it is not in this repository. Put `YekanBakh-VF.woff2` in a `fonts/` folder to use it; without it the app falls back to Vazirmatn.

The Figma design lives in the alan.ir file: one page per app area with «۱۱ آذر» sections (dashboard and send changes on Home; products, discounts and stock update on Inventory; record sale and sales on Reports & Sales; channels on Sync; sign-in on Login / Register). Each section has rows for phone (390), tablet (834) and desktop (1440), built from this prototype with auto layout and component instances, Persian layer names, numbered flow arrows and clickable prototype links (each page has flow starting points). Components are on the Components page and icons on the Icons page. The «۱۰ آذر» boards and older frames are on the Archive page. The Profile & Settings page still shows the «۱۰ آذر» board.
