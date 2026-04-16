const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, primary: true },
  title: { type: String, required: true },
  description: String,
  units: { type: Number, required: true },
  course_type: {
    type: String,
    enum: ['GE', 'IT', 'IT Elect', 'NSTP', 'PE', 'SF', 'CAP', 'SP', 'SWT', 'PRAC'],
    required: true
  },
  lec_hours: { type: Number, default: 0 },
  lab_hours: { type: Number, default: 0 },
  prerequisites: String,
  corequisites: String,
  is_active: { type: Boolean, default: true },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Course', courseSchema);
