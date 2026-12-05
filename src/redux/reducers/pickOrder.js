import {
  READ_ORDER_REQUESTED,
  READ_ORDER_SUCCESS,
  READ_ORDER_FAILURE,
  INCOMPLETE_ORDERS_REQUESTED,
  INCOMPLETE_ORDERS_SUCCESS,
  INCOMPLETE_ORDERS_FAILURE,
  CLEAR_ORDER,
  SET_CHECKED_LIST,
  SET_UNPICKABLE_LIST,
  SAVE_PICK_ORDER_STATE_REQUESTED,
  SAVE_PICK_ORDER_STATE_SUCCESS,
  SAVE_PICK_ORDER_STATE_FAILURE,
  RESTORE_ORDER_PICK_STATE,
  ORDER_NOTES_REQUESTED,
  ORDER_NOTES_SUCCESS,
  ORDER_NOTES_FAILURE,
  ADD_ORDER_NOTE_REQUESTED,
  ADD_ORDER_NOTE_SUCCESS,
  ADD_ORDER_NOTE_FAILURE,
} from '../types';

// The open-orders list survives CLEAR_ORDER so returning to the search
// screen doesn't refetch the queue.
const INCOMPLETE_INITIAL = {
  status: 'waiting',
  orders: [],
  pagination: null,
  error: null,
};

const ORDER_INITIAL = {
  isFetching: false,
  isSaving: false,
  status: 'waiting',
  errors: null,
  orderId: null,
  orderNumber: null,
  orderStatus: null,
  currency: null,
  orderTotal: null,
  customerNote: null,
  shipping: null,
  lineItems: [],
  checkedItems: [],
  unpickableItems: [],
  savedPickState: null,
  saveError: false,
  notes: [],
  notesFetching: false,
  notesFailed: false,
  noteSaving: false,
  noteError: null,
};

const INITIAL_STATE = {
  ...ORDER_INITIAL,
  incompleteOrders: INCOMPLETE_INITIAL,
};

export default function pickOrder( state = INITIAL_STATE, action ) {
  switch ( action.type ) {
    case READ_ORDER_REQUESTED:
      return {
        ...state,
        ...ORDER_INITIAL,
        isFetching: true,
        status: 'requesting',
      };

    case READ_ORDER_SUCCESS: {
      const order = action.payload.order;
      return {
        ...state,
        isFetching: false,
        status: 'success',
        orderId: order.order_id,
        orderNumber: order.order_number,
        orderStatus: order.status,
        currency: order.currency,
        orderTotal: order.total,
        customerNote: order.customer_note,
        shipping: order.shipping,
        lineItems: order.line_items || [],
        savedPickState: order.saved_pick_state?.checked_items || null,
      };
    }

    case READ_ORDER_FAILURE:
      return {
        ...state,
        isFetching: false,
        status: 'failure',
        errors: action.payload?.message,
      };

    case INCOMPLETE_ORDERS_REQUESTED:
      return {
        ...state,
        incompleteOrders: {
          ...state.incompleteOrders,
          status: 'requesting',
          error: null,
        },
      };

    case INCOMPLETE_ORDERS_SUCCESS:
      return {
        ...state,
        incompleteOrders: {
          status: 'success',
          orders: action.payload.orders,
          pagination: action.payload.order_pagination,
          error: null,
        },
      };

    case INCOMPLETE_ORDERS_FAILURE:
      return {
        ...state,
        incompleteOrders: {
          ...state.incompleteOrders,
          status: 'failure',
          error: action.payload,
        },
      };

    case SET_CHECKED_LIST:
      return { ...state, checkedItems: action.checkedList };

    case SET_UNPICKABLE_LIST:
      return { ...state, unpickableItems: action.unpickableList };

    case SAVE_PICK_ORDER_STATE_REQUESTED:
      return { ...state, isSaving: true, saveError: false };

    case SAVE_PICK_ORDER_STATE_SUCCESS:
      return {
        ...state,
        isSaving: false,
        savedPickState: action.payload,
      };

    case SAVE_PICK_ORDER_STATE_FAILURE:
      return { ...state, isSaving: false, saveError: true };

    case RESTORE_ORDER_PICK_STATE: {
      const validIds = new Set(
        state.lineItems.map( ( item ) => item.line_item_id )
      );
      return {
        ...state,
        checkedItems: ( state.savedPickState || [] ).filter( ( id ) =>
          validIds.has( id )
        ),
      };
    }

    case ORDER_NOTES_REQUESTED:
      return { ...state, notesFetching: true, notesFailed: false };

    case ORDER_NOTES_SUCCESS:
      return {
        ...state,
        notesFetching: false,
        notes: action.payload.notes || [],
      };

    case ORDER_NOTES_FAILURE:
      return { ...state, notesFetching: false, notesFailed: true };

    case ADD_ORDER_NOTE_REQUESTED:
      return { ...state, noteSaving: true, noteError: null };

    case ADD_ORDER_NOTE_SUCCESS:
      return {
        ...state,
        noteSaving: false,
        notes: [ action.payload.note, ...state.notes ],
      };

    case ADD_ORDER_NOTE_FAILURE:
      return {
        ...state,
        noteSaving: false,
        noteError: action.payload,
      };

    case CLEAR_ORDER:
      return { ...state, ...ORDER_INITIAL };

    default:
      return state;
  }
}
