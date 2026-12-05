import apiFetch from '@wordpress/api-fetch';
import { Config } from './apiRoutes';

/**
 * Mint a fresh short-lived worker token per request. The token TTL is
 * minutes and the endpoint is a local WP REST call, so there is no
 * reason to cache — same pattern as Shopify's per-call session JWT.
 *
 * The mint is retried once: the WP REST nonce embedded at page load can
 * expire while an admin page sits open, and apiFetch's nonce middleware
 * can mint a replacement on the way back through.
 */
export const authHeaders = async () => {
  let lastError;
  for ( let attempt = 0; attempt < 2; attempt++ ) {
    try {
      const { token } = await apiFetch( {
        url: Config.tokenUrl,
        method: 'POST',
      } );
      return { ...Config.headers, Authorization: `Bearer ${ token }` };
    } catch ( error ) {
      lastError = error;
    }
  }
  throw new Error(
    `WordPress session may have expired - reload the page. (${ lastError.message })`
  );
};

export const request = async ( path, { method = 'GET', body } = {} ) => {
  const url = `${ Config.baseUrl.replace( /\/+$/, '' ) }/${ path.replace(
    /^\/+/,
    ''
  ) }`;
  const response = await fetch( url, {
    method,
    headers: await authHeaders(),
    body: body ? JSON.stringify( body ) : undefined,
  } );
  const parsed = await response.json().catch( () => ( {} ) );
  if ( ! response.ok ) {
    const error = new Error(
      `HTTP ${ response.status }: ${ JSON.stringify( parsed ) }`
    );
    error.status = response.status;
    error.body = parsed;
    throw error;
  }
  return parsed;
};
