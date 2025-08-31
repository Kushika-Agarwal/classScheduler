const express = require('express');
const router = express.Router();
const Assignment = require('../models/Assignment');

// Get all assignments
router.get('/', async (req, res) => {
  try {
    const assignments = await Assignment.find()
      .populate('classId')
      .populate('subject')
      .populate('teacher');
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single assignment
router.get('/:id', async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id)
      .populate('classId')
      .populate('subject')
      .populate('teacher');
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }
    res.json(assignment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create assignment
router.post('/', async (req, res) => {
  const assignment = new Assignment({
    classId: req.body.classId || req.body.class,
    subject: req.body.subject,
    teacher: req.body.teacher,
    weeklyLectures: req.body.weeklyLectures,
    priority: req.body.priority,
    constraints: req.body.constraints
  });

  try {
    const newAssignment = await assignment.save();
    const populatedAssignment = await Assignment.findById(newAssignment._id)
      .populate('classId')
      .populate('subject')
      .populate('teacher');
    res.status(201).json(populatedAssignment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update assignment
router.patch('/:id', async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // Map class/classId correctly and update other fields
    if (req.body.classId || req.body.class) {
      assignment.classId = req.body.classId || req.body.class;
    }
    if (req.body.subject !== undefined) assignment.subject = req.body.subject;
    if (req.body.teacher !== undefined) assignment.teacher = req.body.teacher;
    if (req.body.weeklyLectures !== undefined)
      assignment.weeklyLectures = req.body.weeklyLectures;
    if (req.body.priority !== undefined) assignment.priority = req.body.priority;
    if (req.body.constraints !== undefined)
      assignment.constraints = req.body.constraints;
    if (req.body.isActive !== undefined) assignment.isActive = req.body.isActive;

    const updatedAssignment = await assignment.save();
    const populatedAssignment = await Assignment.findById(updatedAssignment._id)
      .populate('classId')
      .populate('subject')
      .populate('teacher');
    res.json(populatedAssignment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete assignment
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Assignment.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Assignment not found' });
    }
    res.status(200).json({ message: 'Assignment deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get assignments by class
router.get('/class/:classId', async (req, res) => {
  try {
    const assignments = await Assignment.find({ classId: req.params.classId, isActive: true })
      .populate('classId')
      .populate('subject')
      .populate('teacher');
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get assignments by teacher
router.get('/teacher/:teacherId', async (req, res) => {
  try {
    const assignments = await Assignment.find({ teacher: req.params.teacherId, isActive: true })
      .populate('classId')
      .populate('subject')
      .populate('teacher');
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Toggle assignment active status
router.patch('/:id/toggle', async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    assignment.isActive = !assignment.isActive;
    const updatedAssignment = await assignment.save();
    res.json(updatedAssignment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
