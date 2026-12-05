import { useState } from '@wordpress/element';
import { useSelector } from 'react-redux';
import { Link, useLocation } from 'react-router-dom';
import { Button, Tooltip } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import {
  Icon,
  box,
  cart,
  chartBar,
  cog,
  envelope,
  file,
  grid,
  help,
  home,
  info,
  listView,
  menu,
  pencil,
  plus,
  postList,
  receipt,
} from '@wordpress/icons';

import { lightning, minus, printer } from '../partials/icons';
import { useHelp } from '../partials/HelpContext';

const SECTIONS = [
  {
    items: [
      {
        url: '/',
        label: __( 'Home', 'scanway-for-woocommerce' ),
        icon: home,
        exact: true,
      },
    ],
  },
  {
    title: __( 'Barcode Labels', 'scanway-for-woocommerce' ),
    items: [
      {
        url: '/manage',
        label: __( 'Print Labels', 'scanway-for-woocommerce' ),
        icon: printer,
      },
      {
        url: '/templates',
        label: __( 'Label Templates', 'scanway-for-woocommerce' ),
        icon: postList,
      },
      {
        url: '/order_label_print',
        label: __( 'Print Order Labels', 'scanway-for-woocommerce' ),
        icon: receipt,
      },
      {
        url: '/print_wros',
        label: __( 'Print from WROs', 'scanway-for-woocommerce' ),
        icon: file,
        releasedFlag: 'spoReleased',
        flag: 'hasSpoInstall',
        disabledText: __(
          'Available for stores with the Supplier Purchase Orders app installed.',
          'scanway-for-woocommerce'
        ),
        alsoMatch: [ '/print_wro' ],
      },
      {
        url: '/warehouse_labels',
        label: __( 'Warehouse Design Labels', 'scanway-for-woocommerce' ),
        icon: grid,
        releasedFlag: 'ppReleased',
        flag: 'hasPpInstall',
        disabledText: __(
          'Available for stores with the Pack Perfect app installed.',
          'scanway-for-woocommerce'
        ),
      },
    ],
  },
  {
    title: __( 'Orders', 'scanway-for-woocommerce' ),
    items: [
      {
        url: '/order',
        label: __( 'Create Order', 'scanway-for-woocommerce' ),
        icon: cart,
      },
      {
        url: '/pick',
        label: __( 'Pick + Verify', 'scanway-for-woocommerce' ),
        icon: box,
      },
    ],
  },
  {
    title: __( 'Inventory', 'scanway-for-woocommerce' ),
    items: [
      {
        url: '/inventory/live',
        label: __( 'Live Modify', 'scanway-for-woocommerce' ),
        icon: lightning,
      },
      {
        url: '/inventory/add',
        label: __( 'Add Inventory', 'scanway-for-woocommerce' ),
        icon: plus,
      },
      {
        url: '/inventory/update',
        label: __( 'Update Inventory', 'scanway-for-woocommerce' ),
        icon: pencil,
      },
      {
        url: '/inventory/remove',
        label: __( 'Reduce Inventory', 'scanway-for-woocommerce' ),
        icon: minus,
      },
      {
        url: '/update_results',
        label: __( 'Batch Changes', 'scanway-for-woocommerce' ),
        icon: chartBar,
      },
      {
        url: '/live_results',
        label: __( 'Live Changes', 'scanway-for-woocommerce' ),
        icon: listView,
      },
    ],
  },
  {
    items: [
      {
        url: '/store_settings',
        label: __( 'App Settings', 'scanway-for-woocommerce' ),
        icon: cog,
      },
    ],
  },
];

