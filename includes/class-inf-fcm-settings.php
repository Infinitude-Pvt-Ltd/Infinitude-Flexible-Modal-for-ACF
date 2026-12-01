<?php
/**
 * WordPress admin settings page for Flexible Component Modal for ACF.
 *
 * @package Infinitude_Flexible_Modal_For_ACF
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'INF_FCM_Settings' ) ) {

	final class INF_FCM_Settings {

		/**
		 * Singleton instance.
		 *
		 * @var INF_FCM_Settings|null
		 */
		private static $instance = null;

		/**
		 * Return singleton instance.
		 *
		 * @return INF_FCM_Settings
		 */
		public static function instance() {
			if ( null === self::$instance ) {
				self::$instance = new self();
			}
			return self::$instance;
		}

		private function __construct() {
			add_action( 'admin_menu', array( $this, 'register_settings_page' ) );
			add_action( 'admin_init', array( $this, 'register_settings' ) );
			add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_settings_assets' ) );
		}

		/**
		 * Default plugin settings.
		 *
		 * @return array<string, mixed>
		 */
		public static function get_defaults() {
			return array(
				'default_view'    => 'grid',
				'default_sort'    => 'default',
				'show_slugs'      => 1,
				'show_wireframes' => 1,
				'accent_color'    => '#2271b1',
				'show_branding'   => 1,
			);
		}

		/**
		 * Retrieve merged plugin settings.
		 *
		 * @return array<string, mixed>
		 */
		public static function get_settings() {
			$saved = get_option( INF_FCM_OPTION_KEY, array() );
			if ( ! is_array( $saved ) ) {
				$saved = array();
			}
			return wp_parse_args( $saved, self::get_defaults() );
		}

		/**
		 * Register submenu page under Settings.
		 */
		public function register_settings_page() {
			add_options_page(
				__( 'Infinitude Flexible Modal for ACF', 'infinitude-flexible-modal-for-acf' ),
				__( 'Flexible Modal', 'infinitude-flexible-modal-for-acf' ),
				'manage_options',
				'inf-fcm-settings',
				array( $this, 'render_settings_page' )
			);
		}

		/**
		 * Register setting, sections, and fields via the WP Settings API.
		 */
		public function register_settings() {
			register_setting(
				'inf_fcm_settings_group',
				INF_FCM_OPTION_KEY,
				array(
					'type'              => 'array',
					'sanitize_callback' => array( $this, 'sanitize_settings' ),
					'default'           => self::get_defaults(),
				)
			);

			add_settings_section(
				'inf_fcm_general_section',
				__( 'Modal Display & Behavior', 'infinitude-flexible-modal-for-acf' ),
				'__return_false',
				'inf-fcm-settings'
			);

			add_settings_field(
				'default_view',
				__( 'Default View Mode', 'infinitude-flexible-modal-for-acf' ),
				array( $this, 'render_select_field' ),
				'inf-fcm-settings',
				'inf_fcm_general_section',
				array(
					'key'     => 'default_view',
					'options' => array(
						'grid' => __( 'Grid (with visual UI previews)', 'infinitude-flexible-modal-for-acf' ),
						'list' => __( 'Compact List', 'infinitude-flexible-modal-for-acf' ),
					),
					'desc'    => __( 'Used as the initial view before an editor toggles Grid or List in their browser.', 'infinitude-flexible-modal-for-acf' ),
				)
			);

			add_settings_field(
				'default_sort',
				__( 'Default Component Order', 'infinitude-flexible-modal-for-acf' ),
				array( $this, 'render_select_field' ),
				'inf-fcm-settings',
				'inf_fcm_general_section',
				array(
					'key'     => 'default_sort',
					'options' => array(
						'default' => __( 'ACF Field Group Order', 'infinitude-flexible-modal-for-acf' ),
						'az'      => __( 'Alphabetical (A-Z)', 'infinitude-flexible-modal-for-acf' ),
					),
					'desc'    => __( 'Editors can also toggle A-Z sorting directly inside the modal toolbar.', 'infinitude-flexible-modal-for-acf' ),
				)
			);

			add_settings_field(
				'show_wireframes',
				__( 'Built-in Wireframe Previews', 'infinitude-flexible-modal-for-acf' ),
				array( $this, 'render_checkbox_field' ),
				'inf-fcm-settings',
				'inf_fcm_general_section',
				array(
					'key'   => 'show_wireframes',
					'label' => __( 'Generate automatic wireframe previews when no custom screenshot exists', 'infinitude-flexible-modal-for-acf' ),
				)
			);

			add_settings_field(
				'show_slugs',
				__( 'Layout Slugs', 'infinitude-flexible-modal-for-acf' ),
				array( $this, 'render_checkbox_field' ),
				'inf-fcm-settings',
				'inf_fcm_general_section',
				array(
					'key'   => 'show_slugs',
					'label' => __( 'Display each layout slug below its title on component cards', 'infinitude-flexible-modal-for-acf' ),
				)
			);

			add_settings_field(
				'accent_color',
				__( 'Accent Color', 'infinitude-flexible-modal-for-acf' ),
				array( $this, 'render_color_field' ),
				'inf-fcm-settings',
				'inf_fcm_general_section',
				array(
					'key'  => 'accent_color',
					'desc' => __( 'Used for active toolbar buttons, focus rings, and card hover highlights.', 'infinitude-flexible-modal-for-acf' ),
				)
			);

			add_settings_field(
				'show_branding',
				__( 'Modal Footer Branding', 'infinitude-flexible-modal-for-acf' ),
				array( $this, 'render_checkbox_field' ),
				'inf-fcm-settings',
				'inf_fcm_general_section',
				array(
					'key'   => 'show_branding',
					'label' => __( 'Show subtle "Powered by Infinitude" logo badge in the modal footer', 'infinitude-flexible-modal-for-acf' ),
				)
			);
		}

		/**
		 * Sanitize submitted settings.
		 *
		 * @param mixed $input Raw option input.
		 * @return array<string, mixed>
		 */
		public function sanitize_settings( $input ) {
			$defaults = self::get_defaults();
			if ( ! is_array( $input ) ) {
				return $defaults;
			}

			$clean = array();

			$view = isset( $input['default_view'] ) ? sanitize_text_field( wp_unslash( $input['default_view'] ) ) : $defaults['default_view'];
			$clean['default_view'] = in_array( $view, array( 'grid', 'list' ), true ) ? $view : $defaults['default_view'];

			$sort = isset( $input['default_sort'] ) ? sanitize_text_field( wp_unslash( $input['default_sort'] ) ) : $defaults['default_sort'];
			$clean['default_sort'] = in_array( $sort, array( 'default', 'az' ), true ) ? $sort : $defaults['default_sort'];

			$clean['show_wireframes'] = ! empty( $input['show_wireframes'] ) ? 1 : 0;
			$clean['show_slugs']      = ! empty( $input['show_slugs'] ) ? 1 : 0;
			$clean['show_branding']   = ! empty( $input['show_branding'] ) ? 1 : 0;

			$raw_color             = isset( $input['accent_color'] ) ? wp_unslash( $input['accent_color'] ) : $defaults['accent_color'];
			$sanitized_color       = sanitize_hex_color( $raw_color );
			$clean['accent_color'] = $sanitized_color ? $sanitized_color : $defaults['accent_color'];

			return $clean;
		}

		/**
		 * Render a select field.
		 *
		 * @param array<string, mixed> $args Field configuration.
		 */
		public function render_select_field( $args ) {
			$settings = self::get_settings();
			$key      = $args['key'];
			$value    = isset( $settings[ $key ] ) ? (string) $settings[ $key ] : '';
			$name     = INF_FCM_OPTION_KEY . '[' . $key . ']';
			?>
			<select name="<?php echo esc_attr( $name ); ?>" id="inf-fcm-<?php echo esc_attr( $key ); ?>">
				<?php foreach ( $args['options'] as $opt_val => $opt_label ) : ?>
					<option value="<?php echo esc_attr( $opt_val ); ?>" <?php selected( $value, (string) $opt_val ); ?>>
						<?php echo esc_html( $opt_label ); ?>
					</option>
				<?php endforeach; ?>
			</select>
			<?php if ( ! empty( $args['desc'] ) ) : ?>
				<p class="description"><?php echo esc_html( $args['desc'] ); ?></p>
			<?php endif; ?>
			<?php
		}

		/**
		 * Render a checkbox field.
		 *
		 * @param array<string, mixed> $args Field configuration.
		 */
		public function render_checkbox_field( $args ) {
			$settings = self::get_settings();
			$key      = $args['key'];
			$checked  = ! empty( $settings[ $key ] );
			$name     = INF_FCM_OPTION_KEY . '[' . $key . ']';
			?>
			<label for="inf-fcm-<?php echo esc_attr( $key ); ?>">
				<input type="checkbox"
					id="inf-fcm-<?php echo esc_attr( $key ); ?>"
					name="<?php echo esc_attr( $name ); ?>"
					value="1"
					<?php checked( $checked ); ?> />
				<?php echo esc_html( $args['label'] ); ?>
			</label>
			<?php
		}

		/**
		 * Render a color picker field.
		 *
		 * @param array<string, mixed> $args Field configuration.
		 */
		public function render_color_field( $args ) {
			$settings = self::get_settings();
			$key      = $args['key'];
			$value    = isset( $settings[ $key ] ) ? (string) $settings[ $key ] : '#2271b1';
			$name     = INF_FCM_OPTION_KEY . '[' . $key . ']';
			?>
			<input type="text"
				id="inf-fcm-<?php echo esc_attr( $key ); ?>"
				name="<?php echo esc_attr( $name ); ?>"
				value="<?php echo esc_attr( $value ); ?>"
				class="inf-fcm-color-picker"
				data-default-color="#2271b1" />
			<?php if ( ! empty( $args['desc'] ) ) : ?>
				<p class="description"><?php echo esc_html( $args['desc'] ); ?></p>
			<?php endif; ?>
			<?php
		}

		/**
		 * Enqueue settings page CSS and color picker ONLY on our settings screen.
		 *
		 * @param string $hook_suffix Current admin page hook suffix.
		 */
		public function enqueue_settings_assets( $hook_suffix ) {
			if ( 'settings_page_inf-fcm-settings' !== $hook_suffix ) {
				return;
			}

			wp_enqueue_style( 'wp-color-picker' );

			$css_path = INF_FCM_PLUGIN_DIR . 'assets/css/inf-fcm-settings.css';
			if ( file_exists( $css_path ) ) {
				wp_enqueue_style(
					'inf-fcm-settings',
					INF_FCM_PLUGIN_URL . 'assets/css/inf-fcm-settings.css',
					array( 'wp-color-picker' ),
					(string) filemtime( $css_path )
				);
			}

			$js_path = INF_FCM_PLUGIN_DIR . 'assets/js/inf-fcm-settings.js';
			if ( file_exists( $js_path ) ) {
				wp_enqueue_script(
					'inf-fcm-settings',
					INF_FCM_PLUGIN_URL . 'assets/js/inf-fcm-settings.js',
					array( 'jquery', 'wp-color-picker' ),
					(string) filemtime( $js_path ),
					true
				);
			}
		}

		/**
		 * Render the branded settings page.
		 */
		public function render_settings_page() {
			if ( ! current_user_can( 'manage_options' ) ) {
				return;
			}

			$directories = INF_FCM_Plugin::get_preview_directories();
			$acf_active  = class_exists( 'ACF' ) || function_exists( 'acf' );
			$symbol_url  = INF_FCM_PLUGIN_URL . 'assets/images/infinitude-symbol.png';
			?>
			<div class="wrap inf-fcm-settings-wrap">
				<div class="inf-fcm-brand-banner">
					<div class="inf-fcm-brand-banner__left">
						<a href="https://infinitude.lk" target="_blank" rel="noopener noreferrer" class="inf-fcm-brand-banner__logo-link" aria-label="Infinitude">
							<img src="<?php echo esc_url( $symbol_url ); ?>" alt="Infinitude" class="inf-fcm-brand-banner__logo" />
						</a>
						<div>
							<h1><?php esc_html_e( 'Infinitude Flexible Modal for ACF', 'infinitude-flexible-modal-for-acf' ); ?></h1>
							<p><?php esc_html_e( 'Searchable visual component picker with Grid/List modes, A-Z sorting, and automatic layout UI previews.', 'infinitude-flexible-modal-for-acf' ); ?></p>
						</div>
					</div>
					<div class="inf-fcm-brand-banner__right">
						<span class="inf-fcm-version-badge">v<?php echo esc_html( INF_FCM_VERSION ); ?></span>
						<a href="https://infinitude.lk" target="_blank" rel="noopener noreferrer" class="button button-secondary">
							<?php esc_html_e( 'Visit Infinitude.lk', 'infinitude-flexible-modal-for-acf' ); ?>
						</a>
					</div>
				</div>

				<?php if ( ! $acf_active ) : ?>
					<div class="notice notice-warning inline">
						<p><?php esc_html_e( 'Advanced Custom Fields PRO does not appear to be active on this site. Activate ACF PRO to use the Flexible Content modal.', 'infinitude-flexible-modal-for-acf' ); ?></p>
					</div>
				<?php endif; ?>

				<div class="inf-fcm-settings-grid">
					<div class="inf-fcm-card">
						<form method="post" action="options.php">
							<?php
							settings_fields( 'inf_fcm_settings_group' );
							do_settings_sections( 'inf-fcm-settings' );
							submit_button();
							?>
						</form>
					</div>

					<aside class="inf-fcm-card inf-fcm-card--sidebar">
						<h2><?php esc_html_e( 'Custom Preview Screenshots', 'infinitude-flexible-modal-for-acf' ); ?></h2>
						<p><?php esc_html_e( 'To replace the built-in wireframes with real screenshots, place PNG, JPG, WebP, GIF, or SVG files named after your ACF layout slug (for example, hero_banner.png or hero-banner.png) into any of these directories:', 'infinitude-flexible-modal-for-acf' ); ?></p>

						<ul class="inf-fcm-dir-list">
							<?php foreach ( $directories as $entry ) :
								$dir_path = isset( $entry['dir'] ) ? (string) $entry['dir'] : '';
								$exists   = '' !== $dir_path && is_dir( $dir_path );
								$count    = $exists ? INF_FCM_Plugin::count_images_in_directory( $dir_path ) : 0;
								$rel_path = str_replace( trailingslashit( ABSPATH ), '', $dir_path );
								?>
								<li>
									<div class="inf-fcm-dir-list__top">
										<strong><?php echo esc_html( ! empty( $entry['label'] ) ? $entry['label'] : basename( $dir_path ) ); ?></strong>
										<span class="inf-fcm-dir-status <?php echo $exists ? 'is-found' : 'is-missing'; ?>">
											<?php
											if ( $exists ) {
												printf(
													/* translators: %d: number of detected preview image files. */
													esc_html( _n( '%d image', '%d images', $count, 'infinitude-flexible-modal-for-acf' ) ),
													(int) $count
												);
											} else {
												esc_html_e( 'Not created', 'infinitude-flexible-modal-for-acf' );
											}
											?>
										</span>
									</div>
									<code><?php echo esc_html( $rel_path ); ?></code>
								</li>
							<?php endforeach; ?>
						</ul>

						<h3><?php esc_html_e( 'Developer Filters', 'infinitude-flexible-modal-for-acf' ); ?></h3>
						<p><?php esc_html_e( 'Customize preview directories or map URLs programmatically:', 'infinitude-flexible-modal-for-acf' ); ?></p>
						<pre class="inf-fcm-code-sample">add_filter( 'inf_fcm_preview_images', function( $previews ) {
    $previews['hero_banner'] = get_theme_file_uri( 'previews/hero.webp' );
    return $previews;
} );</pre>

						<div class="inf-fcm-sidebar-brand">
							<span><?php esc_html_e( 'Crafted in Sri Lanka by', 'infinitude-flexible-modal-for-acf' ); ?></span>
							<a href="https://infinitude.lk" target="_blank" rel="noopener noreferrer" aria-label="Infinitude" title="Infinitude (infinitude.lk)">
								<img src="<?php echo esc_url( $symbol_url ); ?>" alt="Infinitude" />
							</a>
						</div>
					</aside>
				</div>
			</div>
			<?php
		}
	}
}
