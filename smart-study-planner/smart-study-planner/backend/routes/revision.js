// revision.js
const express = require('express');
const router = express.Router();
const Revision = require('../models/Revision');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const revisions = await Revision.find({ student: req.user._id }).sort('nextRevisionDate');
    res.json({ success: true, data: revisions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/due', async (req, res) => {
  try {
    const now = new Date();
    const revisions = await Revision.find({
      student: req.user._id,
      nextRevisionDate: { $lte: now },
      'revisions.status': 'pending'
    });
    res.json({ success: true, data: revisions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const revision = new Revision({ ...req.body, student: req.user._id });
    revision.scheduleRevisions();
    await revision.save();
    res.status(201).json({ success: true, data: revision });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/:id/complete', async (req, res) => {
  try {
    const revision = await Revision.findOne({ _id: req.params.id, student: req.user._id });
    if (!revision) return res.status(404).json({ success: false, message: 'Revision not found' });

    const pendingRevision = revision.revisions.find(r => r.status === 'pending');
    if (pendingRevision) {
      pendingRevision.status = 'completed';
      pendingRevision.completedDate = new Date();
    }

    const nextPending = revision.revisions.find(r => r.status === 'pending');
    revision.nextRevisionDate = nextPending?.scheduledDate || null;
    revision.masteryLevel = Math.min(5, revision.masteryLevel + 1);

    await revision.save();
    res.json({ success: true, data: revision });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
