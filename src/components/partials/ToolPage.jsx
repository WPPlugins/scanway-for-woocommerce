import { useEffect } from '@wordpress/element';

import { useHelp } from './HelpContext';

const ToolPage = ( { children, title, description, helpLink, noHelp } ) => {
  const { setHelp } = useHelp();

  useEffect( () => {
    if ( ! noHelp ) {
      setHelp( { title, description, helpLink } );
    }

    return () => {
      if ( ! noHelp ) {
        setHelp( null );
      }
    };
    // Help content is registered once per page mount, like the other
    // ScanWay apps; changing title mid-page is not supported.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [] );

  return (
    <div className="scanway-tool-page">
      { title && <h2 className="scanway-tool-page-title">{ title }</h2> }
      { children }
    </div>
  );
};

export default ToolPage;
