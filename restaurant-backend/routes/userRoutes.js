const express = require('express');
const router = express.Router();
const UserController = require('../controllers/UserController');

// Basic CRUD routes
router.get('/', UserController.getAllUsers);
router.get('/:id', UserController.getUserById);
router.post('/', UserController.createUser);
router.put('/:id', UserController.updateUser);
router.delete('/:id', UserController.deleteUser);

// Special routes
router.patch('/:id/role', UserController.updateUserRole);
router.get('/role/:role', UserController.getUsersByRole);
router.get('/stats/summary', UserController.getUserStats);

// Authentication route
router.post('/login', UserController.login);

module.exports = router;