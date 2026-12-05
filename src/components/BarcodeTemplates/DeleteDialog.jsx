import { Button, Modal } from '@wordpress/components';
import { close, trash } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

const DeleteDialog = ( { onCancel, onDelete } ) => {
  return (
    <Modal
      title={ __( 'Delete Template', 'scanway-for-woocommerce' ) }
      onRequestClose={ onCancel }
    >
      <p>
        { __( 'Are you sure you want to delete this template?', 'scanway-for-woocommerce' ) }
      </p>
      <div className="scanway-modal-actions">
        <Button variant="tertiary" icon={ close } onClick={ onCancel }>
          { __( 'Cancel', 'scanway-for-woocommerce' ) }
        </Button>
        <Button
          variant="primary"
          isDestructive
          icon={ trash }
          onClick={ onDelete }
        >
          { __( 'Delete Template', 'scanway-for-woocommerce' ) }
        </Button>
      </div>
    </Modal>
  );
};

export default DeleteDialog;
