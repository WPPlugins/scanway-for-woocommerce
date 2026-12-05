import {
  SETTINGS_REQUESTED,
  SETTINGS_SUCCESS,
  SETTINGS_FAILURE,
  SETTINGS_UPDATE_REQUESTED,
  SETTINGS_UPDATE_SUCCESS,
  SETTINGS_UPDATE_FAILURE,
} from '../types';

const INITIAL_STATE = {
  settings: {},
  status: 'idle', // idle | loading | success | error
  updateStatus: 'idle', // idle | saving | saved | error
  error: null,
};

export default function settings( state = INITIAL_STATE, action ) {
  switch ( action.type ) {
    case SETTINGS_REQUESTED:
      return { ...state, status: 'loading', error: null };

    case SETTINGS_SUCCESS:
      return {
        ...state,
        settings: action.payload.settings || {},
        status: 'success',
        error: null,
      };

    case SETTINGS_FAILURE:
      return { ...state, status: 'error', error: action.payload };

    case SETTINGS_UPDATE_REQUESTED:
      return { ...state, updateStatus: 'saving', error: null };

    case SETTINGS_UPDATE_SUCCESS:
      return {
        ...state,
        settings: action.payload.settings || {},
        updateStatus: 'saved',
        error: null,
      };

    case SETTINGS_UPDATE_FAILURE:
      return { ...state, updateStatus: 'error', error: action.payload };

    default:
      return state;
  }
}
