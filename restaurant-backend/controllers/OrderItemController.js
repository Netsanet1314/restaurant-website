const OrderItem = require('../models/OrderItem');

class OrderItemController {
  // Get all order items
  static async getAllOrderItems(req, res) {
    try {
      const orderItems = await OrderItem.findAll();
      res.status(200).json({
        success: true,
        data: orderItems,
        message: 'Order items retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getAllOrderItems:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching order items',
        error: error.message
      });
    }
  }

  // Get order item by ID
  static async getOrderItemById(req, res) {
    try {
      const id = req.params.id;
      const orderItem = await OrderItem.findByPk(id);
      
      if (!orderItem) {
        return res.status(404).json({
          success: false,
          message: 'Order item not found'
        });
      }

      res.status(200).json({
        success: true,
        data: orderItem,
        message: 'Order item retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getOrderItemById:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching order item',
        error: error.message
      });
    }
  }

  // Create new order item
  static async createOrderItem(req, res) {
    try {
      const { order_id, menu_item_id, quantity, special_requests } = req.body;

      // Validate required fields
      if (!order_id || !menu_item_id || !quantity || quantity <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields: order_id, menu_item_id, quantity > 0'
        });
      }

      const newOrderItem = await OrderItem.create({
        order_id,
        menu_item_id,
        quantity,
        special_requests
      });

      res.status(201).json({
        success: true,
        data: newOrderItem,
        message: 'Order item created successfully'
      });
    } catch (error) {
      console.error('Error in createOrderItem:', error);
      res.status(500).json({
        success: false,
        message: 'Error creating order item',
        error: error.message
      });
    }
  }

  // Update order item
  static async updateOrderItem(req, res) {
    try {
      const id = req.params.id;
      const { quantity, special_requests } = req.body;

      // Check if order item exists
      const existingOrderItem = await OrderItem.findByPk(id);
      if (!existingOrderItem) {
        return res.status(404).json({
          success: false,
          message: 'Order item not found'
        });
      }

      // Validate quantity if provided
      if (quantity !== undefined && (isNaN(quantity) || quantity <= 0)) {
        return res.status(400).json({
          success: false,
          message: 'Quantity must be a positive number'
        });
      }

      const updatedOrderItem = await OrderItem.update(id, {
        quantity,
        special_requests
      });

      res.status(200).json({
        success: true,
        data: updatedOrderItem,
        message: 'Order item updated successfully'
      });
    } catch (error) {
      console.error('Error in updateOrderItem:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating order item',
        error: error.message
      });
    }
  }

  // Delete order item
  static async deleteOrderItem(req, res) {
    try {
      const id = req.params.id;
      
      const deletedOrderItem = await OrderItem.destroy(id);
      if (!deletedOrderItem) {
        return res.status(404).json({
          success: false,
          message: 'Order item not found'
        });
      }

      res.status(200).json({
        success: true,
        data: deletedOrderItem,
        message: 'Order item deleted successfully'
      });
    } catch (error) {
      console.error('Error in deleteOrderItem:', error);
      res.status(500).json({
        success: false,
        message: 'Error deleting order item',
        error: error.message
      });
    }
  }

  // Get order items by order ID
  static async getOrderItemsByOrder(req, res) {
    try {
      const order_id = req.params.order_id;
      const orderItems = await OrderItem.findByOrderId(order_id);

      res.status(200).json({
        success: true,
        data: orderItems,
        message: 'Order items for order retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getOrderItemsByOrder:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching order items by order',
        error: error.message
      });
    }
  }

  // Get order items by menu item ID
  static async getOrderItemsByMenuItem(req, res) {
    try {
      const menu_item_id = req.params.menu_item_id;
      const orderItems = await OrderItem.findByMenuItemId(menu_item_id);

      res.status(200).json({
        success: true,
        data: orderItems,
        message: 'Order items for menu item retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getOrderItemsByMenuItem:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching order items by menu item',
        error: error.message
      });
    }
  }

  // Get order items by date range
  static async getOrderItemsByDateRange(req, res) {
    try {
      const { start_date, end_date } = req.query;

      if (!start_date || !end_date) {
        return res.status(400).json({
          success: false,
          message: 'Both start_date and end_date query parameters are required'
        });
      }

      const orderItems = await OrderItem.findByDateRange(start_date, end_date);

      res.status(200).json({
        success: true,
        data: orderItems,
        message: `Order items from ${start_date} to ${end_date} retrieved successfully`
      });
    } catch (error) {
      console.error('Error in getOrderItemsByDateRange:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching order items by date range',
        error: error.message
      });
    }
  }

  // Get popular items
  static async getPopularItems(req, res) {
    try {
      const limit = parseInt(req.query.limit) || 10;
      const popularItems = await OrderItem.getPopularItems(limit);

      res.status(200).json({
        success: true,
        data: popularItems,
        message: `Top ${limit} popular items retrieved successfully`
      });
    } catch (error) {
      console.error('Error in getPopularItems:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching popular items',
        error: error.message
      });
    }
  }

  // Get order items statistics
  static async getOrderItemStats(req, res) {
    try {
      const stats = await OrderItem.getStats();

      res.status(200).json({
        success: true,
        data: stats,
        message: 'Order items statistics retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getOrderItemStats:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching order items statistics',
        error: error.message
      });
    }
  }

  // Get order items with special requests
  static async getOrderItemsWithSpecialRequests(req, res) {
    try {
      const orderItems = await OrderItem.findWithSpecialRequests();

      res.status(200).json({
        success: true,
        data: orderItems,
        message: 'Order items with special requests retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getOrderItemsWithSpecialRequests:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching order items with special requests',
        error: error.message
      });
    }
  }
}

module.exports = OrderItemController;