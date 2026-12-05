import { request } from '../headers';
import { Config } from '../apiRoutes';
import {
  SETTINGS_REQUESTED,
  SETTINGS_SUCCESS,
  SETTINGS_FAILURE,
  SETTINGS_UPDATE_REQUESTED,
  SETTINGS_UPDATE_SUCCESS,
  SETTINGS_UPDATE_FAILURE,
} from '../types';

export const settingsRequested = () => ( { type: SETTINGS_REQUESTED } );

export const settingsSuccess = ( settings ) => ( {
  type: SETTINGS_SUCCESS,
  payload: settings,
} );

export const settingsFailure = ( message ) => ( {
  type: SETTINGS_FAILURE,
  payload: message,
} );

export const fetchSettings = () => async ( dispatch ) => {
  dispatch( settingsRequested() );
  try {
    dispatch( settingsSuccess( await request( Config.settings ) ) );
  } catch ( error ) {
    dispatch( settingsFailure( error.message ) );
  }
};

export const settingsUpdateRequested = () => ( {
  type: SETTINGS_UPDATE_REQUESTED,
} );

export const settingsUpdateSuccess = ( settings ) => ( {
  type: SETTINGS_UPDATE_SUCCESS,
  payload: settings,
} );

export const settingsUpdateFailure = ( message ) => ( {
  type: SETTINGS_UPDATE_FAILURE,
  payload: message,
} );

export const updateSettings = ( settings ) => async ( dispatch ) => {
  dispatch( settingsUpdateRequested() );
  try {
    dispatch(
      settingsUpdateSuccess(
        await request( Config.settings, {
          method: 'POST',
          body: { settings },
        } )
      )
    );
  } catch ( error ) {
    dispatch( settingsUpdateFailure( error.message ) );
  }
};
