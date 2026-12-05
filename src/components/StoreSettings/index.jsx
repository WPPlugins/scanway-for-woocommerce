import { useEffect, useState } from '@wordpress/element';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  CheckboxControl,
  Notice,
  RadioControl,
  Spinner,
  TextControl,
  ToggleControl,
} from '@wordpress/components';
import {
  cloudUpload,
  connection,
  payment,
  tag,
} from '@wordpress/icons';
import { __, sprintf } from '@wordpress/i18n';
import { checkHealth, openBillingPortal } from '../../redux/actions/shop';
import { fetchSettings, updateSettings } from '../../redux/actions/settings';
import { generateAllBarcodeImages } from '../../redux/actions/barcodes';
import ToolPage from '../partials/ToolPage';

export default function StoreSettings( { settings } ) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    loading,
    error,
    data: shop,
    health,
  } = useSelector( ( state ) => state.shop );
  const billing = useSelector( ( state ) => state.billing );
  const appSettings = useSelector( ( state ) => state.settings );
  const barcodes = useSelector( ( state ) => state.barcodes );

  const [ generateAllAcknowledged, setGenerateAllAcknowledged ] =
    useState( false );

  const [ settingsForm, setSettingsForm ] = useState( {} );
  const [ settingsDirty, setSettingsDirty ] = useState( false );

  useEffect( () => {
    if ( settings.workerUrl ) {
      dispatch( fetchSettings() );
    }
  }, [ dispatch, settings.workerUrl ] );

  useEffect( () => {
    setSettingsForm( appSettings.settings );
    setSettingsDirty( false );
  }, [ appSettings.settings ] );

  const [ billingOutcome ] = useState( () =>
    new URLSearchParams( window.location.search ).get( 'scanway_billing' )
  );

  useEffect( () => {
    const url = new URL( window.location.href );
    url.searchParams.delete( 'scanway_billing' );
    window.history.replaceState( {}, '', url );
  }, [] );

  const formatDate = ( iso ) =>
    iso ? new Date( iso ).toLocaleDateString() : null;

  const accessUntil = ( current ) =>
    formatDate( current.subscription?.endedAt ) ||
    formatDate( current.subscription?.cancelAt ) ||
    formatDate( current.subscription?.currentPeriodEnd ) ||
    __( 'the end of the prepaid term', 'scanway-for-woocommerce' );

  const updateForm = ( key, value ) => {
    setSettingsForm( { ...settingsForm, [ key ]: value } );
    setSettingsDirty( true );
  };

  const saveSettings = () => {
    dispatch( updateSettings( settingsForm ) );
  };

  const barcodeSettingsCard = () => (
    <Card className="scanway-settings-card scanway-barcode-card">
      <CardHeader>
        <h2>{ __( 'Barcode Settings', 'scanway-for-woocommerce' ) }</h2>
      </CardHeader>
      <CardBody>
        { appSettings.status === 'loading' && <Spinner /> }
        { appSettings.status === 'error' && (
          <Notice status="error" isDismissible={ false }>
            { appSettings.error }
          </Notice>
        ) }
        { appSettings.status === 'success' && (
          <div className="scanway-field-stack">
            <RadioControl
              label={ __( 'Barcode field', 'scanway-for-woocommerce' ) }
              help={ __(
                'The product field holding the barcode value. ScanWay generates barcode images from this field and uses it to find products when scanning.',
                'scanway-for-woocommerce'
              ) }
              selected={ settingsForm.barcode_image_generation_field || 'sku' }
              options={ [
                {
                  label: __( 'SKU', 'scanway-for-woocommerce' ),
                  value: 'sku',
                },
                {
                  label: __(
                    'Global Unique ID (GTIN, UPC, EAN, ISBN)',
                    'scanway-for-woocommerce'
                  ),
                  value: 'global_unique_id',
                },
                {
                  label: __( 'Product meta field', 'scanway-for-woocommerce' ),
                  value: 'meta',
                },
              ] }
              onChange={ ( value ) =>
                updateForm( 'barcode_image_generation_field', value )
              }
            />
            { settingsForm.barcode_image_generation_field === 'meta' && (
              <TextControl
                label={ __( 'Meta field key', 'scanway-for-woocommerce' ) }
                help={ __(
                  'The product or variation meta key holding the barcode value (for example _barcode or a key used by another plugin).',
                  'scanway-for-woocommerce'
                ) }
                value={ settingsForm.barcode_meta_key || '' }
                onChange={ ( value ) =>
                  updateForm( 'barcode_meta_key', value )
                }
              />
            ) }
            <RadioControl
              label={ __( 'Barcode image type', 'scanway-for-woocommerce' ) }
              help={ __(
                'The symbology ScanWay uses when generating barcode images.',
                'scanway-for-woocommerce'
              ) }
              selected={ settingsForm.barcode_image_symbol_type || 'code128' }
              options={ [
                { label: __( 'Code 128', 'scanway-for-woocommerce' ), value: 'code128' },
                { label: __( 'UPCA', 'scanway-for-woocommerce' ), value: 'upca' },
                { label: __( 'EAN13', 'scanway-for-woocommerce' ), value: 'ean13' },
                { label: __( 'EAN8', 'scanway-for-woocommerce' ), value: 'ean8' },
                { label: __( 'QR Code', 'scanway-for-woocommerce' ), value: 'qr' },
              ] }
              onChange={ ( value ) =>
                updateForm( 'barcode_image_symbol_type', value )
              }
            />
            <ToggleControl
              label={ __( 'Enable custom fields', 'scanway-for-woocommerce' ) }
              help={ __(
                'Allow custom fields in label templates. Specify product or variation meta keys by name to have their values appear on labels.',
                'scanway-for-woocommerce'
              ) }
              checked={ !! settingsForm.enable_custom_fields }
              onChange={ ( value ) =>
                updateForm( 'enable_custom_fields', value )
              }
            />
            <div className="scanway-gate-actions">
              <Button
                variant="primary"
                icon={ cloudUpload }
                onClick={ saveSettings }
                disabled={
                  ! settingsDirty ||
                  appSettings.updateStatus === 'saving' ||
                  ( settingsForm.barcode_image_generation_field === 'meta' &&
                    ! ( settingsForm.barcode_meta_key || '' ).trim() )
                }
                isBusy={ appSettings.updateStatus === 'saving' }
              >
                { __( 'Save settings', 'scanway-for-woocommerce' ) }
              </Button>
            </div>
            { settingsDirty && (
              <Notice status="warning" isDismissible={ false }>
                { __( 'Settings changes have not been saved.', 'scanway-for-woocommerce' ) }
              </Notice>
            ) }
            { appSettings.updateStatus === 'saved' && ! settingsDirty && (
              <Notice status="success" isDismissible={ false }>
                { __( 'Settings saved.', 'scanway-for-woocommerce' ) }
              </Notice>
            ) }
            { appSettings.updateStatus === 'error' && (
              <Notice status="error" isDismissible={ false }>
                { appSettings.error }
              </Notice>
            ) }
          </div>
        ) }
      </CardBody>
    </Card>
  );

  const barcodeFieldLabel = {
    sku: __( 'SKU', 'scanway-for-woocommerce' ),
    global_unique_id: __( 'Global Unique ID', 'scanway-for-woocommerce' ),
    meta: __( 'product meta field', 'scanway-for-woocommerce' ),
  }[ settingsForm.barcode_image_generation_field || 'sku' ];

  const symbolTypeLabel = {
    code128: __( 'Code 128', 'scanway-for-woocommerce' ),
    upca: __( 'UPCA', 'scanway-for-woocommerce' ),
    ean13: __( 'EAN13', 'scanway-for-woocommerce' ),
    ean8: __( 'EAN8', 'scanway-for-woocommerce' ),
    qr: __( 'QR Code', 'scanway-for-woocommerce' ),
  }[ settingsForm.barcode_image_symbol_type || 'code128' ];

  const generateAllCard = () => (
    <Card className="scanway-settings-card">
      <CardHeader>
        <h2>{ __( 'Generate All Barcode Images', 'scanway-for-woocommerce' ) }</h2>
      </CardHeader>
      <CardBody>
        <p>
          { sprintf(
            /* translators: %1$s: configured barcode field label, %2$s: barcode symbol type label. */
            __(
              'Generate barcode images for every product and variation in your catalog using the configured barcode field (%1$s) and image type (%2$s).',
              'scanway-for-woocommerce'
            ),
            barcodeFieldLabel,
            symbolTypeLabel
          ) }
        </p>
        <Notice status="warning" isDismissible={ false }>
          { __(
            'Existing barcode images will be deleted and replaced. Items without a barcode value will be skipped. This action cannot be undone.',
            'scanway-for-woocommerce'
          ) }
        </Notice>
        <CheckboxControl
          label={ __(
            'I understand existing barcode images will be replaced.',
            'scanway-for-woocommerce'
          ) }
          checked={ generateAllAcknowledged }
          onChange={ setGenerateAllAcknowledged }
        />
        <div className="scanway-gate-actions">
          <Button
            variant="primary"
            icon={ tag }
            disabled={
              ! generateAllAcknowledged ||
              barcodes.status === 'requesting' ||
              appSettings.status !== 'success'
            }
            isBusy={ barcodes.status === 'requesting' }
            onClick={ () => dispatch( generateAllBarcodeImages() ) }
          >
            { __( 'Generate All Barcode Images', 'scanway-for-woocommerce' ) }
          </Button>
        </div>
        { barcodes.generateActions.length > 0 && (
          <Notice status="info" isDismissible={ false }>
            { __(
              'Barcode image generation is in progress. Generated images appear on the Print Labels page as they complete.',
              'scanway-for-woocommerce'
            ) }
          </Notice>
        ) }
        { barcodes.status === 'error' && (
          <Notice status="error" isDismissible={ false }>
            { __(
              'Barcode image generation could not be started. Please try again.',
              'scanway-for-woocommerce'
            ) }
          </Notice>
        ) }
      </CardBody>
    </Card>
  );

  const subscribedPlan = ( current ) =>
    ( current.plans || [] ).find(
      ( plan ) => plan.id === current.subscription?.planId
    );

  const planPriceSuffix = ( plan ) =>
    plan.billing_interval > 1
      ? `/${ plan.billing_interval } ${ plan.billing_period }s`
      : `/${ plan.billing_period }`;

  const STATUS_LABELS = {
    active: __( 'Active', 'scanway-for-woocommerce' ),
    trialing: __( 'Free Trial', 'scanway-for-woocommerce' ),
    past_due: __( 'Payment Retry', 'scanway-for-woocommerce' ),
  };

  const statusBadge = ( status ) => (
    <span
      className={ `scanway-badge${
        [ 'active', 'trialing' ].includes( status )
          ? ' scanway-plan-badge'
          : ''
      }` }
    >
      { STATUS_LABELS[ status ] || status }
    </span>
  );

  const planSummary = ( current ) => {
    const plan = subscribedPlan( current );

    if ( ! plan ) {
      return (
        <p>
          { sprintf(
            /* translators: %1$s: subscription status, %2$s: plan description. */
            __( 'Subscription status: %1$s (%2$s).', 'scanway-for-woocommerce' ),
            current.subscription?.status || 'active',
            current.subscription?.plan || __( 'subscription', 'scanway-for-woocommerce' )
          ) }
        </p>
      );
    }

    return (
      <div className="scanway-subscription-plan">
        <h3 className="scanway-plan-name">
          { plan.name }{ ' ' }
          { statusBadge( current.subscription?.status || 'active' ) }
        </h3>
        <div className="scanway-plan-price">
          ${ plan.price }
          <span className="scanway-plan-period">
            { planPriceSuffix( plan ) }
          </span>
        </div>
        { plan.subtitle && (
          <div className="scanway-plan-subtitle">{ plan.subtitle }</div>
        ) }
        { current.subscription?.currentPeriodEnd && (
          <div className="scanway-plan-subtitle">
            { current.subscription?.cancelAtPeriodEnd
              ? sprintf(
                  /* translators: %s: date the prepaid term ends. */
                  __( 'Access until %s.', 'scanway-for-woocommerce' ),
                  formatDate( current.subscription.cancelAt ) ||
                    formatDate( current.subscription.currentPeriodEnd )
                )
              : sprintf(
                  /* translators: %s: next scheduled payment date. */
                  __( 'Next payment on %s.', 'scanway-for-woocommerce' ),
                  formatDate( current.subscription.currentPeriodEnd )
                ) }
          </div>
        ) }
      </div>
    );
  };

  const subscriptionView = ( current ) => {
    if ( current.subscription?.status === 'canceled' ) {
      return (
        <>
          <p>
            { sprintf(
              /* translators: %s: date the prepaid term ends. */
              __(
                'Subscription canceled - access continues until %s.',
                'scanway-for-woocommerce'
              ),
              accessUntil( current )
            ) }
          </p>
          <Button
            variant="primary"
            icon={ payment }
            onClick={ () => navigate( '/plans' ) }
          >
            { __( 'Choose a plan', 'scanway-for-woocommerce' ) }
          </Button>
        </>
      );
    }
    if ( current.entitled ) {
      return (
        <>
          { planSummary( current ) }
          <div className="scanway-gate-actions">
            <Button
              variant="secondary"
              icon={ payment }
              isBusy={ billing.status === 'loading' }
              disabled={ billing.status === 'loading' }
              onClick={ () => dispatch( openBillingPortal() ) }
            >
              { __( 'Manage subscription', 'scanway-for-woocommerce' ) }
            </Button>
          </div>
          <p>
            { __(
              'Update or cancel your plan, view and download invoices, and change payment methods in Stripe’s billing portal.',
              'scanway-for-woocommerce'
            ) }
          </p>
          <ToggleControl
            label={ __( 'Email receipts', 'scanway-for-woocommerce' ) }
            help={ __(
              'Email me a receipt each time a subscription payment succeeds.',
              'scanway-for-woocommerce'
            ) }
            checked={ !! settingsForm.receipt_emails }
            onChange={ ( value ) => updateForm( 'receipt_emails', value ) }
          />
          <div className="scanway-gate-actions">
            <Button
              variant="primary"
              icon={ cloudUpload }
              onClick={ saveSettings }
              disabled={ ! settingsDirty || appSettings.updateStatus === 'saving' }
              isBusy={ appSettings.updateStatus === 'saving' }
            >
              { __( 'Save settings', 'scanway-for-woocommerce' ) }
            </Button>
          </div>
          { settingsDirty && (
            <Notice status="warning" isDismissible={ false }>
              { __( 'Settings changes have not been saved.', 'scanway-for-woocommerce' ) }
            </Notice>
          ) }
          { appSettings.updateStatus === 'saved' && ! settingsDirty && (
            <Notice status="success" isDismissible={ false }>
              { __( 'Settings saved.', 'scanway-for-woocommerce' ) }
            </Notice>
          ) }
          { appSettings.updateStatus === 'error' && (
            <Notice status="error" isDismissible={ false }>
              { appSettings.error }
            </Notice>
          ) }
        </>
      );
    }
    return (
      <>
        <p>{ __( 'ScanWay requires an active subscription.', 'scanway-for-woocommerce' ) }</p>
        <Button
          variant="primary"
          icon={ payment }
          onClick={ () => navigate( '/plans' ) }
        >
          { __( 'Choose a plan', 'scanway-for-woocommerce' ) }
        </Button>
      </>
    );
  };

  return (
    <ToolPage
      title={ __( 'App Settings', 'scanway-for-woocommerce' ) }
      description={ __(
        'Connection and subscription settings for ScanWay on this store.',
        'scanway-for-woocommerce'
      ) }
      helpLink="inventory-management/app-settings-4/"
    >
      { billingOutcome === 'activated' && (
        <Notice status="success" isDismissible={ false }>
          { __( 'Your ScanWay subscription is now active.', 'scanway-for-woocommerce' ) }
        </Notice>
      ) }
      { billingOutcome === 'pending' && (
        <Notice status="warning" isDismissible={ false }>
          { __(
            'Checkout did not complete - no subscription was activated.',
            'scanway-for-woocommerce'
          ) }
        </Notice>
      ) }

      { barcodeSettingsCard() }

      { generateAllCard() }

      <Card className="scanway-settings-card">
        <CardHeader>
          <h2>{ __( 'Subscription', 'scanway-for-woocommerce' ) }</h2>
        </CardHeader>
        <CardBody>
          { loading && <Spinner /> }
          { error && (
            <Notice status="error" isDismissible={ false }>
              { error }
            </Notice>
          ) }
          { shop && (
            <>
              { subscriptionView( shop ) }
              { billing.status === 'loading' && <Spinner /> }
              { billing.status === 'error' && (
                <Notice status="error" isDismissible={ false }>
                  { billing.message }
                </Notice>
              ) }
            </>
          ) }
        </CardBody>
      </Card>

      <Card className="scanway-settings-card">
        <CardHeader>
          <h2>{ __( 'Server Connection', 'scanway-for-woocommerce' ) }</h2>
        </CardHeader>
        <CardBody>
          <p>
            { __( 'Store:', 'scanway-for-woocommerce' ) } <code>{ settings.storeUrl }</code>
          </p>
          { settings.workerUrl ? (
            <>
              <p>
                { __( 'Worker:', 'scanway-for-woocommerce' ) }{ ' ' }
                <code>{ settings.workerUrl }</code>
              </p>
              <Button
                variant="primary"
                icon={ connection }
                onClick={ () => dispatch( checkHealth() ) }
              >
                { __( 'Check worker connection', 'scanway-for-woocommerce' ) }
              </Button>
              { health.status === 'loading' && <Spinner /> }
              { health.status === 'ok' && (
                <Notice status="success" isDismissible={ false }>
                  { __( 'Connected:', 'scanway-for-woocommerce' ) }{ ' ' }
                  { JSON.stringify( health.body ) }
                </Notice>
              ) }
              { health.status === 'error' && (
                <Notice status="error" isDismissible={ false }>
                  { health.message }
                </Notice>
              ) }
            </>
          ) : (
            <Notice status="warning" isDismissible={ false }>
              { __(
                'No worker URL configured. Set the scanway_worker_url option or the SCANWAY_WORKER_URL constant.',
                'scanway-for-woocommerce'
              ) }
            </Notice>
          ) }
        </CardBody>
      </Card>

    </ToolPage>
  );
}
