const express = require('express');
const doctorController = require('../controllers/doctorController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.get('/', doctorController.getDoctors);
router.patch('/:id', authGuard, authorize('doctor'), doctorController.toggleDoctorAvailability);

module.exports = router;
