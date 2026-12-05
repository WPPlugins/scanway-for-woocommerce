import { useState } from '@wordpress/element';
import { useDispatch, useSelector } from 'react-redux';
import { Button, Card, CardBody, Notice } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import { Icon, calendar, check, payment } from '@wordpress/icons';

import { startCheckout, openBillingPortal } from '../../redux/actions/shop';
import ToolPage from '../partials/ToolPage';
import {
  ToggleGroupControl,
  ToggleGroupControlOption,
} from '../partials/ToggleGroupControl';

// Used only when /shop didn't send plans - the worker is the source of
// truth so pricing/period changes don't need a plugin release.
const DEFAULT_PLANS = [
  {
    id: 'scanway-monthly',
    name: 'ScanWay Monthly',
    price: 9.99,
    currency: 'USD',
    billing_period: 'month',
    billing_interval: 1,
  },
  {
    id: 'scanway-yearly',
    name: 'ScanWay Yearly',
    price: 113.88,
    currency: 'USD',
    billing_period: 'year',
    billing_interval: 1,
  },
  {
    id: 'scanway-biennial',
    name: 'ScanWay 2-Year',
    price: 191.76,
    currency: 'USD',
    billing_period: 'year',
    billing_interval: 2,
  },
];

// Marketing copy per plan id; unknown ids get the generic list so
// backend-added plans still render sensibly before a plugin update.
const SCANWAY_FEATURES = [
  __( 'Barcode label printing for products and variations', 'scanway-for-woocommerce' ),
  __( 'Customizable label templates', 'scanway-for-woocommerce' ),
  __( 'Label printing from orders', 'scanway-for-woocommerce' ),
  __( 'Order pick and verify', 'scanway-for-woocommerce' ),
  __( 'Live and batch inventory tools', 'scanway-for-woocommerce' ),
  __( 'Email support', 'scanway-for-woocommerce' ),
];

const PLAN_FEATURES = {
  'scanway-monthly': SCANWAY_FEATURES,
  'scanway-yearly': SCANWAY_FEATURES,
  'scanway-biennial': SCANWAY_FEATURES,
};

const DEFAULT_FEATURES = [
  __( 'Barcode label printing', 'scanway-for-woocommerce' ),
  __( 'Order and inventory tools', 'scanway-for-woocommerce' ),
  __( 'Email support', 'scanway-for-woocommerce' ),
];

// Period switch tabs are keyed by period + interval so yearly and
// biennial plans don't share a "Yearly" tab.
const periodKey = ( plan ) =>
  `${ plan.billing_period }:${ plan.billing_interval || 1 }`;

const PERIOD_LABELS = {
  'month:1': __( 'Monthly', 'scanway-for-woocommerce' ),
  'year:1': __( 'Yearly', 'scanway-for-woocommerce' ),
  'year:2': __( 'Every 2 years', 'scanway-for-woocommerce' ),
};

const periodLabel = ( key ) => {
  if ( PERIOD_LABELS[ key ] ) {
    return PERIOD_LABELS[ key ];
  }
  const [ period, interval ] = key.split( ':' );
  return interval === '1' ? period : `${ interval } ${ period }s`;
};

// "/month", "/year", "/2 years" under the plan price.
const priceSuffix = ( plan ) =>
  plan.billing_interval > 1
    ? `/${ plan.billing_interval } ${ plan.billing_period }s`
    : `/${ plan.billing_period }`;

const PlanCard = ( { plan, subscription, canSwitch } ) => {
  const dispatch = useDispatch();
  const billing = useSelector( ( state ) => state.billing );
  const features = PLAN_FEATURES[ plan.id ] || DEFAULT_FEATURES;

  const busy = billing.status === 'loading';

  // Current plan: prefer plan_id, fall back to the stored display string
  // for subscriptions written before plan_id existed.
  const isCurrent =
    subscription?.planId === plan.id ||
    ( ! subscription?.planId &&
      subscription?.plan === `${ plan.price } ${ plan.billing_period }ly` );

  let action = null;
  if ( isCurrent ) {
    action = (
      <Button
        variant="secondary"
        className="scanway-plan-signup"
        icon={ check }
        disabled
      >
        { __( 'Current plan', 'scanway-for-woocommerce' ) }
      </Button>
    );
  } else if ( canSwitch ) {
    // Switching an existing subscription runs in the Stripe Billing
    // Portal - the page-level Manage button takes the merchant there,
    // so per-plan cards show no action in manage mode.
    action = null;
  } else {
    action = (
      <Button
        variant="primary"
        className="scanway-plan-signup"
        icon={ payment }
        isBusy={ busy }
        disabled={ busy }
        onClick={ () => dispatch( startCheckout( plan ) ) }
      >
        { sprintf(
          /* translators: %s: plan name. */
          __( 'Sign up for %s', 'scanway-for-woocommerce' ),
          plan.name
        ) }
      </Button>
    );
  }

  return (
    <Card className="scanway-plan-card">
      <CardBody>
        <h3 className="scanway-plan-name">
          { plan.name }
          { isCurrent && (
            <span className="scanway-badge scanway-plan-badge">
              { __( 'Current', 'scanway-for-woocommerce' ) }
            </span>
          ) }
        </h3>
        <div className="scanway-plan-price">
          ${ plan.price }
          <span className="scanway-plan-period">{ priceSuffix( plan ) }</span>
        </div>
        { plan.subtitle && (
          <div className="scanway-plan-subtitle">{ plan.subtitle }</div>
        ) }
        { plan.trial_length &&
          plan.trial_period &&
          ! subscription?.subscriptionId && (
            <div className="scanway-plan-trial">
              { sprintf(
                /* translators: %s: trial length, e.g. "7 days". */
                __( 'Free for the first %s', 'scanway-for-woocommerce' ),
                `${ plan.trial_length } ${ plan.trial_period }${
                  plan.trial_length > 1 ? 's' : ''
                }`
              ) }
            </div>
          ) }
        <ul className="scanway-plan-features">
          { features.map( ( feature, index ) => (
            <li key={ index }>
              <Icon icon={ check } />
              <span>{ feature }</span>
            </li>
          ) ) }
        </ul>
        { action }
      </CardBody>
    </Card>
  );
};

