import { request } from '../headers';
import { Config } from '../apiRoutes';
import {
  SHOP_REQUESTED,
  SHOP_SUCCESS,
  SHOP_FAILURE,
  HEALTH_REQUESTED,
  HEALTH_SUCCESS,
  HEALTH_FAILURE,
  CHECKOUT_REQUESTED,
  CHECKOUT_SUCCESS,
  CHECKOUT_FAILURE,
} from '../types';

export const shopRequested = () => ( { type: SHOP_REQUESTED } );

export const shopSuccess = ( shop ) => ( {
  type: SHOP_SUCCESS,
  payload: shop,
} );

export const shopFailure = ( message ) => ( {
  type: SHOP_FAILURE,
  payload: message,
} );

export const fetchShop = () => async ( dispatch ) => {
  dispatch( shopRequested() );
  try {
    dispatch( shopSuccess( await request( Config.shop ) ) );
  } catch ( error ) {
    dispatch( shopFailure( error.message ) );
  }
};

export const healthRequested = () => ( { type: HEALTH_REQUESTED } );

export const healthSuccess = ( body ) => ( {
  type: HEALTH_SUCCESS,
  payload: body,
} );

export const healthFailure = ( message ) => ( {
  type: HEALTH_FAILURE,
  payload: message,
} );

export const checkHealth = () => async ( dispatch ) => {
  dispatch( healthRequested() );
  try {
    dispatch( healthSuccess( await request( Config.health ) ) );
  } catch ( error ) {
    dispatch( healthFailure( error.message ) );
  }
};

export const checkoutRequested = () => ( { type: CHECKOUT_REQUESTED } );

export const checkoutSuccess = () => ( { type: CHECKOUT_SUCCESS } );

export const checkoutFailure = ( message ) => ( {
  type: CHECKOUT_FAILURE,
  payload: message,
} );

// Starts a hosted Stripe Checkout. The SPA leaves wp-admin for Stripe's
// page; Stripe sends the merchant back with ?scanway_session=<cs_...>,
// which ConnectionGate picks up and verifies.
export const startCheckout =
  ( plan = null ) =>
  async ( dispatch ) => {
    dispatch( checkoutRequested() );
    try {
      const result = await request( Config.stripeCreateSession, {
        method: 'POST',
        body: {
          plan_id: plan?.id,
        },
      } );
      dispatch( checkoutSuccess() );
      if ( result.url ) {
        window.location.href = result.url;
      } else {
        dispatch( fetchShop() );
      }
    } catch ( error ) {
      dispatch( checkoutFailure( error.message ) );
    }
  };

// Rewrites the checkout-return param into the outcome param the
// subscription card reads - scanway_session is single-use, so it always
// leaves the URL even when verification fails.
const setBillingOutcomeParam = ( outcome ) => {
  const url = new URL( window.location.href );
  url.searchParams.delete( 'scanway_session' );
  if ( outcome ) {
    url.searchParams.set( 'scanway_billing', outcome );
  }
  window.history.replaceState( {}, '', url );
};

// Stripe's success_url lands the merchant back in wp-admin carrying the
// checkout session id; the worker writes the billing record + cached
// subscription from it. Runs instead of the normal shop fetch on return.
export const verifyCheckoutSession =
  ( checkoutSessionId ) => async ( dispatch ) => {
    dispatch( checkoutRequested() );
    try {
      await request( Config.stripeVerifySession, {
        method: 'POST',
        body: { checkoutSessionId },
      } );
      dispatch( checkoutSuccess() );
      setBillingOutcomeParam( 'activated' );
      dispatch( fetchShop() );
    } catch ( error ) {
      setBillingOutcomeParam( 'pending' );
      dispatch( checkoutFailure( error.message ) );
    }
  };

// Plan switches, cancellation and payment-method updates all run through
// the Stripe Billing Portal - the worker mints a short-lived portal
// session (falling back to the generic portal login link) and the
// subscription webhook lands the change. The portal window is opened
// synchronously so popup blockers allow it.
export const openBillingPortal = () => async ( dispatch ) => {
  dispatch( checkoutRequested() );
  const portalWindow = window.open( '', '_blank' );
  try {
    const result = await request( Config.stripePortalSession, {
      method: 'POST',
    } );
    dispatch( checkoutSuccess() );
    if ( result.portal_url && portalWindow ) {
      portalWindow.location.href = result.portal_url;
      // The portal change (cancel, plan switch) lands via the Stripe
      // webhook - refetch the shop when the merchant returns to this
      // tab so the cached subscription state and banners refresh.
      const refetchOnReturn = () => {
        if ( document.visibilityState === 'visible' ) {
          document.removeEventListener( 'visibilitychange', refetchOnReturn );
          dispatch( fetchShop() );
        }
      };
      document.addEventListener( 'visibilitychange', refetchOnReturn );
    } else if ( portalWindow ) {
      portalWindow.close();
    }
    dispatch( fetchShop() );
  } catch ( error ) {
    if ( portalWindow ) {
      portalWindow.close();
    }
    dispatch( checkoutFailure( error.message ) );
  }
};
