const { DBPool } = require('../utils/database');

class Customer {
  constructor(id, name, email, phone, password) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.phone = phone;
    this.password = password;
  }

  // Get all customers
  static async findAll() {
    try {
      const result = await DBPool.query('SELECT * FROM customers ORDER BY created_at DESC');
      return result.rows;
    } catch (error) {
      console.error('Error fetching customers:', error);
      throw error;
    }
  }

  // Get customer by ID
  static async findByPk(id) {
    try {
      const result = await DBPool.query('SELECT * FROM customers WHERE id = $1', [id]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching customer by ID:', error);
      throw error;
    }
  }

  // Create new customer
  static async create(data) {
    try {
      const { name, email, phone, password } = data;
      const result = await DBPool.query(
        'INSERT INTO customers (name, email, phone, password) VALUES ($1, $2, $3, $4) RETURNING *',
        [name, email, phone, password]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Error creating customer:', error);
      throw error;
    }
  }

  // Update customer
  static async update(id, data) {
    try {
      const { name, email, phone, password } = data;
      const result = await DBPool.query(
        'UPDATE customers SET name = $1, email = $2, phone = $3, password = $4, updated_at = CURRENT_TIMESTAMP WHERE id = $5 RETURNING *',
        [name, email, phone, password, id]
      );
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error updating customer:', error);
      throw error;
    }
  }

  // Delete customer
  static async destroy(id) {
    try {
      const result = await DBPool.query('DELETE FROM customers WHERE id = $1 RETURNING *', [id]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error deleting customer:', error);
      throw error;
    }
  }

  // Find customer by email
  static async findByEmail(email) {
    try {
      const result = await DBPool.query('SELECT * FROM customers WHERE email = $1', [email]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error finding customer by email:', error);
      throw error;
    }
  }
}

module.exports = Customer;
