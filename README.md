![Infinitude Flexible Modal for ACF](.wordpress-org/banner-1544x500.png)

# Infinitude Flexible Modal for ACF

Replace ACF PRO's Flexible Content dropdown with a searchable, full-screen visual component picker featuring Grid/List views, A-Z sorting, and automatic layout UI previews.

Crafted by **[Infinitude (Pvt) Ltd](https://infinitude.lk)** — built to work out of the box across any WordPress theme or website.

## Key Features

- **Plug-and-Play**: Automatically upgrades every ACF PRO Flexible Content field across posts, pages, custom post types, taxonomies, and ACF Options Pages — zero theme code required.
- **Multi-Word Live Search**: Filter components instantly by display label or layout slug.
- **Automatic Visual UI Previews**: Generates clean wireframe previews automatically by inspecting component names and each layout's ACF sub-fields (`repeater`, `gallery`, `google_map`, `oembed`, `image`, `wysiwyg`, etc.).
- **Custom Screenshot Support**: Override generated wireframes automatically by dropping `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, or `.svg` files named after your ACF layout slug into supported directories.
- **Grid & Compact List Views + A-Z Sort**: Switch display modes and alphabetical sorting directly inside the modal toolbar (preferences persist per browser).
- **Keyboard Navigation**: Press `Esc` to clear search or close, and `Enter` to insert the first matching component.
- **Full ACF PRO Compatibility**: Preserves min/max layout limits, disabled states, native field validation, and inline `+` row insertion.
- **Settings Screen**: Configure default view mode, sorting, accent color, layout slug visibility, wireframe previews, and modal footer branding under **Settings → Flexible Modal**.

## Requirements

- WordPress **5.8+**
- PHP **7.4+**
- **Advanced Custom Fields PRO**

## Installation

1. Download the latest release or clone this repository into `/wp-content/plugins/infinitude-flexible-modal-for-acf`.
2. Activate **Infinitude Flexible Modal for ACF** via **Plugins** in WordPress Admin.
3. Ensure **Advanced Custom Fields PRO** is active.
4. Edit any post or page with an ACF Flexible Content field and click **Add Component** (or the inline `+` button on any row).
5. *(Optional)* Customize plugin defaults under **Settings → Flexible Modal**.

## Custom Previews & Developer Filters

Place preview images named after your layout slug (e.g. `hero_banner.png` or `hero-banner.png`) into any of these directories:

1. `wp-content/uploads/acf-previews/`
2. `wp-content/themes/your-theme/images/component-previews/`
3. `wp-content/themes/your-theme/acf-previews/`
4. `wp-content/plugins/infinitude-flexible-modal-for-acf/previews/`

Programmatic customization filters:

- `inf_fcm_preview_directories` — add or reorder scanned preview directories.
- `inf_fcm_preview_images` — map or override preview image URLs per layout slug in PHP.

## Screenshots

1. **Searchable 3-column Add Component modal with live filtering, Grid/List/A-Z controls, and visual UI previews.**
   ![Add Component Grid Modal](.wordpress-org/screenshot-1.png)

2. **Live search filtering with Compact List view and A-Z sorting enabled.**
   ![Compact List and A-Z Search](.wordpress-org/screenshot-2.png)

3. **Plugin settings screen under Settings -> Flexible Modal with display defaults, accent color picker, and custom preview folder status.**
   ![Plugin Settings Page](.wordpress-org/screenshot-3.png)

## License

Licensed under the [GPLv2 or later](LICENSE).

---

Crafted in Sri Lanka by **[Infinitude (Pvt) Ltd](https://infinitude.lk)**.
