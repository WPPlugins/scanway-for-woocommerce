import { useEffect, useState } from '@wordpress/element';
import { useDispatch, useSelector } from 'react-redux';
import {
  Button,
  Notice,
  Spinner,
  TextareaControl,
  TextControl,
  Tooltip,
} from '@wordpress/components';
import { cloudUpload, trash, undo } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

import ToolPage from '../partials/ToolPage';
import ScanField from '../partials/ScanField';
import SubmittedMessage from './SubmittedMessage';
import { imageUrl } from '../../utils/imageUrl';
import {
  addBulkPlaceholderAction,
  clearBulkActions,
  publishBulkActions,
  removeBulkAction,
  scanBulkItem,
} from '../../redux/actions/bulkInventorySessions';

const TOOL_COPY = {
  add: {
    title: __( 'Add Inventory', 'scanway-for-woocommerce' ),
    quantityLabel: __( 'Quantity to Add', 'scanway-for-woocommerce' ),
    description: __(
      'Scan barcodes to build a list, enter the amount to add for each item, then submit all changes at once.',
      'scanway-for-woocommerce'
    ),
  },
  subtract: {
    title: __( 'Reduce Inventory', 'scanway-for-woocommerce' ),
    quantityLabel: __( 'Quantity to Remove', 'scanway-for-woocommerce' ),
    description: __(
      'Scan barcodes to build a list, enter the amount to remove for each item, then submit all changes at once.',
      'scanway-for-woocommerce'
    ),
  },
  set: {
    title: __( 'Update Inventory', 'scanway-for-woocommerce' ),
    quantityLabel: __( 'New Quantity', 'scanway-for-woocommerce' ),
    description: __(
      'Scan barcodes to build a list, enter the new quantity for each item, then submit all changes at once.',
      'scanway-for-woocommerce'
    ),
  },
};

const attributeOptions = ( item ) =>
  ( item?.attributes || [] )
    .map( ( attribute ) => ( {
      name: attribute.name,
      option:
        attribute.option !== undefined && attribute.option !== null
          ? attribute.option
          : ( attribute.options || [] ).join( ', ' ),
    } ) )
    .filter( ( attribute ) => attribute.option );

