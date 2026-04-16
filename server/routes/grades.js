const express = require('express');
const router = express.Router();
const StudentGrade = require('../models/StudentGrade');

// Get all grades
router.get('/', async (req, res) => {
  try {
    const grades = await StudentGrade.find()
      .populate('student_id', 'name')
      .populate('course_code')
      .lean();
    res.json(grades);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new grade
router.post('/', async (req, res) => {
  try {
    const { student_id, course_code, grade, term, academic_year, instructor_id } = req.body;
    
    // Validate grade is within 1-100 range (JMC grading system)
    const numericGrade = parseFloat(grade);
    if (isNaN(numericGrade) || numericGrade < 1 || numericGrade > 100) {
      return res.status(400).json({ error: 'Grade must be between 1 and 100' });
    }
    
    // Determine grade status based on JMC system (75 and above is passed)
    const grade_status = numericGrade >= 75 ? 'passed' : 'failed';
    
    // Check if grade already exists for this student and course
    const existingGrade = await StudentGrade.findOne({
      student_id,
      course_code,
      term,
      academic_year
    });

    if (existingGrade) {
      // Update existing grade
      existingGrade.final_grade = numericGrade;
      existingGrade.grade_status = grade_status;
      existingGrade.instructor_id = instructor_id;
      existingGrade.updated_at = new Date();
      await existingGrade.save();
      res.json(existingGrade);
    } else {
      // Create new grade
      const newGrade = new StudentGrade({
        student_id,
        course_code,
        final_grade: numericGrade,
        grade_status,
        term,
        academic_year,
        instructor_id,
        date_completed: new Date()
      });
      await newGrade.save();
      res.status(201).json(newGrade);
    }
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get grades by student ID
router.get('/student/:studentId', async (req, res) => {
  try {
    const grades = await StudentGrade.find({ student_id: req.params.studentId })
      .populate('course_code')
      .lean();
    res.json(grades);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update grade
router.put('/:id', async (req, res) => {
  try {
    const grade = await StudentGrade.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(grade);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete grade
router.delete('/:id', async (req, res) => {
  try {
    await StudentGrade.findByIdAndDelete(req.params.id);
    res.json({ message: 'Grade deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
