<?php
/**
 * ScanWay connection handshake with the backend worker.
 *
 * Marketplace connect flow: the SPA checks scanway/v1/connect_status on
 * every page load; when the store isn't connected it starts
 * scanway/v1/connect_begin, which registers a pending nonce with the
 * worker and returns the store's own wc-auth authorize URL. After the
 * merchant approves, WooCommerce POSTs the new consumer keys to the
 * worker's /connect/callback, which round-trips the nonce back to
 * scanway/v1/connect_verify before writing the shop record. The same
 * path serves first installs and reinstalls/resyncs.
 *
 * The app_secret never leaves the server side of this plugin - the SPA
 * only sees status strings and the authorize URL.
 *
 * @package ScanWay
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Register the connection handshake routes.
 */
function scanway_register_connect_routes() {
	register_rest_route(
		'scanway/v1',
		'/connect_status',
		array(
			'methods'             => WP_REST_Server::READABLE,
			'callback'            => 'scanway_rest_connect_status',
			'permission_callback' => 'scanway_rest_permissions',
		)
	);

	register_rest_route(
		'scanway/v1',
		'/connect_begin',
		array(
			'methods'             => WP_REST_Server::CREATABLE,
			'callback'            => 'scanway_rest_connect_begin',
			'permission_callback' => 'scanway_rest_permissions',
		)
	);

	register_rest_route(
		'scanway/v1',
		'/connect_verify',
		array(
			'methods'             => WP_REST_Server::READABLE,
			'callback'            => 'scanway_rest_connect_verify',
			'permission_callback' => 'scanway_rest_connect_verify_permissions',
			'args'                => array(
				'nonce' => array(
					'required'          => true,
					'type'              => 'string',
					'sanitize_callback' => 'sanitize_text_field',
				),
			),
		)
	);
}
add_action( 'rest_api_init', 'scanway_register_connect_routes' );

/**
 * Return the app secret, generating one when missing. Activation normally
 * creates it, but a lost option shouldn't be able to strand the store.
 *
 * @return string
 */
function scanway_ensure_app_secret() {
	$secret = scanway_app_secret();
	if ( '' === $secret ) {
		$secret = bin2hex( random_bytes( 32 ) );
		update_option( 'scanway_app_secret', $secret, false );
	}
	return $secret;
}

/**
 * Return the persistent install id, generating one when missing. Sent at
 * connect/begin so the worker can recognize a domain migration: the id
 * survives a home_url() change because it lives in wp_options.
 *
 * @return string
 */
function scanway_ensure_install_id() {
	$install_id = (string) get_option( 'scanway_install_id', '' );
	if ( '' === $install_id ) {
		$install_id = wp_generate_uuid4();
		update_option( 'scanway_install_id', $install_id, false );
	}
	return $install_id;
}

/**
 * Report the store's connection state by asking the worker. The request
 * is signed HMAC-SHA256(shop_url, app_secret); the worker compares that
 * against the secret it holds, which is what detects a desynced secret
 * after a reinstall.
 *
 * @return WP_REST_Response
 */
function scanway_rest_connect_status() {
	$worker_url = scanway_worker_url();
	if ( '' === $worker_url ) {
		return new WP_REST_Response(
			array(
				'connected' => false,
				'status'    => 'worker_unreachable',
			),
			200
		);
	}

	$shop_url = untrailingslashit( home_url() );
	$response = wp_remote_post(
		$worker_url . '/connect/status',
		array(
			'timeout' => 15,
			'headers' => array(
				'Content-Type'        => 'application/json',
				'X-Scanway-Signature' => hash_hmac( 'sha256', $shop_url, scanway_ensure_app_secret() ),
			),
			'body'    => wp_json_encode( array( 'shop_url' => $shop_url ) ),
		)
	);

	$data = is_wp_error( $response ) ? null : json_decode( wp_remote_retrieve_body( $response ), true );
	if ( ! is_array( $data ) || 200 !== wp_remote_retrieve_response_code( $response ) ) {
		$data = array(
			'connected' => false,
			'status'    => 'worker_unreachable',
		);
	}

	return new WP_REST_Response(
		array(
			'connected'           => ! empty( $data['connected'] ),
			'status'              => isset( $data['status'] ) ? (string) $data['status'] : 'worker_unreachable',
			'subscription_status' => isset( $data['subscription_status'] ) ? (string) $data['subscription_status'] : '',
		),
		200
	);
}

