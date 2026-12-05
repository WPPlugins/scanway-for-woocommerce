import { Link } from 'react-router-dom';
import { Button, Notice } from '@wordpress/components';
import { seen } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

const SubmittedMessage = () => (
  <Notice
    status="success"
    isDismissible={ false }
    spokenMessage={ __(
      'Changes submitted. Results appear on the Batch Changes page as each item is processed.',
      'scanway-for-woocommerce'
    ) }
  >
    <p>
      <strong>{ __( 'Changes Submitted', 'scanway-for-woocommerce' ) }</strong>
    </p>
    <p>
      { __(
        'Your changes have been submitted. Results appear on the Batch Changes page as each item is processed.',
        'scanway-for-woocommerce'
      ) }
    </p>
    <Link to="/update_results">
      <Button variant="secondary" icon={ seen }>
        { __( 'View Results', 'scanway-for-woocommerce' ) }
      </Button>
    </Link>
  </Notice>
);

export default SubmittedMessage;
