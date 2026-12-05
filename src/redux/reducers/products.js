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

const INITIAL_STATE = {
  searchedProducts: null,
  searchedBarcodes: [],
  searchingBarcodes: [],
  missingBarcodes: [],
  pageInfo: null,
  categories: [],
  categoriesStatus: 'idle',
  activeBarcode: null,
  isFetching: false,
  status: 'idle',
  selectedVariantList: [],
  productSelections: {},
  downloadUrl: null,
  errors: null,
};

export default function products( state = INITIAL_STATE, action ) {
  switch ( action.type ) {
    case SEARCH_PRODUCT_REQUESTED:
      return {
        ...state,
        isFetching: true,
        status: 'requesting',
        searchedBarcodes: [],
        searchingBarcodes: [],
        missingBarcodes: [],
      };

    case SEARCH_PRODUCT_SUCCESS:
      return {
        ...state,
        searchedProducts: action.payload.products || [],
        pageInfo: action.payload.page_info || null,
        isFetching: false,
        status: 'success',
        errors: null,
      };

    case SEARCH_PRODUCT_FAILURE:
      return {
        ...state,
        isFetching: false,
        status: 'error',
        errors: action.payload,
      };

    case PRODUCT_CATEGORIES_REQUESTED:
      return { ...state, categoriesStatus: 'loading' };

    case PRODUCT_CATEGORIES_SUCCESS:
      return {
        ...state,
        categories: action.payload.categories || [],
        categoriesStatus: 'success',
      };

    case PRODUCT_CATEGORIES_FAILURE:
      return { ...state, categoriesStatus: 'error' };

    case UPDATE_SELECTED_ITEMS:
      return { ...state, selectedVariantList: action.payload };

    case UPDATE_SELECTED_PRODUCTS:
      return { ...state, productSelections: action.payload };

    case UPDATE_SELECTED_PRODUCT: {
      const idList = state.selectedVariantList.map( ( variant ) => variant.id );
      const unselected = ( action.payload.variants || [] ).filter(
        ( variant ) => ! idList.includes( variant.id )
      );
      const selected = ( action.payload.variants || [] ).filter( ( variant ) =>
        idList.includes( variant.id )
      );

      const productSelections = { ...state.productSelections };
      if ( unselected.length === 0 ) {
        productSelections[ action.payload.id ] = true;
      } else if ( selected.length === 0 ) {
        productSelections[ action.payload.id ] = false;
      } else {
        productSelections[ action.payload.id ] = 'indeterminate';
      }

      return { ...state, productSelections };
    }

    case FIND_BARCODE_IMAGE_REQUESTED:
      // A re-check supersedes the stale result for each key — evict
      // them from the result lists so a key can never render the
      // spinner and its buttons at the same time after remount.
      return {
        ...state,
        searchingBarcodes: [
          ...state.searchingBarcodes.filter(
            ( key ) => ! action.payload.includes( key )
          ),
          ...action.payload,
        ],
        searchedBarcodes: state.searchedBarcodes.filter(
          ( key ) => ! action.payload.includes( key )
        ),
        missingBarcodes: state.missingBarcodes.filter(
          ( key ) => ! action.payload.includes( key )
        ),
      };

    case FIND_BARCODE_IMAGE_SUCCESS: {
      // Bulk check: each result is {item_id, barcode_symbol}. Image
      // keys are item-scoped in S3, so status is tracked per
      // item+symbol — two items sharing a barcode value don't leak
      // each other's generated state.
      const keyOf = ( r ) => `${ r.item_id }#${ r.barcode_symbol }`;
      const foundKeys = ( action.payload.found || [] ).map( keyOf );
      const missingKeys = ( action.payload.missing || [] ).map( keyOf );
      const resolved = [ ...foundKeys, ...missingKeys ];

      return {
        ...state,
        searchingBarcodes: state.searchingBarcodes.filter(
          ( key ) => ! resolved.includes( key )
        ),
        searchedBarcodes: [ ...state.searchedBarcodes, ...foundKeys ],
        missingBarcodes: [ ...state.missingBarcodes, ...missingKeys ],
      };
    }

    case FIND_BARCODE_IMAGE_FAILURE:
      // Attempted keys settle as missing so failed rows don't
      // re-fire the check in a loop.
      return {
        ...state,
        searchingBarcodes: [],
        missingBarcodes: [ ...state.missingBarcodes, ...action.payload ],
      };

    case SEARCH_PRODUCT_BARCODE_VALUE_REQUESTED:
      return {
        ...state,
        isFetching: true,
        status: 'requesting',
        activeBarcode: null,
      };

    case SEARCH_PRODUCT_BARCODE_VALUE_SUCCESS:
      return {
        ...state,
        activeBarcode: action.payload,
        isFetching: false,
        status: 'success',
        errors: null,
      };

    case SEARCH_PRODUCT_BARCODE_VALUE_FAILURE:
      return {
        ...state,
        isFetching: false,
        status: 'error',
        errors: action.payload,
      };

    case DOWNLOAD_PREVIEW_REQUESTED:
      return { ...state, status: 'requesting', downloadUrl: null };

    case DOWNLOAD_PREVIEW_SUCCESS:
      return {
        ...state,
        downloadUrl: action.payload.preview_url,
        status: 'success',
      };

    case DOWNLOAD_PREVIEW_FAILURE:
      return {
        ...state,
        status: 'error',
        errors: action.payload,
      };

    default:
      return state;
  }
}