export default function PlansPage() {
  const dispatch = useDispatch();
  const shop = useSelector( ( state ) => state.shop.data );
  const billing = useSelector( ( state ) => state.billing );

  const plans =
    shop?.plans && shop.plans.length > 0 ? shop.plans : DEFAULT_PLANS;
  const periods = [ ...new Set( plans.map( periodKey ) ) ];

  // In manage mode, land on the tab containing the current plan.
  const currentPlan = plans.find(
    ( p ) => p.id === shop?.subscription?.planId
  );
  const [ period, setPeriod ] = useState(
    currentPlan ? periodKey( currentPlan ) : periods[ 0 ]
  );
  const selectedPeriod = periods.includes( period ) ? period : periods[ 0 ];
  const visiblePlans =
    periods.length > 1
      ? plans.filter( ( p ) => periodKey( p ) === selectedPeriod )
      : plans;

  const subscription = shop?.subscription;
  const entitled = shop?.entitled;
  const canSwitch =
    entitled && [ 'active', 'trialing' ].includes( subscription?.status );

  return (
    <ToolPage
      title={
        entitled
          ? __( 'Manage plan', 'scanway-for-woocommerce' )
          : __( 'Choose a plan', 'scanway-for-woocommerce' )
      }
      description={
        entitled
          ? __(
              'Manage this store’s ScanWay subscription or compare other plans.',
              'scanway-for-woocommerce'
            )
          : __(
              'Pick a ScanWay subscription to activate the app on this store.',
              'scanway-for-woocommerce'
            )
      }
      helpLink="inventory-management/choosing-and-managing-your-plan/"
    >
      { billing.status === 'error' && (
        <Notice status="error" isDismissible={ false }>
          { billing.message }
        </Notice>
      ) }

      { periods.length > 1 && (
        <div className="scanway-plan-period-switch">
          <ToggleGroupControl
            label={ __( 'Billing period', 'scanway-for-woocommerce' ) }
            hideLabelFromVision
            value={ selectedPeriod }
            onChange={ setPeriod }
            __nextHasNoMarginBottom
          >
            { periods.map( ( p ) => (
              <ToggleGroupControlOption
                key={ p }
                value={ p }
                aria-label={ periodLabel( p ) }
                label={
                  <>
                    <Icon
                      className="scanway-toggle-icon"
                      icon={ calendar }
                      size={ 18 }
                    />
                    { periodLabel( p ) }
                  </>
                }
              />
            ) ) }
          </ToggleGroupControl>
        </div>
      ) }

      <div className="scanway-plans">
        { visiblePlans.map( ( plan ) => (
          <PlanCard
            key={ plan.id }
            plan={ plan }
            subscription={ subscription }
            canSwitch={ canSwitch }
          />
        ) ) }
      </div>

      { canSwitch && (
        <>
          <div className="scanway-gate-actions">
            <Button
              variant="primary"
              icon={ payment }
              isBusy={ billing.status === 'loading' }
              disabled={ billing.status === 'loading' }
              onClick={ () => dispatch( openBillingPortal() ) }
            >
              { __( 'Manage subscription', 'scanway-for-woocommerce' ) }
            </Button>
          </div>
          <p className="scanway-footer-note">
            { __(
              'Plan changes are confirmed - including any prorated amount - in Stripe’s billing portal before they’re applied.',
              'scanway-for-woocommerce'
            ) }
          </p>
        </>
      ) }

      <p className="scanway-footer-note">
        { __(
          'Prices in USD. Applicable taxes are added at checkout.',
          'scanway-for-woocommerce'
        ) }
      </p>
    </ToolPage>
  );
}
