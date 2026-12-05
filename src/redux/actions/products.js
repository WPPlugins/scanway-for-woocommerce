import { request } from '../headers';
import { Config } from '../apiRoutes';
import {
  SEARCH_PRODUCT_REQUESTED,
  SEARCH_PRODUCT_SUCCESS,
  SEARCH_PRODUCT_FAILURE,
  PRODUCT_CATEGORIES_REQUESTED,
  PRODUCT_CATEGORIES_SUCCESS,
  PRODUCT_CATEGORIES_FAILURE,
  UPDATE_SELECTED_ITEMS,
  UPDATE_SELECTED_PRODUCTS,
  UPDATE_SELECTED_PRODUCT,
  FIND_BARCODE_IMAGE_REQUESTED,
  FIND_BARCODE_IMAGE_SUCCESS,
  FIND_BARCODE_IMAGE_FAILURE,
  SEARCH_PRODUCT_BARCODE_VALUE_REQUESTED,
  SEARCH_PRODUCT_BARCODE_VALUE_SUCCESS,
  SEARCH_PRODUCT_BARCODE_VALUE_FAILURE,
  DOWNLOAD_PREVIEW_REQUESTED,
  DOWNLOAD_PREVIEW_SUCCESS,
  DOWNLOAD_PREVIEW_FAILURE,
} from '../types';

// The label manager's catalog search. Fetches one page of products
// expanded into label rows (variable products carry their variations
// under `variants`).

export const searchProducts =
  ( term, inStock, category, page = 1 ) =>
  async ( dispatch ) => {
    dispatch( { type: SEARCH_PRODUCT_REQUESTED } );

    const params = new URLSearchParams( { expand_variations: '1' } );
    if ( term ) {
      params.set( 'term', term );
    }
    if ( inStock ) {
      params.set( 'in_stock', '1' );
    }
    if ( category ) {
      params.set( 'category', category );
    }
    params.set( 'page', String( page ) );

    try {
      dispatch( {
        type: SEARCH_PRODUCT_SUCCESS,
        payload: await request( `${ Config.productSearch }?${ params }` ),
      } );
    } catch ( error ) {
      dispatch( { type: SEARCH_PRODUCT_FAILURE, payload: error.message } );
    }
  };

export const fetchProductCategories = () => async ( dispatch ) => {
  dispatch( { type: PRODUCT_CATEGORIES_REQUESTED } );
  try {
    dispatch( {
      type: PRODUCT_CATEGORIES_SUCCESS,
      payload: await request( Config.productCategories ),
    } );
  } catch ( error ) {
    dispatch( {
      type: PRODUCT_CATEGORIES_FAILURE,
      payload: error.message,
    } );
  }
};

export const updateSelectedItems =
  ( items, relatedProduct ) => ( dispatch ) => {
    dispatch( { type: UPDATE_SELECTED_ITEMS, payload: items } );
    if ( relatedProduct ) {
      dispatch( { type: UPDATE_SELECTED_PRODUCT, payload: relatedProduct } );
    }
  };

export const updateSelectedProducts = ( products ) => ( dispatch ) => {
  dispatch( { type: UPDATE_SELECTED_PRODUCTS, payload: products } );
};

// Checks generated barcode images for a whole result page in one POST -
// a per-row GET storms the store with ~100 requests when variable
// products expand. Keys are item-scoped (`itemId#symbol`) to match the
// S3 layout, and failure marks the keys missing so rows never
// re-dispatch in a loop.

export const findBarcodeImages = ( items ) => async ( dispatch ) => {
  const checkable = items.filter( ( item ) => item.barcode_value );
  const keys = checkable.map(
    ( item ) => `${ item.id }#${ item.barcode_value }`
  );
  if ( ! keys.length ) {
    return;
  }
  dispatch( { type: FIND_BARCODE_IMAGE_REQUESTED, payload: keys } );
  try {
    dispatch( {
      type: FIND_BARCODE_IMAGE_SUCCESS,
      payload: await request( Config.barcodeImageCheck, {
        method: 'POST',
        body: {
          items: checkable.map( ( item ) => ( {
            item_id: item.id,
            symbol: item.barcode_value,
          } ) ),
        },
      } ),
    } );
  } catch {
    dispatch( { type: FIND_BARCODE_IMAGE_FAILURE, payload: keys } );
  }
};

// Resolves a barcode value to a product/variation for the per-item
// preview page. flatten=1 returns the same row shape as the search.

export const searchProductBarcodeValue = ( barcode ) => async ( dispatch ) => {
  dispatch( { type: SEARCH_PRODUCT_BARCODE_VALUE_REQUESTED } );
  const params = new URLSearchParams( { barcode, flatten: '1' } );
  try {
    dispatch( {
      type: SEARCH_PRODUCT_BARCODE_VALUE_SUCCESS,
      payload: await request( `${ Config.productScan }?${ params }` ),
    } );
  } catch ( error ) {
    dispatch( {
      type: SEARCH_PRODUCT_BARCODE_VALUE_FAILURE,
      payload: error.message,
    } );
  }
};

// Presigned URL for the last rendered template preview PDF.
export const downloadBarcodePreview = () => async ( dispatch ) => {
  dispatch( { type: DOWNLOAD_PREVIEW_REQUESTED } );
  try {
    dispatch( {
      type: DOWNLOAD_PREVIEW_SUCCESS,
      payload: await request( Config.previewDownload ),
    } );
  } catch ( error ) {
    dispatch( { type: DOWNLOAD_PREVIEW_FAILURE, payload: error.message } );
  }
};
