const Order = require('../models/Order');

class OrderController {
  // Get all orders
  static async getAllOrders(req, res) {
    try {
      const orders = await Order.findAll();
      res.status(200).json({
        success: true,
        data: orders,
        message: 'Orders retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getAllOrders:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching orders',
        error: error.message
      });
    }
  }

  // Get order by ID
  static async getOrderById(req, res) {
    try {
      const id = req.params.id;
      const order = await Order.findByPk(id);
      
      if (!order) {
        return res.status(404).json({
          success: false,
          message: 'Order not found'
        });
      }

      res.status(200).json({
        success: true,
        data: order,
        message: 'Order retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getOrderById:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching order',
        error: error.message
      });
    }
  }

  // Create new order
  static async createOrder(req, res) {
    try {
      const { customer_id, reservation_id, table_id, special_instructions, order_items } = req.body;

      // Validate required fields
      if (!customer_id || !table_id) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields: customer_id, table_id'
        });
      }

      // Validate order items if provided
      if (order_items && order_items.length > 0) {
        for (const item of order_items) {
          if (!item.menu_item_id || !item.quantity || item.quantity <= 0) {
            return res.status(400).json({
              success: false,
              message: 'Each order item must have menu_item_id and quantity > 0'
            });
          }
        }
      }

      const newOrder = await Order.create({
        customer_id,
        reservation_id,
        table_id,
        special_instructions,
        order_items
      });

      res.status(201).json({
        success: true,
        data: newOrder,
        message: 'Order created successfully'
      });
    } catch (error) {
      console.error('Error in createOrder:', error);
      res.status(500).json({
        success: false,
        message: 'Error creating order',
        error: error.message
      });
    }
  }

  // Update order
  static async updateOrder(req, res) {
    try {
      const id = req.params.id;
      const { customer_id, reservation_id, table_id, status, special_instructions } = req.body;

      // Check if order exists
      const existingOrder = await Order.findByPk(id);
      if (!existingOrder) {
        return res.status(404).json({
          success: false,
          message: 'Order not found'
        });
      }

      const updatedOrder = await Order.update(id, {
        customer_id: customer_id || existingOrder.customer_id,
        reservation_id: reservation_id !== undefined ? reservation_id : existingOrder.reservation_id,
        table_id: table_id || existingOrder.table_id,
        status: status || existingOrder.status,
        special_instructions: special_instructions !== undefined ? special_instructions : existingOrder.special_instructions
      });

      res.status(200).json({
        success: true,
        data: updatedOrder,
        message: 'Order updated successfully'
      });
    } catch (error) {
      console.error('Error in updateOrder:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating order',
        error: error.message
      });
    }
  }

  // Update order status only
  static async updateOrderStatus(req, res) {
    try {
      const id = req.params.id;
      const { status } = req.body;

      if (!status) {
        return res.status(400).json({
          success: false,
          message: 'Status is required'
        });
      }

      // Validate status values
      const validStatuses = ['Pending', 'Preparing', 'Ready', 'Served', 'Completed', 'Cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
        });
      }

      // Check if order exists
      const existingOrder = await Order.findByPk(id);
      if (!existingOrder) {
        return res.status(404).json({
          success: false,
          message: 'Order not found'
        });
      }

      const updatedOrder = await Order.updateStatus(id, status);
      res.status(200).json({
        success: true,
        data: updatedOrder,
        message: 'Order status updated successfully'
      });
    } catch (error) {
      console.error('Error in updateOrderStatus:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating order status',
        error: error.message
      });
    }
  }

  // Delete order
  static async deleteOrder(req, res) {
    try {
      const id = req.params.id;
      
      const deletedOrder = await Order.destroy(id);
      if (!deletedOrder) {
        return res.status(404).json({
          success: false,
          message: 'Order not found'
        });
      }

      res.status(200).json({
        success: true,
        data: deletedOrder,
        message: 'Order deleted successfully'
      });
    } catch (error) {
      console.error('Error in deleteOrder:', error);
      res.status(500).json({
        success: false,
        message: 'Error deleting order',
        error: error.message
      });
    }
  }

  // Get orders by customer ID
  static async getOrdersByCustomer(req, res) {
    try {
      const customer_id = req.params.customer_id;
      const orders = await Order.findByCustomerId(customer_id);

      res.status(200).json({
        success: true,
        data: orders,
        message: 'Customer orders retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getOrdersByCustomer:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching customer orders',
        error: error.message
      });
    }
  }

  // Get orders by status
  static async getOrdersByStatus(req, res) {
    try {
      const status = req.params.status;
      const orders = await Order.findByStatus(status);

      res.status(200).json({
        success: true,
        data: orders,
        message: `Orders with status '${status}' retrieved successfully`
      });
    } catch (error) {
      console.error('Error in getOrdersByStatus:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching orders by status',
        error: error.message
      });
    }
  }

  // Get orders by date
  static async getOrdersByDate(req, res) {
    try {
      const order_date = req.params.date;
      const orders = await Order.findByDate(order_date);

      res.status(200).json({
        success: true,
        data: orders,
        message: 'Orders for date retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getOrdersByDate:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching orders by date',
        error: error.message
      });
    }
  }

  // Get orders by table ID
  static async getOrdersByTable(req, res) {
    try {
      const table_id = req.params.table_id;
      const orders = await Order.findByTableId(table_id);

      res.status(200).json({
        success: true,
        data: orders,
        message: 'Table orders retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getOrdersByTable:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching table orders',
        error: error.message
      });
    }
  }

  // Get today's orders
  static async getTodaysOrders(req, res) {
    try {
      const orders = await Order.findToday();

      res.status(200).json({
        success: true,
        data: orders,
        message: "Today's orders retrieved successfully"
      });
    } catch (error) {
      console.error('Error in getTodaysOrders:', error);
      res.status(500).json({
        success: false,
        message: "Error fetching today's orders",
        error: error.message
      });
    }
  }

  // Get order statistics
  static async getOrderStats(req, res) {
    try {
      const stats = await Order.getStats();

      res.status(200).json({
        success: true,
        data: stats,
        message: 'Order statistics retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getOrderStats:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching order statistics',
        error: error.message
      });
    }
  }

  // Add item to existing order
  static async addItemToOrder(req, res) {
    try {
      const order_id = req.params.id;
      const { menu_item_id, quantity, special_requests } = req.body;

      // Validate required fields
      if (!menu_item_id || !quantity || quantity <= 0) {
        return res.status(400).json({
          success: false,
          message: 'menu_item_id and quantity > 0 are required'
        });
      }

      // Check if order exists
      const existingOrder = await Order.findByPk(order_id);
      if (!existingOrder) {
        return res.status(404).json({
          success: false,
          message: 'Order not found'
        });
      }

      const newItem = await Order.addItem(order_id, {
        menu_item_id,
        quantity,
        special_requests
      });

      res.status(201).json({
        success: true,
        data: newItem,
        message: 'Item added to order successfully'
      });
    } catch (error) {
      console.error('Error in addItemToOrder:', error);
      res.status(500).json({
        success: false,
        message: 'Error adding item to order',
        error: error.message
      });
    }
  }

  // Remove item from order
  static async removeItemFromOrder(req, res) {
    try {
      const order_id = req.params.id;
      const item_id = req.params.item_id;

      // Check if order exists
      const existingOrder = await Order.findByPk(order_id);
      if (!existingOrder) {
        return res.status(404).json({
          success: false,
          message: 'Order not found'
        });
      }

      const result = await Order.removeItem(order_id, item_id);

      res.status(200).json({
        success: true,
        data: result,
        message: 'Item removed from order successfully'
      });
    } catch (error) {
      console.error('Error in removeItemFromOrder:', error);
      res.status(500).json({
        success: false,
        message: 'Error removing item from order',
        error: error.message
      });
    }
  }
}

module.exports = OrderController;