const mongoose = require('mongoose');

const examSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject' },
  subjectName: { type: String, required: true },
  examDate: { type: Date, required: true },
  venue: { type: String, default: '' },
  duration: { type: Number, default: 3 }, // hours
  notes: { type: String, default: '' },
  color: { type: String, default: '#6366f1' }
}, { timestamps: true });

module.exports = mongoose.model('Exam', examSchema);
