const express = require('express');
const { protect, authorize } = require('../middleware/authMiddleware');
const Course = require('../models/Course');
const FacultyInfo = require('../models/FacultyInfo');
const Enrollment = require('../models/Enrollment');
const aiService = require('../services/aiService');
const Notification = require('../models/Notification');
const Grade = require('../models/Grade');

const router = express.Router();

router.use(protect);
router.use(authorize('student', 'admin'));

// Enrollment
router.post('/enroll', async (req, res) => {
  try {
    const { courseId, semesterId } = req.body;
    const enrollment = new Enrollment({ student: req.user.id, course: courseId, semester: semesterId });
    await enrollment.save();
    res.status(201).json(enrollment);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Faculty Search
router.get('/faculty-search', async (req, res) => {
  try {
    const { query } = req.query;
    const faculty = await FacultyInfo.find({ initial: new RegExp(query, 'i') }).populate('teacher', 'name email');
    res.json(faculty);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// AI Study Planner
router.get('/study-planner', async (req, res) => {
  try {
    const plan = await aiService.generateStudyPlan(req.user.id);
    res.json({ plan });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// View Marks
router.get('/marks', async (req, res) => {
  try {
    const marks = await Grade.find({ student: req.user.id }).populate('course', 'name code');
    res.json(marks);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Notifications
router.get('/notifications', async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
