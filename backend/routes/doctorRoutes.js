const express = require('express');
const router = express.Router();
const { createDoctorProfile, getAllDoctors, getDoctorById, addAvailableSlots, getMyProfile, updateDoctorProfile } = require('../controllers/doctorController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.get('/my-profile', protect, authorizeRoles('doctor'), getMyProfile);
router.get('/', getAllDoctors);
router.get('/:id', getDoctorById);
router.post('/profile', protect, authorizeRoles('doctor'), createDoctorProfile);
router.put('/profile', protect, authorizeRoles('doctor'), updateDoctorProfile);
router.put('/slots', protect, authorizeRoles('doctor'), addAvailableSlots);

module.exports = router;