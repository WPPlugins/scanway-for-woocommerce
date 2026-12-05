import { useEffect } from '@wordpress/element';
import { useDispatch, useSelector } from 'react-redux';
import { Button, Notice, Spinner, Tooltip } from '@wordpress/components';
import { download as downloadIcon } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

import ToolPage from '../partials/ToolPage';
import LoadingPlaceholder from '../partials/LoadingPlaceholder';
import { downloadCsv } from '../../utils/csv';
import {
  getBatchResults,
  getResultRow,
} from '../../redux/actions/batchInventoryResults';

const ACTION_LABELS = {
  add: __( 'Add', 'scanway-for-woocommerce' ),
  subtract: __( 'Reduce', 'scanway-for-woocommerce' ),
  set: __( 'Update', 'scanway-for-woocommerce' ),
};

const itemStatus = ( item ) =>
  item.result?.status || item.status || 'pending';

const StatusBadge = ( { item, actionType } ) => {
  const status = itemStatus( item );

  if ( status === 'fetching' || status === 'pending' ) {
    return (
      <span className="scanway-inline-spinner">
        <Spinner /> { __( 'Pending', 'scanway-for-woocommerce' ) }
      </span>
    );
  }
  if ( status === 'success' ) {
    if (
      item.quantity === 0 &&
      ( actionType === 'add' || actionType === 'subtract' )
    ) {
      return <span className="scanway-option-badge">{ __( 'No change', 'scanway-for-woocommerce' ) }</span>;
    }
    return (
      <span className="scanway-stock-badge scanway-status-success">
        { __( 'Success', 'scanway-for-woocommerce' ) }
      </span>
    );
  }

  const message = item.result?.error_message || __( 'Failed', 'scanway-for-woocommerce' );
  return (
    <Tooltip text={ message }>
      <span className="scanway-missing-badge scanway-status-error">
        { __( 'Error', 'scanway-for-woocommerce' ) }
      </span>
    </Tooltip>
  );
};

const downloadActions = ( result ) => {
  const rows = [
    [
      'Change ID',
      'Change reason',
      'Notes',
      'Change requested date',
      'Change type',
      'Product',
      'SKU',
      'Barcode',
      'Quantity',
      'Result',
    ],
    ...( result.batch_body?.items || [] ).map( ( item ) => [
      result.batch_id,
      result.batch_body?.reason,
      result.comments,
      result.date_time,
      result.action_type,
      item.name,
      item.sku,
      item.barcode_value,
      item.quantity,
      itemStatus( item ),
    ] ),
  ];

  downloadCsv( `batch-change-${ result.batch_id }.csv`, rows );
};

