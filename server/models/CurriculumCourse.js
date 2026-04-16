const mongoose = require('mongoose');

const curriculumCourseSchema = new mongoose.Schema({
  curriculum_id: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Curriculum' },
  course_code: { type: String, required: true, ref: 'Course' },
  year_level: { type: Number, required: true },
  semester: { type: String, enum: ['1st', '2nd', 'Summer'], required: true },
  is_elective: { type: Boolean, default: false },
  sequence_order: Number,
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('CurriculumCourse', curriculumCourseSchema);
