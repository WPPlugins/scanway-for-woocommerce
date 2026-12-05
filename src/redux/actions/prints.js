import { request } from '../headers';
import { Config } from '../apiRoutes';
import { itemCustomFields } from '../../utils/labelValues';
import {
  PRINT_CREATE_REQUESTED,
  PRINT_CREATE_SUCCESS,
  PRINT_CREATE_FAILURE,
} from '../types';

// Renders the selected items' labels into a PDF.
// counts: { itemId: { count, item } }, order: 'sku' | 'barcode' | 'name',
// customFields: { itemId: [{ name, value }] } resolved from item meta.

export const requestPrint =
  ( templateUuid, counts, order, customFields = {} ) =>
  async ( dispatch ) => {
    dispatch( { type: PRINT_CREATE_REQUESTED } );
    try {
      dispatch( {
        type: PRINT_CREATE_SUCCESS,
        payload: await request( Config.print, {
          method: 'POST',
          body: {
            template_uuid: templateUuid,
            counts,
            order,
            custom_fields: customFields,
          },
        } ),
      } );
    } catch ( error ) {
      dispatch( { type: PRINT_CREATE_FAILURE, payload: error.message } );
    }
  };

// One-click order labels for Print Order Labels: resolves the order's
// line items to catalog label rows (each carrying print_count = the
// ordered quantity), then posts them to the shared /print endpoint.
// The success payload adds missingBarcodeCount - how many rows will
// print without a barcode image - so the page can warn.

export const requestOrderPrint =
  (
    orderId,
    templateUuid,
    { customFieldOptions = [], enableCustomFields = false } = {}
  ) =>
  async ( dispatch ) => {
    dispatch( { type: PRINT_CREATE_REQUESTED } );
    try {
      const { items, items_with_barcodes: itemsWithBarcodes } = await request(
        `${ Config.order }/${ orderId }/label_items`
      );

      if ( ! ( items || [] ).length ) {
        throw new Error( 'That order has no printable line items.' );
      }

      const counts = {};
      const customFields = {};
      let missingBarcodeCount = 0;

      ( items || [] ).forEach( ( item ) => {
        counts[ item.id ] = counts[ item.id ] || { count: 0, item };
        counts[ item.id ].count += item.print_count || 0;

        if ( enableCustomFields && customFieldOptions.length ) {
          customFields[ item.id ] = itemCustomFields(
            item,
            customFieldOptions
          );
        }

        if (
          ! item.barcode_value ||
          ! ( itemsWithBarcodes || [] ).includes( item.id )
        ) {
          missingBarcodeCount += 1;
        }
      } );

      const response = await request( Config.print, {
        method: 'POST',
        body: {
          template_uuid: templateUuid,
          counts,
          custom_fields: customFields,
        },
      } );

      dispatch( {
        type: PRINT_CREATE_SUCCESS,
        payload: { ...response, missingBarcodeCount },
      } );
    } catch ( error ) {
      dispatch( { type: PRINT_CREATE_FAILURE, payload: error.message } );
    }
  };
