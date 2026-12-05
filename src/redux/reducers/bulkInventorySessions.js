import {
  ADD_BULK_PLACEHOLDER_ACTION,
  REMOVE_BULK_ACTION,
  CLEAR_BULK_SESSION,
  BULK_SCAN_REQUESTED,
  BULK_SCAN_SUCCESS,
  BULK_SCAN_FAILURE,
  BULK_INVENTORY_CHANGE_REQUESTED,
  BULK_INVENTORY_CHANGE_SUCCESS,
  BULK_INVENTORY_CHANGE_FAILURE,
} from '../types';

const INITIAL_STATE = {
  isFetching: false,
  events: [],
  fetchingList: [],
  batchId: null,
  status: 'waiting',
  errors: null,
};

export default function bulkInventorySessions( state = INITIAL_STATE, action ) {
  const events = [ ...state.events ];

  switch ( action.type ) {
    case ADD_BULK_PLACEHOLDER_ACTION: {
      const actionId = events.length;
      return {
        ...state,
        events: [
          ...events,
          { barcode: action.barcode, placeholder: true, actionId },
        ],
        fetchingList: [ ...state.fetchingList, actionId ],
      };
    }

    case REMOVE_BULK_ACTION:
      if ( events[ action.actionId ] ) {
        events[ action.actionId ] = {
          actionId: action.actionId,
          removed: true,
        };
      }
      return { ...state, events };

    case BULK_SCAN_SUCCESS: {
      const { actionId } = action.payload;
      if ( events[ actionId ] && ! events[ actionId ].removed ) {
        const { item } = action.payload;
        const alreadyListed = events.some(
          ( event, index ) =>
            index !== actionId && event.item && event.item.id === item.id
        );
        events[ actionId ] = alreadyListed
          ? { actionId, duplicate: true }
          : { actionId, item };
      }
      return {
        ...state,
        isFetching: false,
        events,
        fetchingList: state.fetchingList.filter( ( id ) => id !== actionId ),
      };
    }

    case BULK_SCAN_FAILURE: {
      const { actionId } = action;
      if ( events[ actionId ] && ! events[ actionId ].removed ) {
        events[ actionId ] = { actionId, error: action.error };
      }
      return {
        ...state,
        isFetching: false,
        events,
        fetchingList: state.fetchingList.filter( ( id ) => id !== actionId ),
      };
    }

    case BULK_SCAN_REQUESTED:
      return { ...state, isFetching: true };

    case BULK_INVENTORY_CHANGE_REQUESTED:
      return { ...state, status: 'requesting', errors: null };

    case BULK_INVENTORY_CHANGE_SUCCESS:
      return {
        ...state,
        status: 'success',
        batchId: action.payload.batchId,
        errors: null,
      };

    case BULK_INVENTORY_CHANGE_FAILURE:
      return { ...state, status: 'error', errors: action.payload };

    case CLEAR_BULK_SESSION:
      return INITIAL_STATE;

    default:
      return state;
  }
}
