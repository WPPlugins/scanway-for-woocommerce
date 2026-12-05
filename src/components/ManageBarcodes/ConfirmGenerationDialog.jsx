import { useDispatch, useSelector } from 'react-redux';
import { Button, Modal, Notice } from '@wordpress/components';
import { close, tag } from '@wordpress/icons';
import { __, sprintf } from '@wordpress/i18n';

import { generateBarcodes } from '../../redux/actions/barcodes';

const ConfirmGenerationDialog = ( { items, missingCount, onClose } ) => {
  const dispatch = useDispatch();
  const barcodes = useSelector( ( state ) => state.barcodes );

  const generate = () => {
    if ( barcodes.status !== 'requesting' ) {
      dispatch( generateBarcodes( items ) );
    }
    onClose();
  };

  return (
    <Modal
      title={ __( 'Generate Barcode Images', 'scanway-for-woocommerce' ) }
      onRequestClose={ onClose }
    >
      <Notice status="warning" isDismissible={ false }>
        { __(
          'Generate barcode images for the selected products and variations. Existing barcode images will be replaced. This action cannot be undone.',
          'scanway-for-woocommerce'
        ) }
      </Notice>
      { missingCount > 0 && (
        <p>
          { sprintf(
            /* translators: %d: number of selected items missing a barcode value. */
            __(
              '%d selected item(s) have no barcode value and will be skipped.',
              'scanway-for-woocommerce'
            ),
            missingCount
          ) }
        </p>
      ) }
      <div className="scanway-modal-actions">
        <Button variant="secondary" icon={ close } onClick={ onClose }>
          { __( 'Cancel', 'scanway-for-woocommerce' ) }
        </Button>
        <Button variant="primary" icon={ tag } onClick={ generate }>
          { __( 'Generate Barcode Images', 'scanway-for-woocommerce' ) }
        </Button>
      </div>
    </Modal>
  );
};

export default ConfirmGenerationDialog;
