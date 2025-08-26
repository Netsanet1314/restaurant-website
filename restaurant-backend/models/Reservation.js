const { DBPool } = require('../utils/database');

class Reservation {
  constructor(id, customer_id, table_id, reservation_date, start_time, end_time, party_size, status, special_requests) {
    this.id = id;
    this.customer_id = customer_id;
    this.table_id = table_id;
    this.reservation_date = reservation_date;
    this.start_time = start_time;
    this.end_time = end_time;
    this.party_size = party_size;
    this.status = status;
    this.special_requests = special_requests;
  }

  // Get all reservations
  static async findAll() {
    try {
      const result = await DBPool.query(`
        SELECT r.*, c.name as customer_name, c.email as customer_email, 
               t.table_number, t.capacity as table_capacity, t.location as table_location
        FROM reservations r
        LEFT JOIN customers c ON r.customer_id = c.id
        LEFT JOIN tables t ON r.table_id = t.id
        ORDER BY r.reservation_date DESC, r.start_time DESC
      `);
      return result.rows;
    } catch (error) {
      console.error('Error fetching reservations:', error);
      throw error;
    }
  }

  // Get reservation by ID
  static async findByPk(id) {
    try {
      const result = await DBPool.query(`
        SELECT r.*, c.name as customer_name, c.email as customer_email, c.phone as customer_phone,
               t.table_number, t.capacity as table_capacity, t.location as table_location
        FROM reservations r
        LEFT JOIN customers c ON r.customer_id = c.id
        LEFT JOIN tables t ON r.table_id = t.id
        WHERE r.id = $1
      `, [id]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching reservation by ID:', error);
      throw error;
    }
  }

  // Create new reservation
  static async create(data) {
    try {
      const { customer_id, table_id, reservation_date, start_time, end_time, party_size, status = 'Pending', special_requests } = data;
      const result = await DBPool.query(
        'INSERT INTO reservations (customer_id, table_id, reservation_date, start_time, end_time, party_size, status, special_requests) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
        [customer_id, table_id, reservation_date, start_time, end_time, party_size, status, special_requests]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Error creating reservation:', error);
      throw error;
    }
  }

  // Update reservation
  static async update(id, data) {
    try {
      const { customer_id, table_id, reservation_date, start_time, end_time, party_size, status, special_requests } = data;
      const result = await DBPool.query(
        'UPDATE reservations SET customer_id = $1, table_id = $2, reservation_date = $3, start_time = $4, end_time = $5, party_size = $6, status = $7, special_requests = $8, updated_at = CURRENT_TIMESTAMP WHERE id = $9 RETURNING *',
        [customer_id, table_id, reservation_date, start_time, end_time, party_size, status, special_requests, id]
      );
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error updating reservation:', error);
      throw error;
    }
  }

  // Update reservation status only
  static async updateStatus(id, status) {
    try {
      const result = await DBPool.query(
        'UPDATE reservations SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
        [status, id]
      );
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error updating reservation status:', error);
      throw error;
    }
  }

  // Delete reservation
  static async destroy(id) {
    try {
      const result = await DBPool.query('DELETE FROM reservations WHERE id = $1 RETURNING *', [id]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error deleting reservation:', error);
      throw error;
    }
  }

  // Get reservations by customer ID
  static async findByCustomerId(customer_id) {
    try {
      const result = await DBPool.query(`
        SELECT r.*, t.table_number, t.capacity as table_capacity, t.location as table_location
        FROM reservations r
        LEFT JOIN tables t ON r.table_id = t.id
        WHERE r.customer_id = $1
        ORDER BY r.reservation_date DESC, r.start_time DESC
      `, [customer_id]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching reservations by customer ID:', error);
      throw error;
    }
  }

  // Get reservations by date
  static async findByDate(reservation_date) {
    try {
      const result = await DBPool.query(`
        SELECT r.*, c.name as customer_name, c.phone as customer_phone,
               t.table_number, t.capacity as table_capacity, t.location as table_location
        FROM reservations r
        LEFT JOIN customers c ON r.customer_id = c.id
        LEFT JOIN tables t ON r.table_id = t.id
        WHERE r.reservation_date = $1
        ORDER BY r.start_time ASC
      `, [reservation_date]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching reservations by date:', error);
      throw error;
    }
  }

  // Get reservations by status
  static async findByStatus(status) {
    try {
      const result = await DBPool.query(`
        SELECT r.*, c.name as customer_name, c.email as customer_email, c.phone as customer_phone,
               t.table_number, t.capacity as table_capacity, t.location as table_location
        FROM reservations r
        LEFT JOIN customers c ON r.customer_id = c.id
        LEFT JOIN tables t ON r.table_id = t.id
        WHERE r.status = $1
        ORDER BY r.reservation_date ASC, r.start_time ASC
      `, [status]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching reservations by status:', error);
      throw error;
    }
  }

  // Check table availability for specific date and time
  static async checkTableAvailability(table_id, reservation_date, start_time, end_time, exclude_reservation_id = null) {
    try {
      let query = `
        SELECT COUNT(*) as conflict_count
        FROM reservations
        WHERE table_id = $1 
        AND reservation_date = $2
        AND status NOT IN ('Cancelled', 'No-Show')
        AND (
          (start_time <= $3 AND end_time > $3) OR
          (start_time < $4 AND end_time >= $4) OR
          (start_time >= $3 AND end_time <= $4)
        )
      `;
      
      const params = [table_id, reservation_date, start_time, end_time];
      
      if (exclude_reservation_id) {
        query += ' AND id != $5';
        params.push(exclude_reservation_id);
      }

      const result = await DBPool.query(query, params);
      return parseInt(result.rows[0].conflict_count) === 0;
    } catch (error) {
      console.error('Error checking table availability:', error);
      throw error;
    }
  }

  // Get upcoming reservations (today and future)
  static async findUpcoming() {
    try {
      const result = await DBPool.query(`
        SELECT r.*, c.name as customer_name, c.email as customer_email, c.phone as customer_phone,
               t.table_number, t.capacity as table_capacity, t.location as table_location
        FROM reservations r
        LEFT JOIN customers c ON r.customer_id = c.id
        LEFT JOIN tables t ON r.table_id = t.id
        WHERE r.reservation_date >= CURRENT_DATE
        AND r.status NOT IN ('Cancelled', 'No-Show')
        ORDER BY r.reservation_date ASC, r.start_time ASC
      `);
      return result.rows;
    } catch (error) {
      console.error('Error fetching upcoming reservations:', error);
      throw error;
    }
  }
}

module.exports = Reservation;