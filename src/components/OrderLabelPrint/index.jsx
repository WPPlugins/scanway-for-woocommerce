import { useEffect, useState } from '@wordpress/element';
import { useDispatch, useSelector } from 'react-redux';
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
  arrowLeft,
  arrowRight,
  download as downloadIcon,
  update,
} from '@wordpress/icons';
import { __, sprintf } from '@wordpress/i18n';

import ToolPage from '../partials/ToolPage';
import NoLabelTemplatesBox from '../partials/NoLabelTemplatesBox';
import { indexBarcodeTemplates } from '../../redux/actions/barcodeTemplates';
import { fetchSettings } from '../../redux/actions/settings';
import { fetchIncompleteOrders } from '../../redux/actions/pickOrder';
import { requestOrderPrint } from '../../redux/actions/prints';

const settings = window.scanwaySettings || {};

// The label queue includes on-hold orders - they're paused but still
// unfulfilled, so they still need labels. Pick + Verify's view of the
// same endpoint stays processing-only.
const ORDER_STATUSES = 'processing,on-hold';

const STATUS_LABELS = {
  processing: __( 'Processing', 'scanway-for-woocommerce' ),
  'on-hold': __( 'On hold', 'scanway-for-woocommerce' ),
};

const OrderLabelPrint = () => {
  const dispatch = useDispatch();
  const barcodeTemplates = useSelector( ( state ) => state.barcodeTemplates );
  const prints = useSelector( ( state ) => state.prints );
  const incompleteOrders = useSelector(
    ( state ) => state.pickOrder.incompleteOrders
  );
  const enableCustomFields = useSelector(
    ( state ) => state.settings.settings?.enable_custom_fields
  );
  const { orders, pagination } = incompleteOrders;

  const [ submitted, setSubmitted ] = useState( false );
  const [ activeTemplate, setActiveTemplate ] = useState( null );
  const [ orderPage, setOrderPage ] = useState( 1 );

  useEffect( () => {
    dispatch( indexBarcodeTemplates() );
    dispatch( fetchSettings() );
  }, [ dispatch ] );

  useEffect( () => {
    dispatch( fetchIncompleteOrders( orderPage, ORDER_STATUSES ) );
  }, [ dispatch, orderPage ] );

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
    if ( prints.downloadUrl && submitted ) {
      window.open( prints.downloadUrl, '_blank' );
      setSubmitted( false );
    }
  }, [ prints.downloadUrl, submitted ] );

  const templateOptions = barcodeTemplates.templates.map( ( template ) => ( {
    label: template.template_name,
    value: template.uuid,
  } ) );

  const download = ( orderId ) => {
    dispatch(
      requestOrderPrint( orderId, activeTemplate.uuid, {
        customFieldOptions: activeTemplate?.custom_field_options || [],
        enableCustomFields,
      } )
    );
    setSubmitted( true );
  };

  const canPrint = activeTemplate?.uuid && prints.status !== 'requesting';

  return (
    <ToolPage
      title={ __( 'Print Labels for Orders', 'scanway-for-woocommerce' ) }
      description={ __(
        'Choose a label template, then download labels for an unfulfilled order. Each ordered item gets one label per unit ordered.',
        'scanway-for-woocommerce'
      ) }
      helpLink="inventory-management/print-labels-for-orders/"
    >
      <Card className="scanway-settings-card">
        <CardHeader>
          <h2>{ __( 'Print Template', 'scanway-for-woocommerce' ) }</h2>
        </CardHeader>
        <CardBody>
          { barcodeTemplates.status === 'success' &&
            barcodeTemplates.templates.length > 0 && (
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

          { barcodeTemplates.status === 'success' &&
            barcodeTemplates.templates.length === 0 && <NoLabelTemplatesBox /> }

          { barcodeTemplates.status !== 'success' && (
            <span className="scanway-inline-spinner">
              <Spinner /> { __( 'Loading templates…', 'scanway-for-woocommerce' ) }
            </span>
          ) }

          { canPrint && (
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
          ) }

          { prints.status === 'requesting' && (
            <span className="scanway-inline-spinner">
              <Spinner /> { __( 'Generating print file…', 'scanway-for-woocommerce' ) }
            </span>
          ) }

          { prints.status === 'error' && (
            <Notice status="error" isDismissible={ false }>
              { prints.errors ||
                __(
                  'The print file could not be generated. Please try again.',
                  'scanway-for-woocommerce'
                ) }
            </Notice>
          ) }

          { prints.missingBarcodeCount > 0 && (
            <Notice status="warning" isDismissible={ false }>
              { sprintf(
                /* translators: %d: number of items without a generated barcode image */
                __(
                  '%d ordered item(s) have no generated barcode image - those labels will print without a barcode.',
                  'scanway-for-woocommerce'
                ),
                prints.missingBarcodeCount
              ) }
            </Notice>
          ) }
        </CardBody>
      </Card>

      <Card className="scanway-settings-card">
        <CardHeader>
          <h2>{ __( 'Unfulfilled Orders', 'scanway-for-woocommerce' ) }</h2>
        </CardHeader>
        <CardBody>
          { incompleteOrders.status === 'requesting' && (
            <span className="scanway-inline-spinner">
              <Spinner />
              { __( 'Loading unfulfilled orders…', 'scanway-for-woocommerce' ) }
            </span>
          ) }

          { incompleteOrders.status === 'failure' && (
            <Notice status="error" isDismissible={ false }>
              { incompleteOrders.error ||
                __( 'Could not load unfulfilled orders.', 'scanway-for-woocommerce' ) }
            </Notice>
          ) }

          { incompleteOrders.status === 'success' && orders.length === 0 && (
            <Notice status="info" isDismissible={ false }>
              { __(
                'You are all caught up! Orders awaiting fulfillment (Processing or On hold status) will appear here.',
                'scanway-for-woocommerce'
              ) }
            </Notice>
          ) }

          { orders.length > 0 && (
            <table className="scanway-table">
              <thead>
                <tr>
                  <th>{ __( 'Order', 'scanway-for-woocommerce' ) }</th>
                  <th>{ __( 'Status', 'scanway-for-woocommerce' ) }</th>
                  <th>{ __( 'Date', 'scanway-for-woocommerce' ) }</th>
                  <th>{ __( 'Items', 'scanway-for-woocommerce' ) }</th>
                  <th>{ __( 'Ship To', 'scanway-for-woocommerce' ) }</th>
                  <th>{ __( 'Customer Note', 'scanway-for-woocommerce' ) }</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                { orders.map( ( order ) => (
                  <tr key={ order.id }>
                    <td>
                      <a
                        href={ `${ settings.orderEditUrl }${ order.id }` }
                        target="_blank"
                        rel="noreferrer"
                      >
                        <strong>#{ order.number }</strong>
                      </a>
                    </td>
                    <td>{ STATUS_LABELS[ order.status ] || order.status }</td>
                    <td>{ new Date( order.date_created ).toLocaleString() }</td>
                    <td>{ order.items_total }</td>
                    <td>
                      { order.shipping
                        ? [
                            order.shipping.city,
                            order.shipping.state,
                            order.shipping.country,
                          ]
                            .filter( Boolean )
                            .join( ', ' )
                        : '—' }
                    </td>
                    <td>
                      { order.customer_note ? __( 'Yes', 'scanway-for-woocommerce' ) : '—' }
                    </td>
                    <td>
                      <Button
                        variant="primary"
                        icon={ downloadIcon }
                        onClick={ () => download( order.id ) }
                        isBusy={ submitted && prints.status === 'requesting' }
                        disabled={ ! canPrint }
                      >
                        { __( 'Download Labels', 'scanway-for-woocommerce' ) }
                      </Button>
                    </td>
                  </tr>
                ) ) }
              </tbody>
            </table>
          ) }

          <div className="scanway-row-actions">
            <Button
              variant="secondary"
              icon={ update }
              onClick={ () =>
                dispatch( fetchIncompleteOrders( orderPage, ORDER_STATUSES ) )
              }
            >
              { __( 'Refresh Orders', 'scanway-for-woocommerce' ) }
            </Button>
            <Button
              variant="secondary"
              icon={ arrowLeft }
              disabled={ ! pagination || ! pagination.has_previous_page }
              onClick={ () => setOrderPage( orderPage - 1 ) }
            >
              { __( 'Previous Page', 'scanway-for-woocommerce' ) }
            </Button>
            <Button
              variant="secondary"
              icon={ arrowRight }
              iconPosition="right"
              disabled={ ! pagination || ! pagination.has_next_page }
              onClick={ () => setOrderPage( orderPage + 1 ) }
            >
              { __( 'Next Page', 'scanway-for-woocommerce' ) }
            </Button>
          </div>
        </CardBody>
      </Card>
    </ToolPage>
  );
};

export default OrderLabelPrint;
