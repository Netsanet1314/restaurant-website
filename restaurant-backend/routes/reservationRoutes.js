const express = require('express');
const router = express.Router();
const ReservationController = require('../controllers/ReservationController');

// Basic CRUD routes
router.get('/', ReservationController.getAllReservations);
router.get('/:id', ReservationController.getReservationById);
router.post('/', ReservationController.createReservation);
router.put('/:id', ReservationController.updateReservation);
router.delete('/:id', ReservationController.deleteReservation);

// Special routes
router.patch('/:id/status', ReservationController.updateReservationStatus);
router.get('/customer/:customer_id', ReservationController.getReservationsByCustomer);
router.get('/date/:date', ReservationController.getReservationsByDate);
router.get('/status/:status', ReservationController.getReservationsByStatus);
router.get('/upcoming/list', ReservationController.getUpcomingReservations);
router.get('/availability/check', ReservationController.checkTableAvailability);

module.exports = router;