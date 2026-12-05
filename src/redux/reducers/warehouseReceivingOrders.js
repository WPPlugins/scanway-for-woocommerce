import {
  WAREHOUSE_RECEIVING_ORDERS_INDEX_REQUESTED,
  WAREHOUSE_RECEIVING_ORDERS_INDEX_SUCCESS,
  WAREHOUSE_RECEIVING_ORDERS_INDEX_FAILURE,
  WAREHOUSE_RECEIVING_ORDER_FIND_REQUESTED,
  WAREHOUSE_RECEIVING_ORDER_FIND_SUCCESS,
  WAREHOUSE_RECEIVING_ORDER_FIND_FAILURE,
  WAREHOUSE_RECEIVING_ORDER_REMOVE_REQUESTED,
  WAREHOUSE_RECEIVING_ORDER_REMOVE_SUCCESS,
  WAREHOUSE_RECEIVING_ORDER_REMOVE_FAILURE,
} from '../types';

const INITIAL_STATE = {
  isFetching: false,
  status: 'waiting',
  continuationToken: null,
  lastPage: null,
  activeWro: null,
  items: [],
  itemsWithBarcodes: [],
  warehouseReceivingOrders: [],
  errors: null,
};

export default ( state = INITIAL_STATE, action ) => {
  switch ( action.type ) {
    case WAREHOUSE_RECEIVING_ORDER_FIND_REQUESTED:
    case WAREHOUSE_RECEIVING_ORDERS_INDEX_REQUESTED:
      return {
        ...state,
        isFetching: true,
        status: 'requesting',
        errors: null,
      };

    case WAREHOUSE_RECEIVING_ORDER_FIND_SUCCESS:
      return {
        ...state,
        isFetching: false,
        status: 'success',
        activeWro: action.payload.warehouse_receiving_order,
        items: action.payload.items || [],
        itemsWithBarcodes: action.payload.items_with_barcodes || [],
        errors: null,
      };

    case WAREHOUSE_RECEIVING_ORDERS_INDEX_SUCCESS:
      return {
        ...state,
        isFetching: false,
        status: 'success',
        lastPage: action.payload.last_page,
        continuationToken: action.payload.continuation_token,
        warehouseReceivingOrders:
          action.payload.warehouse_receiving_orders || [],
        errors: null,
      };

    case WAREHOUSE_RECEIVING_ORDER_REMOVE_REQUESTED:
      return { ...state, isFetching: true, errors: null };

    case WAREHOUSE_RECEIVING_ORDER_REMOVE_SUCCESS:
      return {
        ...state,
        isFetching: false,
        status: 'success',
        lastPage: action.payload.last_page,
        continuationToken: action.payload.continuation_token,
        warehouseReceivingOrders:
          action.payload.warehouse_receiving_orders || [],
        errors: null,
      };

    case WAREHOUSE_RECEIVING_ORDER_FIND_FAILURE:
    case WAREHOUSE_RECEIVING_ORDERS_INDEX_FAILURE:
    case WAREHOUSE_RECEIVING_ORDER_REMOVE_FAILURE:
      return {
        ...state,
        isFetching: false,
        status: 'error',
        errors: action.payload,
      };

    default:
      return state;
  }
};
