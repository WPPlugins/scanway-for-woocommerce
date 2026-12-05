import {
  PRINT_CREATE_REQUESTED,
  PRINT_CREATE_SUCCESS,
  PRINT_CREATE_FAILURE,
} from '../types';

const INITIAL_STATE = {
  isFetching: false,
  downloadUrl: null,
  missingBarcodeCount: 0,
  status: 'idle',
  errors: null,
};

export default function prints( state = INITIAL_STATE, action ) {
  switch ( action.type ) {
    case PRINT_CREATE_REQUESTED:
      return {
        ...state,
        isFetching: true,
        downloadUrl: null,
        missingBarcodeCount: 0,
        status: 'requesting',
        errors: null,
      };

    case PRINT_CREATE_SUCCESS:
      return {
        ...state,
        isFetching: false,
        status: 'success',
        downloadUrl: action.payload.downloadUrl,
        missingBarcodeCount: action.payload.missingBarcodeCount || 0,
        errors: null,
      };

    case PRINT_CREATE_FAILURE:
      return {
        ...state,
        isFetching: false,
        status: 'error',
        errors: action.payload,
      };

    default:
      return state;
  }
}
