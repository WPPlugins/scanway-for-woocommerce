import { request } from '../headers';
import { Config } from '../apiRoutes';
import {
  WAREHOUSE_AREAS_INDEX_REQUESTED,
  WAREHOUSE_AREAS_INDEX_SUCCESS,
  WAREHOUSE_AREAS_INDEX_FAILURE,
  WAREHOUSE_AREAS_BREAKDOWN_REQUESTED,
  WAREHOUSE_AREAS_BREAKDOWN_SUCCESS,
  WAREHOUSE_AREAS_BREAKDOWN_FAILURE,
  WAREHOUSE_AREAS_FORGET_REQUESTED,
  WAREHOUSE_AREAS_FORGET_SUCCESS,
  WAREHOUSE_AREAS_FORGET_FAILURE,
  WAREHOUSE_LABEL_PRINT_REQUESTED,
  WAREHOUSE_LABEL_PRINT_SUCCESS,
  WAREHOUSE_LABEL_PRINT_FAILURE,
} from '../types';

export const warehouseAreasIndex =
  ( { search = '', depth = null } = {} ) =>
  async ( dispatch ) => {
    dispatch( { type: WAREHOUSE_AREAS_INDEX_REQUESTED } );
    try {
      const params = new URLSearchParams();
      if ( search ) {
        params.set( 'search', search );
      }
      if ( depth ) {
        params.set( 'depth', depth );
      }
      const query = params.toString();
      dispatch( {
        type: WAREHOUSE_AREAS_INDEX_SUCCESS,
        payload: await request(
          `${ Config.warehouseAreas }${ query ? `?${ query }` : '' }`
        ),
      } );
    } catch ( error ) {
      dispatch( {
        type: WAREHOUSE_AREAS_INDEX_FAILURE,
        payload: error.message,
      } );
    }
  };

export const warehouseAreasBreakdown = () => async ( dispatch ) => {
  dispatch( { type: WAREHOUSE_AREAS_BREAKDOWN_REQUESTED } );
  try {
    dispatch( {
      type: WAREHOUSE_AREAS_BREAKDOWN_SUCCESS,
      payload: await request( Config.warehouseAreasBreakdown, {
        method: 'POST',
      } ),
    } );
  } catch ( error ) {
    dispatch( {
      type: WAREHOUSE_AREAS_BREAKDOWN_FAILURE,
      payload: error.message,
    } );
  }
};

export const warehouseAreasForget = () => async ( dispatch ) => {
  dispatch( { type: WAREHOUSE_AREAS_FORGET_REQUESTED } );
  try {
    dispatch( {
      type: WAREHOUSE_AREAS_FORGET_SUCCESS,
      payload: await request( Config.warehouseAreas, { method: 'DELETE' } ),
    } );
  } catch ( error ) {
    dispatch( {
      type: WAREHOUSE_AREAS_FORGET_FAILURE,
      payload: error.message,
    } );
  }
};

// options: { areas, label_width, label_length, unit, code_type,
// stacking, reversible_aisle }
export const warehouseLabelPrint = ( options ) => async ( dispatch ) => {
  dispatch( { type: WAREHOUSE_LABEL_PRINT_REQUESTED } );
  try {
    const response = await request( Config.warehouseLabelsPrint, {
      method: 'POST',
      body: options,
    } );
    dispatch( {
      type: WAREHOUSE_LABEL_PRINT_SUCCESS,
      payload: response.downloadUrl,
    } );
  } catch ( error ) {
    dispatch( {
      type: WAREHOUSE_LABEL_PRINT_FAILURE,
      payload: error.message,
    } );
  }
};
