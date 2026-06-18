const Doctor = require('../models/Doctor');
const User = require('../models/User');

// @route   POST /api/doctors/profile
// @access  Doctor only
const createDoctorProfile = async (req, res) => {
  const { specialization, experience, fees, phone, address } = req.body;

  try {
    const existing = await Doctor.findOne({ user: req.user._id });
    if (existing) return res.status(400).json({ message: 'Doctor profile already exists' });

    const doctor = await Doctor.create({
      user: req.user._id,
      specialization,
      experience,
      fees,
      phone,
      address,
    });

    res.status(201).json(doctor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   GET /api/doctors
// @access  Public
const getAllDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find().populate({
      path: 'user',
      match: { isApproved: true },
      select: 'name email isApproved',
    });

    // filter out doctors whose user didn't match (isApproved: false)
    const approvedDoctors = doctors.filter((d) => d.user !== null);
    res.json(approvedDoctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   GET /api/doctors/:id
// @access  Public
const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate('user', 'name email');
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    res.json(doctor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   PUT /api/doctors/slots
// @access  Doctor only
const addAvailableSlots = async (req, res) => {
  const { slots } = req.body; // array of { date, time }

  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });

    doctor.availableSlots.push(...slots);
    await doctor.save();

    res.json({ message: 'Slots added successfully', availableSlots: doctor.availableSlots });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route  GET /api/doctors/my-profile
// @access Doctor only
const getMyProfile = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) return res.status(404).json({ message: 'Profile not found' });
    res.json(doctor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route  PUT /api/doctors/profile
// @access Doctor only
const updateDoctorProfile = async (req, res) => {
  const { specialization, experience, fees, phone, address } = req.body;
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) return res.status(404).json({ message: 'Profile not found' });

    doctor.specialization = specialization || doctor.specialization;
    doctor.experience = experience || doctor.experience;
    doctor.fees = fees || doctor.fees;
    doctor.phone = phone || doctor.phone;
    doctor.address = address || doctor.address;

    await doctor.save();
    res.json(doctor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createDoctorProfile,
  getAllDoctors,
  getDoctorById,
  addAvailableSlots,
  getMyProfile,
  updateDoctorProfile,
};