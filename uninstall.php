<?php
/**
 * Uninstall handler for Flexible Component Modal for ACF.
 *
 * @package Infinitude_Flexible_Modal_For_ACF
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

delete_option( 'inf_fcm_settings' );
