const express = require('express');
const appointmentController = require('../controllers/appointmentController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');

const router = express.Router();

router.post(
  '/',
  authGuard,
  authorize('patient'),
  validateAppointment,
  appointmentController.bookAppointment
);

router.get('/my', authGuard, authorize('patient'), appointmentController.getMyAppointments);
router.get('/', authGuard, authorize('doctor', 'admin'), appointmentController.getAllAppointments);
router.patch('/:id/cancel', authGuard, appointmentController.cancelAppointment);
router.patch('/:id/status', authGuard, authorize('doctor'), appointmentController.updateAppointmentStatus);

module.exports = router;
