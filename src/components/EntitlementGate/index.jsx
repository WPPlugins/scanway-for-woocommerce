import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button, Notice } from '@wordpress/components';
import { connection, payment } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

import { fetchShop } from '../../redux/actions/shop';
import LoadingPlaceholder from '../partials/LoadingPlaceholder';
import ToolPage from '../partials/ToolPage';

// Pages an unentitled store may still see. Everything else renders the
// sign-up prompt instead.
const UNGATED_PATHS = [ '/plans' ];

const SignUpPrompt = () => {
  const navigate = useNavigate();

  return (
    <ToolPage title={ __( 'ScanWay', 'scanway-for-woocommerce' ) } helpLink="inventory-management/getting-started-with-scanway-for-woocommerce/">
      <Notice status="info" isDismissible={ false }>
        <p>
          <strong>{ __( 'Activate ScanWay', 'scanway-for-woocommerce' ) }</strong>
        </p>
        <p>
          { __(
            'ScanWay requires an active subscription to use its tools. Choose a plan to get started.',
            'scanway-for-woocommerce'
          ) }
        </p>
      </Notice>
      <div className="scanway-gate-actions">
        <Button
          variant="primary"
          icon={ payment }
          onClick={ () => navigate( '/plans' ) }
        >
          { __( 'View plans', 'scanway-for-woocommerce' ) }
        </Button>
      </div>
      <p className="scanway-footer-note">
        { __(
          'By using the ScanWay app, you acknowledge that you have read and agree to A Thousand Apps Inc.’s',
          'scanway-for-woocommerce'
        ) }{ ' ' }
        <a
          rel="noreferrer"
          target="_blank"
          href="https://athousandapps.com/terms-of-service/"
        >
          { __( 'Terms of Service', 'scanway-for-woocommerce' ) }
        </a>{ ' ' }
        { __( 'and', 'scanway-for-woocommerce' ) }{ ' ' }
        <a
          rel="noreferrer"
          target="_blank"
          href="https://athousandapps.com/privacy-policy/"
        >
          { __( 'Privacy Notice', 'scanway-for-woocommerce' ) }
        </a>
        { ', ' }
        { __( 'both of which govern your use of this service.', 'scanway-for-woocommerce' ) }
      </p>
    </ToolPage>
  );
};

// Gates the whole app in two stages, evaluated on every route:
//   1. Connectivity - if GET /shop can't load, the store can't reach the
//      worker; show a check-connection gate with a retry button.
//      A successful retry advances automatically.
//   2. Entitlement - a connected store without an active subscription gets
//      the sign-up prompt on every page except /plans.
const EntitlementGate = ( { workerUrl, children } ) => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { loading, error, data: shop } = useSelector( ( state ) => state.shop );

  if ( ! shop ) {
    if ( ! workerUrl ) {
      return (
        <ToolPage title={ __( 'ScanWay', 'scanway-for-woocommerce' ) }>
          <Notice status="error" isDismissible={ false }>
            { __(
              'No app server is configured for ScanWay. Set the scanway_worker_url option or the SCANWAY_WORKER_URL constant.',
              'scanway-for-woocommerce'
            ) }
          </Notice>
        </ToolPage>
      );
    }

    if ( error ) {
      return (
        <ToolPage title={ __( 'ScanWay', 'scanway-for-woocommerce' ) }>
          <Notice status="error" isDismissible={ false }>
            <p>
              <strong>
                { __( 'ScanWay can’t reach the app server.', 'scanway-for-woocommerce' ) }
              </strong>
            </p>
            <p>{ error }</p>
          </Notice>
          <div className="scanway-gate-actions">
            <Button
              variant="primary"
              icon={ connection }
              isBusy={ loading }
              disabled={ loading }
              onClick={ () => dispatch( fetchShop() ) }
            >
              { __( 'Check connection', 'scanway-for-woocommerce' ) }
            </Button>
          </div>
        </ToolPage>
      );
    }

    return (
      <ToolPage title={ __( 'ScanWay', 'scanway-for-woocommerce' ) }>
        <LoadingPlaceholder />
        <LoadingPlaceholder />
        <LoadingPlaceholder />
      </ToolPage>
    );
  }

  if ( ! shop.entitled && ! UNGATED_PATHS.includes( location.pathname ) ) {
    return <SignUpPrompt />;
  }

  return children;
};

export default EntitlementGate;
