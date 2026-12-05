import { useCallback, useEffect, useState } from '@wordpress/element';
import { useDispatch, useSelector } from 'react-redux';
import {
  Button,
  Notice,
  Spinner,
  TextControl,
  Tooltip,
} from '@wordpress/components';
import {
  Icon,
  cloudUpload,
  download as downloadIcon,
  pencil,
  plus,
  seen,
  trash,
  undo,
} from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

import ToolPage from '../partials/ToolPage';
import ScanField from '../partials/ScanField';
import {
  ToggleGroupControl,
  ToggleGroupControlOption,
} from '../partials/ToggleGroupControl';
import { minus } from '../partials/icons';
import { imageUrl } from '../../utils/imageUrl';
import { downloadCsv, toCsv } from '../../utils/csv';
import {
  addInventory,
  subtractInventory,
  setInventory,
  scanInventory,
  addPlaceholderAction,
  clearActions,
  dismissInventoryScan,
  removeAction,
  setEventsFromSession,
  saveSessionCsv,
} from '../../redux/actions/inventorySessions';

const SESSION_KEY = 'scanwayLiveInventorySession';

const ACTION_TYPES = [
  { value: 'add', label: __( 'Add Inventory', 'scanway-for-woocommerce' ), icon: plus },
  {
    value: 'subtract',
    label: __( 'Subtract Inventory', 'scanway-for-woocommerce' ),
    icon: minus,
  },
  { value: 'set', label: __( 'Set Inventory', 'scanway-for-woocommerce' ), icon: pencil },
  { value: 'scan', label: __( 'View Inventory', 'scanway-for-woocommerce' ), icon: seen },
];

const CSV_HEADER = [
  'Name',
  'Options',
  'SKU',
  'Barcode',
  'Action Type',
  'Action Quantity',
  'Quantity',
  'Updated Quantity',
];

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

const eventCsvRow = ( event ) => [
  event.item?.name || event.barcode || event.error,
  attributeOptions( event.item )
    .map( ( option ) => `${ option.name } -- ${ option.option }` )
    .join( ' | ' ),
  event.item?.sku,
  event.item?.barcode_value,
  event.actionType,
  event.actionQuantity,
  event.stockBefore,
  event.stockAfter ?? event.item?.stock_quantity,
];

const EventRow = ( { event, onRemove } ) => {
  const removeCell = (
    <td>
      <Button
        icon={ trash }
        label={ __( 'Remove row', 'scanway-for-woocommerce' ) }
        isDestructive
        size="small"
        onClick={ onRemove }
      />
    </td>
  );

  if ( event.error ) {
    return (
      <tr className="scanway-item-row scanway-item-row--error">
        <td></td>
        <td colSpan={ 7 }>{ event.error }</td>
        { removeCell }
      </tr>
    );
  }

  if ( event.placeholder ) {
    return (
      <tr className="scanway-item-row">
        <td>
          <Spinner />
        </td>
        <td colSpan={ 7 }>
          { event.actionType }: { event.barcode }
        </td>
        { removeCell }
      </tr>
    );
  }

  const item = event.item || {};

  return (
    <tr className="scanway-item-row">
      <td className="scanway-live-type">
        { event.actionType === 'scan' ? __( 'View', 'scanway-for-woocommerce' ) : event.actionType }
      </td>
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
      <td>
        { item.manage_stock
          ? event.stockBefore ?? item.stock_quantity
          : '—' }
      </td>
      <td>
        <strong>
          { item.manage_stock
            ? event.stockAfter ?? item.stock_quantity
            : '—' }
        </strong>
      </td>
      { removeCell }
    </tr>
  );
};

