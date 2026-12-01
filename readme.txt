=== Infinitude Flexible Modal for ACF ===
Contributors: infinitudedevlopment
Tags: acf, flexible content, modal, component picker, page builder
Requires at least: 5.8
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Replace ACF PRO's Flexible Content dropdown with a searchable visual modal with Grid/List views, A-Z sorting, and component UI previews.

== Description ==

**Infinitude Flexible Modal for ACF** by [Infinitude](https://infinitude.lk) upgrades the Advanced Custom Fields PRO Flexible Content "Add Layout" popup into a full, centered component picker modal.

Designed for content editors and WordPress agencies managing large component libraries, it makes finding and adding layouts effortless across any theme or website.

**Key Features**

* **Plug-and-Play**: Works automatically with any ACF PRO Flexible Content field on posts, pages, custom post types, taxonomies, and ACF Options Pages — zero theme code required.
* **Multi-Word Live Search**: Filter components instantly by display label or layout slug.
* **Visual UI Previews**: Automatically renders clean wireframe previews based on component names or by inspecting each layout's ACF sub-fields (`repeater`, `gallery`, `google_map`, `oembed`, `image`, `wysiwyg`, etc.).
* **Custom Screenshot Support**: Drop real screenshots into your uploads or theme folder to override wireframes automatically.
* **Grid & Compact List Views + A-Z Sort**: Switch views or sort alphabetically right inside the modal toolbar (preferences saved per browser).
* **Full ACF Compatibility**: Preserves min/max layout limits, disabled layout states, native field validation, and inline row insertion (clicking `+` on an existing row inserts above that row).
* **Settings Page**: Configure default view mode, sorting, accent color, layout slug visibility, wireframe previews, and modal footer branding under **Settings -> Flexible Modal**.

**Built by Infinitude**

Crafted by [Infinitude (Pvt) Ltd](https://infinitude.lk), a WordPress & web engineering agency in Sri Lanka.

== Installation ==

1. Upload the `infinitude-flexible-modal-for-acf` folder to `/wp-content/plugins/`, or upload the ZIP via **Plugins -> Add New -> Upload Plugin**.
2. Activate **Infinitude Flexible Modal for ACF** through the **Plugins** menu in WordPress.
3. Ensure **Advanced Custom Fields PRO** is active.
4. Open any post/page with a Flexible Content field and click **Add Component** (or the inline `+` button on any row).
5. (Optional) Adjust defaults under **Settings -> Flexible Modal**.

== Frequently Asked Questions ==

= How do I show custom screenshots instead of wireframe previews? =

Create `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, or `.svg` files named after your ACF layout slug (for example `hero_banner.png` or `hero-banner.png`) and place them in any of these folders:

1. `wp-content/uploads/acf-previews/`
2. `wp-content/themes/your-theme/images/component-previews/`
3. `wp-content/themes/your-theme/acf-previews/`
4. `wp-content/plugins/infinitude-flexible-modal-for-acf/previews/`

You can also customize scanned folders or preview URLs with the `inf_fcm_preview_directories` and `inf_fcm_preview_images` PHP filters.

= Does it work with inline row `+` buttons and ACF min/max rules? =

Yes. Clicking the inline `+` icon on a row inserts the chosen component directly above that row, and any layout that has reached its `max` limit remains disabled with ACF's badge indicator.

= Can I hide the Infinitude footer badge inside the modal? =

Yes. Go to **Settings -> Flexible Modal** and uncheck **Modal Footer Branding**.

== Screenshots ==

1. Searchable 3-column Add Component modal with live filtering, Grid/List/A-Z controls, and visual UI previews.
2. Live search filtering with Compact List view and A-Z sorting enabled.
3. Plugin settings screen under Settings -> Flexible Modal with display defaults, accent color picker, and custom preview folder status.

== Changelog ==

= 1.0.0 =
* Initial production release by Infinitude.
* Added searchable visual modal for ACF PRO Flexible Content layouts.
* Added Grid/List view toggle, A-Z sorting, keyboard shortcuts (`Esc` / `Enter`), and 3-tier preview engine (custom screenshots, keyword wireframes, and ACF sub-field auto-detection).
* Added Settings -> Flexible Modal configuration page and Infinitude branding.

== Upgrade Notice ==

= 1.0.0 =
Initial release of Infinitude Flexible Modal for ACF.