const BatchUpdateResults = () => {
  const dispatch = useDispatch();
  const { batchResults, status, isFetching } = useSelector(
    ( state ) => state.batchInventoryResults
  );

  useEffect( () => {
    dispatch( getBatchResults() );
  }, [ dispatch ] );

  // Items still pending a result are polled until they resolve. Items
  // in flight ('fetching') or whose fetch failed are left alone - the
  // reducer updates them via ROW_SUCCESS/ROW_FAILURE.
  useEffect( () => {
    const pending = [];
    batchResults.forEach( ( result ) => {
      ( result.batch_body?.items || [] ).forEach( ( item ) => {
        const needsResult =
          ! item.result || item.result.status === 'pending';
        if (
          needsResult &&
          item.status !== 'fetching' &&
          item.status !== 'failed'
        ) {
          pending.push( [ result.batch_id, item.action_id ] );
        }
      } );
    } );

    if ( pending.length === 0 ) {
      return undefined;
    }

    const interval = setInterval(
      () =>
        pending.forEach( ( [ batchId, actionId ] ) =>
          dispatch( getResultRow( batchId, actionId ) )
        ),
      3000
    );
    return () => clearInterval( interval );
  }, [ batchResults, dispatch ] );

  if ( status !== 'success' || isFetching ) {
    return (
      <ToolPage
        title={ __( 'Batch Update Results', 'scanway-for-woocommerce' ) }
        helpLink="inventory-management/viewing-batch-changes/"
      >
        <LoadingPlaceholder />
      </ToolPage>
    );
  }

  return (
    <ToolPage
      title={ __( 'Batch Update Results', 'scanway-for-woocommerce' ) }
      description={ __(
        'The results for batch inventory adds, updates and reductions appear here. Changes made from live modifications are not saved here - download those from the Live Modify session.',
        'scanway-for-woocommerce'
      ) }
      helpLink="inventory-management/viewing-batch-changes/"
    >
      <Notice status="info" isDismissible={ false }>
        { __(
          'Batch update results are only stored for 2 weeks. Click "Download Change Details" to keep a copy.',
          'scanway-for-woocommerce'
        ) }
      </Notice>

      { batchResults.length === 0 && (
        <div className="scanway-settings-card">
          <Notice status="info" isDismissible={ false }>
            { __(
              'You have no stored batch changes. Results of the Add, Update and Reduce inventory tools will appear here.',
              'scanway-for-woocommerce'
            ) }
          </Notice>
        </div>
      ) }

      { batchResults.map( ( result ) => (
        <div className="scanway-settings-card" key={ result.batch_id }>
          <h3>{ __( 'Request Details', 'scanway-for-woocommerce' ) }</h3>
          <dl className="scanway-detail-list">
            { [
              [ __( 'Change ID', 'scanway-for-woocommerce' ), result.batch_id ],
              [ __( 'Change reason', 'scanway-for-woocommerce' ), result.batch_body?.reason ],
              [ __( 'Notes', 'scanway-for-woocommerce' ), result.comments || '—' ],
              [ __( 'Change requested date', 'scanway-for-woocommerce' ), result.date_time ],
              [
                __( 'Change type', 'scanway-for-woocommerce' ),
                ACTION_LABELS[ result.action_type ] || result.action_type,
              ],
            ].map( ( [ label, value ] ) => (
              <div key={ label }>
                <dt>{ label }</dt>
                <dd>{ value }</dd>
              </div>
            ) ) }
          </dl>

          <h3>{ __( 'Change Results', 'scanway-for-woocommerce' ) }</h3>
          <table className="scanway-table">
            <thead>
              <tr>
                <th>{ __( 'Name', 'scanway-for-woocommerce' ) }</th>
                <th>{ __( 'SKU', 'scanway-for-woocommerce' ) }</th>
                <th>{ __( 'Barcode', 'scanway-for-woocommerce' ) }</th>
                <th>{ __( 'Quantity', 'scanway-for-woocommerce' ) }</th>
                <th>{ __( 'Before', 'scanway-for-woocommerce' ) }</th>
                <th>{ __( 'After', 'scanway-for-woocommerce' ) }</th>
                <th>{ __( 'Status', 'scanway-for-woocommerce' ) }</th>
              </tr>
            </thead>
            <tbody>
              { ( result.batch_body?.items || [] ).map( ( item ) => (
                <tr className="scanway-item-row" key={ item.action_id }>
                  <td>{ item.name }</td>
                  <td>{ item.sku }</td>
                  <td>{ item.barcode_value }</td>
                  <td>{ item.quantity }</td>
                  <td>{ item.result?.stock_before ?? '—' }</td>
                  <td>{ item.result?.stock_after ?? '—' }</td>
                  <td>
                    <StatusBadge item={ item } actionType={ result.action_type } />
                  </td>
                </tr>
              ) ) }
            </tbody>
          </table>

          <div className="scanway-row-actions">
            <Button
              variant="primary"
              icon={ downloadIcon }
              onClick={ () => downloadActions( result ) }
            >
              { __( 'Download Change Details', 'scanway-for-woocommerce' ) }
            </Button>
          </div>
        </div>
      ) ) }
    </ToolPage>
  );
};

export default BatchUpdateResults;
