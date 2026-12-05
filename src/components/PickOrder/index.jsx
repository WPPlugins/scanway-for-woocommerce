import { useEffect, useState } from '@wordpress/element';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import {
	Button,
	CheckboxControl,
	Modal,
	Notice,
	SelectControl,
	Spinner,
	TextareaControl,
	TextControl,
	ToggleControl,
} from '@wordpress/components';
import {
	arrowLeft,
	arrowRight,
	box,
	check,
	cloudDownload,
	cloudUpload,
	comment,
	notAllowed,
	plus,
	search,
	trash,
	undo,
	update,
} from '@wordpress/icons';
import { __, sprintf } from '@wordpress/i18n';

import ToolPage from '../partials/ToolPage';
import ScanField from '../partials/ScanField';
import { imageUrl } from '../../utils/imageUrl';
import {
	addOrderNote,
	clearOrder,
	fetchIncompleteOrders,
	fetchOrderNotes,
	readOrder,
	restorePickState,
	savePickState,
	setCheckedList,
	setUnpickableList,
} from '../../redux/actions/pickOrder';
import { updateOrderStatus } from '../../redux/actions/orderSessions';

const settings = window.scanwaySettings || {};

const TERMINAL_STATUSES = [ 'completed', 'cancelled', 'refunded', 'failed' ];

const STATUS_LABELS = {
	pending: __( 'Pending payment', 'scanway-for-woocommerce' ),
	'on-hold': __( 'On hold', 'scanway-for-woocommerce' ),
	processing: __( 'Processing', 'scanway-for-woocommerce' ),
	completed: __( 'Completed', 'scanway-for-woocommerce' ),
	cancelled: __( 'Cancelled', 'scanway-for-woocommerce' ),
	refunded: __( 'Refunded', 'scanway-for-woocommerce' ),
	failed: __( 'Failed', 'scanway-for-woocommerce' ),
};

// The statuses the pick flow can move an order to. Woo's queue state is
// 'processing'; 'on-hold' covers the could-not-pick "set aside" case and
// 'completed' is the fulfilled end state.
const NEXT_STATUS_OPTIONS = [
	{ label: __( 'Processing', 'scanway-for-woocommerce' ), value: 'processing' },
	{ label: __( 'On hold', 'scanway-for-woocommerce' ), value: 'on-hold' },
	{ label: __( 'Completed', 'scanway-for-woocommerce' ), value: 'completed' },
];

const sortedIds = ( ids ) => [ ...( ids || [] ) ].sort();

const NotesList = ( { customerNote } ) => {
	const { notes, notesFetching, notesFailed } = useSelector(
		( state ) => state.pickOrder
	);

	return (
		<>
			{ customerNote && (
				<p>
					<strong>{ __( 'Customer note:', 'scanway-for-woocommerce' ) }</strong>{ ' ' }
					{ customerNote }
				</p>
			) }
			{ notesFetching && <Spinner /> }
			{ notesFailed && (
				<Notice status="error" isDismissible={ false }>
					{ __( 'Could not load order notes.', 'scanway-for-woocommerce' ) }
				</Notice>
			) }
			{ ! notesFetching && notes.length === 0 && ! notesFailed && (
				<p className="scanway-subdued">
					{ __( 'No order notes yet.', 'scanway-for-woocommerce' ) }
				</p>
			) }
			{ notes.length > 0 && (
				<ul className="scanway-note-list">
					{ notes.map( ( note ) => (
						<li key={ note.id }>
							<span className="scanway-subdued">
								{ new Date(
									note.date_created
								).toLocaleString() }
								{ note.author ? ` — ${ note.author }` : '' }
								{ note.customer_note &&
									` — ${ __( 'sent to customer', 'scanway-for-woocommerce' ) }` }
							</span>
							<br />
							{ note.note }
						</li>
					) ) }
				</ul>
			) }
		</>
	);
};

