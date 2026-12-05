import {
  SHOP_REQUESTED,
  SHOP_SUCCESS,
  SHOP_FAILURE,
  HEALTH_REQUESTED,
  HEALTH_SUCCESS,
  HEALTH_FAILURE,
} from '../types';

const toCamelShop = ( shop ) => ( {
  shopUrl: shop.shop_url,
  installedAt: shop.installed_at,
  env: shop.env,
  entitled: shop.entitled,
  keysInvalid: shop.keys_invalid,
  hasSpoInstall: shop.has_spo_install,
  hasPpInstall: shop.has_pp_install,
  spoReleased: shop.spo_released,
  ppReleased: shop.pp_released,
  plans: shop.plans || [],
  subscription: shop.subscription
    ? {
        subscriptionId: shop.subscription.subscription_id,
        status: shop.subscription.status,
        planId: shop.subscription.plan_id,
        plan: shop.subscription.plan,
        cancelAt: shop.subscription.cancel_at,
        cancelAtPeriodEnd: shop.subscription.cancel_at_period_end,
        currentPeriodEnd: shop.subscription.current_period_end,
        endedAt: shop.subscription.ended_at,
        customerId: shop.subscription.customer_id,
      }
    : null,
} );

const initialState = {
  loading: false,
  error: null,
  data: null,
  health: { status: 'idle', body: null, message: null },
};

export default ( state = initialState, action ) => {
  switch ( action.type ) {
    case SHOP_REQUESTED:
      return { ...state, loading: true, error: null };
    case SHOP_SUCCESS:
      return {
        ...state,
        loading: false,
        data: toCamelShop( action.payload ),
      };
    case SHOP_FAILURE:
      return { ...state, loading: false, error: action.payload };

    case HEALTH_REQUESTED:
      return {
        ...state,
        health: { status: 'loading', body: null, message: null },
      };
    case HEALTH_SUCCESS:
      return {
        ...state,
        health: {
          status: 'ok',
          body: action.payload,
          message: null,
        },
      };
    case HEALTH_FAILURE:
      return {
        ...state,
        health: {
          status: 'error',
          body: null,
          message: action.payload,
        },
      };

    default:
      return state;
  }
};
