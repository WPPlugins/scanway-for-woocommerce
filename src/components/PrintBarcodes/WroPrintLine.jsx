import { __, sprintf } from '@wordpress/i18n';

import { imageUrl } from '../../utils/imageUrl';

// One received item on the WRO print page - click to adjust its label
// count. `item` is the label row the worker resolved (live catalog
// values with the PO line's source_* snapshots applied).
const WroPrintLine = ( { item, printCount, missingBarcode, onEdit } ) => {
  const attributes = ( item.attributes || [] )
    .map( ( attribute ) => ( {
      name: attribute.name || attribute.option_display_name,
      option:
        attribute.option !== undefined && attribute.option !== null
          ? attribute.option
          : attribute.label || ( attribute.options || [] ).join( ', ' ),
    } ) )
    .filter( ( attribute ) => attribute.option );

  return (
    <li>
      <button type="button" className="scanway-count-row" onClick={ onEdit }>
        { item.image_url && (
          <img
            src={ imageUrl( item.image_url ) }
            alt={ item.name }
            className="scanway-thumb"
          />
        ) }
        <span className="scanway-count-row-body">
          <strong>{ item.name }</strong>
          { item.sku && (
            <span className="scanway-subdued"> - { item.sku }</span>
          ) }
          { missingBarcode && (
            <span className="scanway-missing-badge">
              { __( 'Missing Barcode', 'scanway-for-woocommerce' ) }
            </span>
          ) }
          { attributes.map( ( attribute ) => (
            <span className="scanway-option-badge" key={ attribute.name }>
              { attribute.name }: { attribute.option }
            </span>
          ) ) }
          <strong>
            { sprintf(
              /* translators: %d: label print count. */
              __( 'Print Count: %d', 'scanway-for-woocommerce' ),
              printCount || 0
            ) }
          </strong>
          <span className="scanway-subdued">
            { __( '(click to edit count)', 'scanway-for-woocommerce' ) }
          </span>
        </span>
      </button>
    </li>
  );
};

export default WroPrintLine;
