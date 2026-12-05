import { useEffect, useRef, useState } from '@wordpress/element';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  CheckboxControl,
  Icon,
  Notice,
  SearchControl,
  SelectControl,
  Spinner,
  ToggleControl,
} from '@wordpress/components';
import {
  arrowLeft,
  arrowRight,
  check,
  close,
  filter,
  tag,
} from '@wordpress/icons';
import { __, sprintf } from '@wordpress/i18n';

import { printer } from '../partials/icons';

import ToolPage from '../partials/ToolPage';
import ItemRow from './ItemRow';
import ConfirmGenerationDialog from './ConfirmGenerationDialog';
import GeneratingBarcodesNotice from './GeneratingBarcodesNotice';
import {
  fetchProductCategories,
  findBarcodeImages,
  searchProducts,
  updateSelectedItems,
  updateSelectedProducts,
} from '../../redux/actions/products';
import { refreshBatches } from '../../redux/actions/barcodes';
import { imageUrl } from '../../utils/imageUrl';

/**
 * The sellable rows a product row contributes to label selection: a
 * variable product contributes its variations, anything else (simple,
 * grouped, ...) contributes itself.
 */
const sellableRows = ( product ) =>
  product.sellable ? [ product ] : product.variants || [];

const ManageBarcodes = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const products = useSelector( ( state ) => state.products );
  const barcodes = useSelector( ( state ) => state.barcodes );

  const {
    searchedProducts,
    selectedVariantList,
    productSelections,
    pageInfo,
    categories,
    isFetching,
    status,
    errors,
  } = products;

  const [ searchTerm, setSearchTerm ] = useState( '' );
  const [ inStock, setInStock ] = useState( false );
  const [ category, setCategory ] = useState( '' );
  const [ page, setPage ] = useState( 1 );
  const [ confirmingGenerate, setConfirmingGenerate ] = useState( false );

  useEffect( () => {
    dispatch( fetchProductCategories() );
  }, [ dispatch ] );

  // Latest filter values for the debounced search — a filter change
  // mid-debounce must not fire a stale unfiltered search afterwards.
  const filters = useRef( { inStock, category } );
  useEffect( () => {
    filters.current = { inStock, category };
  }, [ inStock, category ] );

  // Debounced term search; filter and pagination changes run
  // immediately via their own handlers.
  useEffect( () => {
    const timer = setTimeout( () => {
      setPage( 1 );
      dispatch(
        searchProducts(
          searchTerm,
          filters.current.inStock,
          filters.current.category,
          1
        )
      );
    }, 500 );

    return () => clearTimeout( timer );
    // The debounce keys only on the term; toggling filters or paging
    // fires the search directly so it doesn't wait half a second.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ searchTerm ] );

  // One bulk image check per result page — a per-row request storms
  // the store with ~100 calls when variable products expand. Fires
  // only when a search completes during this mount: Redux persists
  // the last visit's rows with status 'success', and checking those
  // is wasted work the fresh search wipes out anyway.
  const prevStatus = useRef( status );

  useEffect( () => {
    const freshSearch = prevStatus.current !== 'success';
    prevStatus.current = status;

    if ( ! freshSearch || status !== 'success' || ! searchedProducts ) {
      return;
    }
    dispatch(
      findBarcodeImages(
        searchedProducts.flatMap( ( product ) => sellableRows( product ) )
      )
    );
  }, [ dispatch, searchedProducts, status ] );

  const applyFilters = ( nextInStock, nextCategory ) => {
    setPage( 1 );
    dispatch( searchProducts( searchTerm, nextInStock, nextCategory, 1 ) );
  };

  const gotoPage = ( nextPage ) => {
    setPage( nextPage );
    dispatch( searchProducts( searchTerm, inStock, category, nextPage ) );
  };

  // Poll outstanding generation work until the tasks drain, then
  // refresh the listing so barcode-image checks re-run.
  const generateActions = barcodes.generateActions || [];
  const generating = barcodes.isFetching;
  const prevActionCount = useRef( generateActions.length );

  useEffect( () => {
    if ( generateActions.length === 0 ) {
      return undefined;
    }

    const interval = setInterval( () => {
      dispatch( refreshBatches() );
    }, 3000 );

    return () => clearInterval( interval );
  }, [ dispatch, generateActions.length ] );

  useEffect( () => {
    if ( prevActionCount.current > 0 && generateActions.length === 0 ) {
      dispatch( searchProducts( searchTerm, inStock, category, page ) );
    }
    prevActionCount.current = generateActions.length;
    // The refresh keys on the generation drain, not the filters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ generateActions.length ] );

  const toggleItem = ( item, parentProduct ) => {
    const exists = selectedVariantList.some( ( v ) => v.id === item.id );
    const next = exists
      ? selectedVariantList.filter( ( v ) => v.id !== item.id )
      : [ ...selectedVariantList, item ];

    // Simple products drive their own checked state off the list;
    // only variation parents need the productSelections bookkeeping.
    dispatch(
      updateSelectedItems(
        next,
        parentProduct && ! parentProduct.sellable ? parentProduct : null
      )
    );
  };

  const toggleProduct = ( product ) => {
    const items = sellableRows( product );
    const allSelected =
      items.length > 0 &&
      items.every( ( item ) =>
        selectedVariantList.some( ( v ) => v.id === item.id )
      );

    const next = allSelected
      ? selectedVariantList.filter(
          ( v ) => ! items.some( ( item ) => item.id === v.id )
        )
      : [
          ...selectedVariantList,
          ...items.filter(
            ( item ) =>
              ! selectedVariantList.some( ( v ) => v.id === item.id )
          ),
        ];

    dispatch(
      updateSelectedItems( next, product.sellable ? null : product )
    );
  };

  const selectAllSearched = () => {
    const additions = [];
    const selections = { ...productSelections };

    ( searchedProducts || [] ).forEach( ( product ) => {
      if ( ! product.sellable ) {
        selections[ product.id ] = true;
      }
      sellableRows( product ).forEach( ( item ) => {
        if ( ! selectedVariantList.some( ( v ) => v.id === item.id ) ) {
          additions.push( item );
        }
      } );
    } );

    dispatch( updateSelectedItems( [ ...selectedVariantList, ...additions ] ) );
    dispatch( updateSelectedProducts( selections ) );
  };

  const deselectAll = () => {
    dispatch( updateSelectedItems( [] ) );
    dispatch( updateSelectedProducts( {} ) );
  };

  const missingValues = selectedVariantList.filter(
    ( item ) => ! item.barcode_value
  ).length;

  const categoryOptions = [
    { label: __( 'All categories', 'scanway-for-woocommerce' ), value: '' },
    ...categories.map( ( cat ) => ( {
      label: sprintf(
        /* translators: %1$s: category name, %2$d: product count. */
        __( '%1$s (%2$d)', 'scanway-for-woocommerce' ),
        cat.name,
        cat.count
      ),
      value: String( cat.id ),
    } ) ),
  ];

  const description = (
    <p>
      { __(
        'Search your catalog, select products or variations, generate barcode images and print labels against your saved templates.',
        'scanway-for-woocommerce'
      ) }
    </p>
  );

  return (
    <ToolPage
      title={ __( 'Print Labels', 'scanway-for-woocommerce' ) }
      description={ description }
      helpLink="inventory-management/printing-barcode-labels/"
    >
      <div className="scanway-manage-controls">
        <SearchControl
          label={ __( 'Search products', 'scanway-for-woocommerce' ) }
          value={ searchTerm }
          onChange={ setSearchTerm }
        />
        <div className="scanway-filter-panel">
          <div className="scanway-filter-panel-title">
            <Icon icon={ filter } />
            { __( 'Filters', 'scanway-for-woocommerce' ) }
          </div>
          <div className="scanway-manage-filters">
            <div className="scanway-filter-field">
              <span className="scanway-control-label">
                { __( 'Stock', 'scanway-for-woocommerce' ) }
              </span>
              <ToggleControl
                label={ __( 'In-stock items only', 'scanway-for-woocommerce' ) }
                checked={ inStock }
                onChange={ ( value ) => {
                  setInStock( value );
                  applyFilters( value, category );
                } }
                __nextHasNoMarginBottom
              />
            </div>
            <SelectControl
              label={ __( 'Category', 'scanway-for-woocommerce' ) }
              value={ category }
              options={ categoryOptions }
              onChange={ ( value ) => {
                setCategory( value );
                applyFilters( inStock, value );
              } }
            />
          </div>
        </div>
      </div>

      { generateActions.map( ( action ) => (
        <GeneratingBarcodesNotice
          key={ action.action_id }
          notice={ action }
        />
      ) ) }

      <div className="scanway-selection-toolbar">
        <span>
          { sprintf(
            /* translators: %d: number of selected items. */
            __( '%d selected', 'scanway-for-woocommerce' ),
            selectedVariantList.length
          ) }
        </span>
        <Button
          variant="secondary"
          icon={ check }
          onClick={ selectAllSearched }
        >
          { __( 'Select all searched', 'scanway-for-woocommerce' ) }
        </Button>
        <Button variant="secondary" icon={ close } onClick={ deselectAll }>
          { __( 'Deselect all', 'scanway-for-woocommerce' ) }
        </Button>
        <div className="scanway-selection-actions">
          <Button
            variant="secondary"
            icon={ tag }
            disabled={ selectedVariantList.length === 0 || generating }
            isBusy={ generating }
            onClick={ () => setConfirmingGenerate( true ) }
          >
            { __( 'Generate Barcode Images', 'scanway-for-woocommerce' ) }
          </Button>
          <Button
            variant="primary"
            icon={ printer }
            disabled={ selectedVariantList.length === 0 }
            onClick={ () => navigate( '/print' ) }
          >
            { __( 'Print Selected Labels', 'scanway-for-woocommerce' ) }
          </Button>
        </div>
      </div>

      { missingValues > 0 && (
        <Notice status="warning" isDismissible={ false }>
          { sprintf(
            /* translators: %d: number of selected items missing a barcode value. */
            __(
              '%d selected item(s) have no barcode value and will be skipped when generating images.',
              'scanway-for-woocommerce'
            ),
            missingValues
          ) }
        </Notice>
      ) }

      { status === 'error' && (
        <Notice status="error" isDismissible={ false }>
          { String( errors || __( 'Product search failed.', 'scanway-for-woocommerce' ) ) }
        </Notice>
      ) }

      <table className="scanway-table scanway-results-table">
        <thead>
          <tr>
            <th className="scanway-select-col" aria-label={ __( 'Select', 'scanway-for-woocommerce' ) } />
            <th>{ __( 'Image', 'scanway-for-woocommerce' ) }</th>
            <th>{ __( 'Product', 'scanway-for-woocommerce' ) }</th>
            <th>{ __( 'Inventory', 'scanway-for-woocommerce' ) }</th>
            <th>{ __( 'Options', 'scanway-for-woocommerce' ) }</th>
            <th>{ __( 'Barcode', 'scanway-for-woocommerce' ) }</th>
          </tr>
        </thead>
        <tbody>
          { ( searchedProducts || [] ).map( ( product ) => {
            const items = sellableRows( product );

            if ( product.sellable ) {
              return (
                <ItemRow
                  key={ `product-${ product.id }` }
                  item={ product }
                  checked={ selectedVariantList.some(
                    ( v ) => v.id === product.id
                  ) }
                  onToggle={ () => toggleProduct( product ) }
                />
              );
            }

            const parentState = productSelections[ product.id ];
            return (
              <ProductGroup
                key={ `product-${ product.id }` }
                product={ product }
                parentState={ parentState }
                items={ items }
                selectedVariantList={ selectedVariantList }
                onToggleProduct={ () => toggleProduct( product ) }
                onToggleItem={ toggleItem }
              />
            );
          } ) }
        </tbody>
      </table>

      { isFetching && (
        <div className="scanway-results-loading">
          <Spinner />{ ' ' }
          { __( 'Searching products…', 'scanway-for-woocommerce' ) }
        </div>
      ) }

      { ! isFetching &&
        status === 'success' &&
        ( searchedProducts || [] ).length === 0 && (
          <Notice status="info" isDismissible={ false }>
            { __( 'No products matched your search.', 'scanway-for-woocommerce' ) }
          </Notice>
        ) }

      { pageInfo && pageInfo.total_pages > 1 && (
        <div className="scanway-pagination">
          <Button
            variant="secondary"
            icon={ arrowLeft }
            disabled={ page <= 1 || isFetching }
            onClick={ () => gotoPage( page - 1 ) }
          >
            { __( 'Previous', 'scanway-for-woocommerce' ) }
          </Button>
          <span>
            { sprintf(
              /* translators: %1$d: current page, %2$d: total pages. */
              __( 'Page %1$d of %2$d', 'scanway-for-woocommerce' ),
              pageInfo.page,
              pageInfo.total_pages
            ) }
          </span>
          <Button
            variant="secondary"
            icon={ arrowRight }
            iconPosition="right"
            disabled={ page >= pageInfo.total_pages || isFetching }
            onClick={ () => gotoPage( page + 1 ) }
          >
            { __( 'Next', 'scanway-for-woocommerce' ) }
          </Button>
        </div>
      ) }

      { confirmingGenerate && (
        <ConfirmGenerationDialog
          items={ selectedVariantList }
          missingCount={ missingValues }
          onClose={ () => setConfirmingGenerate( false ) }
        />
      ) }
    </ToolPage>
  );
};

const ProductGroup = ( {
  product,
  parentState,
  items,
  selectedVariantList,
  onToggleProduct,
  onToggleItem,
} ) => (
  <>
    <tr className="scanway-product-row">
      <td className="scanway-select-col">
        <CheckboxControl
          checked={ parentState === true }
          indeterminate={ parentState === 'indeterminate' }
          disabled={ items.length === 0 }
          onChange={ onToggleProduct }
          aria-label={ __( 'Select product', 'scanway-for-woocommerce' ) }
        />
      </td>
      <td>
        { product.image_url && (
          <img
            src={ imageUrl( product.image_url ) }
            alt={ product.name }
            className="scanway-thumb"
          />
        ) }
      </td>
      <td>
        <strong>{ product.name }</strong>
      </td>
      <td />
      <td />
      <td />
    </tr>
    { items.map( ( item ) => (
      <ItemRow
        key={ `variation-${ item.id }` }
        item={ item }
        child
        checked={ selectedVariantList.some( ( v ) => v.id === item.id ) }
        onToggle={ () => onToggleItem( item, product ) }
      />
    ) ) }
    { items.length === 0 && (
      <tr className="scanway-item-row scanway-item-row--child">
        <td colSpan="6" className="scanway-subdued">
          { __( 'No variations found for this product.', 'scanway-for-woocommerce' ) }
        </td>
      </tr>
    ) }
  </>
);

export default ManageBarcodes;
