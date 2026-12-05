import { useEffect, useRef, useState } from '@wordpress/element';
import { useDispatch, useSelector } from 'react-redux';
import {
  Button,
  Notice,
  Spinner,
  TextControl,
} from '@wordpress/components';
import { cart, trash, undo } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

import ToolPage from '../partials/ToolPage';
import ScanField from '../partials/ScanField';
import SubmittedMessage from './SubmittedMessage';
import { imageUrl } from '../../utils/imageUrl';
import { formatPrice } from '../../utils/currency';
import { scanInventory } from '../../redux/actions/inventorySessions';
import {
  addLineItem,
  clearOrderSession,
  deleteLineItem,
  publishNewOrder,
} from '../../redux/actions/orderSessions';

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

const OrderCreation = () => {
  const dispatch = useDispatch();
  const { lineItems, isFetching, status, error } = useSelector(
    ( state ) => state.orderSessions
  );

  const [ submitted, setSubmitted ] = useState( false );
  const [ scanTerm, setScanTerm ] = useState( '' );
  const [ scanFocused, setScanFocused ] = useState( false );
  const [ quantities, setQuantities ] = useState( {} );

  useEffect( () => {
    dispatch( clearOrderSession() );
    setSubmitted( false );
  }, [ dispatch ] );

  useEffect( () => {
    const timeoutId = setTimeout( () => {
      if ( scanTerm !== '' ) {
        const matchingLine = lineItems.find(
          ( lineItem ) =>
            lineItem.item &&
            ( lineItem.item.barcode_value === scanTerm ||
              lineItem.item.sku === scanTerm ||
              lineItem.item.global_unique_id === scanTerm )
        );
        const pendingScan = lineItems.find(
          ( lineItem ) =>
            ! lineItem.item &&
            ! lineItem.error &&
            lineItem.barcode === scanTerm
        );

        if ( matchingLine ) {
          setQuantities( ( current ) => ( {
            ...current,
            [ matchingLine.actionId ]:
              ( current[ matchingLine.actionId ] || 1 ) + 1,
          } ) );
        } else if ( ! pendingScan ) {
          const actionId = lineItems.length;
          dispatch( addLineItem( scanTerm, actionId ) );
          dispatch( scanInventory( scanTerm, actionId ) );
        }

        setScanTerm( '' );
      }
    }, 500 );
    return () => clearTimeout( timeoutId );
    // One scan action per completed barcode; duplicates increment the
    // existing row's quantity rather than adding a second line. A
    // barcode still resolving is swallowed - if it lands on an item
    // already listed, the duplicate handling below bumps it instead.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ scanTerm ] );

  // Resolved rows start at quantity 1.
  useEffect( () => {
    setQuantities( ( current ) => {
      const next = { ...current };
      lineItems.forEach( ( lineItem ) => {
        if ( lineItem.item && ! next[ lineItem.actionId ] ) {
          next[ lineItem.actionId ] = 1;
        }
      } );
      return next;
    } );
  }, [ lineItems ] );

  // A scan that resolved to an item already listed is flagged
  // duplicate by the reducer - bump the surviving row's quantity once
  // per such event.
  const countedDuplicates = useRef( new Set() );

  useEffect( () => {
    if ( lineItems.length === 0 ) {
      countedDuplicates.current.clear();
      return;
    }
    lineItems.forEach( ( lineItem ) => {
      if (
        lineItem.duplicateOf !== undefined &&
        ! countedDuplicates.current.has( lineItem.actionId )
      ) {
        countedDuplicates.current.add( lineItem.actionId );
        const target = lineItem.duplicateOf;
        setQuantities( ( current ) => ( {
          ...current,
          [ target ]: ( current[ target ] || 1 ) + 1,
        } ) );
      }
    } );
  }, [ lineItems ] );

  const visibleLineItems = lineItems.filter(
    ( lineItem ) => ! lineItem.duplicate && ! lineItem.removed
  );

  const totalItems = Object.values( quantities ).reduce(
    ( sum, value ) => sum + ( parseInt( value, 10 ) || 0 ),
    0
  );

  const subtotal = visibleLineItems.reduce( ( sum, lineItem ) => {
    if ( ! lineItem.item ) {
      return sum;
    }
    const quantity = parseInt( quantities[ lineItem.actionId ], 10 ) || 0;
    return sum + ( parseFloat( lineItem.item.price ) || 0 ) * quantity;
  }, 0 );

  const removeItem = ( actionId ) => {
    setQuantities( ( current ) => {
      const next = { ...current };
      delete next[ actionId ];
      return next;
    } );
    dispatch( deleteLineItem( actionId ) );
  };

  const resetSession = () => {
    setSubmitted( false );
    setQuantities( {} );
    dispatch( clearOrderSession() );
  };

  const publishSession = () => {
    const counts = lineItems
      .filter( ( lineItem ) => lineItem.item && ! lineItem.error )
      .map( ( lineItem ) => {
        const item = lineItem.item;
        const isVariation = item.type === 'variation' || item.woo_type === 'variation';
        return {
          product_id: isVariation ? item.parent : item.id,
          variation_id: isVariation ? item.id : undefined,
          quantity: parseInt( quantities[ lineItem.actionId ], 10 ) || 0,
        };
      } );

    dispatch( publishNewOrder( counts ) );
    setSubmitted( true );
  };

  const lineItemsLoaded = () =>
    ! visibleLineItems.find( ( lineItem ) => lineItem.placeholder );

  const eventRow = ( lineItem ) => {
    if ( lineItem.error ) {
      return (
        <tr
          className="scanway-item-row scanway-item-row--error"
          key={ lineItem.actionId }
        >
          <td colSpan={ 7 }>{ lineItem.error }</td>
          <td>
            <Button
              variant="tertiary"
              isDestructive
              icon={ trash }
              onClick={ () => removeItem( lineItem.actionId ) }
              disabled={ submitted }
            >
              { __( 'Remove', 'scanway-for-woocommerce' ) }
            </Button>
          </td>
        </tr>
      );
    }

    if ( lineItem.placeholder ) {
      return (
        <tr className="scanway-item-row" key={ lineItem.actionId }>
          <td>
            <Spinner />
          </td>
          <td colSpan={ 7 }>
            { __( 'Scanned value:', 'scanway-for-woocommerce' ) } { lineItem.barcode }
          </td>
        </tr>
      );
    }

    const item = lineItem.item || {};
    const quantity = quantities[ lineItem.actionId ] || '';
    const lowStock =
      item.manage_stock &&
      ( parseInt( quantity, 10 ) || 0 ) > ( item.stock_quantity || 0 );

    return (
      <tr className="scanway-item-row" key={ lineItem.actionId }>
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
        <td>
          { attributeOptions( item ).map( ( option ) => (
            <span className="scanway-option-badge" key={ option.name }>
              { option.name }: { option.option }
            </span>
          ) ) }
        </td>
        <td>{ item.sku }</td>
        <td>{ item.manage_stock ? item.stock_quantity : '—' }</td>
        <td>{ item.price ? formatPrice( item.price ) : '—' }</td>
        <td>
          <TextControl
            value={ quantity }
            onChange={ ( value ) =>
              setQuantities( {
                ...quantities,
                [ lineItem.actionId ]: value.replace( /\D/g, '' ),
              } )
            }
            placeholder={ __( 'Quantity', 'scanway-for-woocommerce' ) }
            disabled={ submitted }
            type="number"
          />
          { lowStock && (
            <Notice status="warning" isDismissible={ false }>
              { __(
                'There may not be enough inventory to fulfill this quantity.',
                'scanway-for-woocommerce'
              ) }
            </Notice>
          ) }
        </td>
        <td>
          <Button
            variant="tertiary"
            isDestructive
            icon={ trash }
            onClick={ () => removeItem( lineItem.actionId ) }
            disabled={ submitted }
          >
            { __( 'Remove', 'scanway-for-woocommerce' ) }
          </Button>
        </td>
      </tr>
    );
  };

  return (
    <ToolPage
      title={ __( 'Create Order', 'scanway-for-woocommerce' ) }
      description={ __(
        'Scan barcodes to build a list of line items, set the quantity for each item, then submit to create a WooCommerce order. Scanning a duplicate barcode increments the quantity of the existing line item. Orders are created at Processing status with inventory reduced, and without a customer set.',
        'scanway-for-woocommerce'
      ) }
      helpLink="inventory-management/creating-orders-by-scanning/"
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
          { submitted && <SubmittedMessage resetSession={ resetSession } /> }
          { submitted && status === 'error' && (
            <Notice status="error" isDismissible={ false }>
              { error || __( 'Order creation failed.', 'scanway-for-woocommerce' ) }
            </Notice>
          ) }

          { visibleLineItems.length === 0 && (
            <Notice status="info" isDismissible={ false }>
              { __( 'Scanned items will appear here.', 'scanway-for-woocommerce' ) }
            </Notice>
          ) }

          { visibleLineItems.length > 0 && (
            <div>
              <p>
                <strong>{ __( 'Subtotal', 'scanway-for-woocommerce' ) }:</strong>{ ' ' }
                { formatPrice( subtotal ) }
              </p>
              <table className="scanway-table">
                <thead>
                  <tr>
                    <th>{ __( 'Image', 'scanway-for-woocommerce' ) }</th>
                    <th>{ __( 'Name', 'scanway-for-woocommerce' ) }</th>
                    <th>{ __( 'Options', 'scanway-for-woocommerce' ) }</th>
                    <th>{ __( 'SKU', 'scanway-for-woocommerce' ) }</th>
                    <th>{ __( 'Stock', 'scanway-for-woocommerce' ) }</th>
                    <th>{ __( 'Price', 'scanway-for-woocommerce' ) }</th>
                    <th>{ __( 'Quantity', 'scanway-for-woocommerce' ) }</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  { [ ...visibleLineItems ].reverse().map( eventRow ) }
                </tbody>
              </table>
            </div>
          ) }

          <div className="scanway-row-actions">
            { ! submitted && (
              <Button
                variant="primary"
                icon={ cart }
                onClick={ publishSession }
                disabled={
                  totalItems === 0 || ! lineItemsLoaded() || isFetching
                }
                isBusy={ isFetching }
              >
                { __( 'Submit Order', 'scanway-for-woocommerce' ) }
              </Button>
            ) }
            { submitted && status === 'requesting' && <Spinner /> }
            { submitted && status === 'success' && (
              <span className="scanway-order-created">
                { __( 'Order Created', 'scanway-for-woocommerce' ) }
              </span>
            ) }
            <Button
              variant="secondary"
              icon={ undo }
              onClick={ resetSession }
              disabled={ submitted && status === 'success' }
            >
              { __( 'Clear Session', 'scanway-for-woocommerce' ) }
            </Button>
          </div>
        </div>
      </div>
    </ToolPage>
  );
};

export default OrderCreation;
