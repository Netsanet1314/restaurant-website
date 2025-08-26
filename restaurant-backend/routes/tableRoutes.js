const express = require('express');
const router = express.Router();
const TableController = require('../controllers/TableController');

// Basic CRUD routes
router.get('/', TableController.getAllTables);
router.get('/:id', TableController.getTableById);
router.post('/', TableController.createTable);
router.put('/:id', TableController.updateTable);
router.delete('/:id', TableController.deleteTable);

// Special routes
router.get('/available/list', TableController.getAvailableTables);
router.patch('/:id/availability', TableController.updateTableAvailability);
router.get('/capacity/:capacity', TableController.getTablesByCapacity);
router.get('/location/:location', TableController.getTablesByLocation);

module.exports = router;