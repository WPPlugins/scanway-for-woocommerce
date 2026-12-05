import { request } from '../headers';
import { Config } from '../apiRoutes';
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
} from '../types';

export const addLineItem = ( barcode, actionId ) => ( {
  type: CREATE_ORDER_ACTION,
  barcode,
  actionId,
} );

export const deleteLineItem = ( actionId ) => ( {
  type: DELETE_ORDER_ACTION,
  actionId,
} );

export const clearOrderSession = () => ( { type: CLEAR_ORDER_ACTIONS } );

export const publishNewOrder = ( counts ) => async ( dispatch ) => {
  dispatch( { type: PUBLISH_ORDER_REQUESTED } );
  try {
    dispatch( {
      type: PUBLISH_ORDER_SUCCESS,
      payload: await request( Config.order, {
        method: 'POST',
        body: { counts },
      } ),
    } );
  } catch ( error ) {
    dispatch( {
      type: PUBLISH_ORDER_FAILURE,
      payload: error.body?.error || error.message,
    } );
  }
};

export const updateOrderStatus = ( orderId, status ) => async ( dispatch ) => {
  dispatch( { type: UPDATE_ORDER_STATUS_REQUESTED } );
  try {
    dispatch( {
      type: UPDATE_ORDER_STATUS_SUCCESS,
      payload: await request( `${ Config.orders }${ orderId }`, {
        method: 'PUT',
        body: { status },
      } ),
    } );
  } catch ( error ) {
    dispatch( {
      type: UPDATE_ORDER_STATUS_FAILURE,
      payload: error.body?.error || error.message,
    } );
  }
};
