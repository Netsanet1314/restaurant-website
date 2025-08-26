const Reservation = require('../models/Reservation');

class ReservationController {
  // Get all reservations
  static async getAllReservations(req, res) {
    try {
      const reservations = await Reservation.findAll();
      res.status(200).json({
        success: true,
        data: reservations,
        message: 'Reservations retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getAllReservations:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching reservations',
        error: error.message
      });
    }
  }

  // Get reservation by ID
  static async getReservationById(req, res) {
    try {
      const id = req.params.id;
      const reservation = await Reservation.findByPk(id);
      
      if (!reservation) {
        return res.status(404).json({
          success: false,
          message: 'Reservation not found'
        });
      }

      res.status(200).json({
        success: true,
        data: reservation,
        message: 'Reservation retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getReservationById:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching reservation',
        error: error.message
      });
    }
  }

  // Create new reservation
  static async createReservation(req, res) {
    try {
      const { customer_id, table_id, reservation_date, start_time, end_time, party_size, special_requests } = req.body;

      // Validate required fields
      if (!customer_id || !table_id || !reservation_date || !start_time || !end_time || !party_size) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields: customer_id, table_id, reservation_date, start_time, end_time, party_size'
        });
      }

      // Check table availability
      const isAvailable = await Reservation.checkTableAvailability(table_id, reservation_date, start_time, end_time);
      if (!isAvailable) {
        return res.status(409).json({
          success: false,
          message: 'Table is not available for the requested time slot'
        });
      }

      const newReservation = await Reservation.create({
        customer_id,
        table_id,
        reservation_date,
        start_time,
        end_time,
        party_size,
        special_requests
      });

      res.status(201).json({
        success: true,
        data: newReservation,
        message: 'Reservation created successfully'
      });
    } catch (error) {
      console.error('Error in createReservation:', error);
      res.status(500).json({
        success: false,
        message: 'Error creating reservation',
        error: error.message
      });
    }
  }

  // Update reservation
  static async updateReservation(req, res) {
    try {
      const id = req.params.id;
      const { customer_id, table_id, reservation_date, start_time, end_time, party_size, status, special_requests } = req.body;

      // Check if reservation exists
      const existingReservation = await Reservation.findByPk(id);
      if (!existingReservation) {
        return res.status(404).json({
          success: false,
          message: 'Reservation not found'
        });
      }

      // If table, date, or time is being changed, check availability
      if (table_id || reservation_date || start_time || end_time) {
        const checkTableId = table_id || existingReservation.table_id;
        const checkDate = reservation_date || existingReservation.reservation_date;
        const checkStartTime = start_time || existingReservation.start_time;
        const checkEndTime = end_time || existingReservation.end_time;

        const isAvailable = await Reservation.checkTableAvailability(
          checkTableId, 
          checkDate, 
          checkStartTime, 
          checkEndTime, 
          id // Exclude current reservation from conflict check
        );

        if (!isAvailable) {
          return res.status(409).json({
            success: false,
            message: 'Table is not available for the requested time slot'
          });
        }
      }

      const updatedReservation = await Reservation.update(id, {
        customer_id: customer_id || existingReservation.customer_id,
        table_id: table_id || existingReservation.table_id,
        reservation_date: reservation_date || existingReservation.reservation_date,
        start_time: start_time || existingReservation.start_time,
        end_time: end_time || existingReservation.end_time,
        party_size: party_size || existingReservation.party_size,
        status: status || existingReservation.status,
        special_requests: special_requests !== undefined ? special_requests : existingReservation.special_requests
      });

      res.status(200).json({
        success: true,
        data: updatedReservation,
        message: 'Reservation updated successfully'
      });
    } catch (error) {
      console.error('Error in updateReservation:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating reservation',
        error: error.message
      });
    }
  }

  // Update reservation status only
  static async updateReservationStatus(req, res) {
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
      const validStatuses = ['Pending', 'Confirmed', 'Seated', 'Completed', 'Cancelled', 'No-Show'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
        });
      }

      // Check if reservation exists
      const existingReservation = await Reservation.findByPk(id);
      if (!existingReservation) {
        return res.status(404).json({
          success: false,
          message: 'Reservation not found'
        });
      }

      const updatedReservation = await Reservation.updateStatus(id, status);
      res.status(200).json({
        success: true,
        data: updatedReservation,
        message: 'Reservation status updated successfully'
      });
    } catch (error) {
      console.error('Error in updateReservationStatus:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating reservation status',
        error: error.message
      });
    }
  }

  // Delete reservation
  static async deleteReservation(req, res) {
    try {
      const id = req.params.id;
      
      const deletedReservation = await Reservation.destroy(id);
      if (!deletedReservation) {
        return res.status(404).json({
          success: false,
          message: 'Reservation not found'
        });
      }

      res.status(200).json({
        success: true,
        data: deletedReservation,
        message: 'Reservation deleted successfully'
      });
    } catch (error) {
      console.error('Error in deleteReservation:', error);
      res.status(500).json({
        success: false,
        message: 'Error deleting reservation',
        error: error.message
      });
    }
  }

  // Get reservations by customer ID
  static async getReservationsByCustomer(req, res) {
    try {
      const customer_id = req.params.customer_id;
      const reservations = await Reservation.findByCustomerId(customer_id);

      res.status(200).json({
        success: true,
        data: reservations,
        message: 'Customer reservations retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getReservationsByCustomer:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching customer reservations',
        error: error.message
      });
    }
  }

  // Get reservations by date
  static async getReservationsByDate(req, res) {
    try {
      const reservation_date = req.params.date;
      const reservations = await Reservation.findByDate(reservation_date);

      res.status(200).json({
        success: true,
        data: reservations,
        message: 'Reservations for date retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getReservationsByDate:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching reservations by date',
        error: error.message
      });
    }
  }

  // Get reservations by status
  static async getReservationsByStatus(req, res) {
    try {
      const status = req.params.status;
      const reservations = await Reservation.findByStatus(status);

      res.status(200).json({
        success: true,
        data: reservations,
        message: `Reservations with status '${status}' retrieved successfully`
      });
    } catch (error) {
      console.error('Error in getReservationsByStatus:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching reservations by status',
        error: error.message
      });
    }
  }

  // Get upcoming reservations
  static async getUpcomingReservations(req, res) {
    try {
      const reservations = await Reservation.findUpcoming();

      res.status(200).json({
        success: true,
        data: reservations,
        message: 'Upcoming reservations retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getUpcomingReservations:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching upcoming reservations',
        error: error.message
      });
    }
  }

  // Check table availability
  static async checkTableAvailability(req, res) {
    try {
      const { table_id, reservation_date, start_time, end_time } = req.query;

      if (!table_id || !reservation_date || !start_time || !end_time) {
        return res.status(400).json({
          success: false,
          message: 'Missing required parameters: table_id, reservation_date, start_time, end_time'
        });
      }

      const isAvailable = await Reservation.checkTableAvailability(table_id, reservation_date, start_time, end_time);

      res.status(200).json({
        success: true,
        data: { 
          table_id: parseInt(table_id),
          reservation_date,
          start_time,
          end_time,
          is_available: isAvailable 
        },
        message: `Table is ${isAvailable ? 'available' : 'not available'} for the requested time slot`
      });
    } catch (error) {
      console.error('Error in checkTableAvailability:', error);
      res.status(500).json({
        success: false,
        message: 'Error checking table availability',
        error: error.message
      });
    }
  }
}

module.exports = ReservationController;