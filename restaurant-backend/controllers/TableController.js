const Table = require('../models/Table');

class TableController {
  // Get all tables
  async getAllTables(req, res) {
    try {
      const tables = await Table.findAll();
      res.status(200).json({
        success: true,
        data: tables,
        message: 'Tables retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getAllTables:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching tables',
        error: error.message
      });
    }
  }

  // Get table by ID
  async getTableById(req, res) {
    try {
      const id = req.params.id;
      const table = await Table.findByPk(id);
      
      if (!table) {
        return res.status(404).json({
          success: false,
          message: 'Table not found'
        });
      }

      res.status(200).json({
        success: true,
        data: table,
        message: 'Table retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getTableById:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching table',
        error: error.message
      });
    }
  }

  // Create new table
  async createTable(req, res) {
    try {
      const { table_number, capacity, location, is_available, tableimage_url } = req.body;

      // Basic validation
      if (!table_number || !capacity) {
        return res.status(400).json({
          success: false,
          message: 'Table number and capacity are required'
        });
      }

      // Check if table number already exists
      const existingTable = await Table.findByTableNumber(table_number);
      if (existingTable) {
        return res.status(409).json({
          success: false,
          message: 'Table with this number already exists'
        });
      }

      const table = await Table.create(req.body);
      res.status(201).json({
        success: true,
        data: table,
        message: 'Table created successfully'
      });
    } catch (error) {
      console.error('Error in createTable:', error);
      res.status(500).json({
        success: false,
        message: 'Error creating table',
        error: error.message
      });
    }
  }

  // Update table
  async updateTable(req, res) {
    try {
      const id = req.params.id;
      
      // Check if table exists
      const existingTable = await Table.findByPk(id);
      if (!existingTable) {
        return res.status(404).json({
          success: false,
          message: 'Table not found'
        });
      }

      const updatedTable = await Table.update(id, req.body);
      res.status(200).json({
        success: true,
        data: updatedTable,
        message: 'Table updated successfully'
      });
    } catch (error) {
      console.error('Error in updateTable:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating table',
        error: error.message
      });
    }
  }

  // Update table availability
  async updateTableAvailability(req, res) {
    try {
      const id = req.params.id;
      const { is_available } = req.body;
      
      // Check if table exists
      const existingTable = await Table.findByPk(id);
      if (!existingTable) {
        return res.status(404).json({
          success: false,
          message: 'Table not found'
        });
      }

      const updatedTable = await Table.updateAvailability(id, is_available);
      res.status(200).json({
        success: true,
        data: updatedTable,
        message: 'Table availability updated successfully'
      });
    } catch (error) {
      console.error('Error in updateTableAvailability:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating table availability',
        error: error.message
      });
    }
  }

  // Delete table
  async deleteTable(req, res) {
    try {
      const id = req.params.id;
      
      // Check if table exists
      const existingTable = await Table.findByPk(id);
      if (!existingTable) {
        return res.status(404).json({
          success: false,
          message: 'Table not found'
        });
      }

      await Table.destroy(id);
      res.status(200).json({
        success: true,
        message: 'Table deleted successfully'
      });
    } catch (error) {
      console.error('Error in deleteTable:', error);
      res.status(500).json({
        success: false,
        message: 'Error deleting table',
        error: error.message
      });
    }
  }

  // Get available tables
  async getAvailableTables(req, res) {
    try {
      const tables = await Table.findAvailable();
      res.status(200).json({
        success: true,
        data: tables,
        message: 'Available tables retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getAvailableTables:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching available tables',
        error: error.message
      });
    }
  }

  // Get tables by capacity
  async getTablesByCapacity(req, res) {
    try {
      const capacity = req.params.capacity;
      const tables = await Table.findByCapacity(capacity);
      res.status(200).json({
        success: true,
        data: tables,
        message: `Tables with capacity >= ${capacity} retrieved successfully`
      });
    } catch (error) {
      console.error('Error in getTablesByCapacity:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching tables by capacity',
        error: error.message
      });
    }
  }

  // Get tables by location
  async getTablesByLocation(req, res) {
    try {
      const location = req.params.location;
      const tables = await Table.findByLocation(location);
      res.status(200).json({
        success: true,
        data: tables,
        message: `Tables in location '${location}' retrieved successfully`
      });
    } catch (error) {
      console.error('Error in getTablesByLocation:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching tables by location',
        error: error.message
      });
    }
  }
}

module.exports = new TableController();