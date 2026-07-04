const mongoose = require('mongoose');

const unitSchema = new mongoose.Schema({
  name: { type: String, required: true },
  topics: [{
    name: { type: String, required: true },
    priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
    completed: { type: Boolean, default: false },
    completedAt: Date,
    estimatedHours: { type: Number, default: 1 },
    notes: { type: String, default: '' }
  }],
  completed: { type: Boolean, default: false }
});

const subjectSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Subject name is required'],
    trim: true
  },
  code: { type: String, trim: true, default: '' },
  color: { type: String, default: '#6366f1' },
  icon: { type: String, default: '📚' },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  units: [unitSchema],
  examDate: Date,
  totalHours: { type: Number, default: 0 },
  studiedHours: { type: Number, default: 0 },
  progress: { type: Number, default: 0 }
}, { timestamps: true });

subjectSchema.methods.calculateProgress = function() {
  let total = 0;
  let completed = 0;
  this.units.forEach(unit => {
    unit.topics.forEach(topic => {
      total++;
      if (topic.completed) completed++;
    });
  });
  this.progress = total > 0 ? Math.round((completed / total) * 100) : 0;
  return this.progress;
};

module.exports = mongoose.model('Subject', subjectSchema);
