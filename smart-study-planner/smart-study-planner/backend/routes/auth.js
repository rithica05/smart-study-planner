const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const Student = require('../models/Student');
const { protect } = require('../middleware/auth');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide all fields' });
    }
    const existing = await Student.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }
    const student = await Student.create({ name, email, password });
    const token = signToken(student._id);
    res.status(201).json({
      success: true,
      token,
      user: { id: student._id, name: student.name, email: student.email, theme: student.theme }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }
    const student = await Student.findOne({ email }).select('+password');
    if (!student || !(await student.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    const token = signToken(student._id);
    res.json({
      success: true,
      token,
      user: { id: student._id, name: student.name, email: student.email, theme: student.theme, avatar: student.avatar }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get current user
router.get('/me', protect, async (req, res) => {
  res.json({ success: true, user: req.user });
});

// Update profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, bio, institution, studyGoal, theme, notificationsEnabled } = req.body;
    const student = await Student.findByIdAndUpdate(
      req.user._id,
      { name, bio, institution, studyGoal, theme, notificationsEnabled },
      { new: true, runValidators: true }
    );
    res.json({ success: true, user: student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Change password
router.put('/password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const student = await Student.findById(req.user._id).select('+password');
    if (!(await student.matchPassword(currentPassword))) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }
    student.password = newPassword;
    await student.save();
    res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Forgot password (mock - sends token)
router.post('/forgot-password', async (req, res) => {
  try {
    const student = await Student.findOne({ email: req.body.email });
    if (!student) {
      return res.status(404).json({ success: false, message: 'No account with that email' });
    }
    const resetToken = crypto.randomBytes(20).toString('hex');
    student.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    student.resetPasswordExpire = Date.now() + 10 * 60 * 1000;
    await student.save({ validateBeforeSave: false });
    res.json({ success: true, message: 'Reset token sent (check console in dev)', resetToken });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Reset password
router.put('/reset-password/:token', async (req, res) => {
  try {
    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const student = await Student.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() }
    });
    if (!student) {
      return res.status(400).json({ success: false, message: 'Invalid or expired token' });
    }
    student.password = req.body.password;
    student.resetPasswordToken = undefined;
    student.resetPasswordExpire = undefined;
    await student.save();
    const token = signToken(student._id);
    res.json({ success: true, token });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
