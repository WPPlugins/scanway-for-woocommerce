const settings = window.scanwaySettings || {};

// Intl handles the store currency's symbol and position; the localized
// WooCommerce settings are the fallback for currencies Intl doesn't know.
export const formatPrice = ( value ) => {
  const amount = Number( value ) || 0;

  try {
    return new Intl.NumberFormat( undefined, {
      style: 'currency',
      currency: settings.currency || 'USD',
    } ).format( amount );
  } catch {
    const symbol = settings.currencySymbol || '';
    const places = settings.priceDecimals ?? 2;
    const fixed = amount.toFixed( places );
    return settings.currencyPos === 'right'
      ? `${ fixed }${ symbol }`
      : `${ symbol }${ fixed }`;
  }
};
