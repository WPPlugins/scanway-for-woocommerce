import { TextControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

/**
 * Shared scan-input field for the scanning tools. The focus state shows
 * as a coloured status chip inside the label row so the ready/not-ready
 * state sits right next to the scan bar instead of floating as
 * ambiguous help text underneath it.
 */
const ScanField = ( {
  label,
  value,
  onChange,
  focused,
  disabled,
  onFocus,
  onBlur,
} ) => (
  <TextControl
    label={
      <span className="scanway-scan-label">
        <span>{ label }</span>
        <span
          className={ `scanway-scan-status scanway-scan-status--${
            focused && ! disabled ? 'ready' : 'idle'
          }` }
        >
          { focused && ! disabled
            ? __( 'Ready', 'scanway-for-woocommerce' )
            : __( 'Not ready', 'scanway-for-woocommerce' ) }
        </span>
      </span>
    }
    value={ value }
    onChange={ onChange }
    placeholder={
      focused
        ? __( 'Scan barcode', 'scanway-for-woocommerce' )
        : __( 'Click here to begin scanning', 'scanway-for-woocommerce' )
    }
    disabled={ disabled }
    onFocus={ onFocus }
    onBlur={ onBlur }
    autoComplete="off"
  />
);

export default ScanField;
