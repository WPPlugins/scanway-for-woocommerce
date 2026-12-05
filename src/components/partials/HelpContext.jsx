import { createContext, useContext, useState } from '@wordpress/element';
import { Button, ExternalLink, Modal } from '@wordpress/components';
import { close } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

const HelpContext = createContext( {
  setHelp: () => {},
  openHelp: () => {},
} );

export const useHelp = () => useContext( HelpContext );

export const HelpProvider = ( { children } ) => {
  const [ helpContent, setHelpContent ] = useState( null );
  const [ open, setOpen ] = useState( false );

  const setHelp = ( content ) => {
    setHelpContent( content );
  };

  const openHelp = () => {
    setOpen( true );
  };

  return (
    <HelpContext.Provider value={ { setHelp, openHelp } }>
      { children }

      { open && (
        <Modal
          title={ helpContent?.title ? `Help: ${ helpContent.title }` : 'Help' }
          onRequestClose={ () => setOpen( false ) }
        >
          { helpContent?.description && (
            <>
              { helpContent.description }
              <hr />
            </>
          ) }

          { helpContent?.helpLink && (
            <p>
              <ExternalLink
                href={ `https://athousandapps.com/${ helpContent.helpLink }` }
              >
                { __( 'See more details on using this page here.', 'scanway-for-woocommerce' ) }
              </ExternalLink>
            </p>
          ) }

          <p className="scanway-help-footer">
            { __(
              'Have questions or need some help? Contact us at',
              'scanway-for-woocommerce'
            ) }{ ' ' }
            <a href="mailto:support@athousandapps.com">
              support@athousandapps.com
            </a>
          </p>

          <Button
            variant="secondary"
            icon={ close }
            onClick={ () => setOpen( false ) }
          >
            { __( 'Close', 'scanway-for-woocommerce' ) }
          </Button>
        </Modal>
      ) }
    </HelpContext.Provider>
  );
};

export default HelpContext;
