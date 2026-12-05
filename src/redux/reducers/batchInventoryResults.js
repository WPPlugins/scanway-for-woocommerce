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

const INITIAL_STATE = {
  isFetching: false,
  isDownloading: false,
  status: 'waiting',
  batchResults: [],
  liveResults: [],
  downloadUrl: null,
  errors: null,
};

const findItem = ( state, batchId, actionId ) =>
  state.batchResults
    .find( ( result ) => result.batch_id === batchId )
    ?.batch_body?.items?.find( ( item ) => item.action_id === actionId );

export default function batchInventoryResults( state = INITIAL_STATE, action ) {
  switch ( action.type ) {
    case BATCH_INVENTORY_RESULTS_REQUESTED:
      return {
        ...state,
        isFetching: true,
        batchResults: [],
        status: 'requesting',
      };

    case BATCH_INVENTORY_RESULTS_SUCCESS:
      return {
        ...state,
        isFetching: false,
        status: 'success',
        batchResults: action.payload.batchResults,
        errors: null,
      };

    case BATCH_INVENTORY_RESULTS_FAILURE:
      return {
        ...state,
        isFetching: false,
        status: 'waiting',
        batchResults: [],
        errors: action.payload,
      };

    case BATCH_INVENTORY_RESULT_ROW_REQUESTED: {
      const batchResults = state.batchResults.map( ( result ) =>
        result.batch_id === action.batchId
          ? {
              ...result,
              batch_body: {
                ...result.batch_body,
                items: result.batch_body.items.map( ( item ) =>
                  item.action_id === action.actionId
                    ? { ...item, status: 'fetching' }
                    : item
                ),
              },
            }
          : result
      );
      return { ...state, batchResults };
    }

    case BATCH_INVENTORY_RESULT_ROW_SUCCESS: {
      const batchResults = state.batchResults.map( ( result ) =>
        result.batch_id === action.batchId
          ? {
              ...result,
              batch_body: {
                ...result.batch_body,
                items: result.batch_body.items.map( ( item ) =>
                  item.action_id === action.actionId
                    ? {
                        ...item,
                        status: null,
                        result: action.payload.actionResult,
                      }
                    : item
                ),
              },
            }
          : result
      );
      return { ...state, batchResults };
    }

    case BATCH_INVENTORY_RESULT_ROW_FAILURE: {
      const item = findItem( state, action.batchId, action.actionId );
      if ( item ) {
        item.status = 'failed';
      }
      return { ...state };
    }

    case LIVE_INVENTORY_SESSIONS_REQUESTED:
      return { ...state, isFetching: true, status: 'requesting' };

    case LIVE_INVENTORY_SESSIONS_SUCCESS:
      return {
        ...state,
        isFetching: false,
        status: 'success',
        liveResults: action.payload.liveResults,
        errors: null,
      };

    case LIVE_INVENTORY_SESSIONS_FAILURE:
      return {
        ...state,
        isFetching: false,
        status: 'waiting',
        errors: action.payload,
      };

    case DOWNLOAD_SAVED_LIVE_SESSION_REQUESTED:
      return { ...state, isDownloading: true, downloadUrl: null };

    case DOWNLOAD_SAVED_LIVE_SESSION_SUCCESS:
      return {
        ...state,
        isDownloading: false,
        downloadUrl: action.payload.download_url,
      };

    case DOWNLOAD_SAVED_LIVE_SESSION_FAILURE:
      return {
        ...state,
        isDownloading: false,
        errors: action.payload,
      };

    default:
      return state;
  }
}
