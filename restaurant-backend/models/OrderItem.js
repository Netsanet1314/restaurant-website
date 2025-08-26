const { DBPool } = require('../utils/database');

class OrderItem {
  constructor(id, order_id, menu_item_id, quantity, unit_price, total_price, special_requests) {
    this.id = id;
    this.order_id = order_id;
    this.menu_item_id = menu_item_id;
    this.quantity = quantity;
    this.unit_price = unit_price;
    this.total_price = total_price;
    this.special_requests = special_requests;
  }

  // Get all order items with menu item details
  static async findAll() {
    try {
      const result = await DBPool.query(`
        SELECT oi.*, mi.name as item_name, mi.description as item_description,
               mi.category as item_category, mi.image_url as item_image,
               o.order_date, o.status as order_status,
               c.name as customer_name
        FROM order_items oi
        LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
        LEFT JOIN orders o ON oi.order_id = o.id
        LEFT JOIN customers c ON o.customer_id = c.id
        ORDER BY oi.created_at DESC
      `);
      return result.rows;
    } catch (error) {
      console.error('Error fetching order items:', error);
      throw error;
    }
  }

  // Get order item by ID
  static async findByPk(id) {
    try {
      const result = await DBPool.query(`
        SELECT oi.*, mi.name as item_name, mi.description as item_description,
               mi.category as item_category, mi.image_url as item_image,
               o.order_date, o.status as order_status, o.table_id,
               c.name as customer_name, c.email as customer_email
        FROM order_items oi
        LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
        LEFT JOIN orders o ON oi.order_id = o.id
        LEFT JOIN customers c ON o.customer_id = c.id
        WHERE oi.id = $1
      `, [id]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching order item by ID:', error);
      throw error;
    }
  }

  // Create new order item
  static async create(data) {
    const client = await DBPool.connect();
    try {
      await client.query('BEGIN');

      const { order_id, menu_item_id, quantity, special_requests } = data;

      // Get menu item price
      const menuItemResult = await client.query('SELECT price FROM menu_items WHERE id = $1', [menu_item_id]);
      if (menuItemResult.rows.length === 0) {
        throw new Error(`Menu item with ID ${menu_item_id} not found`);
      }

      const unitPrice = parseFloat(menuItemResult.rows[0].price);
      const totalPrice = unitPrice * quantity;

      // Insert order item
      const result = await client.query(
        'INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, total_price, special_requests) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
        [order_id, menu_item_id, quantity, unitPrice, totalPrice, special_requests]
      );

      // Update order total
      await client.query(
        'UPDATE orders SET total_amount = total_amount + $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        [totalPrice, order_id]
      );

      await client.query('COMMIT');
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error creating order item:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  // Update order item
  static async update(id, data) {
    const client = await DBPool.connect();
    try {
      await client.query('BEGIN');

      const { quantity, special_requests } = data;

      // Get current order item
      const currentResult = await client.query('SELECT * FROM order_items WHERE id = $1', [id]);
      if (currentResult.rows.length === 0) {
        throw new Error('Order item not found');
      }

      const currentItem = currentResult.rows[0];
      const oldTotalPrice = parseFloat(currentItem.total_price);
      
      // Calculate new total if quantity changed
      let newTotalPrice = oldTotalPrice;
      if (quantity !== undefined && quantity !== currentItem.quantity) {
        const unitPrice = parseFloat(currentItem.unit_price);
        newTotalPrice = unitPrice * quantity;
      }

      // Update order item
      const result = await client.query(
        'UPDATE order_items SET quantity = $1, total_price = $2, special_requests = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING *',
        [
          quantity !== undefined ? quantity : currentItem.quantity,
          newTotalPrice,
          special_requests !== undefined ? special_requests : currentItem.special_requests,
          id
        ]
      );

      // Update order total if price changed
      if (newTotalPrice !== oldTotalPrice) {
        const priceDifference = newTotalPrice - oldTotalPrice;
        await client.query(
          'UPDATE orders SET total_amount = total_amount + $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
          [priceDifference, currentItem.order_id]
        );
      }

      await client.query('COMMIT');
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error updating order item:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  // Delete order item
  static async destroy(id) {
    const client = await DBPool.connect();
    try {
      await client.query('BEGIN');

      // Get order item details before deletion
      const itemResult = await client.query('SELECT * FROM order_items WHERE id = $1', [id]);
      if (itemResult.rows.length === 0) {
        throw new Error('Order item not found');
      }

      const item = itemResult.rows[0];
      const totalPrice = parseFloat(item.total_price);

      // Delete order item
      const result = await client.query('DELETE FROM order_items WHERE id = $1 RETURNING *', [id]);

      // Update order total
      await client.query(
        'UPDATE orders SET total_amount = total_amount - $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        [totalPrice, item.order_id]
      );

      await client.query('COMMIT');
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error deleting order item:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  // Get order items by order ID
  static async findByOrderId(order_id) {
    try {
      const result = await DBPool.query(`
        SELECT oi.*, mi.name as item_name, mi.description as item_description,
               mi.category as item_category, mi.image_url as item_image
        FROM order_items oi
        LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
        WHERE oi.order_id = $1
        ORDER BY oi.created_at ASC
      `, [order_id]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching order items by order ID:', error);
      throw error;
    }
  }

  // Get order items by menu item ID
  static async findByMenuItemId(menu_item_id) {
    try {
      const result = await DBPool.query(`
        SELECT oi.*, mi.name as item_name, mi.description as item_description,
               o.order_date, o.status as order_status,
               c.name as customer_name
        FROM order_items oi
        LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
        LEFT JOIN orders o ON oi.order_id = o.id
        LEFT JOIN customers c ON o.customer_id = c.id
        WHERE oi.menu_item_id = $1
        ORDER BY oi.created_at DESC
      `, [menu_item_id]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching order items by menu item ID:', error);
      throw error;
    }
  }

  // Get order items by date range
  static async findByDateRange(start_date, end_date) {
    try {
      const result = await DBPool.query(`
        SELECT oi.*, mi.name as item_name, mi.description as item_description,
               mi.category as item_category,
               o.order_date, o.status as order_status,
               c.name as customer_name
        FROM order_items oi
        LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
        LEFT JOIN orders o ON oi.order_id = o.id
        LEFT JOIN customers c ON o.customer_id = c.id
        WHERE DATE(o.order_date) >= $1 AND DATE(o.order_date) <= $2
        ORDER BY o.order_date DESC, oi.created_at ASC
      `, [start_date, end_date]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching order items by date range:', error);
      throw error;
    }
  }

  // Get popular items (most ordered)
  static async getPopularItems(limit = 10) {
    try {
      const result = await DBPool.query(`
        SELECT mi.id as menu_item_id, mi.name as item_name, mi.category,
               COUNT(oi.id) as order_count,
               SUM(oi.quantity) as total_quantity,
               SUM(oi.total_price) as total_revenue,
               AVG(oi.unit_price) as average_price
        FROM order_items oi
        LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
        LEFT JOIN orders o ON oi.order_id = o.id
        WHERE o.status NOT IN ('Cancelled')
        GROUP BY mi.id, mi.name, mi.category
        ORDER BY total_quantity DESC
        LIMIT $1
      `, [limit]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching popular items:', error);
      throw error;
    }
  }

  // Get order items statistics
  static async getStats() {
    try {
      const result = await DBPool.query(`
        SELECT 
          COUNT(*) as total_order_items,
          SUM(quantity) as total_items_sold,
          SUM(total_price) as total_items_revenue,
          AVG(unit_price) as average_unit_price,
          AVG(quantity) as average_quantity_per_item,
          COUNT(DISTINCT menu_item_id) as unique_items_ordered,
          COUNT(DISTINCT order_id) as orders_with_items
        FROM order_items oi
        LEFT JOIN orders o ON oi.order_id = o.id
        WHERE o.status NOT IN ('Cancelled')
      `);
      return result.rows[0];
    } catch (error) {
      console.error('Error fetching order items statistics:', error);
      throw error;
    }
  }

  // Get items with special requests
  static async findWithSpecialRequests() {
    try {
      const result = await DBPool.query(`
        SELECT oi.*, mi.name as item_name, mi.description as item_description,
               o.order_date, o.status as order_status,
               c.name as customer_name
        FROM order_items oi
        LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
        LEFT JOIN orders o ON oi.order_id = o.id
        LEFT JOIN customers c ON o.customer_id = c.id
        WHERE oi.special_requests IS NOT NULL AND oi.special_requests != ''
        ORDER BY oi.created_at DESC
      `);
      return result.rows;
    } catch (error) {
      console.error('Error fetching order items with special requests:', error);
      throw error;
    }
  }
}

module.exports = OrderItem;