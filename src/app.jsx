import { useState } from '@wordpress/element';
import { useSelector } from 'react-redux';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { Button, Notice } from '@wordpress/components';
import { connection } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

import { beginConnect } from './utils/connect';
import MainPage from './components/MainPage';
import StoreSettings from './components/StoreSettings';
import PlansPage from './components/PlansPage';
import BarcodeTemplates from './components/BarcodeTemplates';
import NewTemplatePage from './components/BarcodeTemplates/NewTemplatePage';
import EditTemplatePage from './components/BarcodeTemplates/EditTemplatePage';
import ManageBarcodes from './components/ManageBarcodes';
import PrintBarcodes from './components/PrintBarcodes';
import PrintWros from './components/PrintBarcodes/PrintWros';
import PrintWro from './components/PrintBarcodes/PrintWro';
import WarehouseLabels from './components/WarehouseLabels';
import BarcodeActions from './components/BarcodeActions';
import LiveModify from './components/LiveModify';
import BulkModify from './components/BulkModify';
import BatchUpdateResults from './components/BatchUpdateResults';
import LiveResults from './components/LiveResults';
import OrderCreation from './components/OrderCreation';
import OrderLabelPrint from './components/OrderLabelPrint';
import PickOrder from './components/PickOrder';
import ConnectionGate from './components/ConnectionGate';
import EntitlementGate from './components/EntitlementGate';
import NavMenu from './components/NavMenu';
import CancelledSubscriptionHeader from './components/partials/CancelledSubscriptionHeader';
import { HelpProvider } from './components/partials/HelpContext';
import ToolPage from './components/partials/ToolPage';

const AppFrame = ( { settings, children } ) => {
  const keysInvalid = useSelector( ( state ) => state.shop.data?.keysInvalid );
  const [ reconnectError, setReconnectError ] = useState( '' );
  const keysInvalidMessage = __(
    'ScanWay’s access to your store was revoked - the WooCommerce REST API key was deleted or its owner changed. Reconnect to restore access; your data is kept.',
    'scanway-for-woocommerce'
  );

  return (
    <div className="scanway-shell">
      <NavMenu />
      <div className="scanway-content">
        <CancelledSubscriptionHeader />
        { keysInvalid && (
          <Notice
            status="warning"
            isDismissible={ false }
            spokenMessage={ keysInvalidMessage }
          >
            <p>{ keysInvalidMessage }</p>
            { reconnectError && <p>{ reconnectError }</p> }
            <Button
              variant="secondary"
              icon={ connection }
              onClick={ () =>
                beginConnect( settings ).catch( ( error ) =>
                  setReconnectError(
                    error.message ||
                      __( 'Could not start the connection.', 'scanway-for-woocommerce' )
                  )
                )
              }
            >
              { __( 'Reconnect ScanWay', 'scanway-for-woocommerce' ) }
            </Button>
          </Notice>
        ) }
        { settings.sslProxyWarning && (
          <Notice status="warning" isDismissible={ false }>
            { __(
              'Your store serves HTTPS through a proxy but WordPress cannot see TLS (is_ssl() is false). WooCommerce only accepts REST API consumer-key auth over SSL, so ScanWay API calls may fail until your proxy/web server forwards the scheme via X-Forwarded-Proto.',
              'scanway-for-woocommerce'
            ) }
          </Notice>
        ) }
        { children }
      </div>
    </div>
  );
};

const PlaceholderPage = () => {
  return (
    <ToolPage title={ __( 'Coming soon', 'scanway-for-woocommerce' ) }>
      <Notice status="info" isDismissible={ false }>
        { __( 'This tool has not been ported to ScanWay yet.', 'scanway-for-woocommerce' ) }
      </Notice>
    </ToolPage>
  );
};

export default function App( { settings } ) {
  return (
    <HashRouter>
      <HelpProvider>
        <AppFrame settings={ settings }>
          <ConnectionGate settings={ settings }>
            <EntitlementGate workerUrl={ settings.workerUrl }>
              <Routes>
                <Route path="/" element={ <MainPage /> } />
                <Route path="/plans" element={ <PlansPage /> } />
                <Route
                  path="/store_settings"
                  element={ <StoreSettings settings={ settings } /> }
                />
                <Route path="/manage" element={ <ManageBarcodes /> } />
                <Route path="/print" element={ <PrintBarcodes /> } />
                <Route path="/print_wros" element={ <PrintWros /> } />
                <Route path="/print_wro/:wroId" element={ <PrintWro /> } />
                <Route
                  path="/warehouse_labels"
                  element={ <WarehouseLabels /> }
                />
                <Route
                  path="/barcode_actions/:barcodeValue"
                  element={ <BarcodeActions /> }
                />
                <Route path="/inventory/live" element={ <LiveModify /> } />
                <Route
                  path="/inventory/add"
                  element={ <BulkModify key="add" actionType="add" /> }
                />
                <Route
                  path="/inventory/update"
                  element={ <BulkModify key="set" actionType="set" /> }
                />
                <Route
                  path="/inventory/remove"
                  element={ <BulkModify key="subtract" actionType="subtract" /> }
                />
                <Route path="/order" element={ <OrderCreation /> } />
                <Route
                  path="/order_label_print"
                  element={ <OrderLabelPrint /> }
                />
                <Route path="/pick" element={ <PickOrder /> } />
                <Route path="/pick/:orderId" element={ <PickOrder /> } />
                <Route
                  path="/update_results"
                  element={ <BatchUpdateResults /> }
                />
                <Route path="/live_results" element={ <LiveResults /> } />
                <Route path="/templates" element={ <BarcodeTemplates /> } />
                <Route path="/templates/new" element={ <NewTemplatePage /> } />
                <Route
                  path="/templates/edit/:uuid"
                  element={ <EditTemplatePage /> }
                />
                <Route path="*" element={ <PlaceholderPage /> } />
              </Routes>
            </EntitlementGate>
          </ConnectionGate>
        </AppFrame>
      </HelpProvider>
    </HashRouter>
  );
}
