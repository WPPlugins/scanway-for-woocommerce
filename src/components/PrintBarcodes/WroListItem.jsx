import { Link } from 'react-router-dom';
import { Button } from '@wordpress/components';
import { trash } from '@wordpress/icons';
import { __, sprintf } from '@wordpress/i18n';

import { printer } from '../partials/icons';

// One warehouse receiving order in the print list: the invoice it was
// received against, when, where, and the received lines.
const WroListItem = ( { order, onRemove } ) => {
  const purchaseOrder = order.purchase_order || {};

  return (
    <tr className="scanway-item-row">
      <td>
        <h4>
          { sprintf(
            /* translators: %s: purchase order invoice number or id. */
            __( 'Invoice: %s', 'scanway-for-woocommerce' ),
            purchaseOrder.invoice_number || purchaseOrder.id || '—'
          ) }
        </h4>
        <span className="scanway-subdued">
          <strong>{ __( 'Received', 'scanway-for-woocommerce' ) }</strong>:{ ' ' }
          { order.received_at }
          <br />
          <strong>{ __( 'Location', 'scanway-for-woocommerce' ) }</strong>:{ ' ' }
          { purchaseOrder.ship_to_address?.label || '—' }
        </span>
      </td>
      <td>
        { ( order.warehouse_receiving_order_lines || [] ).map(
          ( line, index ) => (
            <p key={ index }>
              { line.purchase_order_line?.source_name }{ ' ' }
              <small>x { line.count }</small>
            </p>
          )
        ) }
      </td>
      <td className="scanway-row-actions">
        <Link to={ `/print_wro/${ encodeURIComponent( order.id ) }` }>
          <Button variant="primary" icon={ printer }>
            { __( 'View and Print', 'scanway-for-woocommerce' ) }
          </Button>
        </Link>{ ' ' }
        <Button
          variant="secondary"
          isDestructive
          icon={ trash }
          onClick={ onRemove }
        >
          { __( 'Remove', 'scanway-for-woocommerce' ) }
        </Button>
      </td>
    </tr>
  );
};

export default WroListItem;
