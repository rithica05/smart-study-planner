const express = require('express');
const router = express.Router();
const StudyPlan = require('../models/StudyPlan');
const Subject = require('../models/Subject');
const { protect } = require('../middleware/auth');

router.use(protect);

// Get plans for date range
router.get('/', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const query = { student: req.user._id };
    if (startDate && endDate) {
      query.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }
    const plans = await StudyPlan.find(query).sort('date');
    res.json({ success: true, data: plans });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get today's plan
router.get('/today', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    let plan = await StudyPlan.findOne({
      student: req.user._id,
      date: { $gte: today, $lt: tomorrow }
    });

    res.json({ success: true, data: plan });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Generate study plan
router.post('/generate', async (req, res) => {
  try {
    const { examDate, hoursPerDay, subjects: subjectConfigs } = req.body;

    const exam = new Date(examDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const daysUntilExam = Math.ceil((exam - today) / (1000 * 60 * 60 * 24));

    if (daysUntilExam < 1) {
      return res.status(400).json({ success: false, message: 'Exam date must be in the future' });
    }

    const plans = [];
    const difficultyWeight = { easy: 1, medium: 1.5, hard: 2 };

    // Get subjects from DB
    const subjectIds = subjectConfigs.map(s => s.subjectId);
    const subjects = await Subject.find({ _id: { $in: subjectIds }, student: req.user._id });

    // Build topic pool
    const topicPool = [];
    subjects.forEach(subject => {
      const config = subjectConfigs.find(s => s.subjectId === subject._id.toString());
      const weight = difficultyWeight[config?.difficulty || subject.difficulty] || 1.5;

      subject.units.forEach(unit => {
        unit.topics.forEach(topic => {
          if (!topic.completed) {
            for (let i = 0; i < Math.ceil(weight); i++) {
              topicPool.push({
                subject: subject._id,
                subjectName: subject.name,
                topic: topic.name,
                unit: unit.name,
                duration: Math.ceil(topic.estimatedHours * 60)
              });
            }
          }
        });
      });
    });

    // Shuffle and distribute topics across days
    topicPool.sort(() => Math.random() - 0.5);
    let topicIndex = 0;

    for (let day = 0; day < daysUntilExam; day++) {
      const date = new Date(today);
      date.setDate(today.getDate() + day);

      const sessions = [];
      let remainingMinutes = hoursPerDay * 60;

      while (remainingMinutes > 30 && topicIndex < topicPool.length) {
        const topic = topicPool[topicIndex];
        const sessionDuration = Math.min(topic.duration, remainingMinutes, 90);
        sessions.push({ ...topic, duration: sessionDuration });
        remainingMinutes -= sessionDuration;
        topicIndex++;
      }

      // Check if plan for this date already exists
      const existingPlan = await StudyPlan.findOne({
        student: req.user._id,
        date: { $gte: date, $lt: new Date(date.getTime() + 86400000) }
      });

      if (existingPlan) {
        existingPlan.sessions = sessions;
        existingPlan.totalPlannedHours = hoursPerDay;
        await existingPlan.save();
        plans.push(existingPlan);
      } else {
        const plan = await StudyPlan.create({
          student: req.user._id,
          date,
          sessions,
          totalPlannedHours: hoursPerDay
        });
        plans.push(plan);
      }

      if (topicIndex >= topicPool.length) {
        topicIndex = 0; // cycle through again for revision
        topicPool.sort(() => Math.random() - 0.5);
      }
    }

    res.json({ success: true, message: `Generated ${plans.length} day study plan`, data: plans.slice(0, 7) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Update session status
router.patch('/:planId/sessions/:sessionId', async (req, res) => {
  try {
    const plan = await StudyPlan.findOne({ _id: req.params.planId, student: req.user._id });
    if (!plan) return res.status(404).json({ success: false, message: 'Plan not found' });

    const session = plan.sessions.id(req.params.sessionId);
    if (!session) return res.status(404).json({ success: false, message: 'Session not found' });

    Object.assign(session, req.body);
    if (req.body.status === 'completed') {
      session.completedAt = new Date();
      plan.totalCompletedHours = plan.sessions
        .filter(s => s.status === 'completed')
        .reduce((acc, s) => acc + s.duration / 60, 0);
    }

    await plan.save();
    res.json({ success: true, data: plan });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
