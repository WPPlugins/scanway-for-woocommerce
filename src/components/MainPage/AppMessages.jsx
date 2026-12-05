import { useEffect, useState } from '@wordpress/element';
import { useDispatch } from 'react-redux';
import { Notice } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import {
  getAppMessages,
  dismissAppMessage,
} from '../../redux/actions/appMessages';

const AppMessages = () => {
  const dispatch = useDispatch();
  const [ messages, setMessages ] = useState( [] );

  useEffect( () => {
    dispatch( getAppMessages() )
      .then( ( response ) => setMessages( response.messages || [] ) )
      .catch( () => null );
  }, [ dispatch ] );

  const dismiss = ( messageId ) => {
    setMessages( messages.filter( ( message ) => message.uuid !== messageId ) );
    dispatch( dismissAppMessage( messageId ) ).catch( () => null );
  };

  return (
    <>
      { messages.map( ( message ) => (
        <Notice
          key={ message.uuid }
          status="info"
          isDismissible
          onRemove={ () => dismiss( message.uuid ) }
          className="scanway-app-message"
        >
          <h3 className="scanway-app-message-title">{ message.title }</h3>
          <p>{ message.message }</p>
          <p className="scanway-app-message-date">{ message.created_at }</p>
        </Notice>
      ) ) }
    </>
  );
};

export default AppMessages;
