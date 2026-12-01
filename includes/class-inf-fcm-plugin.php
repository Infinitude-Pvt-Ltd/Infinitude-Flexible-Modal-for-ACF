<?php
/**
 * Core asset loader and preview image scanner for Flexible Component Modal for ACF.
 *
 * @package Infinitude_Flexible_Modal_For_ACF
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'INF_FCM_Plugin' ) ) {

	final class INF_FCM_Plugin {

		/**
		 * Singleton instance.
		 *
		 * @var INF_FCM_Plugin|null
		 */
		private static $instance = null;

		/**
		 * Tracks whether modal assets were enqueued in the current request.
		 *
		 * @var bool
		 */
		private $enqueued = false;

		/**
		 * Return singleton instance.
		 *
		 * @return INF_FCM_Plugin
		 */
		public static function instance() {
			if ( null === self::$instance ) {
				self::$instance = new self();
			}
			return self::$instance;
		}

		private function __construct() {
			add_action( 'acf/input/admin_enqueue_scripts', array( $this, 'enqueue_modal_assets' ) );
			add_action( 'admin_enqueue_scripts', array( $this, 'maybe_enqueue_on_admin_screen' ), 20 );
			add_action( 'admin_notices', array( $this, 'maybe_render_acf_notice' ) );
			add_filter( 'plugin_action_links_' . plugin_basename( INF_FCM_PLUGIN_FILE ), array( $this, 'add_plugin_action_links' ) );
			add_filter( 'plugin_row_meta', array( $this, 'add_plugin_row_meta' ), 10, 2 );
		}

		/**
		 * Add Settings link on the Plugins list screen.
		 *
		 * @param array<int, string> $links Existing plugin action links.
		 * @return array<int, string>
		 */
		public function add_plugin_action_links( $links ) {
			$settings_url  = admin_url( 'options-general.php?page=inf-fcm-settings' );
			$settings_link = '<a href="' . esc_url( $settings_url ) . '">' . esc_html__( 'Settings', 'infinitude-flexible-modal-for-acf' ) . '</a>';
			array_unshift( $links, $settings_link );
			return $links;
		}

		/**
		 * Add Infinitude brand link in the plugin row meta.
		 *
		 * @param array<int, string> $meta Existing row meta.
		 * @param string             $file Plugin basename.
		 * @return array<int, string>
		 */
		public function add_plugin_row_meta( $meta, $file ) {
			if ( plugin_basename( INF_FCM_PLUGIN_FILE ) !== $file ) {
				return $meta;
			}
			$meta[] = '<a href="https://infinitude.lk" target="_blank" rel="noopener noreferrer">' . esc_html__( 'Built by Infinitude', 'infinitude-flexible-modal-for-acf' ) . '</a>';
			return $meta;
		}

		/**
		 * Display a notice on the Plugins screen if ACF is not active.
		 */
		public function maybe_render_acf_notice() {
			if ( class_exists( 'ACF' ) || function_exists( 'acf' ) ) {
				return;
			}
			if ( ! current_user_can( 'activate_plugins' ) ) {
				return;
			}
			$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
			if ( ! $screen || 'plugins' !== $screen->id ) {
				return;
			}
			echo '<div class="notice notice-warning is-dismissible"><p>' .
				esc_html__( 'Infinitude Flexible Modal for ACF requires Advanced Custom Fields PRO (Flexible Content field) to be installed and active.', 'infinitude-flexible-modal-for-acf' ) .
				'</p></div>';
		}

		/**
		 * Fallback enqueue on WordPress edit screens when ACF is active.
		 *
		 * @param string $hook_suffix Current admin page hook suffix.
		 */
		public function maybe_enqueue_on_admin_screen( $hook_suffix ) {
			$edit_hooks = array(
				'post.php',
				'post-new.php',
				'term.php',
				'user-edit.php',
				'profile.php',
				'widgets.php',
				'customize.php',
			);

			if ( in_array( $hook_suffix, $edit_hooks, true ) || false !== strpos( (string) $hook_suffix, 'acf-options' ) ) {
				$this->enqueue_modal_assets();
			}
		}

		/**
		 * Enqueue modal CSS and JS once when ACF is available.
		 */
		public function enqueue_modal_assets() {
			if ( $this->enqueued || ! is_admin() ) {
				return;
			}
			if ( ! class_exists( 'ACF' ) && ! function_exists( 'acf' ) ) {
				return;
			}

			$this->enqueued = true;

			$css_rel  = 'assets/css/inf-fcm-modal.css';
			$css_path = INF_FCM_PLUGIN_DIR . $css_rel;
			if ( file_exists( $css_path ) ) {
				wp_enqueue_style(
					'inf-fcm-modal',
					INF_FCM_PLUGIN_URL . $css_rel,
					array(),
					(string) filemtime( $css_path )
				);
			}

			$js_rel  = 'assets/js/inf-fcm-modal.js';
			$js_path = INF_FCM_PLUGIN_DIR . $js_rel;
			if ( file_exists( $js_path ) ) {
				wp_enqueue_script(
					'inf-fcm-modal',
					INF_FCM_PLUGIN_URL . $js_rel,
					array( 'jquery' ),
					(string) filemtime( $js_path ),
					true
				);

				$settings = INF_FCM_Settings::get_settings();

				wp_localize_script(
					'inf-fcm-modal',
					'infFcmConfig',
					array(
						'previews' => self::collect_preview_images(),
						'settings' => array(
							'defaultView'    => $settings['default_view'],
							'defaultSort'    => $settings['default_sort'],
							'showSlugs'      => (bool) $settings['show_slugs'],
							'showWireframes' => (bool) $settings['show_wireframes'],
							'accentColor'    => $settings['accent_color'],
							'showBranding'   => (bool) $settings['show_branding'],
						),
						'logoUrl'  => INF_FCM_PLUGIN_URL . 'assets/images/infinitude-symbol.png',
						'brandUrl' => 'https://infinitude.lk',
						'i18n'     => array(
							'defaultTitle' => __( 'Add Component', 'infinitude-flexible-modal-for-acf' ),
							'searchLabel'  => __( 'Search components...', 'infinitude-flexible-modal-for-acf' ),
							'closeLabel'   => __( 'Close', 'infinitude-flexible-modal-for-acf' ),
							'emptyMessage' => __( 'No matching components found.', 'infinitude-flexible-modal-for-acf' ),
							'gridView'     => __( 'Grid', 'infinitude-flexible-modal-for-acf' ),
							'listView'     => __( 'List', 'infinitude-flexible-modal-for-acf' ),
							'sortAZ'       => __( 'A-Z', 'infinitude-flexible-modal-for-acf' ),
							'keyboardHint' => __( 'Esc to clear or close · Enter to select first match', 'infinitude-flexible-modal-for-acf' ),
							'builtBy'      => __( 'Powered by', 'infinitude-flexible-modal-for-acf' ),
							/* translators: %d: total number of flexible content components. */
							'showingAll'   => __( 'Showing all %d components', 'infinitude-flexible-modal-for-acf' ),
							/* translators: 1: visible component count, 2: total component count. */
							'showingSome'  => __( 'Showing %1$d of %2$d components', 'infinitude-flexible-modal-for-acf' ),
							'showingNone'  => __( '0 components match your search', 'infinitude-flexible-modal-for-acf' ),
						),
					)
				);
			}
		}

		/**
		 * Return the ordered list of scanned preview directories.
		 *
		 * @return array<int, array{label:string,dir:string,url:string}>
		 */
		public static function get_preview_directories() {
			$directories = array(
				array(
					'label' => __( 'Plugin previews folder', 'infinitude-flexible-modal-for-acf' ),
					'dir'   => untrailingslashit( INF_FCM_PLUGIN_DIR ) . '/previews',
					'url'   => untrailingslashit( INF_FCM_PLUGIN_URL ) . '/previews',
				),
			);

			$upload_dir = wp_upload_dir();
			if ( empty( $upload_dir['error'] ) && ! empty( $upload_dir['basedir'] ) && ! empty( $upload_dir['baseurl'] ) ) {
				$directories[] = array(
					'label' => __( 'Uploads folder', 'infinitude-flexible-modal-for-acf' ),
					'dir'   => trailingslashit( $upload_dir['basedir'] ) . 'acf-previews',
					'url'   => trailingslashit( $upload_dir['baseurl'] ) . 'acf-previews',
				);
			}

			$parent_dir = get_template_directory();
			$parent_uri = get_template_directory_uri();
			if ( $parent_dir && $parent_uri ) {
				$directories[] = array(
					'label' => __( 'Theme images/component-previews folder', 'infinitude-flexible-modal-for-acf' ),
					'dir'   => trailingslashit( $parent_dir ) . 'images/component-previews',
					'url'   => trailingslashit( $parent_uri ) . 'images/component-previews',
				);
				$directories[] = array(
					'label' => __( 'Theme acf-previews folder', 'infinitude-flexible-modal-for-acf' ),
					'dir'   => trailingslashit( $parent_dir ) . 'acf-previews',
					'url'   => trailingslashit( $parent_uri ) . 'acf-previews',
				);
			}

			$child_dir = get_stylesheet_directory();
			$child_uri = get_stylesheet_directory_uri();
			if ( $child_dir && $child_uri && $child_dir !== $parent_dir ) {
				$directories[] = array(
					'label' => __( 'Child theme images/component-previews folder', 'infinitude-flexible-modal-for-acf' ),
					'dir'   => trailingslashit( $child_dir ) . 'images/component-previews',
					'url'   => trailingslashit( $child_uri ) . 'images/component-previews',
				);
				$directories[] = array(
					'label' => __( 'Child theme acf-previews folder', 'infinitude-flexible-modal-for-acf' ),
					'dir'   => trailingslashit( $child_dir ) . 'acf-previews',
					'url'   => trailingslashit( $child_uri ) . 'acf-previews',
				);
			}

			/**
			 * Filter directories scanned for custom ACF layout preview images.
			 *
			 * @param array<int, array{label?:string,dir:string,url:string}> $directories Preview directories in ascending priority.
			 */
			return apply_filters( 'inf_fcm_preview_directories', $directories );
		}

		/**
		 * Collect custom preview images keyed by layout slug.
		 *
		 * @return array<string, string>
		 */
		public static function collect_preview_images() {
			$directories  = self::get_preview_directories();
			$allowed_exts = array( 'png', 'jpg', 'jpeg', 'webp', 'gif', 'svg' );
			$previews     = array();

			foreach ( $directories as $entry ) {
				if ( empty( $entry['dir'] ) || empty( $entry['url'] ) || ! is_dir( $entry['dir'] ) ) {
					continue;
				}
				$files = scandir( $entry['dir'] );
				if ( ! is_array( $files ) ) {
					continue;
				}
				foreach ( $files as $file ) {
					if ( '.' === $file || '..' === $file ) {
						continue;
					}
					$full_path = trailingslashit( $entry['dir'] ) . $file;
					if ( ! is_file( $full_path ) ) {
						continue;
					}
					$ext = strtolower( pathinfo( $file, PATHINFO_EXTENSION ) );
					if ( ! in_array( $ext, $allowed_exts, true ) ) {
						continue;
					}
					$stem = pathinfo( $file, PATHINFO_FILENAME );
					$url  = trailingslashit( $entry['url'] ) . rawurlencode( $file ) . '?ver=' . filemtime( $full_path );

					$previews[ $stem ]                          = $url;
					$previews[ str_replace( '-', '_', $stem ) ] = $url;
				}
			}

			/**
			 * Filter the resolved layout-name => preview-URL map.
			 *
			 * @param array<string, string> $previews Preview image URLs keyed by layout slug.
			 */
			return apply_filters( 'inf_fcm_preview_images', $previews );
		}

		/**
		 * Count supported preview images inside a given directory.
		 *
		 * @param string $dir Directory path.
		 * @return int
		 */
		public static function count_images_in_directory( $dir ) {
			if ( ! is_dir( $dir ) ) {
				return 0;
			}
			$allowed_exts = array( 'png', 'jpg', 'jpeg', 'webp', 'gif', 'svg' );
			$files        = scandir( $dir );
			if ( ! is_array( $files ) ) {
				return 0;
			}
			$count = 0;
			foreach ( $files as $file ) {
				if ( '.' === $file || '..' === $file ) {
					continue;
				}
				$full_path = trailingslashit( $dir ) . $file;
				if ( is_file( $full_path ) && in_array( strtolower( pathinfo( $file, PATHINFO_EXTENSION ) ), $allowed_exts, true ) ) {
					++$count;
				}
			}
			return $count;
		}
	}
}