/**
 * Start a connect handshake: register the pending nonce with the worker,
 * remember it locally for connect_verify, and hand the SPA the store's
 * own wc-auth authorize URL to redirect the merchant to.
 *
 * @return WP_REST_Response|WP_Error
 */
function scanway_rest_connect_begin() {
	$worker_url = scanway_worker_url();
	if ( '' === $worker_url ) {
		return new WP_Error(
			'scanway_no_worker',
			__( 'No ScanWay app server is configured.', 'scanway-for-woocommerce' ),
			array( 'status' => 500 )
		);
	}

	$body = array(
		'store_url'  => untrailingslashit( home_url() ),
		'app_secret' => scanway_ensure_app_secret(),
		'install_id' => scanway_ensure_install_id(),
	);
	// Dev stores behind a tunnel give the worker a reachable base URL;
	// the worker ignores this outside its dev environment. The constant is
	// the tunnel origin standing in for home_url()'s origin - append the
	// home path so a multisite subsite (home_url = <origin>/<subsite>)
	// stays reachable at <tunnel>/<subsite>.
	if ( defined( 'SCANWAY_API_URL' ) && SCANWAY_API_URL ) {
		$body['api_url'] = untrailingslashit( SCANWAY_API_URL ) . (string) wp_parse_url( home_url(), PHP_URL_PATH );
	}

	$response = wp_remote_post(
		$worker_url . '/connect/begin',
		array(
			'timeout' => 15,
			'headers' => array( 'Content-Type' => 'application/json' ),
			'body'    => wp_json_encode( $body ),
		)
	);

	$data         = is_wp_error( $response ) ? null : json_decode( wp_remote_retrieve_body( $response ), true );
	$nonce        = is_array( $data ) && isset( $data['nonce'] ) ? (string) $data['nonce'] : '';
	$callback_url = is_array( $data ) && isset( $data['callback_url'] ) ? (string) $data['callback_url'] : '';
	if ( '' === $nonce || '' === $callback_url ) {
		return new WP_Error(
			'scanway_connect_failed',
			__( 'Could not start the ScanWay connection.', 'scanway-for-woocommerce' ),
			array( 'status' => 502 )
		);
	}

	// The worker's callback verifies this nonce via connect_verify before
	// writing the shop record - keep it so the verify route can confirm
	// the handshake came from this plugin.
	update_option( 'scanway_connect_nonce', $nonce, false );

	$authorize_url = add_query_arg(
		array(
			'app_name'     => 'ScanWay',
			'scope'        => 'read_write',
			'user_id'      => $nonce,
			'return_url'   => admin_url( 'admin.php?page=scanway&scanway_connected=1' ),
			'callback_url' => $callback_url,
		),
		home_url( '/wc-auth/v1/authorize' )
	);

	return new WP_REST_Response( array( 'authorize_url' => $authorize_url ), 200 );
}

/**
 * Server-to-server gate for connect_verify. The worker proves it holds a
 * pending connect for this store by signing the nonce under the pending
 * app_secret; we additionally require the nonce to be the one this
 * plugin issued, so a foreign handshake can't pass.
 *
 * @param WP_REST_Request $request Request object.
 * @return bool|WP_Error
 */
function scanway_rest_connect_verify_permissions( $request ) {
	$secret    = scanway_app_secret();
	$nonce     = (string) $request->get_param( 'nonce' );
	$signature = $request->get_header( 'X-Scanway-Signature' );
	$expected  = hash_hmac( 'sha256', $nonce, $secret );

	if ( '' === $secret || '' === $nonce
		|| ! hash_equals( $expected, (string) $signature )
		|| get_option( 'scanway_connect_nonce' ) !== $nonce ) {
		return new WP_Error(
			'scanway_forbidden',
			__( 'You do not have permission to use ScanWay.', 'scanway-for-woocommerce' ),
			array( 'status' => 403 )
		);
	}
	return true;
}

/**
 * Confirm a pending connect handshake. The nonce is consumed - a replayed
 * verify for an already-completed handshake 403s.
 *
 * @return WP_REST_Response
 */
function scanway_rest_connect_verify() {
	delete_option( 'scanway_connect_nonce' );

	return new WP_REST_Response( array( 'ok' => true ), 200 );
}
