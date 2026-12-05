import { request } from '../headers';
import { Config } from '../apiRoutes';
import {
  ADD_INVENTORY_REQUESTED,
  ADD_INVENTORY_SUCCESS,
  ADD_INVENTORY_FAILURE,
  SUBTRACT_INVENTORY_REQUESTED,
  SUBTRACT_INVENTORY_SUCCESS,
  SUBTRACT_INVENTORY_FAILURE,
  SET_INVENTORY_REQUESTED,
  SET_INVENTORY_SUCCESS,
  SET_INVENTORY_FAILURE,
  SCAN_INVENTORY_REQUESTED,
  SCAN_INVENTORY_SUCCESS,
  SCAN_INVENTORY_FAILURE,
  ADD_PLACEHOLDER_ACTION,
  REMOVE_ACTION,
  LOAD_SESSION_EVENTS,
  CLEAR_SESSION,
  CLEAR_ACTION,
  SAVE_SESSION_CSV_REQUESTED,
  SAVE_SESSION_CSV_SUCCESS,
  SAVE_SESSION_CSV_FAILURE,
} from '../types';

const postInventoryAction =
  ( route, requested, success, failure, body ) => async ( dispatch ) => {
    dispatch( { type: requested } );
    try {
      dispatch( {
        type: success,
        payload: await request( route, { method: 'POST', body } ),
      } );
    } catch ( error ) {
      dispatch( {
        type: failure,
        actionId: error.body?.actionId ?? body.actionId,
        error: error.body?.error || error.message,
      } );
    }
  };

export const addInventory = ( barcode, actionId, actionQuantity ) =>
  postInventoryAction(
    Config.inventoryAdd,
    ADD_INVENTORY_REQUESTED,
    ADD_INVENTORY_SUCCESS,
    ADD_INVENTORY_FAILURE,
    { actionId, barcode, actionQuantity }
  );

export const subtractInventory = ( barcode, actionId, actionQuantity ) =>
  postInventoryAction(
    Config.inventorySubtract,
    SUBTRACT_INVENTORY_REQUESTED,
    SUBTRACT_INVENTORY_SUCCESS,
    SUBTRACT_INVENTORY_FAILURE,
    { actionId, barcode, actionQuantity }
  );

export const setInventory = ( barcode, actionId, actionQuantity ) =>
  postInventoryAction(
    Config.inventorySet,
    SET_INVENTORY_REQUESTED,
    SET_INVENTORY_SUCCESS,
    SET_INVENTORY_FAILURE,
    { actionId, barcode, actionQuantity }
  );

export const scanInventory = ( barcode, actionId ) =>
  postInventoryAction(
    Config.inventoryScan,
    SCAN_INVENTORY_REQUESTED,
    SCAN_INVENTORY_SUCCESS,
    SCAN_INVENTORY_FAILURE,
    { actionId, barcode }
  );

export const saveSessionCsv = ( csvData ) => async ( dispatch ) => {
  dispatch( { type: SAVE_SESSION_CSV_REQUESTED } );
  try {
    await request( Config.liveSave, {
      method: 'POST',
      body: { csvData },
    } );
    dispatch( { type: SAVE_SESSION_CSV_SUCCESS } );
  } catch ( error ) {
    dispatch( { type: SAVE_SESSION_CSV_FAILURE, payload: error.message } );
  }
};

export const addPlaceholderAction = ( barcode, actionType ) => ( {
  type: ADD_PLACEHOLDER_ACTION,
  barcode,
  actionType,
} );

export const setEventsFromSession = ( events ) => ( {
  type: LOAD_SESSION_EVENTS,
  events,
} );

export const removeAction = ( actionId ) => ( {
  type: REMOVE_ACTION,
  actionId,
} );

export const clearActions = () => ( { type: CLEAR_SESSION } );

export const dismissInventoryScan = ( actionId ) => ( {
  type: CLEAR_ACTION,
  actionId,
} );
