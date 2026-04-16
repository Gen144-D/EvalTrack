const mongoose = require('mongoose');

const curriculumSchema = new mongoose.Schema({
  program_code: { type: String, required: true, ref: 'Program' },
  curriculum_name: { type: String, required: true },
  description: String,
  effective_date: Date,
  is_active: { type: Boolean, default: true },
  total_units: { type: Number, default: 0 },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Curriculum', curriculumSchema);
