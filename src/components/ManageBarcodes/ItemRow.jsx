import { useEffect, useState } from '@wordpress/element';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Button, CheckboxControl, Spinner, Tooltip } from '@wordpress/components';
import { seen, tag } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

import { downloadBarcodeImage } from '../../redux/actions/barcodes';
import { imageUrl } from '../../utils/imageUrl';

const attributeOptions = ( item ) =>
  ( item.attributes || [] )
    .map( ( attribute ) => ( {
      name: attribute.name,
      option:
        attribute.option !== undefined && attribute.option !== null
          ? attribute.option
          : ( attribute.options || [] ).join( ', ' ),
    } ) )
    .filter( ( attribute ) => attribute.option );

const stockLabel = ( item ) => {
  if ( item.stock_status === 'outofstock' ) {
    return __( 'Out of stock', 'scanway-for-woocommerce' );
  }
  if ( item.stock_status === 'onbackorder' ) {
    return __( 'On backorder', 'scanway-for-woocommerce' );
  }
  return __( 'In stock', 'scanway-for-woocommerce' );
};

/**
 * One sellable row in the label manager: a simple product or a single
 * variation of a variable product.
 */
const ItemRow = ( { item, checked, onToggle, child } ) => {
  const dispatch = useDispatch();
  const { searchingBarcodes, searchedBarcodes } = useSelector(
    ( state ) => state.products
  );
  const downloadUrl = useSelector( ( state ) => state.barcodes.downloadUrl );
  const [ downloading, setDownloading ] = useState( false );

  const symbol = item.barcode_value;
  const symbolKey = `${ item.id }#${ symbol }`;

  useEffect( () => {
    if ( downloading && downloadUrl ) {
      window.open( downloadUrl, '_blank' );
      setDownloading( false );
    }
  }, [ downloading, downloadUrl ] );

  const viewImage = () => {
    setDownloading( true );
    dispatch( downloadBarcodeImage( item.id, symbol ) );
  };

  const searching = symbol && searchingBarcodes.includes( symbolKey );
  const found = symbol && searchedBarcodes.includes( symbolKey );

  return (
    <tr
      className={
        child
          ? 'scanway-item-row scanway-item-row--child'
          : 'scanway-item-row'
      }
    >
      <td className="scanway-select-col">
        <CheckboxControl
          checked={ checked }
          onChange={ onToggle }
          aria-label={ __( 'Select item', 'scanway-for-woocommerce' ) }
        />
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
        <span className="scanway-stock-badge">
          { ' ' }
          { stockLabel( item ) }
        </span>
      </td>
      <td>{ item.manage_stock ? item.stock_quantity : '—' }</td>
      <td>
        { attributeOptions( item ).map( ( attribute ) => (
          <span className="scanway-option-badge" key={ attribute.name }>
            { attribute.name }: { attribute.option }
          </span>
        ) ) }
      </td>
      <td className="scanway-row-actions">
        { ! symbol && (
          <Tooltip
            text={ __(
              'A barcode image cannot be generated for this item because its configured barcode value is missing.',
              'scanway-for-woocommerce'
            ) }
          >
            <span className="scanway-missing-badge">
              { __( 'Barcode value missing', 'scanway-for-woocommerce' ) }
            </span>
          </Tooltip>
        ) }

        { searching && (
          <span className="scanway-inline-spinner">
            <Spinner /> { __( 'Finding barcode…', 'scanway-for-woocommerce' ) }
          </span>
        ) }

        { found && (
          <>
            <Button
              variant="secondary"
              icon={ tag }
              isBusy={ downloading }
              disabled={ downloading }
              onClick={ viewImage }
            >
              { __( 'View Barcode Image', 'scanway-for-woocommerce' ) }
            </Button>
            { ' ' }
            <Link to={ `/barcode_actions/${ symbol }` }>
              <Button variant="secondary" icon={ seen }>
                { __( 'Preview Labels', 'scanway-for-woocommerce' ) }
              </Button>
            </Link>
          </>
        ) }

      </td>
    </tr>
  );
};

export default ItemRow;
