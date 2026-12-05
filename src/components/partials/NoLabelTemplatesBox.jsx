import { Link } from 'react-router-dom';
import { Button, ExternalLink, Notice } from '@wordpress/components';
import { plus } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

const NoLabelTemplatesBox = () => {
  return (
    <Notice
      status="warning"
      isDismissible={ false }
      className="scanway-no-label-templates"
      spokenMessage={ __(
        "You don't have any label templates saved.",
        'scanway-for-woocommerce'
      ) }
    >
      <h3>{ __( 'Create a label template', 'scanway-for-woocommerce' ) }</h3>
      <p>
        <strong>
          { __( "You don't have any label templates saved.", 'scanway-for-woocommerce' ) }
        </strong>
      </p>
      <p>
        <ExternalLink href="https://athousandapps.com/inventory-management/label-templates/">
          { __( 'Read about label templates here', 'scanway-for-woocommerce' ) }
        </ExternalLink>
      </p>
      <Link to="/templates/new">
        <Button variant="primary" icon={ plus }>
          { __( 'Create a label template', 'scanway-for-woocommerce' ) }
        </Button>
      </Link>
    </Notice>
  );
};

export default NoLabelTemplatesBox;
