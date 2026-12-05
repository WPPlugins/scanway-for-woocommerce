<?php
/**
 * ScanWay REST routes: short-lived worker-auth token minting.
 *
 * @package ScanWay
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Token lifetime in seconds.
 */
define( 'SCANWAY_TOKEN_TTL', 300 );

/**
 * Register REST routes.
 */
function scanway_register_rest_routes() {
	register_rest_route(
		'scanway/v1',
		'/token',
		array(
			'methods'             => WP_REST_Server::CREATABLE,
			'callback'            => 'scanway_rest_create_token',
			'permission_callback' => 'scanway_rest_permissions',
		)
	);

	register_rest_route(
		'scanway/v1',
		'/lookup',
		array(
			'methods'             => WP_REST_Server::READABLE,
			'callback'            => 'scanway_rest_lookup_barcode',
			'permission_callback' => 'scanway_rest_lookup_permissions',
			'args'                => array(
				'barcode'  => array(
					'required'          => true,
					'type'              => 'string',
					'sanitize_callback' => 'sanitize_text_field',
				),
				// phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- route arg name, not a query.
				'meta_key' => array(
					'required'          => false,
					'type'              => 'string',
					'sanitize_callback' => 'sanitize_text_field',
				),
			),
		)
	);

	register_rest_route(
		'scanway/v1',
		'/meta_values',
		array(
			'methods'             => WP_REST_Server::READABLE,
			'callback'            => 'scanway_rest_meta_values',
			'permission_callback' => 'scanway_rest_meta_values_permissions',
			'args'                => array(
				// phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- route arg name, not a query.
				'meta_key' => array(
					'required'          => true,
					'type'              => 'string',
					'sanitize_callback' => 'sanitize_text_field',
				),
			),
		)
	);
}
add_action( 'rest_api_init', 'scanway_register_rest_routes' );

/**
 * Only users who can manage WooCommerce may mint worker tokens. The WP REST
 * nonce is checked by core cookie auth before this runs.
 *
 * @return bool|WP_Error
 */
function scanway_rest_permissions() {
	if ( ! current_user_can( 'manage_woocommerce' ) ) {
		return new WP_Error(
			'scanway_forbidden',
			__( 'You do not have permission to use ScanWay.', 'scanway-for-woocommerce' ),
			array( 'status' => 403 )
		);
	}
	return true;
}

/**
 * Mint a short-lived HMAC-signed token the SPA presents to the worker as a
 * Bearer credential. Format: base64url(json_payload).base64url(hmac_sha256).
 *
 * @return WP_REST_Response|WP_Error
 */
function scanway_rest_create_token() {
	$secret = scanway_app_secret();
	if ( '' === $secret ) {
		return new WP_Error(
			'scanway_not_connected',
			__( 'ScanWay is not connected to a backend.', 'scanway-for-woocommerce' ),
			array( 'status' => 500 )
		);
	}

	$now     = time();
	$payload = array(
		'iss' => untrailingslashit( home_url() ),
		'sub' => get_current_user_id(),
		'iat' => $now,
		'exp' => $now + SCANWAY_TOKEN_TTL,
	);

	$payload_b64 = scanway_base64url( wp_json_encode( $payload ) );
	$signature   = scanway_base64url( hash_hmac( 'sha256', $payload_b64, $secret, true ) );

	return new WP_REST_Response(
		array(
			'token'     => $payload_b64 . '.' . $signature,
			'expiresAt' => $payload['exp'],
		),
		200
	);
}

/**
 * Server-to-server gate for the lookup route. WooCommerce consumer-key
 * auth only applies to wc/* routes, so the worker instead signs the
 * barcode with the shared app secret and presents it in
 * X-Scanway-Signature. The secret is never transmitted.
 *
 * @param WP_REST_Request $request Request object.
 * @return bool|WP_Error
 */
function scanway_rest_lookup_permissions( $request ) {
	$secret    = scanway_app_secret();
	$signature = $request->get_header( 'X-Scanway-Signature' );
	$expected  = hash_hmac( 'sha256', (string) $request->get_param( 'barcode' ), $secret );

	if ( '' === $secret || ! hash_equals( $expected, (string) $signature ) ) {
		return new WP_Error(
			'scanway_forbidden',
			__( 'You do not have permission to use ScanWay.', 'scanway-for-woocommerce' ),
			array( 'status' => 403 )
		);
	}
	return true;
}

