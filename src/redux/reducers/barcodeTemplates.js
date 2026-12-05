import {
  BARCODE_TEMPLATE_INDEX_REQUESTED,
  BARCODE_TEMPLATE_INDEX_SUCCESS,
  BARCODE_TEMPLATE_INDEX_FAILURE,
  BARCODE_TEMPLATE_CREATE_REQUESTED,
  BARCODE_TEMPLATE_CREATE_SUCCESS,
  BARCODE_TEMPLATE_CREATE_FAILURE,
  BARCODE_TEMPLATE_UPDATE_REQUESTED,
  BARCODE_TEMPLATE_UPDATE_SUCCESS,
  BARCODE_TEMPLATE_UPDATE_FAILURE,
  BARCODE_TEMPLATE_DELETE_REQUESTED,
  BARCODE_TEMPLATE_DELETE_SUCCESS,
  BARCODE_TEMPLATE_DELETE_FAILURE,
  BARCODE_TEMPLATE_PREVIEW_REQUESTED,
  BARCODE_TEMPLATE_PREVIEW_SUCCESS,
  BARCODE_TEMPLATE_PREVIEW_FAILURE,
  BARCODE_TEMPLATE_PREVIEW_CLEAR,
  GET_FUNGIBLES_REQUESTED,
  GET_FUNGIBLES_SUCCESS,
  GET_FUNGIBLES_FAILURE,
  GET_LINE_SETTINGS_REQUESTED,
  GET_LINE_SETTINGS_SUCCESS,
  GET_LINE_SETTINGS_FAILURE,
} from '../types';

const INITIAL_STATE = {
  isFetching: false,
  isDeleting: false,
  templates: [],
  templateLineSettings: null,
  templateFungibles: null,
  fungiblesLoaded: false,
  lineSettingsLoaded: false,
  newTemplate: null,
  status: 'idle', // idle | requesting | success | error
  previewUri: null,
  errors: null,
};

export default function barcodeTemplates( state = INITIAL_STATE, action ) {
  switch ( action.type ) {
    case BARCODE_TEMPLATE_INDEX_REQUESTED:
      return {
        ...state,
        isFetching: true,
        newTemplate: null,
        templateFungibles: null,
        fungiblesLoaded: false,
        templateLineSettings: null,
        lineSettingsLoaded: false,
        status: 'requesting',
      };

    case BARCODE_TEMPLATE_INDEX_SUCCESS:
      return {
        ...state,
        isFetching: false,
        status: 'success',
        newTemplate: null,
        templates: action.payload.templates || [],
        errors: null,
      };

    case BARCODE_TEMPLATE_INDEX_FAILURE:
      return {
        ...state,
        isFetching: false,
        status: 'error',
        errors: action.payload,
      };

    case BARCODE_TEMPLATE_CREATE_REQUESTED:
    case BARCODE_TEMPLATE_UPDATE_REQUESTED:
      return {
        ...state,
        isFetching: true,
        newTemplate: null,
        status: 'requesting',
      };

    case BARCODE_TEMPLATE_CREATE_SUCCESS:
      return {
        ...state,
        isFetching: false,
        status: 'success',
        newTemplate: action.payload.newTemplate,
        templates: [ ...state.templates, action.payload.newTemplate ],
        errors: null,
      };

    case BARCODE_TEMPLATE_UPDATE_SUCCESS:
      return {
        ...state,
        isFetching: false,
        status: 'success',
        newTemplate: action.payload.newTemplate,
        errors: null,
      };

    case BARCODE_TEMPLATE_CREATE_FAILURE:
    case BARCODE_TEMPLATE_UPDATE_FAILURE:
      return {
        ...state,
        isFetching: false,
        status: 'error',
        errors: action.payload,
      };

    case BARCODE_TEMPLATE_PREVIEW_REQUESTED:
      return { ...state, newTemplate: null };

    case BARCODE_TEMPLATE_PREVIEW_SUCCESS:
      return {
        ...state,
        previewUri: action.payload.previewUri,
        errors: null,
      };

    case BARCODE_TEMPLATE_PREVIEW_FAILURE:
      return { ...state, errors: 'preview_failed' };

    case BARCODE_TEMPLATE_PREVIEW_CLEAR:
      return { ...state, previewUri: null };

    case BARCODE_TEMPLATE_DELETE_REQUESTED:
      return { ...state, isDeleting: true };

    case BARCODE_TEMPLATE_DELETE_SUCCESS:
      return {
        ...state,
        isDeleting: false,
        errors: null,
        templates: state.templates.filter(
          ( template ) => template.uuid !== action.payload.uuid
        ),
      };

    case BARCODE_TEMPLATE_DELETE_FAILURE:
      return { ...state, isDeleting: false, errors: action.payload };

    case GET_FUNGIBLES_REQUESTED:
      return { ...state, templateFungibles: null, fungiblesLoaded: false };

    case GET_FUNGIBLES_SUCCESS:
      return {
        ...state,
        templateFungibles: action.payload.fungibles,
        fungiblesLoaded: true,
      };

    case GET_FUNGIBLES_FAILURE:
      return { ...state, fungiblesLoaded: false, errors: action.payload };

    case GET_LINE_SETTINGS_REQUESTED:
      return {
        ...state,
        templateLineSettings: null,
        lineSettingsLoaded: false,
      };

    case GET_LINE_SETTINGS_SUCCESS:
      return {
        ...state,
        templateLineSettings: action.payload.line_settings,
        lineSettingsLoaded: true,
      };

    case GET_LINE_SETTINGS_FAILURE:
      return { ...state, lineSettingsLoaded: false, errors: action.payload };

    default:
      return state;
  }
}
