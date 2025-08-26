const express = require('express');
const router = express.Router();
const OrderController = require('../controllers/OrderController');

// Basic CRUD routes
router.get('/', OrderController.getAllOrders);
router.get('/:id', OrderController.getOrderById);
router.post('/', OrderController.createOrder);
router.put('/:id', OrderController.updateOrder);
router.delete('/:id', OrderController.deleteOrder);

// Special routes
router.patch('/:id/status', OrderController.updateOrderStatus);
router.get('/customer/:customer_id', OrderController.getOrdersByCustomer);
router.get('/status/:status', OrderController.getOrdersByStatus);
router.get('/date/:date', OrderController.getOrdersByDate);
router.get('/table/:table_id', OrderController.getOrdersByTable);
router.get('/today/list', OrderController.getTodaysOrders);
router.get('/stats/summary', OrderController.getOrderStats);

// Order items management
router.post('/:id/items', OrderController.addItemToOrder);
router.delete('/:id/items/:item_id', OrderController.removeItemFromOrder);

module.exports = router;