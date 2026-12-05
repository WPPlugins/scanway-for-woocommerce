import { useDispatch, useSelector } from 'react-redux';
import { Button, Notice, Spinner, Tooltip } from '@wordpress/components';
import { Icon, check, external, info, plus, receipt } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

import { formatPrice } from '../../utils/currency';
import { updateOrderStatus } from '../../redux/actions/orderSessions';

const settings = window.scanwaySettings || {};

const STATUS_LABELS = {
  pending: __( 'Pending payment', 'scanway-for-woocommerce' ),
  processing: __( 'Processing', 'scanway-for-woocommerce' ),
  'on-hold': __( 'On hold', 'scanway-for-woocommerce' ),
  completed: __( 'Completed', 'scanway-for-woocommerce' ),
  cancelled: __( 'Cancelled', 'scanway-for-woocommerce' ),
  refunded: __( 'Refunded', 'scanway-for-woocommerce' ),
  failed: __( 'Failed', 'scanway-for-woocommerce' ),
};

const SubmittedMessage = ( { resetSession } ) => {
  const dispatch = useDispatch();
  const { orderId, order, statusUpdating, statusUpdateError } = useSelector(
    ( state ) => state.orderSessions
  );

  if ( ! orderId || ! order ) {
    return <Spinner />;
  }

  const orderStatus = STATUS_LABELS[ order.status ] || order.status;
  const receiptUrl = `${ settings.storeUrl }/checkout/order-received/${ orderId }/?key=${ order.order_key }`;
  const editUrl = `${ settings.orderEditUrl }${ orderId }`;

  const subtotal = ( order.line_items || [] ).reduce(
    ( sum, lineItem ) => sum + ( parseFloat( lineItem.subtotal ) || 0 ),
    0
  );

  return (
    <div className="scanway-settings-card">
      <h3>{ __( 'Order Actions', 'scanway-for-woocommerce' ) }</h3>

      <div className="scanway-row-actions">
        <a href={ editUrl } target="_blank" rel="noreferrer">
          <Button variant="secondary" icon={ external }>
            { __( 'View Order in WooCommerce', 'scanway-for-woocommerce' ) }
          </Button>
        </a>
        <a href={ receiptUrl } target="_blank" rel="noreferrer">
          <Button variant="secondary" icon={ receipt }>
            { __( 'View Order Receipt', 'scanway-for-woocommerce' ) }
          </Button>
        </a>
      </div>

      <p>
        <strong>{ __( 'Status', 'scanway-for-woocommerce' ) }:</strong> { orderStatus }
      </p>

      { order.status !== 'completed' && (
        <div className="scanway-row-actions">
          <Button
            variant="secondary"
            icon={ check }
            onClick={ () =>
              dispatch( updateOrderStatus( orderId, 'completed' ) )
            }
            disabled={ statusUpdating }
            isBusy={ statusUpdating }
          >
            { __( 'Mark as Completed', 'scanway-for-woocommerce' ) }
          </Button>
        </div>
      ) }

      { statusUpdateError && (
        <Notice status="error" isDismissible={ false }>
          { statusUpdateError }
        </Notice>
      ) }

      <h3>{ __( 'Totals', 'scanway-for-woocommerce' ) }</h3>
      <table className="scanway-table">
        <tbody>
          <tr>
            <td>{ __( 'Subtotal', 'scanway-for-woocommerce' ) }</td>
            <td>{ formatPrice( subtotal ) }</td>
          </tr>
          <tr className="scanway-total-row--muted">
            <td>
              <Tooltip
                text={ __(
                  'Orders are generated with no shipments. Modify the order in WooCommerce to add shipment information if it is supposed to be a shipped order.',
                  'scanway-for-woocommerce'
                ) }
              >
                <span className="scanway-label-with-icon">
                  { __( 'Shipping', 'scanway-for-woocommerce' ) }
                  <Icon icon={ info } size={ 16 } />
                </span>
              </Tooltip>
            </td>
            <td>{ formatPrice( order.shipping_total ) }</td>
          </tr>
          <tr>
            <td>{ __( 'Tax', 'scanway-for-woocommerce' ) }</td>
            <td>{ formatPrice( order.total_tax ) }</td>
          </tr>
          <tr>
            <td>
              <strong>{ __( 'Grand Total', 'scanway-for-woocommerce' ) }</strong>
            </td>
            <td>{ formatPrice( order.total ) }</td>
          </tr>
        </tbody>
      </table>

      <div className="scanway-row-actions">
        <Button variant="primary" icon={ plus } onClick={ resetSession }>
          { __( 'New Order', 'scanway-for-woocommerce' ) }
        </Button>
      </div>
    </div>
  );
};

export default SubmittedMessage;