const LiveModify = () => {
  const dispatch = useDispatch();
  const { events, fetchingList, isSaving } = useSelector(
    ( state ) => state.inventorySessions
  );

  const [ actionType, setActionType ] = useState( 'scan' );
  const [ actionQuantity, setActionQuantity ] = useState( '' );
  const [ scanTerm, setScanTerm ] = useState( '' );
  const [ scanFocused, setScanFocused ] = useState( false );

  useEffect( () => {
    const loadedSession = JSON.parse( localStorage.getItem( SESSION_KEY ) );
    if ( loadedSession ) {
      dispatch( setEventsFromSession( loadedSession ) );
    }
  }, [ dispatch ] );

  const submitAction = useCallback( () => {
    const actionId = events.length;
    if ( ! actionQuantity && actionType !== 'scan' ) {
      dispatch( dismissInventoryScan( actionId ) );
      return;
    }

    if ( actionQuantity && actionType === 'add' ) {
      dispatch( addInventory( scanTerm, actionId, actionQuantity ) );
    }
    if ( actionQuantity && actionType === 'subtract' ) {
      dispatch( subtractInventory( scanTerm, actionId, actionQuantity ) );
    }
    if ( actionQuantity && actionType === 'set' ) {
      dispatch( setInventory( scanTerm, actionId, actionQuantity ) );
    }
    if ( actionType === 'scan' ) {
      dispatch( scanInventory( scanTerm, actionId ) );
    }
  }, [ actionQuantity, actionType, scanTerm, events.length, dispatch ] );

  useEffect( () => {
    const timeoutId = setTimeout( () => {
      if ( scanTerm !== '' ) {
        dispatch( addPlaceholderAction( scanTerm, actionType ) );
        submitAction();
        setScanTerm( '' );
      }
    }, 500 );
    return () => clearTimeout( timeoutId );
    // The placeholder + POST pair must fire once per completed scan;
    // submitAction captures the current quantity/type at scan time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ scanTerm ] );

  const visibleEvents = events.filter( ( event ) => ! event.removed );

  const sessionRows = () => [
    CSV_HEADER,
    ...[ ...visibleEvents ]
      .reverse()
      .filter( ( event ) => ! event.placeholder )
      .map( eventCsvRow ),
  ];

  const downloadActions = () =>
    downloadCsv( 'live-inventory-session.csv', sessionRows() );

  const saveAndClearSession = () => {
    dispatch( saveSessionCsv( toCsv( sessionRows() ) ) );
    dispatch( clearActions() );
  };

  const scanDisabled = isSaving;

  return (
    <ToolPage
      title={ __( 'Live Inventory', 'scanway-for-woocommerce' ) }
      description={ __(
        'Select an action, then scan barcodes to view or change inventory immediately. Changes apply as soon as each scan is sent.',
        'scanway-for-woocommerce'
      ) }
      helpLink="inventory-management/live-inventory-modification-4/"
    >
      <div className="scanway-settings-card">
        <div className="scanway-field-stack">
          <ToggleGroupControl
            isBlock
            label={ __( 'Action Type', 'scanway-for-woocommerce' ) }
            value={ actionType }
            onChange={ setActionType }
            __nextHasNoMarginBottom
          >
            { ACTION_TYPES.map( ( type ) => (
              <ToggleGroupControlOption
                key={ type.value }
                value={ type.value }
                aria-label={ type.label }
                label={
                  <>
                    <Icon
                      className="scanway-toggle-icon"
                      icon={ type.icon }
                      size={ 18 }
                    />
                    { type.label }
                  </>
                }
              />
            ) ) }
          </ToggleGroupControl>

          <TextControl
            label={
              actionType === 'add' || actionType === 'subtract'
                ? __( 'Change by amount', 'scanway-for-woocommerce' )
                : __( 'Set Quantity', 'scanway-for-woocommerce' )
            }
            value={ actionQuantity }
            onChange={ ( value ) =>
              setActionQuantity( value.replace( /\D/g, '' ) )
            }
            disabled={ actionType === 'scan' }
            type="number"
          />

          <ScanField
            label={ __( 'Scan Barcode (SKU, UPC, EAN)', 'scanway-for-woocommerce' ) }
            value={ scanTerm }
            onChange={ setScanTerm }
            focused={ scanFocused }
            disabled={ scanDisabled }
            onFocus={ () => setScanFocused( true ) }
            onBlur={ () => setScanFocused( false ) }
          />
        </div>
      </div>

      <div className="scanway-settings-card">
        <div className="scanway-field-stack">
          <div className="scanway-row-actions">
            <Button
              variant="primary"
              icon={ cloudUpload }
              onClick={ saveAndClearSession }
              disabled={ visibleEvents.length === 0 || isSaving }
              isBusy={ isSaving }
            >
              { __( 'Save and Clear Session', 'scanway-for-woocommerce' ) }
            </Button>
            <Button
              variant="secondary"
              icon={ downloadIcon }
              onClick={ downloadActions }
              disabled={ visibleEvents.length === 0 }
            >
              { __( 'Download Session Information', 'scanway-for-woocommerce' ) }
            </Button>
            <Button
              variant="secondary"
              icon={ undo }
              onClick={ () => dispatch( clearActions() ) }
              disabled={ visibleEvents.length === 0 }
            >
              { __( 'Clear Session', 'scanway-for-woocommerce' ) }
            </Button>
          </div>

          { visibleEvents.length === 0 && (
            <Notice status="info" isDismissible={ false }>
              { __(
                'Scanned items and changes will appear here.',
                'scanway-for-woocommerce'
              ) }
            </Notice>
          ) }

          { visibleEvents.length > 0 && (
            <table className="scanway-table">
              <thead>
                <tr>
                  <th>{ __( 'Type', 'scanway-for-woocommerce' ) }</th>
                  <th>{ __( 'Image', 'scanway-for-woocommerce' ) }</th>
                  <th>{ __( 'Name', 'scanway-for-woocommerce' ) }</th>
                  <th>{ __( 'SKU', 'scanway-for-woocommerce' ) }</th>
                  <th>{ __( 'Barcode', 'scanway-for-woocommerce' ) }</th>
                  <th>{ __( 'Options', 'scanway-for-woocommerce' ) }</th>
                  <th>{ __( 'Before', 'scanway-for-woocommerce' ) }</th>
                  <th>{ __( 'Quantity', 'scanway-for-woocommerce' ) }</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                { [ ...visibleEvents ].reverse().map( ( event ) => (
                  <EventRow
                    key={ event.actionId }
                    onRemove={ () =>
                      dispatch( removeAction( event.actionId ) )
                    }
                    event={ {
                      ...event,
                      placeholder:
                        event.placeholder &&
                        fetchingList.includes( event.actionId ),
                    } }
                  />
                ) ) }
              </tbody>
            </table>
          ) }
        </div>
      </div>
    </ToolPage>
  );
};

export default LiveModify;
