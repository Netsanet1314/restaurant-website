const MenuItem = require('../models/MenuItem');

class MenuItemController {
  // Get all menu items
  static async getAllMenuItems(req, res) {
    try {
      const menuItems = await MenuItem.findAll();
      res.status(200).json({
        success: true,
        data: menuItems,
        message: 'Menu items retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getAllMenuItems:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching menu items',
        error: error.message
      });
    }
  }

  // Get menu item by ID
  static async getMenuItemById(req, res) {
    try {
      const id = req.params.id;
      const menuItem = await MenuItem.findByPk(id);
      
      if (!menuItem) {
        return res.status(404).json({
          success: false,
          message: 'Menu item not found'
        });
      }

      res.status(200).json({
        success: true,
        data: menuItem,
        message: 'Menu item retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getMenuItemById:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching menu item',
        error: error.message
      });
    }
  }

  // Create new menu item
  static async createMenuItem(req, res) {
    try {
      const { name, description, price, category, is_available, image_url, ingredients, allergens } = req.body;

      // Validate required fields
      if (!name || !price || !category) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields: name, price, category'
        });
      }

      // Validate price is a positive number
      if (isNaN(price) || parseFloat(price) <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Price must be a positive number'
        });
      }

      const newMenuItem = await MenuItem.create({
        name,
        description,
        price: parseFloat(price),
        category,
        is_available,
        image_url,
        ingredients,
        allergens
      });

      res.status(201).json({
        success: true,
        data: newMenuItem,
        message: 'Menu item created successfully'
      });
    } catch (error) {
      console.error('Error in createMenuItem:', error);
      res.status(500).json({
        success: false,
        message: 'Error creating menu item',
        error: error.message
      });
    }
  }

  // Update menu item
  static async updateMenuItem(req, res) {
    try {
      const id = req.params.id;
      const { name, description, price, category, is_available, image_url, ingredients, allergens } = req.body;

      // Check if menu item exists
      const existingMenuItem = await MenuItem.findByPk(id);
      if (!existingMenuItem) {
        return res.status(404).json({
          success: false,
          message: 'Menu item not found'
        });
      }

      // Validate price if provided
      if (price !== undefined && (isNaN(price) || parseFloat(price) <= 0)) {
        return res.status(400).json({
          success: false,
          message: 'Price must be a positive number'
        });
      }

      const updatedMenuItem = await MenuItem.update(id, {
        name: name || existingMenuItem.name,
        description: description !== undefined ? description : existingMenuItem.description,
        price: price !== undefined ? parseFloat(price) : existingMenuItem.price,
        category: category || existingMenuItem.category,
        is_available: is_available !== undefined ? is_available : existingMenuItem.is_available,
        image_url: image_url !== undefined ? image_url : existingMenuItem.image_url,
        ingredients: ingredients !== undefined ? ingredients : existingMenuItem.ingredients,
        allergens: allergens !== undefined ? allergens : existingMenuItem.allergens
      });

      res.status(200).json({
        success: true,
        data: updatedMenuItem,
        message: 'Menu item updated successfully'
      });
    } catch (error) {
      console.error('Error in updateMenuItem:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating menu item',
        error: error.message
      });
    }
  }

  // Update menu item availability only
  static async updateMenuItemAvailability(req, res) {
    try {
      const id = req.params.id;
      const { is_available } = req.body;

      if (is_available === undefined) {
        return res.status(400).json({
          success: false,
          message: 'is_available field is required'
        });
      }

      // Check if menu item exists
      const existingMenuItem = await MenuItem.findByPk(id);
      if (!existingMenuItem) {
        return res.status(404).json({
          success: false,
          message: 'Menu item not found'
        });
      }

      const updatedMenuItem = await MenuItem.updateAvailability(id, is_available);
      res.status(200).json({
        success: true,
        data: updatedMenuItem,
        message: 'Menu item availability updated successfully'
      });
    } catch (error) {
      console.error('Error in updateMenuItemAvailability:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating menu item availability',
        error: error.message
      });
    }
  }

  // Delete menu item
  static async deleteMenuItem(req, res) {
    try {
      const id = req.params.id;
      
      const deletedMenuItem = await MenuItem.destroy(id);
      if (!deletedMenuItem) {
        return res.status(404).json({
          success: false,
          message: 'Menu item not found'
        });
      }

      res.status(200).json({
        success: true,
        data: deletedMenuItem,
        message: 'Menu item deleted successfully'
      });
    } catch (error) {
      console.error('Error in deleteMenuItem:', error);
      res.status(500).json({
        success: false,
        message: 'Error deleting menu item',
        error: error.message
      });
    }
  }

  // Get menu items by category
  static async getMenuItemsByCategory(req, res) {
    try {
      const category = req.params.category;
      const menuItems = await MenuItem.findByCategory(category);

      res.status(200).json({
        success: true,
        data: menuItems,
        message: `Menu items in category '${category}' retrieved successfully`
      });
    } catch (error) {
      console.error('Error in getMenuItemsByCategory:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching menu items by category',
        error: error.message
      });
    }
  }

  // Get available menu items
  static async getAvailableMenuItems(req, res) {
    try {
      const menuItems = await MenuItem.findAvailable();

      res.status(200).json({
        success: true,
        data: menuItems,
        message: 'Available menu items retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getAvailableMenuItems:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching available menu items',
        error: error.message
      });
    }
  }

  // Get menu items by price range
  static async getMenuItemsByPriceRange(req, res) {
    try {
      const { min_price, max_price } = req.query;

      if (!min_price || !max_price) {
        return res.status(400).json({
          success: false,
          message: 'Both min_price and max_price query parameters are required'
        });
      }

      if (isNaN(min_price) || isNaN(max_price)) {
        return res.status(400).json({
          success: false,
          message: 'min_price and max_price must be valid numbers'
        });
      }

      const menuItems = await MenuItem.findByPriceRange(parseFloat(min_price), parseFloat(max_price));

      res.status(200).json({
        success: true,
        data: menuItems,
        message: `Menu items in price range $${min_price} - $${max_price} retrieved successfully`
      });
    } catch (error) {
      console.error('Error in getMenuItemsByPriceRange:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching menu items by price range',
        error: error.message
      });
    }
  }

  // Search menu items
  static async searchMenuItems(req, res) {
    try {
      const { q } = req.query;

      if (!q) {
        return res.status(400).json({
          success: false,
          message: 'Search query parameter "q" is required'
        });
      }

      const menuItems = await MenuItem.search(q);

      res.status(200).json({
        success: true,
        data: menuItems,
        message: `Menu items matching "${q}" retrieved successfully`
      });
    } catch (error) {
      console.error('Error in searchMenuItems:', error);
      res.status(500).json({
        success: false,
        message: 'Error searching menu items',
        error: error.message
      });
    }
  }

  // Get all categories
  static async getCategories(req, res) {
    try {
      const categories = await MenuItem.getCategories();

      res.status(200).json({
        success: true,
        data: categories,
        message: 'Menu categories retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getCategories:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching menu categories',
        error: error.message
      });
    }
  }

  // Get menu items by allergen
  static async getMenuItemsByAllergen(req, res) {
    try {
      const allergen = req.params.allergen;
      const menuItems = await MenuItem.findByAllergen(allergen);

      res.status(200).json({
        success: true,
        data: menuItems,
        message: `Menu items containing "${allergen}" retrieved successfully`
      });
    } catch (error) {
      console.error('Error in getMenuItemsByAllergen:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching menu items by allergen',
        error: error.message
      });
    }
  }

  // Get allergen-free menu items
  static async getAllergenFreeMenuItems(req, res) {
    try {
      const allergen = req.params.allergen;
      const menuItems = await MenuItem.findAllergenFree(allergen);

      res.status(200).json({
        success: true,
        data: menuItems,
        message: `Menu items free from "${allergen}" retrieved successfully`
      });
    } catch (error) {
      console.error('Error in getAllergenFreeMenuItems:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching allergen-free menu items',
        error: error.message
      });
    }
  }

  // Get menu statistics
  static async getMenuStats(req, res) {
    try {
      const stats = await MenuItem.getStats();

      res.status(200).json({
        success: true,
        data: stats,
        message: 'Menu statistics retrieved successfully'
      });
    } catch (error) {
      console.error('Error in getMenuStats:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching menu statistics',
        error: error.message
      });
    }
  }
}

module.exports = MenuItemController;