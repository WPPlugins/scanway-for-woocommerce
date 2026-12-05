import { useEffect, useState } from '@wordpress/element';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Notice,
  SelectControl,
  Spinner,
} from '@wordpress/components';
import {
  box,
  download as downloadIcon,
  plus,
  reset,
} from '@wordpress/icons';
import { __, sprintf } from '@wordpress/i18n';

import ToolPage from '../partials/ToolPage';
import ModifyCountDialog from './ModifyCountDialog';
import NoLabelTemplatesBox from '../partials/NoLabelTemplatesBox';
import { indexBarcodeTemplates } from '../../redux/actions/barcodeTemplates';
import { fetchSettings } from '../../redux/actions/settings';
import { requestPrint } from '../../redux/actions/prints';
import { itemCustomFields } from '../../utils/labelValues';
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

const PrintBarcodes = () => {
  const dispatch = useDispatch();
  const selectedVariantList = useSelector(
    ( state ) => state.products.selectedVariantList
  );
  const barcodeTemplates = useSelector( ( state ) => state.barcodeTemplates );
  const prints = useSelector( ( state ) => state.prints );
  const enableCustomFields = useSelector(
    ( state ) => state.settings.settings?.enable_custom_fields
  );
  const downloadUrl = prints.downloadUrl;

  const [ submitted, setSubmitted ] = useState( false );
  const [ activeTemplate, setActiveTemplate ] = useState( null );
  const [ printOrder, setPrintOrder ] = useState( 'default' );
  const [ modifyItem, setModifyItem ] = useState( null );
  const [ printCounts, setPrintCounts ] = useState( {} );

  useEffect( () => {
    dispatch( indexBarcodeTemplates() );
    dispatch( fetchSettings() );
  }, [ dispatch ] );

  useEffect( () => {
    if (
      barcodeTemplates.status === 'success' &&
      barcodeTemplates.templates.length > 0 &&
      ! activeTemplate
    ) {
      setActiveTemplate( barcodeTemplates.templates[ 0 ] );
    }
  }, [ barcodeTemplates, activeTemplate ] );

  // Default every selected item to a zero count once items exist.
  useEffect( () => {
    setPrintCounts( ( current ) => {
      const next = { ...current };
      selectedVariantList.forEach( ( item ) => {
        if ( ! next[ item.id ] ) {
          next[ item.id ] = { count: 0, item };
        }
      } );
      return next;
    } );
  }, [ selectedVariantList ] );

  useEffect( () => {
    if ( downloadUrl && submitted ) {
      window.open( downloadUrl, '_blank' );
      setSubmitted( false );
    }
  }, [ downloadUrl, submitted ] );

  const setAll = ( countFor ) => {
    const next = {};
    selectedVariantList.forEach( ( item ) => {
      next[ item.id ] = { count: countFor( item ), item };
    } );
    setPrintCounts( next );
  };

  const labelCount = selectedVariantList.reduce(
    ( total, item ) =>
      total + ( parseInt( printCounts[ item.id ]?.count ) || 0 ),
    0
  );

  const download = () => {
    const customFields = {};
    if (
      enableCustomFields &&
      activeTemplate?.custom_field_options?.length
    ) {
      selectedVariantList.forEach( ( item ) => {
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
        printOrder,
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

  return (
    <ToolPage
      title={ __( 'Print Labels', 'scanway-for-woocommerce' ) }
      description={ __(
        'Choose a label template and the number of labels to print for each selected item.',
        'scanway-for-woocommerce'
      ) }
      helpLink="inventory-management/printing-barcode-labels/"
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
                    {
                      label: __( 'Set print order', 'scanway-for-woocommerce' ),
                      value: 'default',
                      disabled: true,
                    },
                    { label: __( 'SKU', 'scanway-for-woocommerce' ), value: 'sku' },
                    { label: __( 'Barcode', 'scanway-for-woocommerce' ), value: 'barcode' },
                    {
                      label: __( 'Product Name', 'scanway-for-woocommerce' ),
                      value: 'name',
                    },
                  ] }
                  onChange={ setPrintOrder }
                  value={ printOrder }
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
          <h2>{ __( 'Product Label Counts', 'scanway-for-woocommerce' ) }</h2>
        </CardHeader>
        <CardBody>
          <h3>{ __( 'Quick quantity set options', 'scanway-for-woocommerce' ) }</h3>
          <div className="scanway-quick-set">
            <Button
              variant="secondary"
              icon={ reset }
              onClick={ () => setAll( () => 0 ) }
            >
              { __( 'Set All to 0', 'scanway-for-woocommerce' ) }
            </Button>
            <Button
              variant="secondary"
              icon={ plus }
              onClick={ () => setAll( () => 1 ) }
            >
              { __( 'Set All to 1', 'scanway-for-woocommerce' ) }
            </Button>
            <Button
              variant="primary"
              icon={ box }
              onClick={ () =>
                setAll( ( item ) =>
                  Math.max( 0, parseInt( item.stock_quantity, 10 ) || 0 )
                )
              }
            >
              { __( 'Set All to Quantity In Stock', 'scanway-for-woocommerce' ) }
            </Button>
          </div>

          <h3>{ __( 'Selected products', 'scanway-for-woocommerce' ) }</h3>
          { selectedVariantList.length > 0 && (
            <ul className="scanway-count-list">
              { selectedVariantList.map( ( item ) => (
                <li key={ item.id }>
                  <button
                    type="button"
                    className="scanway-count-row"
                    onClick={ () => setModifyItem( item ) }
                  >
                    { item.image_url && (
                      <img
                        src={ imageUrl( item.image_url ) }
                        alt={ item.name }
                        className="scanway-thumb"
                      />
                    ) }
                    <span className="scanway-count-row-body">
                      <strong>{ item.name }</strong>
                      { attributeOptions( item ).map( ( attribute ) => (
                        <span
                          className="scanway-option-badge"
                          key={ attribute.name }
                        >
                          { attribute.name }: { attribute.option }
                        </span>
                      ) ) }
                      <span className="scanway-subdued">
                        { sprintf(
                          /* translators: %s: stock quantity or em dash. */
                          __( 'Inventory: %s', 'scanway-for-woocommerce' ),
                          item.manage_stock
                            ? item.stock_quantity
                            : '—'
                        ) }
                      </span>
                      <strong>
                        { sprintf(
                          /* translators: %d: label print count. */
                          __( 'Print Count: %d', 'scanway-for-woocommerce' ),
                          printCounts[ item.id ]?.count || 0
                        ) }
                      </strong>
                    </span>
                  </button>
                </li>
              ) ) }
            </ul>
          ) }

          { selectedVariantList.length === 0 && (
            <Notice status="info" isDismissible={ false }>
              <h3>{ __( 'No Products Selected', 'scanway-for-woocommerce' ) }</h3>
              <p>
                <Link to="/manage">
                  { __(
                    'Search and select products for label printing.',
                    'scanway-for-woocommerce'
                  ) }
                </Link>
              </p>
            </Notice>
          ) }
        </CardBody>
      </Card>

      { modifyItem && (
        <ModifyCountDialog
          item={ modifyItem }
          count={ printCounts[ modifyItem.id ]?.count || 0 }
          onClose={ () => setModifyItem( null ) }
          onConfirm={ ( count ) => {
            setPrintCounts( {
              ...printCounts,
              [ modifyItem.id ]: { count, item: modifyItem },
            } );
            setModifyItem( null );
          } }
        />
      ) }
    </ToolPage>
  );
};

export default PrintBarcodes;
