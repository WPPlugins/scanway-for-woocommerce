import { createRoot } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';
import { Provider } from 'react-redux';
import { store } from './redux/store';
import App from './app';
import './style.css';

const settings = window.scanwaySettings || {};

if ( settings.nonce ) {
  apiFetch.use( apiFetch.createNonceMiddleware( settings.nonce ) );
}

const container = document.getElementById( 'scanway-root' );
if ( container ) {
  createRoot( container ).render(
    <Provider store={ store }>
      <App settings={ settings } />
    </Provider>
  );
}
