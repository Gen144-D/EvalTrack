const mongoose = require('mongoose');

const studentEnrollmentSchema = new mongoose.Schema({
  student_id: { type: String, required: true, ref: 'Student' },
  course_code: { type: String, required: true, ref: 'Course' },
  term: { type: String, required: true },
  status: { type: String, default: 'Enrolled' },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('StudentEnrollment', studentEnrollmentSchema);
