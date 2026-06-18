const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const User = require('./models/User');
  const salt = await bcrypt.genSalt(10);
  const hashed = await bcrypt.hash('admin123', salt);
  await User.create({ name: 'Admin', email: 'admin@hbs.com', password: hashed, role: 'admin', isApproved: true });
  console.log('Admin created!');
  mongoose.disconnect();
}).catch(err => console.error(err));