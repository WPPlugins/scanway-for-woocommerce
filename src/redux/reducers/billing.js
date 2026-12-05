import {
  CHECKOUT_REQUESTED,
  CHECKOUT_SUCCESS,
  CHECKOUT_FAILURE,
} from '../types';

const initialState = {
  status: 'idle',
  message: null,
};

export default ( state = initialState, action ) => {
  switch ( action.type ) {
    case CHECKOUT_REQUESTED:
      return { status: 'loading', message: null };

    case CHECKOUT_SUCCESS:
      return { status: 'ok', message: null };

    case CHECKOUT_FAILURE:
      return { status: 'error', message: action.payload };

    default:
      return state;
  }
};
