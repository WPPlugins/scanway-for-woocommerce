import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Notice } from '@wordpress/components';
import {
  box,
  cart,
  chartBar,
  cog,
  file,
  grid,
  listView,
  pencil,
  plus,
  postList,
  receipt,
} from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

import ToolPage from '../partials/ToolPage';
import { lightning, minus, printer } from '../partials/icons';
import FeatureCard from '../partials/FeatureCard';
import AppMessages from './AppMessages';

export default function MainPage() {
  const shop = useSelector( ( state ) => state.shop.data );

  // A verified Stripe checkout return lands on the app with
  // ?scanway_billing=...; that outcome belongs to the subscription card
  // on the settings page.
  if (
    new URLSearchParams( window.location.search ).get( 'scanway_billing' )
  ) {
    return <Navigate to="/store_settings" replace />;
  }

  return (
    <ToolPage title={ __( 'ScanWay', 'scanway-for-woocommerce' ) } helpLink="inventory-management/getting-started-with-scanway-for-woocommerce/">
      <AppMessages />

      <FeatureCard
        title={ __( 'Print Product Barcode Labels', 'scanway-for-woocommerce' ) }
        description={ __(
          'Search products and print barcode labels associated with them.',
          'scanway-for-woocommerce'
        ) }
        buttonText={ __( 'Manage your barcodes', 'scanway-for-woocommerce' ) }
        buttonIcon={ printer }
        image={
          <svg
            fill="#000000"
            width="150"
            height="150"
            viewBox="0 0 32 32"
            version="1.1"
          >
            <path d="M30 14.25h-3.25v-8.25c0-0 0-0.001 0-0.001 0-0.206-0.084-0.393-0.219-0.529v0l-4-4c-0.136-0.136-0.324-0.22-0.531-0.22-0 0-0 0-0 0h-17c-0.414 0-0.75 0.336-0.75 0.75v0 12.25h-2.25c-0.414 0-0.75 0.336-0.75 0.75v0 9c0 0.414 0.336 0.75 0.75 0.75s0.75-0.336 0.75-0.75v0-8.25h26.5v8.25c0 0.414 0.336 0.75 0.75 0.75s0.75-0.336 0.75-0.75v0-9c-0-0.414-0.336-0.75-0.75-0.75v0zM5.75 2.75h15.939l3.561 3.561v7.939h-19.5zM26 21.25h-20c-0.414 0-0.75 0.336-0.75 0.75v0 8c0 0.414 0.336 0.75 0.75 0.75h20c0.414-0 0.75-0.336 0.75-0.75v0-8c-0-0.414-0.336-0.75-0.75-0.75v0zM25.25 29.25h-18.5v-6.5h18.5zM26.279 19.199c0.178-0.099 0.322-0.242 0.417-0.415l0.003-0.005c0.027-0.067 0.043-0.145 0.043-0.227 0-0.018-0.001-0.037-0.002-0.054l0 0.002c-0.004-0.21-0.087-0.399-0.221-0.54l0 0c-0.142-0.122-0.327-0.196-0.53-0.196s-0.389 0.074-0.531 0.196l0.001-0.001c-0.122 0.145-0.197 0.334-0.199 0.54v0c-0.001 0.011-0.001 0.024-0.001 0.037 0 0.189 0.077 0.359 0.2 0.483v0c0.132 0.136 0.317 0.221 0.521 0.221 0.007 0 0.014-0 0.021-0l-0.001 0c0.016 0.001 0.034 0.002 0.052 0.002 0.082 0 0.16-0.016 0.231-0.045l-0.004 0.001z"></path>
          </svg>
        }
        linkUrl="/manage"
        stripeBackground="#1774bb"
      />

      <FeatureCard
        title={ __( 'Label Templates', 'scanway-for-woocommerce' ) }
        description={ __(
          'Create and update label templates for different printers and label sizes.',
          'scanway-for-woocommerce'
        ) }
        buttonText={ __( 'Manage label templates', 'scanway-for-woocommerce' ) }
        buttonIcon={ postList }
        image={
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="150"
            height="150"
            viewBox="0 0 24 24"
            fill="#000000"
          >
            <path d="M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2H5z" />
            <path d="M14 17H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
          </svg>
        }
        linkUrl="/templates"
        stripeBackground="#5bc6cc"
      />

      <FeatureCard
        title={ __( 'Print Labels from Order', 'scanway-for-woocommerce' ) }
        description={ __(
          'Print labels based on the items from an unfulfilled order.',
          'scanway-for-woocommerce'
        ) }
        buttonText={ __( 'Print Order Labels', 'scanway-for-woocommerce' ) }
        buttonIcon={ receipt }
        image={
          <svg
            width="150"
            height="150"
            style={ {
              fill: 'none',
              stroke: '#000',
              strokeLinejoin: 'round',
              strokeWidth: '2px',
            } }
            viewBox="-3 -3 40 40"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g>
              <polyline points="16 31 1 31 1 1 31 1 31 16" />
              <rect height="10" width="10" x="11" y="1" />
              <line x1="11" x2="21" y1="7" y2="7" />
              <circle cx="20" cy="21" r="1" />
              <line x1="24" x2="30" y1="21" y2="21" />
              <circle cx="20" cy="27" r="1" />
              <line x1="24" x2="30" y1="27" y2="27" />
            </g>
          </svg>
        }
        linkUrl="/order_label_print"
        stripeBackground="#f9f2e2"
      />

      { shop?.spoReleased && shop?.hasSpoInstall && (
        <FeatureCard
          title={ __( 'Print from Warehouse Receiving Orders', 'scanway-for-woocommerce' ) }
          description={ __(
            'Print labels based on inventory updates created by warehouse receiving orders in the Supplier Purchase Orders app.',
            'scanway-for-woocommerce'
          ) }
          buttonText={ __( 'Print from WROs', 'scanway-for-woocommerce' ) }
          buttonIcon={ file }
          image={
            <svg
              width="150"
              height="150"
              enableBackground="new 0 0 500 500"
              version="1.1"
              viewBox="0 0 500 500"
              xmlns="http://www.w3.org/2000/svg"
            >
              <g>
                <path d="M388,428.4H114.2V72.6h183.6l90.1,90.1V428.4z M141.6,401.1h219V174l-74.1-74.1H141.6V401.1z" />
              </g>
              <g>
                <polygon points="374.3,182.1 278.5,182.1 278.5,86.2 305.9,86.2 305.9,154.7 374.3,154.7" />
              </g>
              <g>
                <path d="M240.5,248.2c0,8.4-2.6,14.9-7.9,19.3c-5.3,4.5-12.7,6.7-22.4,6.7h-7.1V302h-16.6v-78.2h25c9.5,0,16.7,2,21.6,6.1    C238.1,234,240.5,240.1,240.5,248.2z M203.1,260.6h5.5c5.1,0,8.9-1,11.4-3s3.8-4.9,3.8-8.8c0-3.9-1.1-6.8-3.2-8.6s-5.4-2.8-10-2.8    h-7.5V260.6z" />
                <path d="M318,262.8c0,12.9-3.2,22.9-9.6,29.8c-6.4,7-15.6,10.4-27.6,10.4s-21.2-3.5-27.6-10.4c-6.4-7-9.6-16.9-9.6-29.9    c0-13,3.2-23,9.7-29.8c6.4-6.9,15.7-10.3,27.7-10.3s21.2,3.5,27.6,10.4C314.9,239.9,318,249.8,318,262.8z M261,262.8    c0,8.7,1.7,15.3,5,19.7c3.3,4.4,8.3,6.6,14.9,6.6c13.2,0,19.8-8.8,19.8-26.4c0-17.6-6.6-26.4-19.7-26.4c-6.6,0-11.6,2.2-14.9,6.7    C262.7,247.5,261,254.1,261,262.8z" />
              </g>
            </svg>
          }
          linkUrl="/print_wros"
          stripeBackground="#fdeec0"
        />
      ) }

      { shop?.spoReleased && shop && ! shop.hasSpoInstall && (
        <>
          <Notice
            status="info"
            isDismissible={ false }
            className="scanway-settings-card"
          >
            { __(
              'Install the Supplier Purchase Orders app to enable the Print from Warehouse Receiving Orders tool.',
              'scanway-for-woocommerce'
            ) }
          </Notice>
          <FeatureCard
            title={ __( 'Print from Warehouse Receiving Orders', 'scanway-for-woocommerce' ) }
            description={ __(
              'Print labels based on inventory updates created by warehouse receiving orders in the Supplier Purchase Orders app.',
              'scanway-for-woocommerce'
            ) }
            buttonText={ __( 'Print from WROs', 'scanway-for-woocommerce' ) }
            buttonIcon={ file }
            image={
              <svg
                width="150"
                height="150"
                enableBackground="new 0 0 500 500"
                version="1.1"
                viewBox="0 0 500 500"
                xmlns="http://www.w3.org/2000/svg"
              >
                <g>
                  <path d="M388,428.4H114.2V72.6h183.6l90.1,90.1V428.4z M141.6,401.1h219V174l-74.1-74.1H141.6V401.1z" />
                </g>
                <g>
                  <polygon points="374.3,182.1 278.5,182.1 278.5,86.2 305.9,86.2 305.9,154.7 374.3,154.7" />
                </g>
                <g>
                  <path d="M240.5,248.2c0,8.4-2.6,14.9-7.9,19.3c-5.3,4.5-12.7,6.7-22.4,6.7h-7.1V302h-16.6v-78.2h25c9.5,0,16.7,2,21.6,6.1    C238.1,234,240.5,240.1,240.5,248.2z M203.1,260.6h5.5c5.1,0,8.9-1,11.4-3s3.8-4.9,3.8-8.8c0-3.9-1.1-6.8-3.2-8.6s-5.4-2.8-10-2.8    h-7.5V260.6z" />
                  <path d="M318,262.8c0,12.9-3.2,22.9-9.6,29.8c-6.4,7-15.6,10.4-27.6,10.4s-21.2-3.5-27.6-10.4c-6.4-7-9.6-16.9-9.6-29.9    c0-13,3.2-23,9.7-29.8c6.4-6.9,15.7-10.3,27.7-10.3s21.2,3.5,27.6,10.4C314.9,239.9,318,249.8,318,262.8z M261,262.8    c0,8.7,1.7,15.3,5,19.7c3.3,4.4,8.3,6.6,14.9,6.6c13.2,0,19.8-8.8,19.8-26.4c0-17.6-6.6-26.4-19.7-26.4c-6.6,0-11.6,2.2-14.9,6.7    C262.7,247.5,261,254.1,261,262.8z" />
                </g>
              </svg>
            }
            stripeBackground="#fdeec0"
            disabled
          />
        </>
      ) }

      { shop?.ppReleased && shop?.hasPpInstall && (
        <FeatureCard
          title={ __( 'Print Warehouse Design Labels', 'scanway-for-woocommerce' ) }
          description={ __(
            'Break down product and variation Bin Picking Numbers into warehouse areas and print thermal roll labels for them.',
            'scanway-for-woocommerce'
          ) }
          buttonText={ __( 'Print warehouse labels', 'scanway-for-woocommerce' ) }
          buttonIcon={ grid }
          image={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="150"
              height="150"
              viewBox="0 0 24 24"
              fill="#000000"
            >
              <path d="M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2H3V5zm0 4h18v10a2 2 0 0 1-2 2h-4v-3h-6v3H5a2 2 0 0 1-2-2V9zm7 3h4v2h-4v-2z" />
            </svg>
          }
          linkUrl="/warehouse_labels"
          stripeBackground="#5f7ea8"
        />
      ) }

      { shop?.ppReleased && shop && ! shop.hasPpInstall && (
        <>
          <Notice
            status="info"
            isDismissible={ false }
            className="scanway-settings-card"
          >
            { __(
              'Install the Pack Perfect app to enable the Print Warehouse Design Labels tool.',
              'scanway-for-woocommerce'
            ) }
          </Notice>
          <FeatureCard
            title={ __( 'Print Warehouse Design Labels', 'scanway-for-woocommerce' ) }
            description={ __(
              'Break down product and variation Bin Picking Numbers into warehouse areas and print thermal roll labels for them.',
              'scanway-for-woocommerce'
            ) }
            buttonText={ __( 'Print warehouse labels', 'scanway-for-woocommerce' ) }
            buttonIcon={ grid }
            image={
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="150"
                height="150"
                viewBox="0 0 24 24"
                fill="#000000"
              >
                <path d="M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2H3V5zm0 4h18v10a2 2 0 0 1-2 2h-4v-3h-6v3H5a2 2 0 0 1-2-2V9zm7 3h4v2h-4v-2z" />
              </svg>
            }
            stripeBackground="#5f7ea8"
            disabled
          />
        </>
      ) }

      <FeatureCard
        title={ __( 'Create Order', 'scanway-for-woocommerce' ) }
        description={ __(
          'Create an order by scanning barcodes and setting quantities.',
          'scanway-for-woocommerce'
        ) }
        buttonText={ __( 'Create Order', 'scanway-for-woocommerce' ) }
        buttonIcon={ cart }
        image={
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="150"
            height="150"
            viewBox="0 0 24 24"
            fill="#000000"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="m13.262 12.51.879-.981a1 1 0 1 1 1.49 1.335l-.877.978-2.77 3.13a.5.5 0 0 1-.714.035l-2.252-2.074a1 1 0 0 1 1.355-1.471L11.5 14.5l1.762-1.99z"
              fill="#000000"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M7.1 5a5.002 5.002 0 0 1 9.8 0H21a1 1 0 0 1 1 1v10a7 7 0 0 1-7 7H9a7 7 0 0 1-7-7V6a1 1 0 0 1 1-1h4.1zm2.07 0a3.001 3.001 0 0 1 5.66 0H9.17zM7 7v1a1 1 0 0 0 2 0V7h6v1a1 1 0 1 0 2 0V7h3v9a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V7h3z"
              fill="#000000"
            />
          </svg>
        }
        linkUrl="/order"
        stripeBackground="#39a0a0"
      />

      <FeatureCard
        title={ __( 'Order Pick and Verify', 'scanway-for-woocommerce' ) }
        description={ __(
          'Increase order picking accuracy by scanning items from an order list.',
          'scanway-for-woocommerce'
        ) }
        buttonText={ __( 'Pick and Verify', 'scanway-for-woocommerce' ) }
        buttonIcon={ box }
        image={
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="150"
            height="150"
            viewBox="0 0 18 18"
            fill="none"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M8.743.571a.5.5 0 0 1 .514 0l7.5 4.5A.5.5 0 0 1 17 5.5v7a.5.5 0 0 1-.223.416l-7.5 5a.5.5 0 0 1-.534.013l-7.5-4.5A.5.5 0 0 1 1 13V5.5a.5.5 0 0 1 .243-.429l7.5-4.5zM6.222 3.25l6.528 3.917L15.528 5.5 9 1.583 6.222 3.25zM16 6.383l-6.5 3.9v6.283l6.5-4.334V6.383zM8.5 16.617v-6.334L2 6.383v6.334l6.5 3.9zM2.472 5.5 9 9.417l2.778-1.667L5.25 3.833 2.472 5.5z"
              fill="#000000"
            />
          </svg>
        }
        linkUrl="/pick"
        stripeBackground="#070808"
      />

      <FeatureCard
        title={ __( 'Live Inventory Modification', 'scanway-for-woocommerce' ) }
        description={ __(
          'Scan barcodes, check inventory levels and make instant changes to inventory.',
          'scanway-for-woocommerce'
        ) }
        buttonText={ __( 'Modify inventory', 'scanway-for-woocommerce' ) }
        buttonIcon={ lightning }
        image={
          <svg width="150" height="150" viewBox="0 0 24 24">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M12.261 1.03462C12.6971 1.15253 13 1.54819 13 1.99997V8.99997H19C19.3581 8.99997 19.6888 9.19141 19.8671 9.50191C20.0455 9.8124 20.0442 10.1945 19.8638 10.5038L12.8638 22.5038C12.6361 22.8941 12.1751 23.0832 11.739 22.9653C11.3029 22.8474 11 22.4517 11 22V15H5C4.64193 15 4.3112 14.8085 4.13286 14.498C3.95452 14.1875 3.9558 13.8054 4.13622 13.4961L11.1362 1.4961C11.3639 1.10586 11.8249 0.916719 12.261 1.03462ZM6.74104 13H12C12.5523 13 13 13.4477 13 14V18.301L17.259 11H12C11.4477 11 11 10.5523 11 9.99997V5.69889L6.74104 13Z"
              fill="#000000"
            />
          </svg>
        }
        linkUrl="/inventory/live"
        stripeBackground="#c66628"
      />

      <FeatureCard
        title={ __( 'Add to Inventory', 'scanway-for-woocommerce' ) }
        description={ __(
          'Increase product inventories for products associated with scanned barcodes. Quickly receive products and capture information about the products being added to inventory.',
          'scanway-for-woocommerce'
        ) }
        buttonText={ __( 'Add inventory', 'scanway-for-woocommerce' ) }
        buttonIcon={ plus }
        image={
          <svg width="150" height="150" viewBox="0 0 18 18">
            <path d="M9.9968 8.0396h6.0302c.5374 0 .973.4356.973.973s-.4356.973-.973.973H9.9968V16c0 .5523-.4477 1-1 1h-.023c-.5523 0-1-.4477-1-1V9.9884H1.9744C1.4363 9.9884 1 9.5521 1 9.014s.4363-.9744.9744-.9744h5.9994V2c0-.5523.4477-1 1-1h.0244c.5523 0 1 .4477 1 1v6.0396h-.0014z" />
          </svg>
        }
        linkUrl="/inventory/add"
        stripeBackground="#2c9c7c"
      />

      <FeatureCard
        title={ __( 'Update Inventory', 'scanway-for-woocommerce' ) }
        description={ __(
          'Change product inventories for products associated with scanned barcodes. Cycle count products by scanning labels instead of searching for each product in your catalog.',
          'scanway-for-woocommerce'
        ) }
        buttonText={ __( 'Update inventory', 'scanway-for-woocommerce' ) }
        buttonIcon={ pencil }
        image={
          <svg width="150" height="150" viewBox="0 0 18 18">
            <path d="M5.0355 15.7929 2.207 12.9645 1.5 16.5l3.5355-.7071z" />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M12.8136.9437c.3906-.3905 1.0237-.3905 1.4143 0l2.8284 2.8284c.3905.3905.3905 1.0237 0 1.4142L5.5285 16.7141.2252 17.7748l1.0606-5.3033L12.8136.9437zm.7072 2.1213-9.8995 9.8995 1.4142 1.4142 9.8995-9.8995-1.4142-1.4142zM3.0071 15.1788l-.186-.186-.0464.2325.2324-.0465z"
            />
          </svg>
        }
        linkUrl="/inventory/update"
        stripeBackground="#fbe194"
      />

      <FeatureCard
        title={ __( 'Reduce Inventory', 'scanway-for-woocommerce' ) }
        description={ __(
          "Reduce product inventories for products associated with scanned barcodes. Ship orders, remove damaged or spoiled products, or set products aside if they shouldn't be sold.",
          'scanway-for-woocommerce'
        ) }
        buttonText={ __( 'Reduce inventory', 'scanway-for-woocommerce' ) }
        buttonIcon={ minus }
        image={
          <svg width="150" height="150" viewBox="0 0 10 2">
            <path d="M0 1c0-.5523.4477-1 1-1h8c.5523 0 1 .4477 1 1s-.4477 1-1 1H1c-.5523 0-1-.4477-1-1Z" />
          </svg>
        }
        linkUrl="/inventory/remove"
        stripeBackground="#943737"
      />

      <FeatureCard
        title={ __( 'View Batch Changes', 'scanway-for-woocommerce' ) }
        description={ __(
          'See and download historical changes from add, update and reduce inventory tools. Live modification is not recorded.',
          'scanway-for-woocommerce'
        ) }
        buttonText={ __( 'View history', 'scanway-for-woocommerce' ) }
        buttonIcon={ chartBar }
        image={
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="150"
            height="150"
            viewBox="0 0 20 20"
          >
            <path d="M19 15v2H3V2c1.1046 0 2 .8954 2 2v11h14z" />
            <path d="M6 7h3v7H6V7zM10 9h3v5h-3V9zM14 5h3v9h-3V5z" />
          </svg>
        }
        linkUrl="/update_results"
        stripeBackground="#124b5f"
      />

      <FeatureCard
        title={ __( 'Live Session Results', 'scanway-for-woocommerce' ) }
        description={ __(
          'Download saved Live Modify session CSVs.',
          'scanway-for-woocommerce'
        ) }
        buttonText={ __( 'View sessions', 'scanway-for-woocommerce' ) }
        buttonIcon={ listView }
        image={
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="150"
            height="150"
            viewBox="0 0 20 20"
          >
            <path d="M3 4h2v2H3V4zm4 0h10v2H7V4zM3 9h2v2H3V9zm4 0h10v2H7V9zM3 14h2v2H3v-2zm4 0h10v2H7v-2z" />
          </svg>
        }
        linkUrl="/live_results"
        stripeBackground="#5f7ea8"
      />

      <FeatureCard
        title={ __( 'App Settings', 'scanway-for-woocommerce' ) }
        description={ __(
          'View and modify app settings for this store.',
          'scanway-for-woocommerce'
        ) }
        buttonText={ __( 'View settings', 'scanway-for-woocommerce' ) }
        buttonIcon={ cog }
        image={
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="150"
            height="150"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M4.5 5.5a2.489 2.489 0 0 0-.5089-1.512c1.0017-1.0012 2.252-1.7536 3.6505-2.1566C7.9842 2.8034 8.9108 3.5 10 3.5s2.0157-.6966 2.3584-1.6686c1.3984.403 2.6488 1.1554 3.6505 2.1566A2.4885 2.4885 0 0 0 15.5 5.5C15.5 6.8807 16.6193 8 18 8c.0878 0 .1746-.0046.2601-.0134A8.5197 8.5197 0 0 1 18.5 10c0 .6936-.0831 1.3679-.2399 2.0133A2.5403 2.5403 0 0 0 18 12c-1.3807 0-2.5 1.1193-2.5 2.5 0 .5682.1895 1.0921.5089 1.5119-1.0017 1.0012-2.2521 1.7536-3.6505 2.1566C12.0157 17.1965 11.0892 16.5 10 16.5s-2.0157.6965-2.3584 1.6685c-1.3984-.403-2.6488-1.1554-3.6505-2.1566A2.4887 2.4887 0 0 0 4.5 14.5C4.5 13.1193 3.3807 12 2 12c-.0878 0-.1746.0045-.2601.0133A8.5204 8.5204 0 0 1 1.5 10c0-.6937.083-1.368.2399-2.0134A2.529 2.529 0 0 0 2 8c1.3807 0 2.5-1.1193 2.5-2.5z"
            />
          </svg>
        }
        linkUrl="/store_settings"
        stripeBackground="#ef8f2f"
      />

      <p className="scanway-footer-note">
        { __(
          'By using the ScanWay app, you acknowledge that you have read and agree to A Thousand Apps Inc.’s',
          'scanway-for-woocommerce'
        ) }{ ' ' }
        <a
          rel="noreferrer"
          target="_blank"
          href="https://athousandapps.com/terms-of-service/"
        >
          { __( 'Terms of Service', 'scanway-for-woocommerce' ) }
        </a>{ ' ' }
        { __( 'and', 'scanway-for-woocommerce' ) }{ ' ' }
        <a
          rel="noreferrer"
          target="_blank"
          href="https://athousandapps.com/privacy-policy/"
        >
          { __( 'Privacy Notice', 'scanway-for-woocommerce' ) }
        </a>
        { ', ' }
        { __( 'both of which govern your use of this service.', 'scanway-for-woocommerce' ) }
      </p>
      <p className="scanway-footer-note">
        { __( 'Need support? Contact us at', 'scanway-for-woocommerce' ) }{ ' ' }
        <a href="mailto:support@athousandapps.com">support@athousandapps.com</a>
      </p>
    </ToolPage>
  );
}
