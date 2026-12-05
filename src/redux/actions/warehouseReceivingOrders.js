import { request } from '../headers';
import { Config } from '../apiRoutes';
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

// Warehouse Receiving Order print records shared by the Supplier
// Purchase Orders app. `wroId` is the received_at timestamp the record
// is keyed under - it can contain spaces, so it is URL-encoded on the
// way out.
export const warehouseReceivingOrdersIndex =
  ( continuationToken = null ) =>
  async ( dispatch ) => {
    dispatch( { type: WAREHOUSE_RECEIVING_ORDERS_INDEX_REQUESTED } );
    try {
      const query = continuationToken
        ? `?continuationToken=${ encodeURIComponent( continuationToken ) }`
        : '';
      dispatch( {
        type: WAREHOUSE_RECEIVING_ORDERS_INDEX_SUCCESS,
        payload: await request(
          `${ Config.warehouseReceivingOrders }${ query }`
        ),
      } );
    } catch ( error ) {
      dispatch( {
        type: WAREHOUSE_RECEIVING_ORDERS_INDEX_FAILURE,
        payload: error.message,
      } );
    }
  };

export const findWarehouseReceivingOrder = ( wroId ) => async ( dispatch ) => {
  dispatch( { type: WAREHOUSE_RECEIVING_ORDER_FIND_REQUESTED } );
  try {
    dispatch( {
      type: WAREHOUSE_RECEIVING_ORDER_FIND_SUCCESS,
      payload: await request(
        `${ Config.warehouseReceivingOrder }${ encodeURIComponent( wroId ) }`
      ),
    } );
  } catch ( error ) {
    dispatch( {
      type: WAREHOUSE_RECEIVING_ORDER_FIND_FAILURE,
      payload: error.message,
    } );
  }
};

export const removeWarehouseReceivingOrder =
  ( wroId ) => async ( dispatch ) => {
    dispatch( { type: WAREHOUSE_RECEIVING_ORDER_REMOVE_REQUESTED } );
    try {
      dispatch( {
        type: WAREHOUSE_RECEIVING_ORDER_REMOVE_SUCCESS,
        payload: await request(
          `${ Config.warehouseReceivingOrder }${ encodeURIComponent( wroId ) }`,
          { method: 'DELETE' }
        ),
      } );
    } catch ( error ) {
      dispatch( {
        type: WAREHOUSE_RECEIVING_ORDER_REMOVE_FAILURE,
        payload: error.message,
      } );
    }
  };
