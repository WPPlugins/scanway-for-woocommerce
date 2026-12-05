import { useEffect } from '@wordpress/element';
import { useDispatch, useSelector } from 'react-redux';
import { Button, Notice, Spinner } from '@wordpress/components';
import { download as downloadIcon } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

import ToolPage from '../partials/ToolPage';
import {
  getLiveResults,
  getLiveResult,
} from '../../redux/actions/batchInventoryResults';

const LiveResults = () => {
  const dispatch = useDispatch();
  const { liveResults, isFetching, isDownloading, downloadUrl } = useSelector(
    ( state ) => state.batchInventoryResults
  );

  useEffect( () => {
    dispatch( getLiveResults() );
  }, [ dispatch ] );

  useEffect( () => {
    if ( downloadUrl ) {
      window.open( downloadUrl, '_blank' );
    }
  }, [ downloadUrl ] );

  return (
    <ToolPage
      title={ __( 'Live Session Results', 'scanway-for-woocommerce' ) }
      description={ __(
        'Saved Live Modify sessions can be downloaded here as CSV files.',
        'scanway-for-woocommerce'
      ) }
      helpLink="inventory-management/live-inventory-modification-4/"
    >
      <Notice status="info" isDismissible={ false }>
        { __(
          'Save a session from the Live Modify tool with "Save and Clear Session" to see it listed here.',
          'scanway-for-woocommerce'
        ) }
      </Notice>

      <div className="scanway-settings-card">
        <h3>{ __( 'Saved Session CSVs', 'scanway-for-woocommerce' ) }</h3>

        { isFetching && <Spinner /> }

        { ! isFetching && liveResults.length === 0 && (
          <p>{ __( 'No live inventory modification sessions found.', 'scanway-for-woocommerce' ) }</p>
        ) }

        { ! isFetching && liveResults.length > 0 && (
          <table className="scanway-table">
            <thead>
              <tr>
                <th>{ __( 'CSV Saved Date', 'scanway-for-woocommerce' ) }</th>
                <th>{ __( 'Download', 'scanway-for-woocommerce' ) }</th>
              </tr>
            </thead>
            <tbody>
              { liveResults.map( ( csv ) => (
                <tr className="scanway-item-row" key={ csv }>
                  <td>{ csv }</td>
                  <td>
                    <Button
                      variant="primary"
                      icon={ downloadIcon }
                      isBusy={ isDownloading }
                      disabled={ isDownloading }
                      onClick={ () => dispatch( getLiveResult( csv ) ) }
                    >
                      { __( 'Download', 'scanway-for-woocommerce' ) }
                    </Button>
                  </td>
                </tr>
              ) ) }
            </tbody>
          </table>
        ) }
      </div>
    </ToolPage>
  );
};

export default LiveResults;
