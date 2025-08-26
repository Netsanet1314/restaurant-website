const { DBPool } = require('../utils/database');

class MenuItem {
  constructor(id, name, description, price, category, is_available, image_url, ingredients, allergens) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.price = price;
    this.category = category;
    this.is_available = is_available;
    this.image_url = image_url;
    this.ingredients = ingredients;
    this.allergens = allergens;
  }

  // Get all menu items
  static async findAll() {
    try {
      const result = await DBPool.query(`
        SELECT * FROM menu_items 
        ORDER BY category ASC, name ASC
      `);
      return result.rows;
    } catch (error) {
      console.error('Error fetching menu items:', error);
      throw error;
    }
  }

  // Get menu item by ID
  static async findByPk(id) {
    try {
      const result = await DBPool.query('SELECT * FROM menu_items WHERE id = $1', [id]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching menu item by ID:', error);
      throw error;
    }
  }

  // Create new menu item
  static async create(data) {
    try {
      const { name, description, price, category, is_available = true, image_url, ingredients, allergens } = data;
      const result = await DBPool.query(
        'INSERT INTO menu_items (name, description, price, category, is_available, image_url, ingredients, allergens) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
        [name, description, price, category, is_available, image_url, ingredients, allergens]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Error creating menu item:', error);
      throw error;
    }
  }

  // Update menu item
  static async update(id, data) {
    try {
      const { name, description, price, category, is_available, image_url, ingredients, allergens } = data;
      const result = await DBPool.query(
        'UPDATE menu_items SET name = $1, description = $2, price = $3, category = $4, is_available = $5, image_url = $6, ingredients = $7, allergens = $8, updated_at = CURRENT_TIMESTAMP WHERE id = $9 RETURNING *',
        [name, description, price, category, is_available, image_url, ingredients, allergens, id]
      );
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error updating menu item:', error);
      throw error;
    }
  }

  // Update menu item availability only
  static async updateAvailability(id, is_available) {
    try {
      const result = await DBPool.query(
        'UPDATE menu_items SET is_available = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
        [is_available, id]
      );
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error updating menu item availability:', error);
      throw error;
    }
  }

  // Delete menu item
  static async destroy(id) {
    try {
      const result = await DBPool.query('DELETE FROM menu_items WHERE id = $1 RETURNING *', [id]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error deleting menu item:', error);
      throw error;
    }
  }

  // Get menu items by category
  static async findByCategory(category) {
    try {
      const result = await DBPool.query(`
        SELECT * FROM menu_items 
        WHERE category = $1 
        ORDER BY name ASC
      `, [category]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching menu items by category:', error);
      throw error;
    }
  }

  // Get available menu items only
  static async findAvailable() {
    try {
      const result = await DBPool.query(`
        SELECT * FROM menu_items 
        WHERE is_available = true 
        ORDER BY category ASC, name ASC
      `);
      return result.rows;
    } catch (error) {
      console.error('Error fetching available menu items:', error);
      throw error;
    }
  }

  // Get menu items by price range
  static async findByPriceRange(min_price, max_price) {
    try {
      const result = await DBPool.query(`
        SELECT * FROM menu_items 
        WHERE price >= $1 AND price <= $2 
        ORDER BY price ASC
      `, [min_price, max_price]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching menu items by price range:', error);
      throw error;
    }
  }

  // Search menu items by name or description
  static async search(searchTerm) {
    try {
      const result = await DBPool.query(`
        SELECT * FROM menu_items 
        WHERE LOWER(name) LIKE LOWER($1) 
        OR LOWER(description) LIKE LOWER($1)
        ORDER BY name ASC
      `, [`%${searchTerm}%`]);
      return result.rows;
    } catch (error) {
      console.error('Error searching menu items:', error);
      throw error;
    }
  }

  // Get all unique categories
  static async getCategories() {
    try {
      const result = await DBPool.query(`
        SELECT DISTINCT category 
        FROM menu_items 
        WHERE category IS NOT NULL 
        ORDER BY category ASC
      `);
      return result.rows.map(row => row.category);
    } catch (error) {
      console.error('Error fetching menu categories:', error);
      throw error;
    }
  }

  // Get menu items with allergen information
  static async findByAllergen(allergen) {
    try {
      const result = await DBPool.query(`
        SELECT * FROM menu_items 
        WHERE allergens LIKE $1 
        ORDER BY category ASC, name ASC
      `, [`%${allergen}%`]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching menu items by allergen:', error);
      throw error;
    }
  }

  // Get menu items without specific allergen (allergen-free)
  static async findAllergenFree(allergen) {
    try {
      const result = await DBPool.query(`
        SELECT * FROM menu_items 
        WHERE (allergens IS NULL OR allergens NOT LIKE $1)
        AND is_available = true
        ORDER BY category ASC, name ASC
      `, [`%${allergen}%`]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching allergen-free menu items:', error);
      throw error;
    }
  }

  // Get menu statistics
  static async getStats() {
    try {
      const result = await DBPool.query(`
        SELECT 
          COUNT(*) as total_items,
          COUNT(CASE WHEN is_available = true THEN 1 END) as available_items,
          COUNT(CASE WHEN is_available = false THEN 1 END) as unavailable_items,
          AVG(price) as average_price,
          MIN(price) as min_price,
          MAX(price) as max_price,
          COUNT(DISTINCT category) as total_categories
        FROM menu_items
      `);
      return result.rows[0];
    } catch (error) {
      console.error('Error fetching menu statistics:', error);
      throw error;
    }
  }
}

module.exports = MenuItem;