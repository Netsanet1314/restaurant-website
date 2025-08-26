const { DBPool } = require('../utils/database');

class User {
  constructor(id, username, password, role, created_at, updated_at) {
    this.id = id;
    this.username = username;
    this.password = password;
    this.role = role;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }

  // Get all users
  static async findAll() {
    try {
      const result = await DBPool.query(`
        SELECT id, username, role, created_at, updated_at 
        FROM users 
        ORDER BY created_at DESC
      `);
      return result.rows;
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  }

  // Get user by ID
  static async findByPk(id) {
    try {
      const result = await DBPool.query(`
        SELECT id, username, role, created_at, updated_at 
        FROM users 
        WHERE id = $1
      `, [id]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching user by ID:', error);
      throw error;
    }
  }

  // Get user by username
  static async findByUsername(username) {
    try {
      const result = await DBPool.query(`
        SELECT * FROM users 
        WHERE username = $1
      `, [username]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching user by username:', error);
      throw error;
    }
  }

  // Create new user
  static async create(data) {
    try {
      const { username, password, role = 'Staff' } = data;
      
      const result = await DBPool.query(
        'INSERT INTO users (username, password, role) VALUES ($1, $2, $3) RETURNING id, username, role, created_at, updated_at',
        [username, password, role]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  // Update user
  static async update(id, data) {
    try {
      const { username, password, role } = data;
      
      let query;
      let params;

      if (password) {
        query = 'UPDATE users SET username = $1, password = $2, role = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING id, username, role, created_at, updated_at';
        params = [username, password, role, id];
      } else {
        query = 'UPDATE users SET username = $1, role = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING id, username, role, created_at, updated_at';
        params = [username, role, id];
      }

      const result = await DBPool.query(query, params);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }

  // Update user role only
  static async updateRole(id, role) {
    try {
      const result = await DBPool.query(
        'UPDATE users SET role = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING id, username, role, created_at, updated_at',
        [role, id]
      );
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error updating user role:', error);
      throw error;
    }
  }

  // Delete user
  static async destroy(id) {
    try {
      const result = await DBPool.query(`
        DELETE FROM users 
        WHERE id = $1 
        RETURNING id, username, role
      `, [id]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  }

  // Get users by role
  static async findByRole(role) {
    try {
      const result = await DBPool.query(`
        SELECT id, username, role, created_at, updated_at 
        FROM users 
        WHERE role = $1 
        ORDER BY username ASC
      `, [role]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching users by role:', error);
      throw error;
    }
  }

  // Get user statistics
  static async getStats() {
    try {
      const result = await DBPool.query(`
        SELECT 
          COUNT(*) as total_users,
          COUNT(CASE WHEN role = 'Admin' THEN 1 END) as admin_users,
          COUNT(CASE WHEN role = 'Staff' THEN 1 END) as staff_users,
          COUNT(CASE WHEN role = 'Customer' THEN 1 END) as customer_users,
          COUNT(CASE WHEN DATE(created_at) = CURRENT_DATE THEN 1 END) as todays_users
        FROM users
      `);
      return result.rows[0];
    } catch (error) {
      console.error('Error fetching user statistics:', error);
      throw error;
    }
  }

  // Verify user credentials
  static async verifyCredentials(username, password) {
    try {
      const result = await DBPool.query(`
        SELECT id, username, role 
        FROM users 
        WHERE username = $1 AND password = $2
      `, [username, password]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error verifying credentials:', error);
      throw error;
    }
  }
}

module.exports = User;