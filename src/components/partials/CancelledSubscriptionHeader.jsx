import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Button, Notice } from '@wordpress/components';
import { payment } from '@wordpress/icons';
import { __, sprintf } from '@wordpress/i18n';
import { startCheckout } from '../../redux/actions/shop';

const CancelledSubscriptionHeader = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const shop = useSelector( ( state ) => state.shop.data );

  // Stripe keeps status 'active' while cancel_at_period_end winds the
  // term down - 'canceled' only lands at the end. Show the expiring
  // banner for the whole pending-cancel window, not just the end state.
  const pendingCancel =
    shop?.subscription?.cancelAtPeriodEnd || shop?.subscription?.cancelAt;

  if ( shop?.subscription?.status !== 'canceled' && ! pendingCancel ) {
    return null;
  }

  // Re-subscribe on the plan they had - plan_id survives cancellation on
  // the shop record. If it's gone or retired, fall back to the picker
  // (which lands on that plan's tab anyway) rather than a bare checkout,
  // which would silently default to the first plan.
  const previousPlan = shop.plans?.find(
    ( plan ) => plan.id === shop.subscription.planId
  );

  // Only offer resubscribe once access has actually ended. A canceled
  // subscription stays entitled until the prepaid term ends (cancel_at,
  // else the last period end) - inviting checkout while it runs would
  // start a second subscription billed now.
  const entitled = shop.entitled;
  const expiresOn =
    shop.subscription.cancelAt || shop.subscription.currentPeriodEnd;

  const message = entitled
    ? sprintf(
        /* translators: %s: date the prepaid term ends. */
        __( 'Your subscription is set to expire on %s.', 'scanway-for-woocommerce' ),
        expiresOn
          ? new Date( expiresOn ).toLocaleDateString()
          : __( 'the end of the term', 'scanway-for-woocommerce' )
      )
    : __( 'Your subscription has been canceled.', 'scanway-for-woocommerce' );

  return (
    <div className="scanway-cancelled-subscription">
      <Notice
        status="warning"
        isDismissible={ false }
        spokenMessage={ message }
      >
        <strong>
          { entitled
            ? __( 'Expiring subscription', 'scanway-for-woocommerce' )
            : __( 'Subscription canceled', 'scanway-for-woocommerce' ) }
        </strong>
        <p>{ message }</p>
        { ! entitled && (
          <Button
            variant="secondary"
            icon={ payment }
            onClick={ () =>
              previousPlan
                ? dispatch( startCheckout( previousPlan ) )
                : navigate( '/plans' )
            }
          >
            { __( 'Subscribe again', 'scanway-for-woocommerce' ) }
          </Button>
        ) }
      </Notice>
    </div>
  );
};

export default CancelledSubscriptionHeader;
