// Shared helpers for the label tools: mapping a label-manager row to
// the preview/print `values` payload, resolving template custom fields
// against product meta, and rebuilding the flat template form options
// the preview endpoint expects.

// The element keys whose serialized nested objects map back to the flat
// `{key}_enabled`/`{key}_line`/`{key}_priority`/`{key}_label_enabled`/
// `{key}_label_override` form fields BarcodeTemplate.generate reads.

const ELEMENT_KEYS = [
  'barcode',
  'store_logo',
  'barcode_symbol',
  'product_name',
  'option_1',
  'option_2',
  'option_3',
  'price',
  'global_unique_id',
  'arbitrary_text',
];

// Maps a label-manager row (product or variation) to the `values`
// payload the template preview and print endpoints expect. Variations
// carry their option under `attributes[].option`; products carry an
// `attributes[].options` list which is joined for display.

export const itemLabelValues = ( item ) => {
  const attributes = ( item.attributes || [] )
    .map( ( attribute ) => ( {
      name: attribute.name,
      option:
        attribute.option !== undefined && attribute.option !== null
          ? attribute.option
          : ( attribute.options || [] ).join( ', ' ),
    } ) )
    .filter( ( attribute ) => attribute.option );

  return {
    id: item.id,
    name: item.name,
    price: item.price,
    barcode: item.barcode_value || item.sku || '',
    sku: item.sku || '',
    global_unique_id: item.global_unique_id || '',
    attributes,
    quantity: item.stock_quantity,
  };
};

const metaValue = ( item, key ) => {
  for ( const source of [ item.meta_data, item.parent_meta_data ] ) {
    const found = ( source || [] ).find( ( meta ) => meta.key === key );
    if ( found ) {
      return found.value;
    }
  }
  return undefined;
};

// Resolves a template's custom_field_options against an item's meta
// (the item's own meta_data first, falling back to the parent's for
// variations). Returns [{name, value}] for the print/preview payloads.

export const itemCustomFields = ( item, customFieldOptions ) =>
  ( customFieldOptions || [] )
    .map( ( option ) => ( {
      name: option.field_name,
      value: metaValue( item, option.field_name ),
    } ) )
    .filter(
      ( field ) =>
        field.name &&
        field.value !== undefined &&
        field.value !== null &&
        field.value !== ''
    );

// Rebuilds the flat form-options shape BarcodeTemplate.generate expects
// from a serialized template's nested element objects. The
// /barcode_templates index already embeds every element plus
// line_settings and custom_field_options, so no extra fetches are
// needed to render a preview for a saved template.

export const hydrateTemplateOptions = ( template ) => {
  const options = { ...template };

  ELEMENT_KEYS.forEach( ( key ) => {
    const element = template[ key ];
    if ( ! element || typeof element !== 'object' ) {
      return;
    }

    options[ `${ key }_enabled` ] = element.enabled;
    options[ `${ key }_line` ] = element.line;
    options[ `${ key }_priority` ] = element.priority;
    options[ `${ key }_label_enabled` ] = element.label_enabled;
    options[ `${ key }_label_override` ] = element.label_override;
  } );

  return options;
};
