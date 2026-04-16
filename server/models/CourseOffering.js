const mongoose = require('mongoose');

const courseOfferingSchema = new mongoose.Schema({
  course_code: { type: String, required: true, ref: 'Course' },
  term: { type: String, required: true },
  section: String,
  instructor_id: { type: String, ref: 'User' },
  schedule: String,
  room: String,
  max_capacity: { type: Number, default: 30 },
  current_enrolled: { type: Number, default: 0 },
  is_active: { type: Boolean, default: true },
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('CourseOffering', courseOfferingSchema);
