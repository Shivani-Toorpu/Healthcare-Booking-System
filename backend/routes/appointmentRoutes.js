const express = require('express');
const router = express.Router();
const {
  bookAppointment,
  getMyAppointments,
  getDoctorAppointments,
  cancelAppointment,
  updateAppointmentStatus,
} = require('../controllers/appointmentController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.post('/', protect, authorizeRoles('patient'), bookAppointment);
router.get('/my', protect, authorizeRoles('patient'), getMyAppointments);
router.get('/doctor', protect, authorizeRoles('doctor'), getDoctorAppointments);
router.put('/:id/cancel', protect, authorizeRoles('patient'), cancelAppointment);
router.put('/:id/status', protect, authorizeRoles('doctor'), updateAppointmentStatus);

module.exports = router;