import { request } from '../headers';
import { Config } from '../apiRoutes';
import {
  CREATE_BARCODES_REQUESTED,
  CREATE_BARCODES_SUCCESS,
  CREATE_BARCODES_FAILURE,
  CREATE_ALL_BARCODE_IMAGES_REQUESTED,
  CREATE_ALL_BARCODE_IMAGES_SUCCESS,
  CREATE_ALL_BARCODE_IMAGES_FAILURE,
  REFRESH_BATCHES_SUCCESS,
  REFRESH_BATCHES_FAILURE,
  DOWNLOAD_BARCODE_IMAGE_REQUESTED,
  DOWNLOAD_BARCODE_IMAGE_SUCCESS,
  DOWNLOAD_BARCODE_IMAGE_FAILURE,
} from '../types';

export const generateBarcodes = ( items ) => async ( dispatch ) => {
  dispatch( { type: CREATE_BARCODES_REQUESTED } );
  try {
    dispatch( {
      type: CREATE_BARCODES_SUCCESS,
      payload: await request( Config.barcodeGenerate, {
        method: 'POST',
        body: { items },
      } ),
    } );
  } catch ( error ) {
    dispatch( { type: CREATE_BARCODES_FAILURE, payload: error.message } );
  }
};

// Queues barcode image generation for every item in the store.
export const generateAllBarcodeImages = () => async ( dispatch ) => {
  dispatch( { type: CREATE_ALL_BARCODE_IMAGES_REQUESTED } );
  try {
    dispatch( {
      type: CREATE_ALL_BARCODE_IMAGES_SUCCESS,
      payload: await request( Config.barcodeGenerateAll, {
        method: 'POST',
        body: {},
      } ),
    } );
  } catch ( error ) {
    dispatch( {
      type: CREATE_ALL_BARCODE_IMAGES_FAILURE,
      payload: error.message,
    } );
  }
};

// Polls outstanding generation work for the progress notices.
export const refreshBatches = () => async ( dispatch ) => {
  try {
    dispatch( {
      type: REFRESH_BATCHES_SUCCESS,
      payload: await request( Config.barcodeBatches, {
        method: 'POST',
        body: {},
      } ),
    } );
  } catch ( error ) {
    dispatch( { type: REFRESH_BATCHES_FAILURE, payload: error.message } );
  }
};

export const downloadBarcodeImage =
  ( itemId, symbol ) => async ( dispatch ) => {
    dispatch( { type: DOWNLOAD_BARCODE_IMAGE_REQUESTED } );
    const params = new URLSearchParams( { itemId, symbol } );
    try {
      dispatch( {
        type: DOWNLOAD_BARCODE_IMAGE_SUCCESS,
        payload: await request( `${ Config.barcodeDownload }?${ params }` ),
      } );
    } catch ( error ) {
      dispatch( {
        type: DOWNLOAD_BARCODE_IMAGE_FAILURE,
        payload: error.message,
      } );
    }
  };
