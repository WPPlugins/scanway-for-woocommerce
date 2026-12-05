import { useEffect, useState } from '@wordpress/element';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Notice,
  SelectControl,
  Spinner,
} from '@wordpress/components';
import { download as downloadIcon } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

import ToolPage from '../partials/ToolPage';
import NoLabelTemplatesBox from '../partials/NoLabelTemplatesBox';
import ModifyCountDialog from './ModifyCountDialog';
import WroPrintLine from './WroPrintLine';
import { findWarehouseReceivingOrder } from '../../redux/actions/warehouseReceivingOrders';
import { indexBarcodeTemplates } from '../../redux/actions/barcodeTemplates';
import { fetchSettings } from '../../redux/actions/settings';
import { requestPrint } from '../../redux/actions/prints';
import { itemCustomFields } from '../../utils/labelValues';

const PrintWro = () => {
  const dispatch = useDispatch();
  const { wroId } = useParams();

  const warehouseReceivingOrders = useSelector(
    ( state ) => state.warehouseReceivingOrders
  );
  const barcodeTemplates = useSelector( ( state ) => state.barcodeTemplates );
  const prints = useSelector( ( state ) => state.prints );
  const enableCustomFields = useSelector(
    ( state ) => state.settings.settings?.enable_custom_fields
  );
  const downloadUrl = prints.downloadUrl;

  const [ submitted, setSubmitted ] = useState( false );
  const [ activeTemplate, setActiveTemplate ] = useState( null );
  const [ modifyItemId, setModifyItemId ] = useState( null );
  const [ printCounts, setPrintCounts ] = useState( {} );
  const [ sortOrder, setSortOrder ] = useState( 'sku' );

  useEffect( () => {
    dispatch( findWarehouseReceivingOrder( wroId ) );
    dispatch( indexBarcodeTemplates() );
    dispatch( fetchSettings() );
  }, [ dispatch, wroId ] );

  useEffect( () => {
    if (
      barcodeTemplates.status === 'success' &&
      barcodeTemplates.templates.length > 0 &&
      ! activeTemplate
    ) {
      setActiveTemplate( barcodeTemplates.templates[ 0 ] );
    }
  }, [ barcodeTemplates, activeTemplate ] );

  // Seed counts from the received lines: received quantity x pack size.
  useEffect( () => {
    const next = {};
    ( warehouseReceivingOrders.items || [] ).forEach( ( item ) => {
      next[ item.id ] = { count: item.print_count || 0, item };
    } );
    setPrintCounts( next );
  }, [ warehouseReceivingOrders.items ] );

  useEffect( () => {
    if ( downloadUrl && submitted ) {
      window.open( downloadUrl, '_blank' );
      setSubmitted( false );
    }
  }, [ downloadUrl, submitted ] );

  const labelCount = Object.values( printCounts ).reduce(
    ( total, entry ) => total + ( parseInt( entry.count ) || 0 ),
    0
  );

  const download = () => {
    const customFields = {};
    if (
      enableCustomFields &&
      activeTemplate?.custom_field_options?.length
    ) {
      Object.values( printCounts ).forEach( ( { item } ) => {
        customFields[ item.id ] = itemCustomFields(
          item,
          activeTemplate.custom_field_options
        );
      } );
    }

    dispatch(
      requestPrint(
        activeTemplate.uuid,
        printCounts,
        sortOrder,
        customFields
      )
    );
    setSubmitted( true );
  };

  const templateOptions = barcodeTemplates.templates.map( ( template ) => ( {
    label: template.template_name,
    value: template.uuid,
  } ) );

  const canPrint =
    activeTemplate?.uuid && labelCount > 0 && prints.status !== 'requesting';

  const modifyItem = modifyItemId
    ? printCounts[ modifyItemId ]?.item
    : null;

  return (
    <ToolPage
      title={ __( 'Print Warehouse Receiving Order', 'scanway-for-woocommerce' ) }
      description={ __(
        'Print a Warehouse Receiving Order from the Supplier Purchase Orders app. Label counts are set from the received quantities, but can be adjusted per item below.',
        'scanway-for-woocommerce'
      ) }
      helpLink="inventory-management/getting-started-with-scanway-for-woocommerce/"
    >
      <Card className="scanway-settings-card">
        <CardHeader>
          <h2>{ __( 'Print Template', 'scanway-for-woocommerce' ) }</h2>
        </CardHeader>
        <CardBody>
          { barcodeTemplates.status === 'success' &&
            barcodeTemplates.templates.length > 0 && (
              <div className="scanway-select-stack">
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
                <SelectControl
                  label={ __( 'Print order', 'scanway-for-woocommerce' ) }
                  options={ [
                    { label: __( 'SKU', 'scanway-for-woocommerce' ), value: 'sku' },
                    { label: __( 'Barcode', 'scanway-for-woocommerce' ), value: 'barcode' },
                    {
                      label: __( 'Product Name', 'scanway-for-woocommerce' ),
                      value: 'name',
                    },
                  ] }
                  onChange={ setSortOrder }
                  value={ sortOrder }
                />
              </div>
            ) }

          { barcodeTemplates.status === 'success' &&
            barcodeTemplates.templates.length === 0 && (
              <NoLabelTemplatesBox />
            ) }

          { barcodeTemplates.status !== 'success' && (
            <span className="scanway-inline-spinner">
              <Spinner /> { __( 'Loading templates…', 'scanway-for-woocommerce' ) }
            </span>
          ) }

          { canPrint && (
            <>
              <Notice
                status="warning"
                isDismissible={ false }
                className="scanway-print-warning"
              >
                { __(
                  'Please ensure your browser allows popups for this page when downloading your print file.',
                  'scanway-for-woocommerce'
                ) }
              </Notice>
              <Button
                variant="primary"
                icon={ downloadIcon }
                onClick={ download }
              >
                { __( 'Confirm and Download Print File', 'scanway-for-woocommerce' ) }
              </Button>
            </>
          ) }

          { ! canPrint && prints.status !== 'requesting' && (
            <Button variant="primary" icon={ downloadIcon } disabled>
              { __( 'Confirm and Download Print File', 'scanway-for-woocommerce' ) }
            </Button>
          ) }

          { prints.status === 'requesting' && (
            <span className="scanway-inline-spinner">
              <Spinner /> { __( 'Generating print file…', 'scanway-for-woocommerce' ) }
            </span>
          ) }

          { prints.status === 'error' && (
            <Notice status="error" isDismissible={ false }>
              { __(
                'The print file could not be generated. Please try again.',
                'scanway-for-woocommerce'
              ) }
            </Notice>
          ) }
        </CardBody>
      </Card>

      <Card className="scanway-settings-card">
        <CardHeader>
          <h2>{ __( 'Received Items', 'scanway-for-woocommerce' ) }</h2>
        </CardHeader>
        <CardBody>
          { ! warehouseReceivingOrders.activeWro && (
            <span className="scanway-inline-spinner">
              <Spinner />{ ' ' }
              { __( 'Loading Warehouse Receiving Order…', 'scanway-for-woocommerce' ) }
            </span>
          ) }

          { warehouseReceivingOrders.activeWro &&
            Object.keys( printCounts ).length > 0 && (
              <ul className="scanway-count-list">
                { Object.keys( printCounts ).map( ( itemId ) => (
                  <WroPrintLine
                    key={ itemId }
                    item={ printCounts[ itemId ].item }
                    printCount={ printCounts[ itemId ].count }
                    missingBarcode={
                      ! warehouseReceivingOrders.itemsWithBarcodes.includes(
                        printCounts[ itemId ].item.id
                      )
                    }
                    onEdit={ () => setModifyItemId( itemId ) }
                  />
                ) ) }
              </ul>
            ) }
        </CardBody>
      </Card>

      { modifyItem && (
        <ModifyCountDialog
          item={ modifyItem }
          count={ printCounts[ modifyItemId ]?.count || 0 }
          onClose={ () => setModifyItemId( null ) }
          onConfirm={ ( count ) => {
            setPrintCounts( {
              ...printCounts,
              [ modifyItemId ]: { count, item: modifyItem },
            } );
            setModifyItemId( null );
          } }
        />
      ) }
    </ToolPage>
  );
};

export default PrintWro;
