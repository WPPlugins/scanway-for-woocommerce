=== ScanWay for WooCommerce ===
Contributors: athousandapps, davetd
Tags: woocommerce, barcode, inventory, scanner, stock
Requires at least: 6.5
Tested up to: 7.1
Requires PHP: 7.4
WC requires at least: 9.1
WC tested up to: 11.3
Requires Plugins: woocommerce
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Print barcode labels, verify order picks, and update WooCommerce inventory by scanning — all without leaving wp-admin.

== Description ==

ScanWay turns any barcode scanner into a complete inventory and fulfillment toolkit for your WooCommerce store — without ever leaving wp-admin. Scan a product to print its label, check it against an order, or fix its stock count. No spreadsheets, no CSV exports, no opening the product editor for every change.

= Top benefits =

* **Ship the right items every time.** Pick + Verify checks each scanned item against the order — green for correct, red before a wrong item ever reaches the box.
* **Update stock at the speed of scanning.** Add, subtract, or set counts per scan, or batch hundreds of changes with notes and a full results audit trail.
* **Print professional barcode labels in minutes.** Design templates with live preview — roll or sheet — and include product name, price, options, and your store logo.
* **Works with the barcodes you already have.** Reads SKU, Global Unique ID, or any product meta field; generates Code 128, UPC-A, EAN-13, EAN-8, or QR images.
* **Fits your existing admin.** ScanWay lives inside wp-admin and feels native to WooCommerce — nothing new for your team to learn.

= What is ScanWay? =

ScanWay is a barcode toolkit that runs inside your store's wp-admin. It connects your catalog to any standard USB or Bluetooth barcode scanner (or typed input) and gives you focused tools for the jobs that normally mean digging through the WooCommerce product editor: printing labels, picking orders, correcting stock, and building orders by hand.

= How does it work? =

1. Install the plugin and click Connect — ScanWay requests read/write access through WooCommerce's standard authorization screen.
2. Choose which product field holds your barcodes (SKU, Global Unique ID, or a meta field) in App Settings.
3. Scan. Every tool shares the same flow: scan a barcode, see the matching product or variation instantly, apply the action.

= Print barcode labels =

Search your catalog with live filters for stock status and category, select products or individual variations, and generate print-ready label files. Label templates control size, orientation, and which lines appear — barcode, name, price, variation options — with a live preview before you print. Works with thermal roll printers and standard label sheets, and you can print labels straight from unfulfilled orders when packing.

= Pick and verify orders =

Load any processing order and scan items as you pull them. Every scan gets an instant verdict — correct item, repeat item, or incorrect item — so wrong-product and wrong-quantity shipments get caught at the shelf, not at the customer's door. Save half-finished picks, flag items you couldn't pick, add order notes, and update the order status when you're done.

= Update inventory by scanning =

Live Modify applies each scan immediately — perfect for spot checks and walk-through counts — while the Add, Update, and Reduce tools let you build a batch of changes with notes and review the results afterwards. Saved session CSVs and per-item result tracking mean every adjustment is auditable.

= Create orders by scanning =

Build a WooCommerce order by scanning items — ideal for phone orders and in-person sales. Scanning the same barcode again increments the quantity, and orders are created at Processing status with stock already reduced.

= Compatibility and support =

* Requires WooCommerce. HPOS compatible.
* Works with product variations — each variation gets its own barcode and label.
* No storefront impact: ScanWay runs entirely in wp-admin and never touches your theme or checkout.
* One plan, $9.99/month (yearly and 2-year terms also available), billed through Stripe. Cancel anytime.
* Questions before or after you buy? Reach us any time through the plugin support channel.

== Installation ==

1. Upload the plugin files to `/wp-content/plugins/scanway`, or install the zip via the Plugins screen.
2. Activate the plugin through the Plugins screen (WooCommerce must be installed and active).
3. Open **WooCommerce > ScanWay** and click Connect — approve the WooCommerce authorization screen.
4. Choose a plan (7-day free trial included), pick your barcode field in App Settings, and start scanning.

== Frequently Asked Questions ==

= What do I need to use ScanWay? =

A WooCommerce store and the ScanWay plugin. Any standard USB or Bluetooth barcode scanner works — scanners act as keyboard input, so there's nothing to pair or configure. Typing barcode values by hand works too.

= Which barcode formats and product fields does it support? =

ScanWay reads whichever field you choose in App Settings: SKU, Global Unique ID, or any product meta field. For printing it generates Code 128, UPC-A, EAN-13, EAN-8, or QR code images.

= Does it work with variable products and variations? =

Yes. Variable products appear with their variations nested underneath, and each variation gets its own barcode, label, and stock count.

= Do I need a special label printer? =

No. Label templates support both continuous-roll thermal printers and standard printed label sheets, with a live preview so you can see the exact layout before printing.

= Will ScanWay slow down my storefront? =

No. ScanWay runs entirely inside wp-admin. It adds no scripts, styles, or database queries to your storefront, so shoppers see zero impact.

= Can it update stock in bulk, or only one scan at a time? =

Both. Live Modify applies each scan instantly for spot checks and counts, while the Add, Update, and Reduce Inventory tools submit a whole batch at once — with notes, per-item results, and downloadable CSV records.

= How does order picking work? =

Open a processing order and scan each item as you pick it. ScanWay flags every scan as correct, repeat, or incorrect, tracks progress, and can save partial picks and update the order status when you finish.

= How is it billed, and can I cancel? =

ScanWay is billed through Stripe at $9.99/month (yearly and 2-year terms are also available). You can cancel anytime from the Stripe billing portal — no contracts, no lock-in.

= Where do I get help? =

Every page links to step-by-step guides, and our team is available through the plugin support channel if you get stuck.

== Screenshots ==

1. ScanWay's wp-admin home — every barcode tool in one place.
2. Design label templates with live preview, then print products or variations.
3. Pick + Verify: instant correct / repeat / incorrect verdicts per scan.
4. Live Modify: scan to add, subtract, set, or view stock — every change before your eyes.
5. Build WooCommerce orders by scanning — quantities, stock, and status handled.
6. Bulk tools: scan a batch of adds, updates, or reductions, review, then submit.

== External services ==

This plugin connects to two external services:

**ScanWay API** (`https://woo.barcode.be.athousandapps.com`, operated by A Thousand Apps) — provides barcode image generation, batch processing, label PDFs, and subscription management. The plugin sends your store URL, WooCommerce REST API credentials (at connect time), and the product/order data needed for each operation. Authentication uses short-lived HMAC-signed tokens. [Terms of Service](https://athousandapps.com/terms-of-service/) | [Privacy Policy](https://athousandapps.com/privacy-policy/)

**Stripe** (`https://stripe.com`) — hosts subscription checkout and the customer billing portal. When you subscribe or manage billing, you are redirected to Stripe's hosted pages; card details go directly to Stripe and are never handled by the plugin. [Stripe Services Agreement](https://stripe.com/legal) | [Stripe Privacy Policy](https://stripe.com/privacy)

== Changelog ==

= 1.0.0 =
* First public release.

= 0.1.1 =
* Added plugin owner to the Contributors list.

= 0.1.0 =
* Initial release.
