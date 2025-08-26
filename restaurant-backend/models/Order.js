const { DBPool } = require('../utils/database');

class Order {
  constructor(id, customer_id, reservation_id, table_id, order_date, status, total_amount, special_instructions) {
    this.id = id;
    this.customer_id = customer_id;
    this.reservation_id = reservation_id;
    this.table_id = table_id;
    this.order_date = order_date;
    this.status = status;
    this.total_amount = total_amount;
    this.special_instructions = special_instructions;
  }

  // Get all orders with customer and table details
  static async findAll() {
    try {
      const result = await DBPool.query(`
        SELECT o.*, c.name as customer_name, c.email as customer_email,
               t.table_number, t.location as table_location,
               r.reservation_date, r.start_time as reservation_time
        FROM orders o
        LEFT JOIN customers c ON o.customer_id = c.id
        LEFT JOIN tables t ON o.table_id = t.id
        LEFT JOIN reservations r ON o.reservation_id = r.id
        ORDER BY o.order_date DESC
      `);
      return result.rows;
    } catch (error) {
      console.error('Error fetching orders:', error);
      throw error;
    }
  }

  // Get order by ID with full details including order items
  static async findByPk(id) {
    try {
      const orderResult = await DBPool.query(`
        SELECT o.*, c.name as customer_name, c.email as customer_email, c.phone as customer_phone,
               t.table_number, t.location as table_location,
               r.reservation_date, r.start_time as reservation_time
        FROM orders o
        LEFT JOIN customers c ON o.customer_id = c.id
        LEFT JOIN tables t ON o.table_id = t.id
        LEFT JOIN reservations r ON o.reservation_id = r.id
        WHERE o.id = $1
      `, [id]);

      if (orderResult.rows.length === 0) {
        return null;
      }

      const order = orderResult.rows[0];

      // Get order items
      const itemsResult = await DBPool.query(`
        SELECT oi.*, mi.name as item_name, mi.description as item_description, 
               mi.category as item_category, mi.price as item_unit_price
        FROM order_items oi
        LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
        WHERE oi.order_id = $1
        ORDER BY oi.id
      `, [id]);

      order.order_items = itemsResult.rows;
      return order;
    } catch (error) {
      console.error('Error fetching order by ID:', error);
      throw error;
    }
  }

