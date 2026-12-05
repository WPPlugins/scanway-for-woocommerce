import apiFetch from '@wordpress/api-fetch';

/**
 * Kick off the Marketplace connect handshake: ask the plugin to register
 * a pending nonce with the worker and return the store's wc-auth
 * authorize URL, then redirect the top-level window there. The merchant
 * approves, Woo POSTs the consumer keys to the worker's callback, and
 * the browser lands back on the ScanWay admin page.
 *
 * Throws the apiFetch error so callers can surface it in a Notice.
 * @param settings
 */
export const beginConnect = async ( settings ) => {
  const result = await apiFetch( {
    url: settings.connectBeginUrl,
    method: 'POST',
  } );
  window.location.href = result.authorize_url;
};
