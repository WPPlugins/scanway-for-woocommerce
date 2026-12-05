import { useCallback, useEffect, useState } from '@wordpress/element';
import { useDispatch } from 'react-redux';
import apiFetch from '@wordpress/api-fetch';
import { Button, Notice } from '@wordpress/components';
import { connection, update } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

import { fetchShop, verifyCheckoutSession } from '../../redux/actions/shop';
import { beginConnect } from '../../utils/connect';
import LoadingPlaceholder from '../partials/LoadingPlaceholder';
import ToolPage from '../partials/ToolPage';

const STATUS_COPY = {
  unknown_store: __(
    'Connect this store to ScanWay to give the app access to your products, inventory and barcodes.',
    'scanway-for-woocommerce'
  ),
  secret_mismatch: __(
    'This store’s connection secret no longer matches the app server - this happens after reinstalling the plugin. Reconnect to restore access and keep your existing data.',
    'scanway-for-woocommerce'
  ),
  uninstalled: __(
    'ScanWay was previously uninstalled from this store. Reconnect to pick your data back up where you left off.',
    'scanway-for-woocommerce'
  ),
  keys_invalid: __(
    'ScanWay’s access to your store was revoked - the WooCommerce REST API key was deleted or its owner changed. Reconnect to restore access; your data is kept.',
    'scanway-for-woocommerce'
  ),
  worker_unreachable: __(
    'The ScanWay app server can’t be reached right now. Check your connection and try again.',
    'scanway-for-woocommerce'
  ),
};

// First gate in the chain: is the plugin's app_secret in sync with the
// shop record on the worker? Checked live on every admin load - a
// reinstall rotates the secret (uninstall deletes the option), so this
// is also the resync path. Only once `connected` do we fetch the shop
// and let EntitlementGate run its checks.
const ConnectionGate = ( { settings, children } ) => {
  const dispatch = useDispatch();
  const [ status, setStatus ] = useState( 'checking' );
  const [ starting, setStarting ] = useState( false );
  const [ connectError, setConnectError ] = useState( '' );

  const checkStatus = useCallback( async () => {
    try {
      const result = await apiFetch( {
        url: settings.connectStatusUrl,
        method: 'GET',
      } );
      setStatus( result.status || 'worker_unreachable' );
      if ( result.connected ) {
        // A Stripe Checkout return lands here with ?scanway_session=;
        // verifying it writes the billing record before the shop state
        // is fetched, so the entitlement is never stale.
        const checkoutSessionId = new URLSearchParams(
          window.location.search
        ).get( 'scanway_session' );
        if ( checkoutSessionId ) {
          dispatch( verifyCheckoutSession( checkoutSessionId ) );
        } else {
          dispatch( fetchShop() );
        }
      }
    } catch ( error ) {
      setStatus( 'worker_unreachable' );
    }
  }, [ dispatch, settings.connectStatusUrl ] );

  useEffect( () => {
    checkStatus();
  }, [ checkStatus ] );

  const startConnect = async () => {
    setStarting( true );
    setConnectError( '' );
    try {
      await beginConnect( settings );
    } catch ( error ) {
      setStarting( false );
      setConnectError(
        error.message || __( 'Could not start the connection.', 'scanway-for-woocommerce' )
      );
    }
  };

  if ( 'checking' === status ) {
    return (
      <ToolPage title={ __( 'ScanWay', 'scanway-for-woocommerce' ) }>
        <LoadingPlaceholder />
        <LoadingPlaceholder />
        <LoadingPlaceholder />
      </ToolPage>
    );
  }

  if ( 'connected' === status ) {
    const justConnected = new URLSearchParams( window.location.search ).has(
      'scanway_connected'
    );
    return (
      <>
        { justConnected && (
          <Notice status="success" isDismissible={ false }>
            { __( 'ScanWay connected successfully.', 'scanway-for-woocommerce' ) }
          </Notice>
        ) }
        { children }
      </>
    );
  }

  return (
    <ToolPage title={ __( 'ScanWay', 'scanway-for-woocommerce' ) } helpLink="inventory-management/getting-started-with-scanway-for-woocommerce/">
      <Notice status="info" isDismissible={ false }>
        <p>
          <strong>{ __( 'Connect ScanWay', 'scanway-for-woocommerce' ) }</strong>
        </p>
        <p>{ STATUS_COPY[ status ] || STATUS_COPY.worker_unreachable }</p>
      </Notice>
      { connectError && (
        <Notice status="error" isDismissible={ false }>
          { connectError }
        </Notice>
      ) }
      <div className="scanway-gate-actions">
        <Button
          variant="primary"
          icon={ connection }
          isBusy={ starting }
          disabled={ starting }
          onClick={ startConnect }
        >
          { __( 'Connect ScanWay', 'scanway-for-woocommerce' ) }
        </Button>
        { 'worker_unreachable' === status && (
          <Button
            variant="secondary"
            icon={ update }
            onClick={ checkStatus }
          >
            { __( 'Retry', 'scanway-for-woocommerce' ) }
          </Button>
        ) }
      </div>
    </ToolPage>
  );
};

export default ConnectionGate;
