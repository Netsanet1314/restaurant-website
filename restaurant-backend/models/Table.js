const { DBPool } = require('../utils/database');

class Table {
  constructor(id, table_number, capacity, location, is_available, tableimage_url) {
    this.id = id;
    this.table_number = table_number;
    this.capacity = capacity;
    this.location = location;
    this.is_available = is_available;
    this.tableimage_url = tableimage_url;
  }

  // Get all tables
  static async findAll() {
    try {
      const result = await DBPool.query('SELECT * FROM tables ORDER BY table_number ASC');
      return result.rows;
    } catch (error) {
      console.error('Error fetching tables:', error);
      throw error;
    }
  }

  // Get table by ID
  static async findByPk(id) {
    try {
      const result = await DBPool.query('SELECT * FROM tables WHERE id = $1', [id]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching table by ID:', error);
      throw error;
    }
  }

  // Get table by table number
  static async findByTableNumber(table_number) {
    try {
      const result = await DBPool.query('SELECT * FROM tables WHERE table_number = $1', [table_number]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching table by number:', error);
      throw error;
    }
  }

  // Create new table
  static async create(data) {
    try {
      const { table_number, capacity, location, is_available = true, tableimage_url } = data;
      const result = await DBPool.query(
        'INSERT INTO tables (table_number, capacity, location, is_available, tableimage_url) VALUES ($1, $2, $3, $4, $5) RETURNING *',
        [table_number, capacity, location, is_available, tableimage_url]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Error creating table:', error);
      throw error;
    }
  }

  // Update table
  static async update(id, data) {
    try {
      const { table_number, capacity, location, is_available, tableimage_url } = data;
      const result = await DBPool.query(
        'UPDATE tables SET table_number = $1, capacity = $2, location = $3, is_available = $4, tableimage_url = $5, updated_at = CURRENT_TIMESTAMP WHERE id = $6 RETURNING *',
        [table_number, capacity, location, is_available, tableimage_url, id]
      );
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error updating table:', error);
      throw error;
    }
  }

  // Update table availability only
  static async updateAvailability(id, is_available) {
    try {
      const result = await DBPool.query(
        'UPDATE tables SET is_available = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
        [is_available, id]
      );
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error updating table availability:', error);
      throw error;
    }
  }

  // Delete table
  static async destroy(id) {
    try {
      const result = await DBPool.query('DELETE FROM tables WHERE id = $1 RETURNING *', [id]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error deleting table:', error);
      throw error;
    }
  }

  // Get available tables
  static async findAvailable() {
    try {
      const result = await DBPool.query('SELECT * FROM tables WHERE is_available = true ORDER BY table_number ASC');
      return result.rows;
    } catch (error) {
      console.error('Error fetching available tables:', error);
      throw error;
    }
  }

  // Get tables by capacity (greater than or equal to specified capacity)
  static async findByCapacity(capacity) {
    try {
      const result = await DBPool.query('SELECT * FROM tables WHERE capacity >= $1 ORDER BY capacity ASC', [capacity]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching tables by capacity:', error);
      throw error;
    }
  }

  // Get tables by location
  static async findByLocation(location) {
    try {
      const result = await DBPool.query('SELECT * FROM tables WHERE location ILIKE $1 ORDER BY table_number ASC', [`%${location}%`]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching tables by location:', error);
      throw error;
    }
  }
}

module.exports = Table;
