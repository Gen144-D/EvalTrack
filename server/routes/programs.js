const express = require('express');
const router = express.Router();
const Program = require('../models/Program');

// Get all programs
router.get('/', async (req, res) => {
  try {
    const programs = await Program.find().lean();
    res.json(programs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get program by code
router.get('/:code', async (req, res) => {
  try {
    const program = await Program.findOne({ code: req.params.code });
    if (!program) return res.status(404).json({ error: 'Program not found' });
    res.json(program);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create program
router.post('/', async (req, res) => {
  try {
    const program = new Program(req.body);
    await program.save();
    res.status(201).json(program);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update program
router.put('/:code', async (req, res) => {
  try {
    const program = await Program.findOneAndUpdate(
      { code: req.params.code },
      req.body,
      { new: true }
    );
    res.json(program);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
