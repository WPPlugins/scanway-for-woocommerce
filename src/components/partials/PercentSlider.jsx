import { RangeControl } from '@wordpress/components';

const PercentSlider = ( { id, value, onChange, disabled } ) => {
  return (
    <RangeControl
      id={ id }
      min={ 0 }
      max={ 100 }
      step={ 1 }
      value={ parseInt( value ) || 0 }
      disabled={ disabled }
      onChange={ ( next ) => onChange( parseInt( next ) || 0 ) }
      renderTooltipContent={ ( next ) => `${ next }%` }
      showTooltip
      withInputField={ false }
      __next40pxDefaultSize
      __nextHasNoMarginBottom
    />
  );
};

export default PercentSlider;
