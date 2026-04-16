const mongoose = require('mongoose');

const studentGradeSchema = new mongoose.Schema({
  student_id: { type: String, required: true, ref: 'Student' },
  course_code: { type: String, required: true, ref: 'Course' },
  term: { type: String, required: true },
  preliminary_grade: Number,
  midterm_grade: Number,
  final_grade: Number,
  average_grade: Number,
  grade_status: { type: String, enum: ['passed', 'failed', 'incomplete', 'dropped'], required: true },
  attendance_rate: Number,
  date_completed: Date,
  instructor_id: { type: String, ref: 'User' },
  remarks: String,
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('StudentGrade', studentGradeSchema);
