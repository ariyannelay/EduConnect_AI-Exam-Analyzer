const express = require('express');
const auth = require('../middleware/authMiddleware');
const User = require('../models/User');
const Course = require('../models/Course');
const Department = require('../models/Department');
const Semester = require('../models/Semester');

const router = express.Router();

console.log('Auth middleware export:', auth);

const { protect, authorize } = auth;

// Get all users
router.get('/users', protect, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Manage courses
router.post('/courses', protect, authorize('admin'), async (req, res) => {
  try {
    const course = new Course(req.body);
    await course.save();
    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/courses', protect, async (req, res) => {
  try {
    const courses = await Course.find();
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
