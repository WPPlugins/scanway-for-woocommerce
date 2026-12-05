import { Spinner } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

const LoadingSpinner = ( { statusText } ) => {
  return (
    <span className="scanway-loading-spinner">
      <Spinner />
      <span>{ statusText || __( 'Loading Preview', 'scanway-for-woocommerce' ) }</span>
    </span>
  );
};

export default LoadingSpinner;
