import { useState } from '@wordpress/element';
import { Button, Modal, TextControl } from '@wordpress/components';
import { check, close } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

const ModifyCountDialog = ( { item, count, onClose, onConfirm } ) => {
  const [ replace, setReplace ] = useState( String( count ) );

  const parsed = parseInt( replace, 10 );

  return (
    <Modal
      title={ __( 'Update Quantity', 'scanway-for-woocommerce' ) }
      onRequestClose={ onClose }
    >
      <p>
        <strong>{ item.name }</strong>
      </p>
      <ul>
        { ( item.attributes || [] )
          .map( ( attribute ) => ( {
            name: attribute.name,
            option:
              attribute.option !== undefined && attribute.option !== null
                ? attribute.option
                : ( attribute.options || [] ).join( ', ' ),
          } ) )
          .filter( ( attribute ) => attribute.option )
          .map( ( attribute ) => (
            <li key={ attribute.name }>
              <strong>{ attribute.name }</strong>: { attribute.option }
            </li>
          ) ) }
      </ul>
      <p>
        <strong>{ __( 'Inventory', 'scanway-for-woocommerce' ) }</strong>:{ ' ' }
        { item.manage_stock ? item.stock_quantity : '—' }
      </p>
      <TextControl
        label={ __( 'Updated Print Quantity', 'scanway-for-woocommerce' ) }
        type="number"
        min="0"
        value={ replace }
        onChange={ ( value ) =>
          setReplace( String( value ).replace( /\D/g, '' ) )
        }
        onFocus={ ( event ) => event.target.select() }
      />
      <div className="scanway-modal-actions">
        <Button variant="secondary" icon={ close } onClick={ onClose }>
          { __( 'Cancel', 'scanway-for-woocommerce' ) }
        </Button>
        <Button
          variant="primary"
          icon={ check }
          disabled={ Number.isNaN( parsed ) }
          onClick={ () => onConfirm( parsed ) }
        >
          { __( 'Update Quantity', 'scanway-for-woocommerce' ) }
        </Button>
      </div>
    </Modal>
  );
};

export default ModifyCountDialog;
