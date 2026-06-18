const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json());

// app.get('/api/setup-admin', async (req, res) => {
//   const User = require('./models/User');
//   const bcrypt = require('bcryptjs');
//   const salt = await bcrypt.genSalt(10);
//   const hashed = await bcrypt.hash('admin123', salt);
//   await User.create({ name: 'Admin', email: 'admin@hbs.com', password: hashed, role: 'admin', isApproved: true });
//   res.json({ message: 'Admin created!' });
// });

const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

const doctorRoutes = require('./routes/doctorRoutes');
app.use('/api/doctors', doctorRoutes);

const appointmentRoutes = require('./routes/appointmentRoutes');
app.use('/api/appointments', appointmentRoutes);

const adminRoutes = require('./routes/adminRoutes');
app.use('/api/admin', adminRoutes);

// Test route
app.get('/', (req, res) => {
  res.send('Healthcare Booking API is running...');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log("Go to http://localhost:" + PORT + " to see the API in action.");
});