const NavMenu = () => {
  const location = useLocation();
  const { openHelp } = useHelp();
  const [ drawerOpen, setDrawerOpen ] = useState( false );
  // Items can carry `releasedFlag` and `flag` + `disabledText`, gated on
  // fields from the /shop payload: a false released flag hides the item
  // entirely; a false install flag renders it disabled with an
  // explanatory tooltip.
  const shop = useSelector( ( state ) => state.shop.data ) || {};

  const isActive = ( item ) => {
    if ( item.exact ) {
      return location.pathname === item.url;
    }

    if (
      location.pathname === item.url ||
      location.pathname.startsWith( `${ item.url }/` )
    ) {
      return true;
    }

    return ( item.alsoMatch || [] ).some(
      ( prefix ) =>
        location.pathname === prefix ||
        location.pathname.startsWith( `${ prefix }/` )
    );
  };

  const navItem = ( item ) => {
    if ( item.releasedFlag && ! shop[ item.releasedFlag ] ) {
      return null;
    }

    const disabled = item.flag && ! shop[ item.flag ];

    if ( disabled ) {
      return (
        <Tooltip
          key={ item.url }
          placement="right"
          text={ item.disabledText || __( 'Not available.', 'scanway-for-woocommerce' ) }
        >
          <span className="scanway-nav-item scanway-nav-item--disabled">
            <Icon
              icon={ item.icon }
              size={ 20 }
              className="scanway-nav-item-icon"
            />
            <span>{ item.label }</span>
          </span>
        </Tooltip>
      );
    }

    return (
      <Link
        key={ item.url }
        to={ item.url }
        className={ `scanway-nav-item${
          isActive( item ) ? ' scanway-nav-item--active' : ''
        }` }
        onClick={ () => setDrawerOpen( false ) }
      >
        <Icon
          icon={ item.icon }
          size={ 20 }
          className="scanway-nav-item-icon"
        />
        <span>{ item.label }</span>
        { item.badge && (
          <Tooltip placement="right" text={ item.badge }>
            <span>
              <Icon
                icon={ info }
                size={ 18 }
                className="scanway-nav-item-badge"
              />
            </span>
          </Tooltip>
        ) }
      </Link>
    );
  };

  const helpItem = (
    <button
      type="button"
      className="scanway-nav-item scanway-nav-item--button"
      onClick={ () => {
        setDrawerOpen( false );
        openHelp();
      } }
    >
      <Icon icon={ help } size={ 20 } className="scanway-nav-item-icon" />
      <span>{ __( 'Help with this page', 'scanway-for-woocommerce' ) }</span>
    </button>
  );

  const supportItem = (
    <a href="mailto:support@athousandapps.com" className="scanway-nav-item">
      <Icon icon={ envelope } size={ 20 } className="scanway-nav-item-icon" />
      <span>{ __( 'Get support', 'scanway-for-woocommerce' ) }</span>
    </a>
  );

  const sections = (
    <>
      { SECTIONS.map( ( section, index ) => (
        <div className="scanway-nav-section" key={ index }>
          { section.title && (
            <div className="scanway-nav-section-title">{ section.title }</div>
          ) }
          { section.items.map( navItem ) }
        </div>
      ) ) }

      <div className="scanway-nav-section">
        <div className="scanway-nav-section-title">
          { __( 'Help & Support', 'scanway-for-woocommerce' ) }
        </div>
        { helpItem }
        { supportItem }
      </div>
    </>
  );

  return (
    <>
      <nav className="scanway-nav scanway-hide-mobile">{ sections }</nav>

      <div className="scanway-nav-topbar scanway-only-mobile">
        <Button
          variant="secondary"
          icon={ menu }
          onClick={ () => setDrawerOpen( true ) }
        >
          { __( 'Menu', 'scanway-for-woocommerce' ) }
        </Button>
      </div>

      { drawerOpen && (
        <div className="scanway-only-mobile">
          <div
            className="scanway-nav-overlay"
            onClick={ () => setDrawerOpen( false ) }
          />
          <nav className="scanway-nav-drawer">{ sections }</nav>
        </div>
      ) }
    </>
  );
};

export default NavMenu;
