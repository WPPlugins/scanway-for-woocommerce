import { request } from '../headers';
import { Config } from '../apiRoutes';
import {
  ADD_BULK_PLACEHOLDER_ACTION,
  REMOVE_BULK_ACTION,
  CLEAR_BULK_SESSION,
  BULK_SCAN_REQUESTED,
  BULK_SCAN_SUCCESS,
  BULK_SCAN_FAILURE,
  BULK_INVENTORY_CHANGE_REQUESTED,
  BULK_INVENTORY_CHANGE_SUCCESS,
  BULK_INVENTORY_CHANGE_FAILURE,
} from '../types';

// Bulk tools reuse the same /inventory/scan endpoint as Live Modify but
// dispatch their own types so the two reducers stay independent.

export const addBulkPlaceholderAction = ( barcode ) => ( {
  type: ADD_BULK_PLACEHOLDER_ACTION,
  barcode,
} );

export const removeBulkAction = ( actionId ) => ( {
  type: REMOVE_BULK_ACTION,
  actionId,
} );

export const clearBulkActions = () => ( { type: CLEAR_BULK_SESSION } );

export const scanBulkItem = ( barcode, actionId ) => async ( dispatch ) => {
  dispatch( { type: BULK_SCAN_REQUESTED } );
  try {
    dispatch( {
      type: BULK_SCAN_SUCCESS,
      payload: await request( Config.inventoryScan, {
        method: 'POST',
        body: { actionId, barcode },
      } ),
    } );
  } catch ( error ) {
    dispatch( {
      type: BULK_SCAN_FAILURE,
      actionId: error.body?.actionId ?? actionId,
      error: error.body?.error || error.message,
    } );
  }
};

export const publishBulkActions =
  ( type, actions, comments ) => async ( dispatch ) => {
    dispatch( { type: BULK_INVENTORY_CHANGE_REQUESTED } );
    try {
      dispatch( {
        type: BULK_INVENTORY_CHANGE_SUCCESS,
        payload: await request( Config.batchInventory, {
          method: 'POST',
          body: { type, actions, comments },
        } ),
      } );
    } catch ( error ) {
      dispatch( {
        type: BULK_INVENTORY_CHANGE_FAILURE,
        payload: error.body?.error || error.message,
      } );
    }
  };
