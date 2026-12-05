import { useEffect, useState } from '@wordpress/element';
import { useDispatch, useSelector } from 'react-redux';
import {
  Button,
  Modal,
  Notice,
  RadioControl,
  SelectControl,
  TextControl,
  ToggleControl,
} from '@wordpress/components';
import { close } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

import { printer } from '../partials/icons';
import { warehouseLabelPrint } from '../../redux/actions/warehouseAreas';

const PrintOptionsModal = ( { areas, onClose } ) => {
  const dispatch = useDispatch();
  const downloadUrl = useSelector(
    ( state ) => state.warehouseAreas.downloadUrl
  );
  const isPrinting = useSelector(
    ( state ) => state.warehouseAreas.isPrinting
  );

  const [ labelWidth, setLabelWidth ] = useState( '4' );
  const [ labelLength, setLabelLength ] = useState( '2' );
  const [ unit, setUnit ] = useState( 'in' );
  const [ codeType, setCodeType ] = useState( 'qr' );
  const [ stacking, setStacking ] = useState( 'horizontal' );
  const [ reversibleAisle, setReversibleAisle ] = useState( false );
  const [ submitted, setSubmitted ] = useState( false );

  useEffect( () => {
    if ( downloadUrl && submitted ) {
      const win = window.open( downloadUrl, '_blank' );
      if ( win ) {
        win.focus();
      }
      setSubmitted( false );
      onClose();
    }
  }, [ downloadUrl, submitted, onClose ] );

  const dimensionsValid =
    parseFloat( labelWidth ) > 0 && parseFloat( labelLength ) > 0;

  const confirmPrint = () => {
    setSubmitted( true );

    dispatch(
      warehouseLabelPrint( {
        areas,
        label_width: parseFloat( labelWidth ),
        label_length: parseFloat( labelLength ),
        unit,
        code_type: codeType,
        stacking,
        reversible_aisle: reversibleAisle,
      } )
    );
  };

  return (
    <Modal
      title={ __( 'Print Warehouse Design Labels', 'scanway-for-woocommerce' ) }
      onRequestClose={ onClose }
    >
      <Notice status="info" isDismissible={ false }>
        { __(
          'This feature only supports label printing for thermal printer rolls.',
          'scanway-for-woocommerce'
        ) }
      </Notice>

      <h3>{ __( 'Label Dimensions', 'scanway-for-woocommerce' ) }</h3>
      <TextControl
        label={ __( 'Width', 'scanway-for-woocommerce' ) }
        type="number"
        min="0"
        step="any"
        value={ labelWidth }
        onChange={ setLabelWidth }
      />
      <TextControl
        label={ __( 'Length', 'scanway-for-woocommerce' ) }
        type="number"
        min="0"
        step="any"
        value={ labelLength }
        onChange={ setLabelLength }
      />
      <SelectControl
        label={ __( 'Unit', 'scanway-for-woocommerce' ) }
        onChange={ setUnit }
        options={ [
          { label: __( 'Inches', 'scanway-for-woocommerce' ), value: 'in' },
          { label: __( 'Millimeters', 'scanway-for-woocommerce' ), value: 'mm' },
        ] }
        value={ unit }
      />

      <h3>{ __( 'Code Type', 'scanway-for-woocommerce' ) }</h3>
      <RadioControl
        selected={ codeType }
        onChange={ ( value ) => {
          setCodeType( value );
          if ( value === 'code128' ) {
            setStacking( 'vertical' );
          }
        } }
        options={ [
          { label: __( 'QR Code', 'scanway-for-woocommerce' ), value: 'qr' },
          { label: __( 'Code 128 Barcode', 'scanway-for-woocommerce' ), value: 'code128' },
        ] }
      />

      <h3>{ __( 'Stacking', 'scanway-for-woocommerce' ) }</h3>
      <RadioControl
        selected={ stacking }
        onChange={ setStacking }
        options={ [
          {
            label: __(
              'Horizontal (code on the left, text on the right)',
              'scanway-for-woocommerce'
            ),
            value: 'horizontal',
            disabled: codeType === 'code128',
          },
          {
            label: __( 'Vertical (code on top, text below)', 'scanway-for-woocommerce' ),
            value: 'vertical',
          },
        ] }
      />
      { codeType === 'code128' && (
        <p className="scanway-subdued">
          { __( 'Horizontal stacking is only available for QR codes.', 'scanway-for-woocommerce' ) }
        </p>
      ) }

      <ToggleControl
        label={ __( 'Reversible Aisle', 'scanway-for-woocommerce' ) }
        help={ __(
          'Print two labels per area - one for each sorting direction.',
          'scanway-for-woocommerce'
        ) }
        checked={ reversibleAisle }
        onChange={ setReversibleAisle }
      />

      <div className="scanway-modal-actions">
        <Button variant="secondary" icon={ close } onClick={ onClose }>
          { __( 'Cancel', 'scanway-for-woocommerce' ) }
        </Button>
        <Button
          variant="primary"
          icon={ printer }
          isBusy={ isPrinting }
          disabled={ ! dimensionsValid || isPrinting }
          onClick={ confirmPrint }
        >
          { __( 'Print Labels', 'scanway-for-woocommerce' ) }
        </Button>
      </div>
    </Modal>
  );
};

export default PrintOptionsModal;