const NoteForm = () => {
	const dispatch = useDispatch();
	const { orderId, noteSaving, noteError } = useSelector(
		( state ) => state.pickOrder
	);
	const [ noteDraft, setNoteDraft ] = useState( '' );

	const submitNote = () => {
		dispatch( addOrderNote( orderId, noteDraft ) );
		setNoteDraft( '' );
	};

	return (
		<div className="scanway-field-stack">
			<TextareaControl
				label={ __( 'Add a private note', 'scanway-for-woocommerce' ) }
				value={ noteDraft }
				onChange={ setNoteDraft }
				rows={ 3 }
				help={ __(
					'Private notes appear on the order timeline in WooCommerce and are never sent to the customer.',
					'scanway-for-woocommerce'
				) }
			/>
			<div>
				<Button
					variant="secondary"
					icon={ plus }
					onClick={ submitNote }
					disabled={ noteSaving || noteDraft.trim() === '' }
					isBusy={ noteSaving }
				>
					{ __( 'Add Note', 'scanway-for-woocommerce' ) }
				</Button>
			</div>
			{ noteError && (
				<Notice status="error" isDismissible={ false }>
					{ noteError }
				</Notice>
			) }
		</div>
	);
};

// The post-pick panel: order links, private notes, and the optional
// status push. Clearing without a status update is the normal
// pick-then-pack flow - the order stays in the queue for another pass.
const NextStepsPanel = ( { title, defaultStatus, onClear } ) => {
	const dispatch = useDispatch();
	const { orderId, orderStatus, customerNote } = useSelector(
		( state ) => state.pickOrder
	);
	const { statusUpdating, statusUpdateError } = useSelector(
		( state ) => state.orderSessions
	);
	const [ selectedStatus, setSelectedStatus ] = useState( defaultStatus );

	useEffect( () => {
		dispatch( fetchOrderNotes( orderId ) );
	}, [ dispatch, orderId ] );

	const updateStatusAndClear = () => {
		dispatch( updateOrderStatus( orderId, selectedStatus ) );
		onClear();
	};

	return (
		<div className="scanway-settings-card">
			<h3>{ title }</h3>
			<p>
				{ __(
					'Update the order status if needed, and clear the order to pick and verify another order.',
					'scanway-for-woocommerce'
				) }{ ' ' }
				<a
					href={ `${ settings.orderEditUrl }${ orderId }` }
					target="_blank"
					rel="noreferrer"
				>
					{ __( 'View order in WooCommerce', 'scanway-for-woocommerce' ) }
				</a>
			</p>
			<p>
				<strong>{ __( 'Current status:', 'scanway-for-woocommerce' ) }</strong>{ ' ' }
				{ STATUS_LABELS[ orderStatus ] || orderStatus }
			</p>

			<h4>{ __( 'Order Notes', 'scanway-for-woocommerce' ) }</h4>
			<NotesList customerNote={ customerNote } />
			<NoteForm />

			<div className="scanway-pick-next-actions">
				<SelectControl
					label={ __( 'Order Status', 'scanway-for-woocommerce' ) }
					value={ selectedStatus }
					options={ NEXT_STATUS_OPTIONS }
					onChange={ setSelectedStatus }
				/>
				<div className="scanway-row-actions">
					<Button
						variant="primary"
						icon={ check }
						onClick={ updateStatusAndClear }
						disabled={ statusUpdating }
						isBusy={ statusUpdating }
					>
						{ __( 'Update Status and Clear', 'scanway-for-woocommerce' ) }
					</Button>
					<Button variant="secondary" icon={ undo } onClick={ onClear }>
						{ __( 'Clear Order', 'scanway-for-woocommerce' ) }
					</Button>
				</div>
			</div>
			{ statusUpdateError && (
				<Notice status="error" isDismissible={ false }>
					{ statusUpdateError }
				</Notice>
			) }
		</div>
	);
};

