const express = require('express');
const router = express.Router();
const Subject = require('../models/Subject');
const StudyPlan = require('../models/StudyPlan');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/overview', async (req, res) => {
  try {
    const subjects = await Subject.find({ student: req.user._id });

    let totalTopics = 0;
    let completedTopics = 0;
    const subjectProgress = [];

    subjects.forEach(subject => {
      let subjectTotal = 0;
      let subjectCompleted = 0;
      subject.units.forEach(unit => {
        unit.topics.forEach(topic => {
          totalTopics++;
          subjectTotal++;
          if (topic.completed) {
            completedTopics++;
            subjectCompleted++;
          }
        });
      });
      subjectProgress.push({
        id: subject._id,
        name: subject.name,
        color: subject.color,
        total: subjectTotal,
        completed: subjectCompleted,
        progress: subjectTotal > 0 ? Math.round((subjectCompleted / subjectTotal) * 100) : 0
      });
    });

    // Weekly study data
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weeklyPlans = await StudyPlan.find({
      student: req.user._id,
      date: { $gte: weekAgo }
    }).sort('date');

    const weeklyData = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const dayPlan = weeklyPlans.find(p => {
        const planDate = new Date(p.date);
        planDate.setHours(0, 0, 0, 0);
        return planDate.getTime() === date.getTime();
      });
      weeklyData.push({
        date: date.toLocaleDateString('en-US', { weekday: 'short' }),
        planned: dayPlan?.totalPlannedHours || 0,
        completed: Math.round((dayPlan?.totalCompletedHours || 0) * 10) / 10
      });
    }

    res.json({
      success: true,
      data: {
        totalTopics,
        completedTopics,
        remainingTopics: totalTopics - completedTopics,
        overallProgress: totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0,
        subjectProgress,
        weeklyData
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
