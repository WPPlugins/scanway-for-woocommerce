import {
  ADD_INVENTORY_REQUESTED,
  ADD_INVENTORY_SUCCESS,
  ADD_INVENTORY_FAILURE,
  SUBTRACT_INVENTORY_REQUESTED,
  SUBTRACT_INVENTORY_SUCCESS,
  SUBTRACT_INVENTORY_FAILURE,
  SET_INVENTORY_REQUESTED,
  SET_INVENTORY_SUCCESS,
  SET_INVENTORY_FAILURE,
  SCAN_INVENTORY_REQUESTED,
  SCAN_INVENTORY_SUCCESS,
  SCAN_INVENTORY_FAILURE,
  ADD_PLACEHOLDER_ACTION,
  REMOVE_ACTION,
  LOAD_SESSION_EVENTS,
  CLEAR_SESSION,
  CLEAR_ACTION,
  SAVE_SESSION_CSV_REQUESTED,
  SAVE_SESSION_CSV_SUCCESS,
  SAVE_SESSION_CSV_FAILURE,
} from '../types';

const STORAGE_KEY = 'scanwayLiveInventorySession';

const INITIAL_STATE = {
  isFetching: false,
  isSaving: false,
  events: [],
  fetchingList: [],
  status: 'waiting',
  errors: null,
};

const persist = ( events ) =>
  localStorage.setItem( STORAGE_KEY, JSON.stringify( events ) );

export default function inventorySessions( state = INITIAL_STATE, action ) {
  const events = [ ...state.events ];

  switch ( action.type ) {
    case ADD_PLACEHOLDER_ACTION: {
      const actionId = events.length;
      return {
        ...state,
        events: [
          ...events,
          {
            actionType: action.actionType,
            barcode: action.barcode,
            placeholder: true,
            actionId,
          },
        ],
        fetchingList: [ ...state.fetchingList, actionId ],
      };
    }

    case REMOVE_ACTION:
      if ( events[ action.actionId ] ) {
        events[ action.actionId ] = {
          actionId: action.actionId,
          removed: true,
        };
      }
      persist( events );
      return { ...state, events };

    case ADD_INVENTORY_SUCCESS:
    case SUBTRACT_INVENTORY_SUCCESS:
    case SET_INVENTORY_SUCCESS:
    case SCAN_INVENTORY_SUCCESS: {
      const { actionId } = action.payload;
      if ( events[ actionId ] && ! events[ actionId ].removed ) {
        events[ actionId ] = {
          actionId,
          actionType: action.payload.actionType,
          actionQuantity: action.payload.actionQuantity,
          item: action.payload.item,
          stockBefore: action.payload.stock_before,
          stockAfter: action.payload.stock_after,
        };
      }
      persist( events );
      return {
        ...state,
        isFetching: false,
        status: 'success',
        errors: null,
        events,
        fetchingList: state.fetchingList.filter( ( id ) => id !== actionId ),
      };
    }

    case ADD_INVENTORY_FAILURE:
    case SUBTRACT_INVENTORY_FAILURE:
    case SET_INVENTORY_FAILURE:
    case SCAN_INVENTORY_FAILURE: {
      const { actionId } = action;
      if ( events[ actionId ] && ! events[ actionId ].removed ) {
        events[ actionId ] = { actionId, error: action.error };
      }
      persist( events );
      return {
        ...state,
        isFetching: false,
        status: 'waiting',
        errors: action.error,
        events,
        fetchingList: state.fetchingList.filter( ( id ) => id !== actionId ),
      };
    }

    case ADD_INVENTORY_REQUESTED:
    case SUBTRACT_INVENTORY_REQUESTED:
    case SET_INVENTORY_REQUESTED:
    case SCAN_INVENTORY_REQUESTED:
      return {
        ...state,
        isFetching: true,
        status: 'requesting',
        errors: null,
      };

    case LOAD_SESSION_EVENTS:
      return { ...state, events: action.events };

    case CLEAR_SESSION:
      localStorage.removeItem( STORAGE_KEY );
      return INITIAL_STATE;

    case CLEAR_ACTION:
      events[ action.actionId ] = {
        actionId: action.actionId,
        error: 'No value set',
      };
      persist( events );
      return { ...state, events, errors: 'No value set' };

    case SAVE_SESSION_CSV_REQUESTED:
      return { ...state, isSaving: true };

    case SAVE_SESSION_CSV_SUCCESS:
    case SAVE_SESSION_CSV_FAILURE:
      return { ...state, isSaving: false };

    default:
      return state;
  }
}
