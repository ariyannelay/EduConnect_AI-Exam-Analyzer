const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const mongoose = require('mongoose');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Register User
router.post('/register', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
       return res.status(200).json({ message: 'Demo Mode: User registration simulated' });
    }

    const { name, email, password, role, className, section, studentId, department, employeeId } = req.body;
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({
      name, email, password: hashedPassword, role,
      className, section, studentId, department, employeeId
    });

    await user.save();
    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Login User
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // DEMO MODE BYPASS
    if (mongoose.connection.readyState !== 1) {
      console.log('Using Mock Login for demo');
      const role = email.includes('student') ? 'student' : email.includes('admin') ? 'admin' : 'teacher';
      const user = { id: 'mock-id', name: email.split('@')[0], email, role };
      const token = jwt.sign(user, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });
      return res.json({ token, user });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id, role: user.role, name: user.name }, process.env.JWT_SECRET, { expiresIn: '1d' });

    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get Current User
router.get('/me', protect, async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.json(req.user);
  }
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
