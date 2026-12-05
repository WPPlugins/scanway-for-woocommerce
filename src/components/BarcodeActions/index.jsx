import { useEffect, useState } from '@wordpress/element';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import {
  Button,
  Card,
  CardBody,
  Notice,
  SelectControl,
} from '@wordpress/components';
import { download as downloadIcon } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

import ToolPage from '../partials/ToolPage';
import LoadingPlaceholder from '../partials/LoadingPlaceholder';
import NoLabelTemplatesBox from '../partials/NoLabelTemplatesBox';
import PdfPreview from '../partials/PdfPreview';
import {
  searchProductBarcodeValue,
  downloadBarcodePreview,
} from '../../redux/actions/products';
import {
  indexBarcodeTemplates,
  previewBarcodeTemplate,
  previewBarcodeTemplateFailure,
} from '../../redux/actions/barcodeTemplates';
import { fetchSettings } from '../../redux/actions/settings';
import {
  hydrateTemplateOptions,
  itemCustomFields,
  itemLabelValues,
} from '../../utils/labelValues';

const BUCKET_FOR_FIELD = {
  sku: 'sku_results',
  global_unique_id: 'global_unique_id_results',
  meta: 'meta_results',
};

const BarcodeActions = () => {
  const { barcodeValue } = useParams();
  const dispatch = useDispatch();
  const products = useSelector( ( state ) => state.products );
  const barcodeTemplates = useSelector( ( state ) => state.barcodeTemplates );
  const appSettings = useSelector( ( state ) => state.settings.settings );

  const [ activeTemplate, setActiveTemplate ] = useState( null );
  const [ downloadSubmitted, setDownloadSubmitted ] = useState( false );

  useEffect( () => {
    dispatch( indexBarcodeTemplates() );
    dispatch( fetchSettings() );
    dispatch( searchProductBarcodeValue( barcodeValue ) );
  }, [ dispatch, barcodeValue ] );

  // The scan payload buckets matches by barcode field; prefer the
  // configured field's bucket, fall back to the first non-empty one.
  const configuredField =
    appSettings?.barcode_image_generation_field || 'sku';
  const buckets = products.activeBarcode || {};
  const preferred = buckets[ BUCKET_FOR_FIELD[ configuredField ] ] || [];
  const item =
    preferred[ 0 ] || Object.values( buckets ).flat()[ 0 ] || null;

  // Auto-select the first template once both sides are ready.
  useEffect( () => {
    if (
      barcodeTemplates.status === 'success' &&
      barcodeTemplates.templates.length > 0 &&
      ! activeTemplate
    ) {
      setActiveTemplate( barcodeTemplates.templates[ 0 ] );
    }
  }, [ barcodeTemplates, activeTemplate ] );

  useEffect( () => {
    if ( item && activeTemplate ) {
      const customFields = appSettings?.enable_custom_fields
        ? itemCustomFields( item, activeTemplate.custom_field_options )
        : null;
      dispatch(
        previewBarcodeTemplate(
          hydrateTemplateOptions( activeTemplate ),
          itemLabelValues( item ),
          customFields
        )
      );
    }
  }, [ dispatch, item, activeTemplate, appSettings?.enable_custom_fields ] );

  useEffect( () => {
    if ( downloadSubmitted && products.downloadUrl ) {
      window.open( products.downloadUrl, '_blank' );
      setDownloadSubmitted( false );
    }
  }, [ downloadSubmitted, products.downloadUrl ] );

  const templateOptions = barcodeTemplates.templates.map( ( template ) => ( {
    label: template.template_name,
    value: template.uuid,
  } ) );

  const ready =
    barcodeTemplates.status === 'success' &&
    products.status === 'success';

  const detailRows = item
    ? [
        { label: __( 'Barcode Value', 'scanway-for-woocommerce' ), value: item.barcode_value },
        { label: __( 'SKU', 'scanway-for-woocommerce' ), value: item.sku },
        { label: __( 'Product', 'scanway-for-woocommerce' ), value: item.name },
        ...( item.attributes || [] )
          .map( ( attribute ) => ( {
            label: attribute.name,
            value:
              attribute.option !== undefined && attribute.option !== null
                ? attribute.option
                : ( attribute.options || [] ).join( ', ' ),
          } ) )
          .filter( ( attribute ) => attribute.value ),
      ]
    : [];

  return (
    <ToolPage
      title={ __( 'Preview Labels', 'scanway-for-woocommerce' ) }
      description={ __(
        'Preview how this item renders on your saved label templates.',
        'scanway-for-woocommerce'
      ) }
      helpLink="inventory-management/printing-barcode-labels/"
    >
      { ! ready && <LoadingPlaceholder /> }

      { ready && (
        <Card className="scanway-settings-card">
          <CardBody>
            { barcodeTemplates.templates.length > 0 && (
              <SelectControl
                label={ __( 'Template', 'scanway-for-woocommerce' ) }
                options={ templateOptions }
                onChange={ ( uuid ) =>
                  setActiveTemplate(
                    barcodeTemplates.templates.find(
                      ( template ) => template.uuid === uuid
                    )
                  )
                }
                value={ activeTemplate?.uuid }
              />
            ) }

            { barcodeTemplates.templates.length === 0 && (
              <NoLabelTemplatesBox />
            ) }

            { ! item && (
              <Notice status="warning" isDismissible={ false }>
                { __(
                  'No product or variation matched this barcode value.',
                  'scanway-for-woocommerce'
                ) }
              </Notice>
            ) }

            <h3>{ __( 'Preview', 'scanway-for-woocommerce' ) }</h3>
            <div className="scanway-preview-box">
              { activeTemplate && item && (
                <PdfPreview
                  uri={ barcodeTemplates.previewUri }
                  onError={ () =>
                    dispatch( previewBarcodeTemplateFailure() )
                  }
                />
              ) }
              { ( ! activeTemplate || ! item ) && (
                <p className="scanway-subdued">
                  { __( 'Select a template to preview.', 'scanway-for-woocommerce' ) }
                </p>
              ) }
              { barcodeTemplates.errors === 'preview_failed' && (
                <Notice status="error" isDismissible={ false }>
                  { __( 'Failed to load preview.', 'scanway-for-woocommerce' ) }
                </Notice>
              ) }
            </div>

            { activeTemplate && item && (
              <Button
                variant="primary"
                icon={ downloadIcon }
                isBusy={ downloadSubmitted }
                onClick={ () => {
                  setDownloadSubmitted( true );
                  dispatch( downloadBarcodePreview() );
                } }
              >
                { __( 'Download Preview', 'scanway-for-woocommerce' ) }
              </Button>
            ) }

            { detailRows.length > 0 && (
              <dl className="scanway-detail-list">
                { detailRows.map( ( row ) => (
                  <div key={ row.label }>
                    <dt>{ row.label }</dt>
                    <dd>{ row.value }</dd>
                  </div>
                ) ) }
              </dl>
            ) }
          </CardBody>
        </Card>
      ) }
    </ToolPage>
  );
};

export default BarcodeActions;
