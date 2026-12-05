<?php
/**
 * Plugin Name:       ScanWay for WooCommerce
 * Description:       Barcode inventory management for WooCommerce: scan products, adjust stock, batch updates, print barcode labels.
 * Version:           1.0.0
 * Requires at least: 6.5
 * Requires PHP:      7.4
 * Requires Plugins:  woocommerce
 * Author:            A Thousand Apps
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       scanway-for-woocommerce
 *
 * @package ScanWay
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'SCANWAY_VERSION', '1.0.0' );
define( 'SCANWAY_PLUGIN_FILE', __FILE__ );
define( 'SCANWAY_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'SCANWAY_PLUGIN_URL', plugin_dir_url( __FILE__ ) );
// Public backend URL - the ScanWay worker API. Development stores point
// at the dev worker with the SCANWAY_WORKER_URL constant in wp-config.php.
define( 'SCANWAY_DEFAULT_WORKER_URL', 'https://woo.barcode.be.athousandapps.com' );

require_once SCANWAY_PLUGIN_DIR . 'includes/admin.php';
require_once SCANWAY_PLUGIN_DIR . 'includes/rest-api.php';
require_once SCANWAY_PLUGIN_DIR . 'includes/connect.php';

/**
 * Plugin activation: create the shared secret used to sign worker-auth
 * tokens and the persistent install id, if they do not exist yet. The
 * install id lives in wp_options so a domain migration (the DB moves
 * with the site) lets the worker carry the shop record - and its
 * subscription - across to the new store_url.
 */
function scanway_activate() {
	if ( ! get_option( 'scanway_app_secret' ) ) {
		update_option( 'scanway_app_secret', bin2hex( random_bytes( 32 ) ), false );
	}
	if ( ! get_option( 'scanway_install_id' ) ) {
		update_option( 'scanway_install_id', wp_generate_uuid4(), false );
	}
}
register_activation_hook( __FILE__, 'scanway_activate' );

/**
 * Declare HPOS compatibility. All order access goes through the Woo REST
 * API, which is storage-agnostic, so custom order tables are safe. Without
 * this declaration Woo flags the plugin as incompatible with HPOS and the
 * Marketplace review will bounce it.
 */
function scanway_declare_hpos_compatibility() {
	if ( class_exists( \Automattic\WooCommerce\Utilities\FeaturesUtil::class ) ) {
		\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility( 'custom_order_tables', __FILE__, true );
	}
}
add_action( 'before_woocommerce_init', 'scanway_declare_hpos_compatibility' );

/**
 * The shared secret used to sign the short-lived tokens the SPA exchanges
 * with the ScanWay backend worker.
 *
 * @return string
 */
function scanway_app_secret() {
	return (string) get_option( 'scanway_app_secret', '' );
}

/**
 * Report the current site's uninstall to the worker. Runs in the site
 * context of whatever blog is active - callers switch_to_blog() first for
 * multisite loops. WooCommerce.com Marketplace has no platform uninstall
 * webhook, so this signed best-effort call is how the worker learns the
 * store left - it cancels the Stripe subscription and stamps the shop
 * uninstalled but keeps the record for a possible reinstall. Sites that
 * never connected have no secret and skip the report.
 */
function scanway_report_site_uninstall() {
	$worker_url = scanway_worker_url();
	$secret     = scanway_app_secret();

	if ( ! $worker_url || ! $secret ) {
		return;
	}

	$shop_url = untrailingslashit( home_url() );
	wp_remote_post(
		$worker_url . '/uninstall',
		array(
			'timeout' => 15,
			'headers' => array(
				'Content-Type'        => 'application/json',
				'X-Scanway-Signature' => hash_hmac( 'sha256', $shop_url, $secret ),
			),
			'body'    => wp_json_encode( array( 'shop_url' => $shop_url ) ),
		)
	);
}

/**
 * Report and clean up the current site (see scanway_report_site_uninstall
 * for the report semantics).
 */
function scanway_uninstall_site() {
	scanway_report_site_uninstall();

	delete_option( 'scanway_app_secret' );
	delete_option( 'scanway_worker_url' );
	delete_option( 'scanway_connect_nonce' );
	delete_option( 'scanway_install_id' );
}

/**
 * Plugin uninstall: self-report every site on the network before our
 * options are removed. On multisite the hook fires once, in the main
 * site's context - plugin deletion is network-admin-only, so it
 * unambiguously means the plugin is leaving the whole install. Iterate
 * every site so each connected subsite cancels its contract and drops its
 * options; single site keeps the original behavior.
 */
function scanway_uninstall() {
	if ( is_multisite() ) {
		// get_sites() caps at 100 by default - ask for every site id.
		$site_ids = get_sites(
			array(
				'fields' => 'ids',
				'number' => 0,
			)
		);
		foreach ( $site_ids as $site_id ) {
			switch_to_blog( $site_id );
			scanway_uninstall_site();
			restore_current_blog();
		}
	} else {
		scanway_uninstall_site();
	}
}
register_uninstall_hook( __FILE__, 'scanway_uninstall' );

/**
 * A subsite is being deleted: report its uninstall while its options
 * still exist. wp_delete_site() fires wp_uninitialize_site and core's own
 * uninit routine (the table DROP) is hooked on it at priority 10 - we run
 * at 5 so wp_N_options is still there to read the secret. Report only;
 * the options vanish with the tables.
 *
 * Only fires when this plugin is loaded - a subsite-activated ScanWay
 * isn't running during the network-admin delete, so that case stays a
 * best-effort gap like any nuked site.
 *
 * @param WP_Site $site The site being deleted.
 */
function scanway_site_uninitialized( $site ) {
	switch_to_blog( $site->id );
	scanway_report_site_uninstall();
	restore_current_blog();
}
add_action( 'wp_uninitialize_site', 'scanway_site_uninitialized', 5 );