const PickOrder = () => {
	const dispatch = useDispatch();
	const { orderId: routeOrderId } = useParams();
	const pickOrder = useSelector( ( state ) => state.pickOrder );
	const { statusUpdateError } = useSelector(
		( state ) => state.orderSessions
	);
	const {
		orderId,
		orderNumber,
		orderStatus,
		lineItems,
		checkedItems,
		unpickableItems,
		savedPickState,
		isFetching,
		isSaving,
		saveError,
		incompleteOrders,
	} = pickOrder;
	const { orders, pagination } = incompleteOrders;

	const [ orderScan, setOrderScan ] = useState( '' );
	const [ orderPage, setOrderPage ] = useState( 1 );
	const [ scanTerm, setScanTerm ] = useState( '' );
	const [ scanFocused, setScanFocused ] = useState( false );
	const [ hidePickedItems, setHidePickedItems ] = useState( true );
	const [ notice, setNotice ] = useState( {
		tone: 'info',
		title: __( 'Scan items to see results', 'scanway-for-woocommerce' ),
	} );
	const [ noticeLineItemId, setNoticeLineItemId ] = useState( null );
	const [ showOrderNotes, setShowOrderNotes ] = useState( false );
	const [ showUnsavedDialog, setShowUnsavedDialog ] = useState( false );

	useEffect( () => {
		if ( routeOrderId ) {
			dispatch( readOrder( routeOrderId ) );
		}
	}, [ dispatch, routeOrderId ] );

	useEffect( () => {
		if ( ! routeOrderId ) {
			dispatch( fetchIncompleteOrders( orderPage ) );
		}
	}, [ dispatch, routeOrderId, orderPage ] );

	const toggleChecked = ( lineItemId ) => {
		dispatch(
			setCheckedList(
				checkedItems.includes( lineItemId )
					? checkedItems.filter( ( id ) => id !== lineItemId )
					: [ ...checkedItems, lineItemId ]
			)
		);
	};

	const switchUnpickable = ( lineItemId ) => {
		dispatch(
			setUnpickableList(
				unpickableItems.includes( lineItemId )
					? unpickableItems.filter( ( id ) => id !== lineItemId )
					: [ ...unpickableItems, lineItemId ]
			)
		);
	};

	useEffect( () => {
		const timeoutId = setTimeout( () => {
			if ( scanTerm === '' ) {
				return;
			}

			const matchingLine = lineItems.find(
				( lineItem ) =>
					lineItem.sku === scanTerm ||
					lineItem.global_unique_id === scanTerm ||
					lineItem.barcode_value === scanTerm
			);

			if ( ! matchingLine ) {
				setNotice( {
					tone: 'error',
					title: __( 'Incorrect Item', 'scanway-for-woocommerce' ),
					comment: __(
						'The scanned item is not in this order. Do not pick.',
						'scanway-for-woocommerce'
					),
				} );
				setNoticeLineItemId( null );
			} else if ( checkedItems.includes( matchingLine.line_item_id ) ) {
				setNotice( {
					tone: 'warning',
					title: __( 'Repeat Item', 'scanway-for-woocommerce' ),
					comment: __(
						'The scanned item is in this order, but may have already been picked. Please confirm this quantity:',
						'scanway-for-woocommerce'
					),
					quantity: matchingLine.quantity,
				} );
				setNoticeLineItemId( matchingLine.line_item_id );
			} else {
				toggleChecked( matchingLine.line_item_id );
				setNotice( {
					tone: 'success',
					title: __( 'Correct Item', 'scanway-for-woocommerce' ),
					comment: __(
						'The scanned item is in this order. Please pick this quantity:',
						'scanway-for-woocommerce'
					),
					quantity: matchingLine.quantity,
				} );
				setNoticeLineItemId( matchingLine.line_item_id );
			}

			setScanTerm( '' );
		}, 500 );
		return () => clearTimeout( timeoutId );
		// The debounced scan intentionally reads the latest checked state
		// rather than re-firing on every toggle.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ scanTerm ] );

	const hasUnsavedPickChanges = () =>
		savedPickState === null
			? checkedItems.length > 0
			: JSON.stringify( sortedIds( checkedItems ) ) !==
			  JSON.stringify( sortedIds( savedPickState ) );

	const reset = () => {
		dispatch( clearOrder() );
		setOrderScan( '' );
		setNotice( {
			tone: 'info',
			title: __( 'Scan items to see results', 'scanway-for-woocommerce' ),
		} );
		setNoticeLineItemId( null );
		dispatch( fetchIncompleteOrders( orderPage ) );
	};

	const clear = () => {
		if ( hasUnsavedPickChanges() ) {
			setShowUnsavedDialog( true );
		} else {
			reset();
		}
	};

	const submitSearch = () => {
		const search = orderScan.replace( /#/g, '' ).trim();
		if ( search === '' ) {
			return;
		}
		dispatch( readOrder( search ) );
		setNotice( {
			tone: 'info',
			title: __( 'Scan items to see results', 'scanway-for-woocommerce' ),
		} );
		setNoticeLineItemId( null );
	};

	const openNotes = () => {
		dispatch( fetchOrderNotes( orderId ) );
		setShowOrderNotes( true );
	};

	const saveAndClear = () => {
		dispatch( savePickState( orderId, checkedItems ) );
		setShowUnsavedDialog( false );
		reset();
	};

	const terminalOrder = orderStatus && TERMINAL_STATUSES.includes( orderStatus );
	const pickingComplete =
		lineItems.length > 0 &&
		checkedItems.length === lineItems.length &&
		unpickableItems.length === 0;

	const lineItemRow = ( lineItem ) => {
		const checked = checkedItems.includes( lineItem.line_item_id );
		const unpickable = unpickableItems.includes( lineItem.line_item_id );

		if ( hidePickedItems && checked && ! unpickable ) {
			return null;
		}

		return (
			<tr
				key={ lineItem.line_item_id }
				className={ `scanway-item-row${
					unpickable ? ' scanway-item-row--unpickable' : ''
				}` }
			>
				<td className="scanway-select-col">
					{ ! unpickable && (
						<CheckboxControl
							checked={ checked }
							onChange={ () =>
								toggleChecked( lineItem.line_item_id )
							}
							aria-label={ __( 'Pick item', 'scanway-for-woocommerce' ) }
						/>
					) }
				</td>
				<td>
					{ lineItem.image_url && (
						<img
							src={ imageUrl( lineItem.image_url ) }
							alt={ lineItem.name }
							className="scanway-thumb"
						/>
					) }
				</td>
				<td>
					<strong>{ lineItem.name }</strong>
					{ ( lineItem.options || [] ).map( ( option ) => (
						<span
							className="scanway-option-badge"
							key={ option.name }
						>
							{ option.name }: { option.value }
						</span>
					) ) }
				</td>
				<td>{ lineItem.sku }</td>
				<td>{ lineItem.barcode_value }</td>
				<td>
					<strong>{ lineItem.quantity }</strong>
				</td>
				<td>
					<Button
						variant="tertiary"
						isDestructive={ ! unpickable }
						icon={ unpickable ? undo : notAllowed }
						onClick={ () =>
							switchUnpickable( lineItem.line_item_id )
						}
					>
						{ unpickable
							? __( 'Clear unpickable status', 'scanway-for-woocommerce' )
							: __( 'Could not pick', 'scanway-for-woocommerce' ) }
					</Button>
				</td>
			</tr>
		);
	};

	if ( ! orderId || pickOrder.status !== 'success' || terminalOrder ) {
		return (
			<ToolPage
				title={ __( 'Pick and Verify Orders', 'scanway-for-woocommerce' ) }
				description={ __(
					'Enter an order number or scan an order barcode to load the order, or pick one of the unfulfilled orders below. Orders with the Processing status appear in this list.',
					'scanway-for-woocommerce'
				) }
				helpLink="inventory-management/pick-and-verify-orders/"
			>
				<div className="scanway-settings-card">
					{ terminalOrder && (
						<Notice
							status="warning"
							onRemove={ () => dispatch( clearOrder() ) }
						>
							{ sprintf(
								/* translators: %s: order status label */
								__(
									'Order #%s has the "%s" status - it is not awaiting fulfillment.',
									'scanway-for-woocommerce'
								),
								orderNumber || orderId,
								STATUS_LABELS[ orderStatus ] || orderStatus
							) }
						</Notice>
					) }
					{ pickOrder.errors && (
						<Notice status="error" isDismissible={ false }>
							{ pickOrder.errors }
						</Notice>
					) }
					{ statusUpdateError && (
						<Notice status="error" isDismissible={ false }>
							{ statusUpdateError }
						</Notice>
					) }
					<div className="scanway-field-stack">
						<TextControl
							label={ __( 'Order Number', 'scanway-for-woocommerce' ) }
							value={ orderScan }
							onChange={ setOrderScan }
							placeholder={ __( 'Search Order Number', 'scanway-for-woocommerce' ) }
							disabled={ isFetching }
							onKeyDown={ ( event ) => {
								if ( event.key === 'Enter' ) {
									submitSearch();
								}
							} }
						/>
						<div className="scanway-row-actions">
							<Button
								variant="primary"
								icon={ search }
								onClick={ submitSearch }
								disabled={ isFetching }
								isBusy={ isFetching }
							>
								{ __( 'Search', 'scanway-for-woocommerce' ) }
							</Button>
						</div>
					</div>
				</div>

				<div className="scanway-settings-card">
					<h3>{ __( 'Open Orders', 'scanway-for-woocommerce' ) }</h3>
					{ incompleteOrders.status === 'requesting' && (
						<span className="scanway-inline-spinner">
							<Spinner />
							{ __( 'Loading open orders…', 'scanway-for-woocommerce' ) }
						</span>
					) }
					{ incompleteOrders.status === 'failure' && (
						<Notice status="error" isDismissible={ false }>
							{ incompleteOrders.error ||
								__( 'Could not load open orders.', 'scanway-for-woocommerce' ) }
						</Notice>
					) }
					{ incompleteOrders.status === 'success' &&
						orders.length === 0 && (
							<Notice status="info" isDismissible={ false }>
								{ __(
									'You are all caught up! Orders awaiting fulfillment (Processing status) will appear here.',
									'scanway-for-woocommerce'
								) }
							</Notice>
						) }
					{ orders.length > 0 && (
						<table className="scanway-table">
							<thead>
								<tr>
									<th>{ __( 'Order', 'scanway-for-woocommerce' ) }</th>
									<th>{ __( 'Date', 'scanway-for-woocommerce' ) }</th>
									<th>{ __( 'Items', 'scanway-for-woocommerce' ) }</th>
									<th>{ __( 'Ship To', 'scanway-for-woocommerce' ) }</th>
									<th>{ __( 'Customer Note', 'scanway-for-woocommerce' ) }</th>
									<th></th>
								</tr>
							</thead>
							<tbody>
								{ orders.map( ( order ) => (
									<tr key={ order.id }>
										<td>
											<strong>#{ order.number }</strong>
										</td>
										<td>
											{ new Date(
												order.date_created
											).toLocaleString() }
										</td>
										<td>{ order.items_total }</td>
										<td>
											{ order.shipping
												? [
														order.shipping.city,
														order.shipping.state,
														order.shipping.country,
												  ]
														.filter( Boolean )
														.join( ', ' )
												: '—' }
										</td>
										<td>
											{ order.customer_note
												? __( 'Yes', 'scanway-for-woocommerce' )
												: '—' }
										</td>
										<td>
											<Button
												variant="secondary"
												icon={ box }
												onClick={ () =>
													dispatch(
														readOrder( order.id )
													)
												}
												disabled={ isFetching }
											>
												{ sprintf(
													/* translators: %s: order number */
													__(
														'Pick Order #%s',
														'scanway-for-woocommerce'
													),
													order.number
												) }
											</Button>
										</td>
									</tr>
								) ) }
							</tbody>
						</table>
					) }
					<div className="scanway-row-actions">
						<Button
							variant="secondary"
							icon={ update }
							onClick={ () =>
								dispatch( fetchIncompleteOrders( orderPage ) )
							}
						>
							{ __( 'Refresh Orders', 'scanway-for-woocommerce' ) }
						</Button>
						<Button
							variant="secondary"
							icon={ arrowLeft }
							disabled={
								! pagination || ! pagination.has_previous_page
							}
							onClick={ () => setOrderPage( orderPage - 1 ) }
						>
							{ __( 'Previous Page', 'scanway-for-woocommerce' ) }
						</Button>
						<Button
							variant="secondary"
							icon={ arrowRight }
							iconPosition="right"
							disabled={
								! pagination || ! pagination.has_next_page
							}
							onClick={ () => setOrderPage( orderPage + 1 ) }
						>
							{ __( 'Next Page', 'scanway-for-woocommerce' ) }
						</Button>
					</div>
				</div>
			</ToolPage>
		);
	}

	return (
		<ToolPage
			title={ __( 'Pick and Verify Orders', 'scanway-for-woocommerce' ) }
			description={ __(
				'Click the scan bar and scan the barcode of each item in the order (SKU, UPC, or the configured barcode field). Items are checked off as they are scanned; flag items that could not be picked, save the pick state to resume later, and optionally add a private order note and update the order status when finished.',
				'scanway-for-woocommerce'
			) }
			helpLink="inventory-management/pick-and-verify-orders/"
		>
			<div className="scanway-settings-card">
				<h3>
					{ sprintf(
						/* translators: %s: order number */
						__( 'Order #%s', 'scanway-for-woocommerce' ),
						orderNumber || orderId
					) }{ ' ' }
					<span className="scanway-subdued">
						{ STATUS_LABELS[ orderStatus ] || orderStatus }
					</span>
				</h3>

				<div className="scanway-field-stack">
					<ScanField
						label={ __( 'Scan Barcode (SKU, UPC, EAN)', 'scanway-for-woocommerce' ) }
						value={ scanTerm }
						onChange={ setScanTerm }
						focused={ scanFocused }
						onFocus={ () => setScanFocused( true ) }
						onBlur={ () => setScanFocused( false ) }
					/>

					{ unpickableItems.length === 0 && (
						<Notice
							status={ notice.tone }
							isDismissible={ false }
							className="scanway-pick-notice"
							spokenMessage={ [ notice.title, notice.comment ]
								.filter( Boolean )
								.join( ' ' ) }
						>
							<p>
								<strong>{ notice.title }</strong>
							</p>
							{ notice.comment && <p>{ notice.comment }</p> }
							{ notice.quantity && (
								<p className="scanway-pick-quantity">
									{ notice.quantity }
								</p>
							) }
							{ notice.tone === 'success' && noticeLineItemId && (
								<Button
									variant="secondary"
									icon={ notAllowed }
									onClick={ () =>
										switchUnpickable( noticeLineItemId )
									}
								>
									{ __( 'Could not pick', 'scanway-for-woocommerce' ) }
								</Button>
							) }
						</Notice>
					) }

					<div className="scanway-pick-toolbar">
						<ToggleControl
							label={ __( 'Hide picked items', 'scanway-for-woocommerce' ) }
							checked={ hidePickedItems }
							onChange={ () =>
								setHidePickedItems( ! hidePickedItems )
							}
							__nextHasNoMarginBottom
						/>
						{ checkedItems.length > 0 && (
							<span className="scanway-subdued">
								{ sprintf(
									/* translators: %d: picked item count */
									__( '%d items picked', 'scanway-for-woocommerce' ),
									checkedItems.length
								) }
							</span>
						) }
					</div>

					<div className="scanway-pick-actions">
						<div className="scanway-row-actions">
							<Button
								variant="secondary"
								icon={ undo }
								onClick={ () => clear() }
								disabled={ pickingComplete }
							>
								{ __( 'Clear Order Picking', 'scanway-for-woocommerce' ) }
							</Button>
							<Button
								variant="secondary"
								icon={ cloudUpload }
								onClick={ () =>
									dispatch(
										savePickState( orderId, checkedItems )
									)
								}
								disabled={
									pickingComplete ||
									isSaving ||
									checkedItems.length === 0 ||
									! hasUnsavedPickChanges()
								}
								isBusy={ isSaving }
							>
								{ __( 'Save Pick State', 'scanway-for-woocommerce' ) }
							</Button>
							<Button
								variant="secondary"
								icon={ cloudDownload }
								onClick={ () =>
									dispatch( restorePickState() )
								}
								disabled={
									pickingComplete || isSaving || ! savedPickState
								}
							>
								{ __( 'Load Pick State', 'scanway-for-woocommerce' ) }
							</Button>
						</div>
						<div className="scanway-row-actions">
							<Button
								variant="secondary"
								icon={ comment }
								onClick={ openNotes }
							>
								{ __( 'Order Notes', 'scanway-for-woocommerce' ) }
							</Button>
						</div>
					</div>
					{ saveError && (
						<Notice status="error" isDismissible={ false }>
							{ __( 'Could not save pick state.', 'scanway-for-woocommerce' ) }
						</Notice>
					) }
				</div>
			</div>

			{ pickingComplete && (
				<NextStepsPanel
					title={ __( 'Picking Complete', 'scanway-for-woocommerce' ) }
					defaultStatus="completed"
					onClear={ clear }
				/>
			) }

			{ unpickableItems.length > 0 && (
				<NextStepsPanel
					title={ __( 'Could Not Pick', 'scanway-for-woocommerce' ) }
					defaultStatus="on-hold"
					onClear={ clear }
				/>
			) }

			<div className="scanway-settings-card">
				<table className="scanway-table">
					<thead>
						<tr>
							<th></th>
							<th>{ __( 'Image', 'scanway-for-woocommerce' ) }</th>
							<th>{ __( 'Product', 'scanway-for-woocommerce' ) }</th>
							<th>{ __( 'SKU', 'scanway-for-woocommerce' ) }</th>
							<th>{ __( 'Barcode', 'scanway-for-woocommerce' ) }</th>
							<th>{ __( 'Quantity', 'scanway-for-woocommerce' ) }</th>
							<th></th>
						</tr>
					</thead>
					<tbody>{ lineItems.map( lineItemRow ) }</tbody>
				</table>
			</div>

			{ showOrderNotes && (
				<Modal
					title={ sprintf(
						/* translators: %s: order number */
						__( 'Order #%s Notes', 'scanway-for-woocommerce' ),
						orderNumber || orderId
					) }
					onRequestClose={ () => setShowOrderNotes( false ) }
				>
					<NotesList customerNote={ pickOrder.customerNote } />
					<NoteForm />
				</Modal>
			) }

			{ showUnsavedDialog && (
				<Modal
					title={ __( 'Unsaved Pick State', 'scanway-for-woocommerce' ) }
					onRequestClose={ () => setShowUnsavedDialog( false ) }
				>
					<p>
						{ __(
							'The checked items have changed since the last saved pick state. Save the pick state before clearing?',
							'scanway-for-woocommerce'
						) }
					</p>
					<div className="scanway-modal-actions">
						<Button
							variant="secondary"
							icon={ undo }
							onClick={ () => setShowUnsavedDialog( false ) }
						>
							{ __( 'Keep Picking', 'scanway-for-woocommerce' ) }
						</Button>
						<Button
							variant="secondary"
							icon={ trash }
							onClick={ reset }
						>
							{ __( 'Discard and Clear', 'scanway-for-woocommerce' ) }
						</Button>
						<Button
							variant="primary"
							icon={ cloudUpload }
							onClick={ saveAndClear }
						>
							{ __( 'Save and Clear', 'scanway-for-woocommerce' ) }
						</Button>
					</div>
				</Modal>
			) }
		</ToolPage>
	);
};

export default PickOrder;