const BulkModify = ( { actionType } ) => {
  const dispatch = useDispatch();
  const { events, fetchingList, status, errors } = useSelector(
    ( state ) => state.bulkInventorySessions
  );

  const copy = TOOL_COPY[ actionType ];

  const [ submitted, setSubmitted ] = useState( false );
  const [ scanTerm, setScanTerm ] = useState( '' );
  const [ scanFocused, setScanFocused ] = useState( false );
  const [ changeNotes, setChangeNotes ] = useState( '' );
  const [ changeValues, setChangeValues ] = useState( {} );

  useEffect( () => {
    dispatch( clearBulkActions() );
  }, [ dispatch ] );

  useEffect( () => {
    const timeoutId = setTimeout( () => {
      if ( scanTerm !== '' ) {
        const alreadyScanned = events.some(
          ( event ) =>
            event.barcode === scanTerm ||
            event.item?.sku === scanTerm ||
            event.item?.barcode_value === scanTerm
        );
        if ( ! alreadyScanned ) {
          dispatch( addBulkPlaceholderAction( scanTerm ) );
          dispatch( scanBulkItem( scanTerm, events.length ) );
        }
        setScanTerm( '' );
      }
    }, 500 );
    return () => clearTimeout( timeoutId );
    // One placeholder + scan per completed barcode; rescans of a value
    // already in the list are ignored.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ scanTerm ] );

  const visibleEvents = events.filter(
    ( event ) => ! event.duplicate && ! event.removed
  );

  const publishSession = () => {
    const actions = events
      .filter( ( event ) => event.item && ! event.error )
      .map( ( event ) => ( {
        id: event.item.id,
        parent_id: event.item.parent,
        type: event.item.woo_type || event.item.type,
        name: event.item.name,
        sku: event.item.sku,
        barcode_value: event.item.barcode_value,
        modifyCount: changeValues[ event.item.id ] || '0',
      } ) );

    dispatch( publishBulkActions( actionType, actions, changeNotes ) );
    setSubmitted( true );
  };

  const removeCell = ( event ) => (
    <td>
      <Button
        icon={ trash }
        label={ __( 'Remove item', 'scanway-for-woocommerce' ) }
        isDestructive
        size="small"
        onClick={ () => dispatch( removeBulkAction( event.actionId ) ) }
        disabled={ submitted }
      />
    </td>
  );

  const eventRow = ( event ) => {
    if ( event.error ) {
      return (
        <tr className="scanway-item-row scanway-item-row--error" key={ event.actionId }>
          <td colSpan={ 7 }>{ event.error }</td>
          { removeCell( event ) }
        </tr>
      );
    }

    if ( event.placeholder || fetchingList.includes( event.actionId ) ) {
      return (
        <tr className="scanway-item-row" key={ event.actionId }>
          <td>
            <Spinner />
          </td>
          <td colSpan={ 6 }>
            { __( 'Scanned value:', 'scanway-for-woocommerce' ) } { event.barcode }
          </td>
          { removeCell( event ) }
        </tr>
      );
    }

    const item = event.item || {};

    return (
      <tr className="scanway-item-row" key={ event.actionId }>
        <td>
          { item.image_url && (
            <img
              src={ imageUrl( item.image_url ) }
              alt={ item.name }
              className="scanway-thumb"
            />
          ) }
        </td>
        <td>
          <strong>{ item.name }</strong>
        </td>
        <td>{ item.sku }</td>
        <td>{ item.barcode_value }</td>
        <td>
          { attributeOptions( item ).map( ( option ) => (
            <span className="scanway-option-badge" key={ option.name }>
              { option.name }: { option.option }
            </span>
          ) ) }
        </td>
        <td>{ item.manage_stock ? item.stock_quantity : '—' }</td>
        <td>
          { item.manage_stock ? (
            <TextControl
              value={ changeValues[ item.id ] || '' }
              onChange={ ( value ) =>
                setChangeValues( {
                  ...changeValues,
                  [ item.id ]: value.replace( /\D/g, '' ),
                } )
              }
              placeholder={ copy.quantityLabel }
              disabled={ submitted }
              type="number"
            />
          ) : (
            <Tooltip
              text={ __(
                'Stock management is not enabled for this item - it will be skipped.',
                'scanway-for-woocommerce'
              ) }
            >
              <span className="scanway-missing-badge">
                { __( 'Not managed', 'scanway-for-woocommerce' ) }
              </span>
            </Tooltip>
          ) }
        </td>
        { removeCell( event ) }
      </tr>
    );
  };

  return (
    <ToolPage
      title={ copy.title }
      description={ copy.description }
      helpLink="inventory-management/batch-inventory-changes-add-update-and-reduce/"
    >
      <div className="scanway-settings-card">
        <ScanField
          label={ __( 'Scan Barcode (SKU, UPC, EAN)', 'scanway-for-woocommerce' ) }
          value={ scanTerm }
          onChange={ setScanTerm }
          focused={ scanFocused }
          disabled={ submitted }
          onFocus={ () => setScanFocused( true ) }
          onBlur={ () => setScanFocused( false ) }
        />
      </div>

      <div className="scanway-settings-card">
        <div className="scanway-field-stack">
          <TextareaControl
            label={ __( 'Notes', 'scanway-for-woocommerce' ) }
            value={ changeNotes }
            onChange={ setChangeNotes }
            rows={ 3 }
            disabled={ submitted }
          />

          { submitted && status === 'success' && <SubmittedMessage /> }
          { submitted && status === 'error' && (
            <Notice status="error" isDismissible={ false }>
              { errors || __( 'Batch submission failed.', 'scanway-for-woocommerce' ) }
            </Notice>
          ) }
        </div>
      </div>

      { visibleEvents.length > 0 && (
        <div className="scanway-settings-card">
          <table className="scanway-table">
            <thead>
              <tr>
                <th>{ __( 'Image', 'scanway-for-woocommerce' ) }</th>
                <th>{ __( 'Name', 'scanway-for-woocommerce' ) }</th>
                <th>{ __( 'SKU', 'scanway-for-woocommerce' ) }</th>
                <th>{ __( 'Barcode', 'scanway-for-woocommerce' ) }</th>
                <th>{ __( 'Options', 'scanway-for-woocommerce' ) }</th>
                <th>{ __( 'Current', 'scanway-for-woocommerce' ) }</th>
                <th>{ copy.quantityLabel }</th>
                <th />
              </tr>
            </thead>
            <tbody>
              { [ ...visibleEvents ].reverse().map( eventRow ) }
            </tbody>
          </table>
        </div>
      ) }

      <div className="scanway-row-actions">
        <Button
          variant="primary"
          icon={ cloudUpload }
          onClick={ publishSession }
          disabled={ submitted || visibleEvents.length === 0 }
          isBusy={ submitted && status === 'requesting' }
        >
          { __( 'Submit Changes', 'scanway-for-woocommerce' ) }
        </Button>
        <Button
          variant="secondary"
          icon={ undo }
          onClick={ () => dispatch( clearBulkActions() ) }
          disabled={ submitted }
        >
          { __( 'Clear Session', 'scanway-for-woocommerce' ) }
        </Button>
      </div>
    </ToolPage>
  );
};

export default BulkModify;
