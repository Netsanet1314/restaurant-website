const express = require('express');
const router = express.Router();
const OrderItemController = require('../controllers/OrderItemController');

// Basic CRUD routes
router.get('/', OrderItemController.getAllOrderItems);
router.get('/:id', OrderItemController.getOrderItemById);
router.post('/', OrderItemController.createOrderItem);
router.put('/:id', OrderItemController.updateOrderItem);
router.delete('/:id', OrderItemController.deleteOrderItem);

// Special routes
router.get('/order/:order_id', OrderItemController.getOrderItemsByOrder);
router.get('/menu-item/:menu_item_id', OrderItemController.getOrderItemsByMenuItem);
router.get('/date-range/search', OrderItemController.getOrderItemsByDateRange);
router.get('/popular/list', OrderItemController.getPopularItems);
router.get('/stats/summary', OrderItemController.getOrderItemStats);
router.get('/special-requests/list', OrderItemController.getOrderItemsWithSpecialRequests);

module.exports = router;