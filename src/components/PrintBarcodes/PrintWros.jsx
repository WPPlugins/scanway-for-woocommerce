import { useEffect, useState } from '@wordpress/element';
import { useDispatch, useSelector } from 'react-redux';
import { Card, CardBody, CardHeader, Notice, Spinner } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import ToolPage from '../partials/ToolPage';
import WroListItem from './WroListItem';
import RemoveWroDialog from './RemoveWroDialog';
import { warehouseReceivingOrdersIndex } from '../../redux/actions/warehouseReceivingOrders';

const PrintWros = () => {
  const dispatch = useDispatch();
  const warehouseReceivingOrders = useSelector(
    ( state ) => state.warehouseReceivingOrders
  );
  const [ removeWroId, setRemoveWroId ] = useState( null );

  useEffect( () => {
    dispatch( warehouseReceivingOrdersIndex() );
  }, [ dispatch ] );

  return (
    <ToolPage
      title={ __( 'Print from WROs', 'scanway-for-woocommerce' ) }
      description={ __(
        'Print Warehouse Receiving Orders from the Supplier Purchase Orders app. When a purchase order is received, the received items appear here, ready for printing. Shared print data is only stored for two weeks before it is automatically deleted.',
        'scanway-for-woocommerce'
      ) }
      helpLink="inventory-management/getting-started-with-scanway-for-woocommerce/"
    >
      <Card className="scanway-settings-card">
        <CardHeader>
          <h2>{ __( 'Warehouse Receiving Orders', 'scanway-for-woocommerce' ) }</h2>
        </CardHeader>
        <CardBody>
          { warehouseReceivingOrders.status !== 'success' && (
            <span className="scanway-inline-spinner">
              <Spinner />{ ' ' }
              { __( 'Loading Warehouse Receiving Orders…', 'scanway-for-woocommerce' ) }
            </span>
          ) }

          { warehouseReceivingOrders.status === 'success' &&
            warehouseReceivingOrders.warehouseReceivingOrders.length ===
              0 && (
              <Notice status="warning" isDismissible={ false }>
                { __(
                  'No outstanding warehouse receiving order prints. Receive more orders in the Supplier Purchase Orders app to see them listed here.',
                  'scanway-for-woocommerce'
                ) }
              </Notice>
            ) }

          { warehouseReceivingOrders.status === 'success' &&
            warehouseReceivingOrders.warehouseReceivingOrders.length >
              0 && (
              <table className="scanway-table">
                <tbody>
                  { warehouseReceivingOrders.warehouseReceivingOrders.map(
                    ( order ) => (
                      <WroListItem
                        key={ order.id }
                        order={ order }
                        onRemove={ () => setRemoveWroId( order.id ) }
                      />
                    )
                  ) }
                </tbody>
              </table>
            ) }
        </CardBody>
      </Card>

      { removeWroId && (
        <RemoveWroDialog
          wroId={ removeWroId }
          onClose={ () => setRemoveWroId( null ) }
        />
      ) }
    </ToolPage>
  );
};

export default PrintWros;
