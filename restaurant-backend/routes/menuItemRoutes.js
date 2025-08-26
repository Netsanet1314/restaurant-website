const express = require('express');
const router = express.Router();
const MenuItemController = require('../controllers/MenuItemController');

// Basic CRUD routes
router.get('/', MenuItemController.getAllMenuItems);
router.get('/:id', MenuItemController.getMenuItemById);
router.post('/', MenuItemController.createMenuItem);
router.put('/:id', MenuItemController.updateMenuItem);
router.delete('/:id', MenuItemController.deleteMenuItem);

// Special routes
router.patch('/:id/availability', MenuItemController.updateMenuItemAvailability);
router.get('/category/:category', MenuItemController.getMenuItemsByCategory);
router.get('/available/list', MenuItemController.getAvailableMenuItems);
router.get('/price/range', MenuItemController.getMenuItemsByPriceRange);
router.get('/search/items', MenuItemController.searchMenuItems);
router.get('/categories/list', MenuItemController.getCategories);
router.get('/allergen/:allergen', MenuItemController.getMenuItemsByAllergen);
router.get('/allergen-free/:allergen', MenuItemController.getAllergenFreeMenuItems);
router.get('/stats/summary', MenuItemController.getMenuStats);

module.exports = router;