  // Create new order with order items
  static async create(data) {
    const client = await DBPool.connect();
    try {
      await client.query('BEGIN');

      const { customer_id, reservation_id, table_id, status = 'Pending', special_instructions, order_items } = data;

      // Create the order - only include columns that exist
      const orderResult = await client.query(
        'INSERT INTO orders (customer_id,reservation_id, table_id, status, special_instructions, total_amount) VALUES ($1, $2, $3, $4,$5,$6) RETURNING *',
        [customer_id,reservation_id, table_id, status, special_instructions, 0] // Initial total_amount is 0
      );

      const order = orderResult.rows[0];
      let totalAmount = 0;

      // Add order items if provided
      if (order_items && order_items.length > 0) {
        for (const item of order_items) {
          const { menu_item_id, quantity, special_requests } = item;

          // Get menu item price
          const menuItemResult = await client.query('SELECT price FROM menu_items WHERE id = $1', [menu_item_id]);
          if (menuItemResult.rows.length === 0) {
            throw new Error(`Menu item with ID ${menu_item_id} not found`);
          }

          const unitPrice = parseFloat(menuItemResult.rows[0].price);
          const itemTotal = unitPrice * quantity;
          totalAmount += itemTotal;

          // Insert order item
          await client.query(
            'INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, total_price, special_requests) VALUES ($1, $2, $3, $4, $5, $6)',
            [order.id, menu_item_id, quantity, unitPrice, itemTotal, special_requests]
          );
        }

        // Update order total
        await client.query('UPDATE orders SET total_amount = $1 WHERE id = $2', [totalAmount, order.id]);
        order.total_amount = totalAmount;
      }

      await client.query('COMMIT');
      return order;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error creating order:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  // Update order
  static async update(id, data) {
    try {
      const { customer_id, reservation_id, table_id, status, special_instructions } = data;
      const result = await DBPool.query(
        'UPDATE orders SET customer_id = $1, reservation_id = $2, table_id = $3, status = $4, special_instructions = $5, updated_at = CURRENT_TIMESTAMP WHERE id = $6 RETURNING *',
        [customer_id, reservation_id, table_id, status, special_instructions, id]
      );
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error updating order:', error);
      throw error;
    }
  }

  // Update order status only
  static async updateStatus(id, status) {
    try {
      const result = await DBPool.query(
        'UPDATE orders SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
        [status, id]
      );
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error updating order status:', error);
      throw error;
    }
  }

  // Delete order (also deletes order items due to CASCADE)
  static async destroy(id) {
    try {
      const result = await DBPool.query('DELETE FROM orders WHERE id = $1 RETURNING *', [id]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error deleting order:', error);
      throw error;
    }
  }

  // Get orders by customer ID
  static async findByCustomerId(customer_id) {
    try {
      const result = await DBPool.query(`
        SELECT o.*, t.table_number, t.location as table_location,
               r.reservation_date, r.start_time as reservation_time
        FROM orders o
        LEFT JOIN tables t ON o.table_id = t.id
        LEFT JOIN reservations r ON o.reservation_id = r.id
        WHERE o.customer_id = $1
        ORDER BY o.order_date DESC
      `, [customer_id]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching orders by customer ID:', error);
      throw error;
    }
  }

  // Get orders by status
  static async findByStatus(status) {
    try {
      const result = await DBPool.query(`
        SELECT o.*, c.name as customer_name, c.phone as customer_phone,
               t.table_number, t.location as table_location
        FROM orders o
        LEFT JOIN customers c ON o.customer_id = c.id
        LEFT JOIN tables t ON o.table_id = t.id
        WHERE o.status = $1
        ORDER BY o.order_date ASC
      `, [status]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching orders by status:', error);
      throw error;
    }
  }

  // Get orders by date
  static async findByDate(order_date) {
    try {
      const result = await DBPool.query(`
        SELECT o.*, c.name as customer_name, c.phone as customer_phone,
               t.table_number, t.location as table_location
        FROM orders o
        LEFT JOIN customers c ON o.customer_id = c.id
        LEFT JOIN tables t ON o.table_id = t.id
        WHERE DATE(o.order_date) = $1
        ORDER BY o.order_date DESC
      `, [order_date]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching orders by date:', error);
      throw error;
    }
  }

  // Get orders by table ID
  static async findByTableId(table_id) {
    try {
      const result = await DBPool.query(`
        SELECT o.*, c.name as customer_name, c.phone as customer_phone,
               r.reservation_date, r.start_time as reservation_time
        FROM orders o
        LEFT JOIN customers c ON o.customer_id = c.id
        LEFT JOIN reservations r ON o.reservation_id = r.id
        WHERE o.table_id = $1
        ORDER BY o.order_date DESC
      `, [table_id]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching orders by table ID:', error);
      throw error;
    }
  }

  // Get today's orders
  static async findToday() {
    try {
      const result = await DBPool.query(`
        SELECT o.*, c.name as customer_name, c.phone as customer_phone,
               t.table_number, t.location as table_location
        FROM orders o
        LEFT JOIN customers c ON o.customer_id = c.id
        LEFT JOIN tables t ON o.table_id = t.id
        WHERE DATE(o.order_date) = CURRENT_DATE
        ORDER BY o.order_date DESC
      `);
      return result.rows;
    } catch (error) {
      console.error('Error fetching today\'s orders:', error);
      throw error;
    }
  }

  // Get order statistics
  static async getStats() {
    try {
      const result = await DBPool.query(`
        SELECT 
          COUNT(*) as total_orders,
          COUNT(CASE WHEN status = 'Pending' THEN 1 END) as pending_orders,
          COUNT(CASE WHEN status = 'Preparing' THEN 1 END) as preparing_orders,
          COUNT(CASE WHEN status = 'Ready' THEN 1 END) as ready_orders,
          COUNT(CASE WHEN status = 'Served' THEN 1 END) as served_orders,
          COUNT(CASE WHEN status = 'Completed' THEN 1 END) as completed_orders,
          COUNT(CASE WHEN status = 'Cancelled' THEN 1 END) as cancelled_orders,
          AVG(total_amount) as average_order_value,
          SUM(total_amount) as total_revenue,
          COUNT(CASE WHEN DATE(order_date) = CURRENT_DATE THEN 1 END) as todays_orders,
          SUM(CASE WHEN DATE(order_date) = CURRENT_DATE THEN total_amount ELSE 0 END) as todays_revenue
        FROM orders
      `);
      return result.rows[0];
    } catch (error) {
      console.error('Error fetching order statistics:', error);
      throw error;
    }
  }

  // Add item to existing order
  static async addItem(order_id, item_data) {
    const client = await DBPool.connect();
    try {
      await client.query('BEGIN');

      const { menu_item_id, quantity, special_requests } = item_data;

      // Get menu item price
      const menuItemResult = await client.query('SELECT price FROM menu_items WHERE id = $1', [menu_item_id]);
      if (menuItemResult.rows.length === 0) {
        throw new Error(`Menu item with ID ${menu_item_id} not found`);
      }

      const unitPrice = parseFloat(menuItemResult.rows[0].price);
      const itemTotal = unitPrice * quantity;

      // Insert order item
      const itemResult = await client.query(
        'INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, total_price, special_requests) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
        [order_id, menu_item_id, quantity, unitPrice, itemTotal, special_requests]
      );

      // Update order total
      await client.query(
        'UPDATE orders SET total_amount = total_amount + $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        [itemTotal, order_id]
      );

      await client.query('COMMIT');
      return itemResult.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error adding item to order:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  // Remove item from order
  static async removeItem(order_id, item_id) {
    const client = await DBPool.connect();
    try {
      await client.query('BEGIN');

      // Get item total before deletion
      const itemResult = await client.query('SELECT total_price FROM order_items WHERE id = $1 AND order_id = $2', [item_id, order_id]);
      if (itemResult.rows.length === 0) {
        throw new Error('Order item not found');
      }

      const itemTotal = parseFloat(itemResult.rows[0].total_price);

      // Delete order item
      await client.query('DELETE FROM order_items WHERE id = $1 AND order_id = $2', [item_id, order_id]);

      // Update order total
      await client.query(
        'UPDATE orders SET total_amount = total_amount - $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        [itemTotal, order_id]
      );

      await client.query('COMMIT');
      return { success: true, removed_amount: itemTotal };
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error removing item from order:', error);
      throw error;
    } finally {
      client.release();
    }
  }
}

module.exports = Order;