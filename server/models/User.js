const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: String,
  role: { type: String, enum: ['admin', 'dean', 'registrar', 'instructor', 'student'], required: true },
  program: String,
  year_level: { type: String, default: '1' },
  student_type: { type: String, enum: ['regular', 'irregular', 'transferee'] },
  must_change_password: { type: Boolean, default: false },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now },
  last_seen: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