/**
 * Look up products/variations by meta-field barcode. WooCommerce's REST
 * product filters can't search post meta, so the worker calls this route
 * when the shop's configured barcode field is a product meta key (passed
 * as meta_key; the filter-provided default list is used when absent).
 * Authenticated like any Woo REST request: the consumer key's owner must
 * have manage_woocommerce.
 *
 * @param WP_REST_Request $request Request object.
 * @return WP_REST_Response
 */
function scanway_rest_lookup_barcode( $request ) {
	$barcode   = $request->get_param( 'barcode' );
	$meta_key  = (string) $request->get_param( 'meta_key' );
	$meta_keys = '' !== $meta_key
		? array( $meta_key )
		: apply_filters( 'scanway_barcode_meta_keys', array( '_scanway_barcode', '_barcode' ) );

	$found = array();
	foreach ( $meta_keys as $meta_key ) {
		$post_ids = get_posts(
			array(
				'post_type'      => array( 'product', 'product_variation' ),
				'post_status'    => 'any',
				'posts_per_page' => 20,
				'fields'         => 'ids',
				// phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- barcode lookup is the point.
				'meta_query'     => array(
					array(
						'key'     => $meta_key,
						'value'   => $barcode,
						'compare' => '=',
					),
				),
			)
		);

		foreach ( $post_ids as $post_id ) {
			$found[ $post_id ] = array(
				'id'        => $post_id,
				'parent_id' => (int) wp_get_post_parent_id( $post_id ),
				'type'      => 'product_variation' === get_post_type( $post_id ) ? 'variation' : 'product',
			);
		}
	}

	return new WP_REST_Response( array_values( $found ), 200 );
}

/**
 * Server-to-server gate for the meta_values route. Same scheme as
 * /lookup: the worker signs the meta key with the shared app secret and
 * presents it in X-Scanway-Signature. The secret is never transmitted.
 *
 * @param WP_REST_Request $request Request object.
 * @return bool|WP_Error
 */
function scanway_rest_meta_values_permissions( $request ) {
	$secret    = scanway_app_secret();
	$signature = $request->get_header( 'X-Scanway-Signature' );
	$expected  = hash_hmac( 'sha256', (string) $request->get_param( 'meta_key' ), $secret );

	if ( '' === $secret || ! hash_equals( $expected, (string) $signature ) ) {
		return new WP_Error(
			'scanway_forbidden',
			__( 'You do not have permission to use ScanWay.', 'scanway-for-woocommerce' ),
			array( 'status' => 403 )
		);
	}
	return true;
}

/**
 * Every distinct non-empty value of a product/variation meta key. Woo
 * REST can't answer this in bulk (no meta filter, and variations need a
 * fetch per parent product), so the worker asks the plugin directly -
 * one postmeta query covers both post types. Used by the warehouse-area
 * BPN breakdown.
 *
 * @param WP_REST_Request $request Request object.
 * @return WP_REST_Response
 */
function scanway_rest_meta_values( $request ) {
	global $wpdb;

	$meta_key = (string) $request->get_param( 'meta_key' );

	// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery,WordPress.DB.DirectDatabaseQuery.NoCaching -- catalog-wide meta sweep; nothing to cache against.
	$values = $wpdb->get_col(
		$wpdb->prepare(
			"SELECT DISTINCT pm.meta_value
			FROM {$wpdb->postmeta} pm
			INNER JOIN {$wpdb->posts} p ON p.ID = pm.post_id
			WHERE pm.meta_key = %s
				AND p.post_type IN ( 'product', 'product_variation' )
				AND pm.meta_value != ''
			LIMIT 5000",
			$meta_key
		)
	);

	return new WP_REST_Response(
		array(
			// phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- response field name, not a query.
			'meta_key' => $meta_key,
			'values'   => array_values( array_filter( (array) $values ) ),
		),
		200
	);
}

/**
 * URL-safe base64 without padding.
 *
 * @param string $data Raw bytes.
 * @return string
 */
function scanway_base64url( $data ) {
	return rtrim( strtr( base64_encode( $data ), '+/', '-_' ), '=' );
}
