// topics.js
const express = require('express');
const router = express.Router();
const Subject = require('../models/Subject');
const { protect } = require('../middleware/auth');

router.use(protect);

// Get all topics with priority filter
router.get('/', async (req, res) => {
  try {
    const { priority, subject: subjectId } = req.query;
    const query = { student: req.user._id };
    if (subjectId) query._id = subjectId;

    const subjects = await Subject.find(query);
    const topics = [];

    subjects.forEach(subject => {
      subject.units.forEach(unit => {
        unit.topics.forEach(topic => {
          if (!priority || topic.priority === priority) {
            topics.push({
              id: topic._id,
              name: topic.name,
              unit: unit.name,
              unitId: unit._id,
              subjectId: subject._id,
              subjectName: subject.name,
              subjectColor: subject.color,
              priority: topic.priority,
              completed: topic.completed,
              estimatedHours: topic.estimatedHours,
              notes: topic.notes
            });
          }
        });
      });
    });

    res.json({ success: true, data: topics });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
