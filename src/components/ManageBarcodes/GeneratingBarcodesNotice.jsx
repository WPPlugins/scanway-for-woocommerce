import { Notice } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';

const GeneratingBarcodesNotice = ( { notice } ) => {
  const symbols = notice?.variant_symbols || [];
  if ( symbols.length === 0 ) {
    return null;
  }

  return (
    <Notice status="info" isDismissible={ false }>
      { sprintf(
        /* translators: %d: number of barcode images being generated. */
        __( 'Generating %d barcode images…', 'scanway-for-woocommerce' ),
        symbols.length
      ) }
    </Notice>
  );
};

export default GeneratingBarcodesNotice;
