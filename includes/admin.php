<?php
/**
 * Admin menu page and SPA asset loading.
 *
 * @package ScanWay
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Register the ScanWay page under the WooCommerce menu.
 */
function scanway_admin_menu() {
	add_submenu_page(
		'woocommerce',
		__( 'ScanWay', 'scanway-for-woocommerce' ),
		__( 'ScanWay', 'scanway-for-woocommerce' ),
		'manage_woocommerce',
		'scanway',
		'scanway_render_admin_page'
	);
}
add_action( 'admin_menu', 'scanway_admin_menu' );

/**
 * Render the SPA mount point.
 */
function scanway_render_admin_page() {
	echo '<div class="wrap"><div id="scanway-root"></div></div>';
}

/**
 * Enqueue the built SPA only on the ScanWay admin page.
 *
 * @param string $hook_suffix Current admin page hook.
 */
function scanway_admin_enqueue( $hook_suffix ) {
	if ( 'woocommerce_page_scanway' !== $hook_suffix ) {
		return;
	}

	$asset_file = SCANWAY_PLUGIN_DIR . 'build/index.asset.php';
	$asset      = file_exists( $asset_file )
		? require $asset_file
		: array(
			'dependencies' => array(),
			'version'      => SCANWAY_VERSION,
		);

	wp_enqueue_script(
		'scanway-app',
		SCANWAY_PLUGIN_URL . 'build/index.js',
		$asset['dependencies'],
		$asset['version'],
		true
	);

	wp_enqueue_style(
		'scanway-app',
		SCANWAY_PLUGIN_URL . 'build/style-index.css',
		array( 'wp-components' ),
		$asset['version']
	);

	wp_set_script_translations( 'scanway-app', 'scanway-for-woocommerce', SCANWAY_PLUGIN_DIR . 'languages' );

	wp_localize_script(
		'scanway-app',
		'scanwaySettings',
		array(
			'nonce'          => wp_create_nonce( 'wp_rest' ),
			'sslProxyWarning' => scanway_ssl_proxy_warning(),
			'tokenUrl'       => esc_url_raw( rest_url( 'scanway/v1/token' ) ),
			'connectStatusUrl' => esc_url_raw( rest_url( 'scanway/v1/connect_status' ) ),
			'connectBeginUrl' => esc_url_raw( rest_url( 'scanway/v1/connect_begin' ) ),
			'storeUrl'       => esc_url_raw( home_url() ),
			'workerUrl'      => esc_url_raw( scanway_worker_url() ),
			'orderEditUrl'   => esc_url_raw( scanway_order_edit_base_url() ),
			'currency'       => get_woocommerce_currency(),
			'currencySymbol' => get_woocommerce_currency_symbol(),
			'currencyPos'    => get_option( 'woocommerce_currency_pos', 'left' ),
			'priceDecimals'  => wc_get_price_decimals(),
		)
	);
}
add_action( 'admin_enqueue_scripts', 'scanway_admin_enqueue' );

/**
 * Base URL of the ScanWay backend worker API. Overridable via the
 * SCANWAY_WORKER_URL constant in wp-config.php, otherwise the
 * scanway_worker_url option.
 *
 * @return string
 */
function scanway_worker_url() {
	if ( defined( 'SCANWAY_WORKER_URL' ) && SCANWAY_WORKER_URL ) {
		return untrailingslashit( SCANWAY_WORKER_URL );
	}
	$option = untrailingslashit( (string) get_option( 'scanway_worker_url', '' ) );
	return '' !== $option ? $option : SCANWAY_DEFAULT_WORKER_URL;
}

/**
 * True when the site is served over HTTPS but WordPress can't see TLS on
 * the current request - the classic reverse-proxy misconfiguration where
 * X-Forwarded-Proto is dropped. WooCommerce only accepts consumer-key
 * REST auth over SSL, so this silently breaks every worker API call.
 * The SPA shows a warning banner so the merchant can fix the proxy.
 *
 * @return bool
 */
function scanway_ssl_proxy_warning() {
	return ! is_ssl() && 'https' === wp_parse_url( home_url(), PHP_URL_SCHEME );
}

/**
 * Base of the wp-admin order edit URL for this store. HPOS stores edit
 * orders at admin.php?page=wc-orders&action=edit&id=N; stores still on
 * post-table storage use post.php?post=N&action=edit. The SPA appends the
 * order id.
 *
 * @return string
 */
function scanway_order_edit_base_url() {
	$hpos_enabled = false;
	if ( class_exists( 'Automattic\WooCommerce\Utilities\OrderUtil' )
		&& method_exists( 'Automattic\WooCommerce\Utilities\OrderUtil', 'custom_orders_table_usage_is_enabled' ) ) {
		$hpos_enabled = Automattic\WooCommerce\Utilities\OrderUtil::custom_orders_table_usage_is_enabled();
	}

	if ( $hpos_enabled ) {
		return admin_url( 'admin.php?page=wc-orders&action=edit&id=' );
	}

	return admin_url( 'post.php?action=edit&post=' );
}
