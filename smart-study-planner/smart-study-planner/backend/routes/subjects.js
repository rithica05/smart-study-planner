const express = require('express');
const router = express.Router();
const Subject = require('../models/Subject');
const { protect } = require('../middleware/auth');

router.use(protect);

// Get all subjects
router.get('/', async (req, res) => {
  try {
    const subjects = await Subject.find({ student: req.user._id }).sort('-createdAt');
    res.json({ success: true, data: subjects });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Create subject
router.post('/', async (req, res) => {
  try {
    const subject = await Subject.create({ ...req.body, student: req.user._id });
    res.status(201).json({ success: true, data: subject });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Update subject
router.put('/:id', async (req, res) => {
  try {
    const subject = await Subject.findOneAndUpdate(
      { _id: req.params.id, student: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!subject) return res.status(404).json({ success: false, message: 'Subject not found' });
    res.json({ success: true, data: subject });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Delete subject
router.delete('/:id', async (req, res) => {
  try {
    const subject = await Subject.findOneAndDelete({ _id: req.params.id, student: req.user._id });
    if (!subject) return res.status(404).json({ success: false, message: 'Subject not found' });
    res.json({ success: true, message: 'Subject deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Add unit to subject
router.post('/:id/units', async (req, res) => {
  try {
    const subject = await Subject.findOne({ _id: req.params.id, student: req.user._id });
    if (!subject) return res.status(404).json({ success: false, message: 'Subject not found' });
    subject.units.push(req.body);
    await subject.save();
    res.json({ success: true, data: subject });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Update topic completion
router.patch('/:subjectId/units/:unitId/topics/:topicId', async (req, res) => {
  try {
    const subject = await Subject.findOne({ _id: req.params.subjectId, student: req.user._id });
    if (!subject) return res.status(404).json({ success: false, message: 'Subject not found' });

    const unit = subject.units.id(req.params.unitId);
    if (!unit) return res.status(404).json({ success: false, message: 'Unit not found' });

    const topic = unit.topics.id(req.params.topicId);
    if (!topic) return res.status(404).json({ success: false, message: 'Topic not found' });

    Object.assign(topic, req.body);
    if (req.body.completed) topic.completedAt = new Date();

    subject.calculateProgress();
    await subject.save();
    res.json({ success: true, data: subject });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
