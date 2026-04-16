const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const StudentGrade = require('../models/StudentGrade');
const User = require('../models/User');

// Get all students
router.get('/', async (req, res) => {
  try {
    const students = await Student.find().populate('user_id', 'name email').lean();
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Search students by query (ID, name, or email) - MUST be before /:id route
router.get('/search/:query', async (req, res) => {
  try {
    const { query } = req.params;
    const searchRegex = new RegExp(query, 'i');
    
    // First find users matching the query
    const users = await User.find({
      $or: [
        { name: searchRegex },
        { email: searchRegex }
      ]
    }).select('_id');
    
    const userIds = users.map(u => u._id);
    
    // Then find students matching user IDs or student ID
    const students = await Student.find({
      $or: [
        { _id: searchRegex },
        { user_id: { $in: userIds } }
      ]
    }).populate('user_id', 'name email');
    
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get student by ID - MUST be after /search route
router.get('/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('user_id', 'name email')
      .populate('program_code');
    if (!student) return res.status(404).json({ error: 'Student not found' });
    res.json(student);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get student grades
router.get('/:id/grades', async (req, res) => {
  try {
    const grades = await StudentGrade.find({ student_id: req.params.id })
      .populate('course_code')
      .lean();
    res.json(grades);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create student
router.post('/', async (req, res) => {
  try {
    const student = new Student(req.body);
    await student.save();
    res.status(201).json(student);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update student
router.put('/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(student);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
