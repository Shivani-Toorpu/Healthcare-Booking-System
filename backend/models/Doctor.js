const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  specialization: {
    type: String,
    required: true,
  },
  experience: {
    type: Number,
    required: true,
  },
  fees: {
    type: Number,
    required: true,
  },
  phone: {
    type: String,
    required: true,
  },
  address: {
    type: String,
    required: true,
  },
  availableSlots: [
    {
      date: String,
      time: String,
      isBooked: { type: Boolean, default: false },
    },
  ],
}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);