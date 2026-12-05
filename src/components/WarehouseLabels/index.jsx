import { useEffect, useMemo, useRef, useState } from '@wordpress/element';
import { useDispatch, useSelector } from 'react-redux';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  CheckboxControl,
  Modal,
  Notice,
  SelectControl,
  Spinner,
  TextControl,
} from '@wordpress/components';
import { check, close, trash, update } from '@wordpress/icons';
import { __, sprintf } from '@wordpress/i18n';

import ToolPage from '../partials/ToolPage';
import { printer } from '../partials/icons';
import PrintOptionsModal from './PrintOptionsModal';
import {
  warehouseAreasIndex,
  warehouseAreasBreakdown,
  warehouseAreasForget,
} from '../../redux/actions/warehouseAreas';

const WarehouseLabels = () => {
  const dispatch = useDispatch();
  const warehouseAreas = useSelector( ( state ) => state.warehouseAreas );

  const [ searchText, setSearchText ] = useState( '' );
  const [ depthFilter, setDepthFilter ] = useState( '' );
  const [ selectedAreas, setSelectedAreas ] = useState( [] );
  const [ depthOptions, setDepthOptions ] = useState( [] );
  const [ showPrintModal, setShowPrintModal ] = useState( false );
  const [ showForgetModal, setShowForgetModal ] = useState( false );
  const searchTimeout = useRef( null );

  const meta = warehouseAreas.meta || {};
  // Poll while a breakdown runs - but stop on a request error so a
  // persistent failure (e.g. missing backend resources) doesn't spin
  // the poll forever.
  const running =
    meta.status === 'running' && warehouseAreas.status !== 'error';

  const load = ( search, depth ) => {
    dispatch( warehouseAreasIndex( { search, depth } ) );
  };

  useEffect( () => {
    load( '', '' );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ dispatch ] );

  // Poll while a breakdown runs so the areas table fills in live.
  useEffect( () => {
    if ( ! running ) {
      return undefined;
    }

    const timer = setInterval( () => load( searchText, depthFilter ), 3000 );

    return () => clearInterval( timer );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ running, searchText, depthFilter ] );

  useEffect( () => {
    setDepthOptions( ( previous ) => {
      const found = new Set( previous );
      warehouseAreas.areas.forEach( ( item ) => found.add( item.depth ) );

      return Array.from( found ).sort( ( a, b ) => a - b );
    } );
  }, [ warehouseAreas.areas ] );

  const onSearchChange = ( value ) => {
    setSearchText( value );

    if ( searchTimeout.current ) {
      clearTimeout( searchTimeout.current );
    }

    searchTimeout.current = setTimeout(
      () => load( value, depthFilter ),
      400
    );
  };

  const onDepthChange = ( value ) => {
    setDepthFilter( value );
    load( searchText, value );
  };

  const toggleArea = ( area, checked ) => {
    setSelectedAreas( ( current ) =>
      checked
        ? [ ...current, area ]
        : current.filter( ( item ) => item !== area )
    );
  };

  // Selects the areas currently displayed, so Search + Depth filters
  // scope the selection.
  const selectDisplayedAreas = () => {
    setSelectedAreas( ( current ) =>
      Array.from( new Set( [ ...current, ...rows.map( ( r ) => r.area ) ] ) )
    );
  };

  const confirmForget = () => {
    setSelectedAreas( [] );
    dispatch( warehouseAreasForget() );
    setShowForgetModal( false );
  };

  const rows = useMemo(
    () =>
      warehouseAreas.areas.map( ( item ) => ( {
        area: item.area,
        depth: item.depth,
      } ) ),
    [ warehouseAreas.areas ]
  );

  return (
    <ToolPage
      title={ __( 'Warehouse Design Labels', 'scanway-for-woocommerce' ) }
      description={ sprintf(
        /* translators: %s: BPN separator character. */
        __(
          'Print warehouse design labels based on the areas implied by your product and variation Bin Picking Numbers (BPNs). Areas are broken down using the "%s" separator from the Pack Perfect app.',
          'scanway-for-woocommerce'
        ),
        warehouseAreas.bpnSeparator
      ) }
      helpLink="inventory-management/getting-started-with-scanway-for-woocommerce/"
    >
      <Card className="scanway-settings-card">
        <CardBody>
          <div className="scanway-quick-set">
            <Button
              variant="primary"
              icon={ update }
              isBusy={ running }
              disabled={ running }
              onClick={ () => dispatch( warehouseAreasBreakdown() ) }
            >
              { __( 'Break Down All Item BPNs', 'scanway-for-woocommerce' ) }
            </Button>
            <Button
              variant="secondary"
              icon={ trash }
              onClick={ () => setShowForgetModal( true ) }
              disabled={ running || warehouseAreas.areas.length === 0 }
            >
              { __( 'Forget All Known Areas', 'scanway-for-woocommerce' ) }
            </Button>
          </div>

          { running && (
            <span className="scanway-inline-spinner">
              <Spinner />{ ' ' }
              { __(
                'Breaking down BPNs - this can take a while for large catalogs…',
                'scanway-for-woocommerce'
              ) }
            </span>
          ) }

          { ( meta.status === 'error' ||
            warehouseAreas.status === 'error' ) && (
            <Notice status="error" isDismissible={ false }>
              { sprintf(
                /* translators: %s: error message from the last breakdown attempt. */
                __( 'The last breakdown attempt failed: %s', 'scanway-for-woocommerce' ),
                meta.error ||
                  warehouseAreas.errors ||
                  __( 'Try again.', 'scanway-for-woocommerce' )
              ) }
            </Notice>
          ) }

          { meta.status === 'complete' && meta.finished_at && (
            <p className="scanway-subdued">
              { sprintf(
                /* translators: %1$s: breakdown finish time, %2$d: number of areas found. */
                __( 'Last breakdown: %1$s (%2$d areas found)', 'scanway-for-woocommerce' ),
                meta.finished_at,
                meta.area_count || 0
              ) }
            </p>
          ) }
        </CardBody>
      </Card>

      <Card className="scanway-settings-card">
        <CardHeader>
          <h2>{ __( 'Known Areas', 'scanway-for-woocommerce' ) }</h2>
        </CardHeader>
        <CardBody>
          <div className="scanway-selection-toolbar">
            <TextControl
              label={ __( 'Search areas', 'scanway-for-woocommerce' ) }
              placeholder={ __( 'Search areas', 'scanway-for-woocommerce' ) }
              value={ searchText }
              onChange={ onSearchChange }
            />
            <SelectControl
              label={ __( 'Depth', 'scanway-for-woocommerce' ) }
              onChange={ onDepthChange }
              options={ [
                { label: __( 'All depths', 'scanway-for-woocommerce' ), value: '' },
                ...depthOptions.map( ( depth ) => ( {
                  label: sprintf(
                    /* translators: %d: BPN area depth. */
                    __( 'Depth %d', 'scanway-for-woocommerce' ),
                    depth
                  ),
                  value: depth,
                } ) ),
              ] }
              value={ depthFilter }
            />
          </div>
          <div className="scanway-selection-toolbar">
            <Button
              variant="secondary"
              size="compact"
              icon={ check }
              disabled={ rows.length === 0 }
              onClick={ selectDisplayedAreas }
            >
              { __( 'Select All', 'scanway-for-woocommerce' ) }
            </Button>
            <Button
              variant="secondary"
              size="compact"
              icon={ close }
              disabled={ selectedAreas.length === 0 }
              onClick={ () => setSelectedAreas( [] ) }
            >
              { __( 'Deselect All', 'scanway-for-woocommerce' ) }
            </Button>
          </div>

          { warehouseAreas.status !== 'success' &&
            warehouseAreas.isFetching && (
              <span className="scanway-inline-spinner">
                <Spinner /> { __( 'Loading warehouse areas…', 'scanway-for-woocommerce' ) }
              </span>
            ) }

          { warehouseAreas.status === 'success' && rows.length === 0 && (
            <Notice status="warning" isDismissible={ false }>
              { searchText || depthFilter
                ? __(
                    'No known warehouse areas match your filters.',
                    'scanway-for-woocommerce'
                  )
                : __(
                    'No known warehouse areas. Run the BPN breakdown to build the list.',
                    'scanway-for-woocommerce'
                  ) }
            </Notice>
          ) }

          { warehouseAreas.status === 'success' && rows.length > 0 && (
            <>
              <table className="scanway-table scanway-results-table">
                <thead>
                  <tr>
                    <th className="scanway-select-col"></th>
                    <th>{ __( 'Area', 'scanway-for-woocommerce' ) }</th>
                    <th>{ __( 'Depth', 'scanway-for-woocommerce' ) }</th>
                  </tr>
                </thead>
                <tbody>
                  { rows.map( ( row ) => (
                    <tr className="scanway-item-row" key={ row.area }>
                      <td className="scanway-select-col">
                        <CheckboxControl
                          checked={ selectedAreas.includes( row.area ) }
                          onChange={ ( checked ) =>
                            toggleArea( row.area, checked )
                          }
                        />
                      </td>
                      <td>{ row.area }</td>
                      <td>{ row.depth }</td>
                    </tr>
                  ) ) }
                </tbody>
              </table>

              <div className="scanway-quick-set scanway-bottom-15">
                <Button
                  variant="primary"
                  icon={ printer }
                  disabled={ selectedAreas.length === 0 }
                  onClick={ () => setShowPrintModal( true ) }
                >
                  { selectedAreas.length > 0
                    ? sprintf(
                        /* translators: %d: number of selected areas. */
                        __( 'Print %d Labels', 'scanway-for-woocommerce' ),
                        selectedAreas.length
                      )
                    : __( 'Print Labels', 'scanway-for-woocommerce' ) }
                </Button>
              </div>
            </>
          ) }
        </CardBody>
      </Card>

      { showPrintModal && (
        <PrintOptionsModal
          areas={ selectedAreas }
          onClose={ () => setShowPrintModal( false ) }
        />
      ) }

      { showForgetModal && (
        <Modal
          title={ __( 'Forget All Known Areas', 'scanway-for-woocommerce' ) }
          onRequestClose={ () => setShowForgetModal( false ) }
        >
          <p>
            { __(
              'This deletes every known warehouse area for this store. Run the BPN breakdown again to rebuild the list.',
              'scanway-for-woocommerce'
            ) }
          </p>
          <div className="scanway-modal-actions">
            <Button
              variant="secondary"
              icon={ close }
              onClick={ () => setShowForgetModal( false ) }
            >
              { __( 'Cancel', 'scanway-for-woocommerce' ) }
            </Button>
            <Button
              variant="primary"
              isDestructive
              icon={ trash }
              onClick={ confirmForget }
            >
              { __( 'Forget Areas', 'scanway-for-woocommerce' ) }
            </Button>
          </div>
        </Modal>
      ) }
    </ToolPage>
  );
};

export default WarehouseLabels;
