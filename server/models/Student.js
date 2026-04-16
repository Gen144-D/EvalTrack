const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  user_id: { type: String, required: true, ref: 'User' },
  program_code: { type: String, required: true, ref: 'Program' },
  student_type: { type: String, enum: ['regular', 'irregular', 'transferee'], required: true },
  year_level: { type: Number, default: 1 },
  enrollment_status: { type: String, enum: ['active', 'inactive', 'graduated', 'dropped'], default: 'active' },
  date_admitted: Date,
  expected_graduation: Date,
  gpa: { type: Number, default: 0.00 },
  total_units_earned: { type: Number, default: 0 },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Student', studentSchema);
