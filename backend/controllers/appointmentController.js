const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');

// @route  POST /api/appointments
// @access Patient only
const bookAppointment = async (req, res) => {
  const { doctorId, date, time, notes } = req.body;

  try {
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    // Check if slot exists and is not booked
    const slot = doctor.availableSlots.find(
      (s) => s.date === date && s.time === time && !s.isBooked
    );
    if (!slot) return res.status(400).json({ message: 'Slot not available' });

    // Mark slot as booked
    slot.isBooked = true;
    await doctor.save();

    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor: doctorId,
      date,
      time,
      notes,
    });

    res.status(201).json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route  GET /api/appointments/my
// @access Patient only
const getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ patient: req.user._id })
      .populate('doctor');
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route  GET /api/appointments/doctor
// @access Doctor only
const getDoctorAppointments = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });

    const appointments = await Appointment.find({ doctor: doctor._id })
      .populate('patient', 'name email');
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route  PUT /api/appointments/:id/cancel
// @access Patient only
const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    // Only the patient who booked can cancel
    if (appointment.patient.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    // Free up the slot
    const doctor = await Doctor.findById(appointment.doctor);
    const slot = doctor.availableSlots.find(
      (s) => s.date === appointment.date && s.time === appointment.time
    );
    if (slot) {
      slot.isBooked = false;
      await doctor.save();
    }

    res.json({ message: 'Appointment cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route  PUT /api/appointments/:id/status
// @access Doctor only
const updateAppointmentStatus = async (req, res) => {
  const { status } = req.body;

  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    appointment.status = status;
    await appointment.save();

    res.json({ message: 'Status updated', appointment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  bookAppointment,
  getMyAppointments,
  getDoctorAppointments,
  cancelAppointment,
  updateAppointmentStatus,
};