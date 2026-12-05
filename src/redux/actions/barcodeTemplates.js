import { request } from '../headers';
import { Config } from '../apiRoutes';
import {
  BARCODE_TEMPLATE_INDEX_REQUESTED,
  BARCODE_TEMPLATE_INDEX_SUCCESS,
  BARCODE_TEMPLATE_INDEX_FAILURE,
  BARCODE_TEMPLATE_CREATE_REQUESTED,
  BARCODE_TEMPLATE_CREATE_SUCCESS,
  BARCODE_TEMPLATE_CREATE_FAILURE,
  BARCODE_TEMPLATE_UPDATE_REQUESTED,
  BARCODE_TEMPLATE_UPDATE_SUCCESS,
  BARCODE_TEMPLATE_UPDATE_FAILURE,
  BARCODE_TEMPLATE_DELETE_REQUESTED,
  BARCODE_TEMPLATE_DELETE_SUCCESS,
  BARCODE_TEMPLATE_DELETE_FAILURE,
  BARCODE_TEMPLATE_PREVIEW_REQUESTED,
  BARCODE_TEMPLATE_PREVIEW_SUCCESS,
  BARCODE_TEMPLATE_PREVIEW_FAILURE,
  BARCODE_TEMPLATE_PREVIEW_CLEAR,
  GET_FUNGIBLES_REQUESTED,
  GET_FUNGIBLES_SUCCESS,
  GET_FUNGIBLES_FAILURE,
  GET_LINE_SETTINGS_REQUESTED,
  GET_LINE_SETTINGS_SUCCESS,
  GET_LINE_SETTINGS_FAILURE,
} from '../types';

export const indexBarcodeTemplates = () => async ( dispatch ) => {
  dispatch( { type: BARCODE_TEMPLATE_INDEX_REQUESTED } );
  try {
    dispatch( {
      type: BARCODE_TEMPLATE_INDEX_SUCCESS,
      payload: await request( Config.barcodeTemplates ),
    } );
  } catch ( error ) {
    dispatch( {
      type: BARCODE_TEMPLATE_INDEX_FAILURE,
      payload: error.message,
    } );
  }
};

export const createBarcodeTemplate = ( options ) => async ( dispatch ) => {
  dispatch( { type: BARCODE_TEMPLATE_CREATE_REQUESTED } );
  try {
    dispatch( {
      type: BARCODE_TEMPLATE_CREATE_SUCCESS,
      payload: await request( Config.barcodeTemplate, {
        method: 'POST',
        body: { options },
      } ),
    } );
  } catch ( error ) {
    dispatch( {
      type: BARCODE_TEMPLATE_CREATE_FAILURE,
      payload: error.message,
    } );
  }
};

export const updateBarcodeTemplate = ( options ) => async ( dispatch ) => {
  dispatch( { type: BARCODE_TEMPLATE_UPDATE_REQUESTED } );
  try {
    dispatch( {
      type: BARCODE_TEMPLATE_UPDATE_SUCCESS,
      payload: await request( Config.barcodeTemplateUpdate, {
        method: 'POST',
        body: { options },
      } ),
    } );
  } catch ( error ) {
    dispatch( {
      type: BARCODE_TEMPLATE_UPDATE_FAILURE,
      payload: error.message,
    } );
  }
};

export const deleteBarcodeTemplate = ( uuid ) => async ( dispatch ) => {
  dispatch( { type: BARCODE_TEMPLATE_DELETE_REQUESTED } );
  try {
    dispatch( {
      type: BARCODE_TEMPLATE_DELETE_SUCCESS,
      payload: await request( Config.barcodeTemplateDelete, {
        method: 'POST',
        body: { uuid },
      } ),
    } );
  } catch ( error ) {
    dispatch( {
      type: BARCODE_TEMPLATE_DELETE_FAILURE,
      payload: error.message,
    } );
  }
};

export const previewBarcodeTemplate =
  ( options, values = null, customFields = null ) =>
  async ( dispatch ) => {
    dispatch( { type: BARCODE_TEMPLATE_PREVIEW_REQUESTED } );
    try {
      dispatch( {
        type: BARCODE_TEMPLATE_PREVIEW_SUCCESS,
        payload: await request( Config.barcodePreview, {
          method: 'POST',
          body: { options, values, custom_fields: customFields },
        } ),
      } );
    } catch {
      dispatch( { type: BARCODE_TEMPLATE_PREVIEW_FAILURE } );
    }
  };

export const previewBarcodeTemplateFailure = () => ( {
  type: BARCODE_TEMPLATE_PREVIEW_FAILURE,
} );

export const clearBarcodePreview = () => ( {
  type: BARCODE_TEMPLATE_PREVIEW_CLEAR,
} );

export const getTemplateFungibles = ( uuid ) => async ( dispatch ) => {
  dispatch( { type: GET_FUNGIBLES_REQUESTED } );
  try {
    dispatch( {
      type: GET_FUNGIBLES_SUCCESS,
      payload: await request( `${ Config.fungibles }${ uuid }` ),
    } );
  } catch ( error ) {
    dispatch( { type: GET_FUNGIBLES_FAILURE, payload: error.message } );
  }
};

export const getTemplateLineSettings = ( uuid ) => async ( dispatch ) => {
  dispatch( { type: GET_LINE_SETTINGS_REQUESTED } );
  try {
    dispatch( {
      type: GET_LINE_SETTINGS_SUCCESS,
      payload: await request( `${ Config.lineSettings }${ uuid }` ),
    } );
  } catch ( error ) {
    dispatch( { type: GET_LINE_SETTINGS_FAILURE, payload: error.message } );
  }
};
