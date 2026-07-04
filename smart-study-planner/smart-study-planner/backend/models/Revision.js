const mongoose = require('mongoose');

const revisionSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject' },
  subjectName: String,
  topic: { type: String, required: true },
  unit: String,
  firstStudiedAt: { type: Date, default: Date.now },
  revisions: [{
    scheduledDate: Date,
    completedDate: Date,
    status: { type: String, enum: ['pending', 'completed', 'missed'], default: 'pending' },
    intervalDays: Number
  }],
  nextRevisionDate: Date,
  masteryLevel: { type: Number, default: 0, min: 0, max: 5 }
}, { timestamps: true });

// Schedule revisions at 1, 3, 7, 14, 30 days (spaced repetition)
revisionSchema.methods.scheduleRevisions = function() {
  const intervals = [1, 3, 7, 14, 30];
  this.revisions = intervals.map(days => {
    const date = new Date(this.firstStudiedAt);
    date.setDate(date.getDate() + days);
    return { scheduledDate: date, intervalDays: days, status: 'pending' };
  });
  this.nextRevisionDate = this.revisions[0]?.scheduledDate;
};

module.exports = mongoose.model('Revision', revisionSchema);
