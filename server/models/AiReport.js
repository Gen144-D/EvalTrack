const mongoose = require('mongoose');

const aiReportSchema = new mongoose.Schema({
  student_id: { type: String, required: true, ref: 'Student' },
  report_text: String,
  report_html: String,
  metadata: mongoose.Schema.Types.Mixed,
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AiReport', aiReportSchema);
