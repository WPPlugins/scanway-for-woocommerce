import { request } from '../headers';
import { Config } from '../apiRoutes';

// Both thunks return the request promise directly - message lists are
// one-shot data held in component state, not the redux store.
export const getAppMessages = () => () => request( Config.appMessages );

export const dismissAppMessage = ( messageId ) => () =>
  request( `${ Config.appMessageDismiss }${ messageId }/dismiss`, {
    method: 'POST',
  } );
