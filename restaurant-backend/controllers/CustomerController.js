const Customer = require('../models/Customer');

class CustomerController {
  // Get all customers
  async getAllCustomers(req, res) {
    try {
      const customers = await Customer.findAll();
      res.status(200).json({
        success: true,
        data: customers,
        message: 'Customers retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getAllCustomers:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching customers',
        error: error.message
      });
    }
  }

  // Get customer by ID
  async getCustomerById(req, res) {
    try {
      const id = req.params.id;
      const customer = await Customer.findByPk(id);
      
      if (!customer) {
        return res.status(404).json({
          success: false,
          message: 'Customer not found'
        });
      }

      res.status(200).json({
        success: true,
        data: customer,
        message: 'Customer retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getCustomerById:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching customer',
        error: error.message
      });
    }
  }

  // Create new customer
  async createCustomer(req, res) {
    try {
      const { name, email, phone, password } = req.body;

      // Basic validation
      if (!name || !email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Name, email, and password are required'
        });
      }

      // Check if email already exists
      const existingCustomer = await Customer.findByEmail(email);
      if (existingCustomer) {
        return res.status(409).json({
          success: false,
          message: 'Customer with this email already exists'
        });
      }

      const customer = await Customer.create(req.body);
      res.status(201).json({
        success: true,
        data: customer,
        message: 'Customer created successfully'
      });
    } catch (error) {
      console.error('Error in createCustomer:', error);
      res.status(500).json({
        success: false,
        message: 'Error creating customer',
        error: error.message
      });
    }
  }

  // Update customer
  async updateCustomer(req, res) {
    try {
      const id = req.params.id;
      
      // Check if customer exists
      const existingCustomer = await Customer.findByPk(id);
      if (!existingCustomer) {
        return res.status(404).json({
          success: false,
          message: 'Customer not found'
        });
      }

      const updatedCustomer = await Customer.update(id, req.body);
      res.status(200).json({
        success: true,
        data: updatedCustomer,
        message: 'Customer updated successfully'
      });
    } catch (error) {
      console.error('Error in updateCustomer:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating customer',
        error: error.message
      });
    }
  }

  // Delete customer
  async deleteCustomer(req, res) {
    try {
      const id = req.params.id;
      
      // Check if customer exists
      const existingCustomer = await Customer.findByPk(id);
      if (!existingCustomer) {
        return res.status(404).json({
          success: false,
          message: 'Customer not found'
        });
      }

      await Customer.destroy(id);
      res.status(200).json({
        success: true,
        message: 'Customer deleted successfully'
      });
    } catch (error) {
      console.error('Error in deleteCustomer:', error);
      res.status(500).json({
        success: false,
        message: 'Error deleting customer',
        error: error.message
      });
    }
  }
}

module.exports = new CustomerController();
