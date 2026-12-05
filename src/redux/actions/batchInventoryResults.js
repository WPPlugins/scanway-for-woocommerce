import { request } from '../headers';
import { Config } from '../apiRoutes';
import {
  BATCH_INVENTORY_RESULTS_REQUESTED,
  BATCH_INVENTORY_RESULTS_SUCCESS,
  BATCH_INVENTORY_RESULTS_FAILURE,
  BATCH_INVENTORY_RESULT_ROW_REQUESTED,
  BATCH_INVENTORY_RESULT_ROW_SUCCESS,
  BATCH_INVENTORY_RESULT_ROW_FAILURE,
  LIVE_INVENTORY_SESSIONS_REQUESTED,
  LIVE_INVENTORY_SESSIONS_SUCCESS,
  LIVE_INVENTORY_SESSIONS_FAILURE,
  DOWNLOAD_SAVED_LIVE_SESSION_REQUESTED,
  DOWNLOAD_SAVED_LIVE_SESSION_SUCCESS,
  DOWNLOAD_SAVED_LIVE_SESSION_FAILURE,
} from '../types';

export const getBatchResults = () => async ( dispatch ) => {
  dispatch( { type: BATCH_INVENTORY_RESULTS_REQUESTED } );
  try {
    dispatch( {
      type: BATCH_INVENTORY_RESULTS_SUCCESS,
      payload: await request( Config.batchInventory ),
    } );
  } catch ( error ) {
    dispatch( {
      type: BATCH_INVENTORY_RESULTS_FAILURE,
      payload: error.message,
    } );
  }
};

export const getResultRow = ( batchId, actionId ) => async ( dispatch ) => {
  dispatch( { type: BATCH_INVENTORY_RESULT_ROW_REQUESTED, batchId, actionId } );
  try {
    dispatch( {
      type: BATCH_INVENTORY_RESULT_ROW_SUCCESS,
      batchId,
      actionId,
      payload: await request(
        `${ Config.batchInventory }/${ batchId }/${ actionId }`
      ),
    } );
  } catch ( error ) {
    dispatch( {
      type: BATCH_INVENTORY_RESULT_ROW_FAILURE,
      batchId,
      actionId,
      error: error.message,
    } );
  }
};

export const getLiveResults = () => async ( dispatch ) => {
  dispatch( { type: LIVE_INVENTORY_SESSIONS_REQUESTED } );
  try {
    dispatch( {
      type: LIVE_INVENTORY_SESSIONS_SUCCESS,
      payload: await request( Config.liveSaves ),
    } );
  } catch ( error ) {
    dispatch( {
      type: LIVE_INVENTORY_SESSIONS_FAILURE,
      payload: error.message,
    } );
  }
};

export const getLiveResult = ( csvId ) => async ( dispatch ) => {
  dispatch( { type: DOWNLOAD_SAVED_LIVE_SESSION_REQUESTED } );
  try {
    dispatch( {
      type: DOWNLOAD_SAVED_LIVE_SESSION_SUCCESS,
      payload: await request(
        `${ Config.liveSave }/${ encodeURIComponent( csvId ) }`
      ),
    } );
  } catch ( error ) {
    dispatch( {
      type: DOWNLOAD_SAVED_LIVE_SESSION_FAILURE,
      payload: error.message,
    } );
  }
};
