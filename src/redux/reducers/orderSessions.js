import {
  CREATE_ORDER_ACTION,
  DELETE_ORDER_ACTION,
  CLEAR_ORDER_ACTIONS,
  PUBLISH_ORDER_REQUESTED,
  PUBLISH_ORDER_SUCCESS,
  PUBLISH_ORDER_FAILURE,
  UPDATE_ORDER_STATUS_REQUESTED,
  UPDATE_ORDER_STATUS_SUCCESS,
  UPDATE_ORDER_STATUS_FAILURE,
  SCAN_INVENTORY_REQUESTED,
  SCAN_INVENTORY_SUCCESS,
  SCAN_INVENTORY_FAILURE,
} from '../types';

const INITIAL_STATE = {
  isFetching: false,
  lineItems: [],
  status: 'waiting',
  orderId: null,
  order: null,
  errors: null,
  error: null,
  statusUpdating: false,
  statusUpdateError: null,
};

export default function orderSessions( state = INITIAL_STATE, action ) {
  const lineItems = [ ...state.lineItems ];

  switch ( action.type ) {
    case CREATE_ORDER_ACTION:
      return {
        ...state,
        lineItems: [
          ...lineItems,
          {
            barcode: action.barcode,
            actionId: action.actionId,
            placeholder: true,
          },
        ],
      };

    case DELETE_ORDER_ACTION:
      // Sentinel, not a splice - actionId is the array index, so
      // removing an element would shift later rows and an in-flight
      // scan could overwrite the wrong placeholder.
      if ( lineItems[ action.actionId ] ) {
        lineItems[ action.actionId ] = {
          actionId: action.actionId,
          removed: true,
        };
      }
      return { ...state, lineItems };

    case SCAN_INVENTORY_REQUESTED:
      return { ...state, isFetching: true, status: 'requesting' };

    case SCAN_INVENTORY_SUCCESS: {
      const { actionId } = action.payload;
      // Only fill pending placeholders - resolved rows must not be
      // overwritten by an unrelated scan (the inventory tools share
      // these action types).
      if ( lineItems[ actionId ]?.placeholder ) {
        const { item } = action.payload;
        // A barcode that isn't the item's own sku/barcode_value (its
        // global_unique_id, a meta barcode) can resolve to an item
        // already listed - the page bumps that row's quantity instead
        // of showing a second row.
        const existing = lineItems.find(
          ( lineItem ) =>
            lineItem.actionId !== actionId &&
            ! lineItem.duplicate &&
            ! lineItem.removed &&
            lineItem.item &&
            lineItem.item.id === item.id
        );
        lineItems[ actionId ] = existing
          ? { actionId, duplicate: true, duplicateOf: existing.actionId }
          : { actionId, item };
      }
      return {
        ...state,
        isFetching: false,
        status: 'success',
        errors: null,
        lineItems,
      };
    }

    case SCAN_INVENTORY_FAILURE: {
      const { actionId } = action;
      if ( lineItems[ actionId ]?.placeholder ) {
        lineItems[ actionId ] = { actionId, error: action.error };
      }
      return {
        ...state,
        isFetching: false,
        status: 'waiting',
        errors: action.error,
        lineItems,
      };
    }

    case PUBLISH_ORDER_REQUESTED:
      return {
        ...state,
        isFetching: true,
        status: 'requesting',
        orderId: null,
        order: null,
        error: null,
      };

    case PUBLISH_ORDER_SUCCESS:
      return {
        ...state,
        isFetching: false,
        status: 'success',
        orderId: action.payload.orderId,
        order: action.payload.order,
        error: null,
      };

    case PUBLISH_ORDER_FAILURE:
      return {
        ...state,
        isFetching: false,
        status: 'error',
        error: action.payload,
      };

    case UPDATE_ORDER_STATUS_REQUESTED:
      return { ...state, statusUpdating: true, statusUpdateError: null };

    case UPDATE_ORDER_STATUS_SUCCESS:
      return {
        ...state,
        statusUpdating: false,
        order: action.payload.order || state.order,
      };

    case UPDATE_ORDER_STATUS_FAILURE:
      return {
        ...state,
        statusUpdating: false,
        statusUpdateError: action.payload,
      };

    case CLEAR_ORDER_ACTIONS:
      return INITIAL_STATE;

    default:
      return state;
  }
}
