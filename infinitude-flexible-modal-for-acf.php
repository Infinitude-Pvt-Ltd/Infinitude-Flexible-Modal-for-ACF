<?php
/**
 * Plugin Name:       Infinitude Flexible Modal for ACF
 * Description:       Replace ACF PRO's Flexible Content dropdown with a searchable visual modal featuring Grid/List views, A-Z sorting, and automatic component UI previews.
 * Version:           1.0.0
 * Requires at least: 5.8
 * Requires PHP:      7.4
 * Author:            Infinitude
 * Author URI:        https://infinitude.lk
 * License:           GPLv2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       infinitude-flexible-modal-for-acf
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'INF_FCM_VERSION', '1.0.0' );
define( 'INF_FCM_PLUGIN_FILE', __FILE__ );
define( 'INF_FCM_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'INF_FCM_PLUGIN_URL', plugin_dir_url( __FILE__ ) );
define( 'INF_FCM_OPTION_KEY', 'inf_fcm_settings' );

require_once INF_FCM_PLUGIN_DIR . 'includes/class-inf-fcm-settings.php';
require_once INF_FCM_PLUGIN_DIR . 'includes/class-inf-fcm-plugin.php';

/**
 * Boot plugin services after all plugins are loaded.
 */
function inf_fcm_boot() {
	INF_FCM_Settings::instance();
	INF_FCM_Plugin::instance();
}
add_action( 'plugins_loaded', 'inf_fcm_boot' );
