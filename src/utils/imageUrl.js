// Product image URLs carry the scheme WordPress was serving when the
// worker fetched them — through the dev tunnel that's https, but
// wp-admin here is plain http and the browser refuses the upgrade.
// Same-host images render fine path-relative; off-host images (CDNs)
// keep their absolute URL.
export const imageUrl = ( url ) => {
  try {
    const parsed = new URL( url );
    if ( parsed.host === window.location.host ) {
      return `${ parsed.pathname }${ parsed.search }`;
    }
  } catch {
    // Not a parseable URL — render as given.
  }
  return url;
};
