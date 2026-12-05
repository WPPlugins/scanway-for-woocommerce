import { request } from '../headers';
import { Config } from '../apiRoutes';
import {
  READ_ORDER_REQUESTED,
  READ_ORDER_SUCCESS,
  READ_ORDER_FAILURE,
  INCOMPLETE_ORDERS_REQUESTED,
  INCOMPLETE_ORDERS_SUCCESS,
  INCOMPLETE_ORDERS_FAILURE,
  CLEAR_ORDER,
  SET_CHECKED_LIST,
  SET_UNPICKABLE_LIST,
  SAVE_PICK_ORDER_STATE_REQUESTED,
  SAVE_PICK_ORDER_STATE_SUCCESS,
  SAVE_PICK_ORDER_STATE_FAILURE,
  RESTORE_ORDER_PICK_STATE,
  ORDER_NOTES_REQUESTED,
  ORDER_NOTES_SUCCESS,
  ORDER_NOTES_FAILURE,
  ADD_ORDER_NOTE_REQUESTED,
  ADD_ORDER_NOTE_SUCCESS,
  ADD_ORDER_NOTE_FAILURE,
} from '../types';

export const readOrder = ( orderId ) => async ( dispatch ) => {
  dispatch( { type: READ_ORDER_REQUESTED } );
  try {
    dispatch( {
      type: READ_ORDER_SUCCESS,
      payload: await request( `${ Config.order }/${ orderId }` ),
    } );
  } catch ( error ) {
    dispatch( {
      type: READ_ORDER_FAILURE,
      payload: {
        orderId,
        message: error.body?.error || `Could not read order ${ orderId }.`,
      },
    } );
  }
};

// `statuses` is an optional comma list for the endpoint's allowlist -
// Pick + Verify passes nothing ('processing' only), Print Order Labels
// passes 'processing,on-hold' to include paused-but-unfulfilled orders.
export const fetchIncompleteOrders =
  ( page, statuses = null ) =>
  async ( dispatch ) => {
    dispatch( { type: INCOMPLETE_ORDERS_REQUESTED } );
    try {
      const statusParam = statuses ? `&status=${ statuses }` : '';
      dispatch( {
        type: INCOMPLETE_ORDERS_SUCCESS,
        payload: await request(
          `${ Config.ordersIncomplete }?page=${ page }${ statusParam }`
        ),
      } );
    } catch ( error ) {
      dispatch( {
        type: INCOMPLETE_ORDERS_FAILURE,
        payload: error.body?.error || error.message,
      } );
    }
  };

export const setCheckedList = ( checkedList ) => ( {
  type: SET_CHECKED_LIST,
  checkedList,
} );

export const setUnpickableList = ( unpickableList ) => ( {
  type: SET_UNPICKABLE_LIST,
  unpickableList,
} );

export const clearOrder = () => ( { type: CLEAR_ORDER } );

export const savePickState =
  ( orderId, checkedItems ) => async ( dispatch ) => {
    dispatch( { type: SAVE_PICK_ORDER_STATE_REQUESTED } );
    try {
      const data = await request( `${ Config.orderState }${ orderId }`, {
        method: 'POST',
        body: { checkedItems },
      } );
      dispatch( {
        type: SAVE_PICK_ORDER_STATE_SUCCESS,
        payload: data.pick_state,
      } );
    } catch {
      dispatch( { type: SAVE_PICK_ORDER_STATE_FAILURE } );
    }
  };

export const restorePickState = () => ( { type: RESTORE_ORDER_PICK_STATE } );

export const fetchOrderNotes = ( orderId ) => async ( dispatch ) => {
  dispatch( { type: ORDER_NOTES_REQUESTED } );
  try {
    dispatch( {
      type: ORDER_NOTES_SUCCESS,
      payload: await request( `${ Config.order }/${ orderId }/notes` ),
    } );
  } catch {
    dispatch( { type: ORDER_NOTES_FAILURE } );
  }
};

export const addOrderNote = ( orderId, note ) => async ( dispatch ) => {
  dispatch( { type: ADD_ORDER_NOTE_REQUESTED } );
  try {
    dispatch( {
      type: ADD_ORDER_NOTE_SUCCESS,
      payload: await request( `${ Config.order }/${ orderId }/notes`, {
        method: 'POST',
        body: { note },
      } ),
    } );
  } catch ( error ) {
    dispatch( {
      type: ADD_ORDER_NOTE_FAILURE,
      payload: error.body?.error || error.message,
    } );
  }
};
