const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  deleteUser,
  approveDoctor,
  rejectDoctor,
  getAllDoctorsAdmin,
  getAllAppointments,
} = require('../controllers/adminController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.get('/users', protect, authorizeRoles('admin'), getAllUsers);
router.delete('/users/:id', protect, authorizeRoles('admin'), deleteUser);
router.put('/doctors/:id/approve', protect, authorizeRoles('admin'), approveDoctor);
router.put('/doctors/:id/reject', protect, authorizeRoles('admin'), rejectDoctor);
router.get('/doctors', protect, authorizeRoles('admin'), getAllDoctorsAdmin);
router.get('/appointments', protect, authorizeRoles('admin'), getAllAppointments);

module.exports = router;