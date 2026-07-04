const mongoose = require('mongoose');

const studySessionSchema = new mongoose.Schema({
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject' },
  subjectName: String,
  topic: String,
  unit: String,
  duration: { type: Number, default: 60 }, // minutes
  status: { type: String, enum: ['pending', 'completed', 'skipped'], default: 'pending' },
  completedAt: Date,
  notes: { type: String, default: '' }
});

const studyPlanSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  date: { type: Date, required: true },
  sessions: [studySessionSchema],
  totalPlannedHours: { type: Number, default: 0 },
  totalCompletedHours: { type: Number, default: 0 },
  isRestDay: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('StudyPlan', studyPlanSchema);
