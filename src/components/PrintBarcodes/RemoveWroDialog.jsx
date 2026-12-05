import { useDispatch } from 'react-redux';
import { Button, Modal } from '@wordpress/components';
import { close, trash } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

import { removeWarehouseReceivingOrder } from '../../redux/actions/warehouseReceivingOrders';

const RemoveWroDialog = ( { wroId, onClose } ) => {
  const dispatch = useDispatch();

  const confirmRemoval = () => {
    dispatch( removeWarehouseReceivingOrder( wroId ) );
    onClose();
  };

  return (
    <Modal
      title={ __( 'Remove Warehouse Receiving Order Print', 'scanway-for-woocommerce' ) }
      onRequestClose={ onClose }
    >
      <p>
        { __(
          'Confirm removal of this warehouse receiving order print.',
          'scanway-for-woocommerce'
        ) }
      </p>
      <div className="scanway-modal-actions">
        <Button variant="secondary" icon={ close } onClick={ onClose }>
          { __( 'Cancel', 'scanway-for-woocommerce' ) }
        </Button>
        <Button variant="primary" icon={ trash } onClick={ confirmRemoval }>
          { __( 'Remove Print', 'scanway-for-woocommerce' ) }
        </Button>
      </div>
    </Modal>
  );
};

export default RemoveWroDialog;
