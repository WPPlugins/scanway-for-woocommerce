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

const INITIAL_STATE = {
  areas: [],
  meta: { status: 'idle' },
  bpnSeparator: '-',
  downloadUrl: null,
  isFetching: false,
  isPrinting: false,
  status: 'waiting',
  errors: null,
};

export default ( state = INITIAL_STATE, action ) => {
  switch ( action.type ) {
    case WAREHOUSE_AREAS_INDEX_REQUESTED:
      return { ...state, isFetching: true, errors: null };

    case WAREHOUSE_AREAS_INDEX_SUCCESS:
      return {
        ...state,
        areas: action.payload.areas || [],
        meta: action.payload.meta || { status: 'idle' },
        bpnSeparator: action.payload.bpn_separator || '-',
        isFetching: false,
        status: 'success',
        errors: null,
      };

    case WAREHOUSE_AREAS_INDEX_FAILURE:
      return {
        ...state,
        isFetching: false,
        status: 'error',
        errors: action.payload,
      };

    case WAREHOUSE_AREAS_BREAKDOWN_REQUESTED:
      return {
        ...state,
        meta: { ...state.meta, status: 'running' },
        errors: null,
      };

    case WAREHOUSE_AREAS_BREAKDOWN_SUCCESS:
      return state;

    case WAREHOUSE_AREAS_BREAKDOWN_FAILURE:
      return {
        ...state,
        meta: { ...state.meta, status: 'error' },
        errors: action.payload,
      };

    case WAREHOUSE_AREAS_FORGET_REQUESTED:
      return { ...state, isFetching: true, errors: null };

    case WAREHOUSE_AREAS_FORGET_SUCCESS:
      return {
        ...state,
        areas: [],
        meta: { status: 'idle' },
        isFetching: false,
        status: 'success',
        errors: null,
      };

    case WAREHOUSE_AREAS_FORGET_FAILURE:
      return {
        ...state,
        isFetching: false,
        status: 'error',
        errors: action.payload,
      };

    case WAREHOUSE_LABEL_PRINT_REQUESTED:
      return { ...state, downloadUrl: null, isPrinting: true, errors: null };

    case WAREHOUSE_LABEL_PRINT_SUCCESS:
      return { ...state, downloadUrl: action.payload, isPrinting: false };

    case WAREHOUSE_LABEL_PRINT_FAILURE:
      return { ...state, isPrinting: false, errors: action.payload };

    default:
      return state;
  }
};
