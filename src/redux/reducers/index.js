import { combineReducers } from 'redux';
import shop from './shop';
import billing from './billing';
import settings from './settings';
import barcodeTemplates from './barcodeTemplates';
import products from './products';
import barcodes from './barcodes';
import prints from './prints';
import inventorySessions from './inventorySessions';
import bulkInventorySessions from './bulkInventorySessions';
import batchInventoryResults from './batchInventoryResults';
import orderSessions from './orderSessions';
import pickOrder from './pickOrder';
import warehouseReceivingOrders from './warehouseReceivingOrders';
import warehouseAreas from './warehouseAreas';

export default combineReducers( {
  shop,
  billing,
  settings,
  barcodeTemplates,
  products,
  barcodes,
  prints,
  inventorySessions,
  bulkInventorySessions,
  batchInventoryResults,
  orderSessions,
  pickOrder,
  warehouseReceivingOrders,
  warehouseAreas,
} );
