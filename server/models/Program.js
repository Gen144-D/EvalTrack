const mongoose = require('mongoose');

const programSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, primary: true },
  name: { type: String, required: true },
  description: String,
  total_units: { type: Number, default: 0 },
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Program', programSchema);
