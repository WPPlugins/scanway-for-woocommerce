import {
  CREATE_BARCODES_REQUESTED,
  CREATE_BARCODES_SUCCESS,
  CREATE_BARCODES_FAILURE,
  CREATE_ALL_BARCODE_IMAGES_REQUESTED,
  CREATE_ALL_BARCODE_IMAGES_SUCCESS,
  CREATE_ALL_BARCODE_IMAGES_FAILURE,
  REFRESH_BATCHES_SUCCESS,
  DOWNLOAD_BARCODE_IMAGE_REQUESTED,
  DOWNLOAD_BARCODE_IMAGE_SUCCESS,
  DOWNLOAD_BARCODE_IMAGE_FAILURE,
} from '../types';

const INITIAL_STATE = {
  isFetching: false,
  status: 'idle',
  generateActions: [],
  downloadUrl: null,
  errors: null,
};

export default function barcodes( state = INITIAL_STATE, action ) {
  switch ( action.type ) {
    case CREATE_BARCODES_REQUESTED:
    case CREATE_ALL_BARCODE_IMAGES_REQUESTED:
      return {
        ...state,
        isFetching: true,
        status: 'requesting',
      };

    case CREATE_BARCODES_SUCCESS:
    case CREATE_ALL_BARCODE_IMAGES_SUCCESS:
      return {
        ...state,
        isFetching: false,
        status: 'success',
        generateActions: [ ...state.generateActions, action.payload.action ],
        errors: null,
      };

    case CREATE_BARCODES_FAILURE:
    case CREATE_ALL_BARCODE_IMAGES_FAILURE:
      return {
        ...state,
        isFetching: false,
        status: 'error',
        errors: action.payload,
      };

    case REFRESH_BATCHES_SUCCESS:
      return {
        ...state,
        generateActions: action.payload.generate_actions || [],
      };

    case DOWNLOAD_BARCODE_IMAGE_REQUESTED:
      return { ...state, downloadUrl: null };

    case DOWNLOAD_BARCODE_IMAGE_SUCCESS:
      return { ...state, downloadUrl: action.payload.image_url };

    case DOWNLOAD_BARCODE_IMAGE_FAILURE:
      return { ...state, errors: action.payload };

    default:
      return state;
  }
}
