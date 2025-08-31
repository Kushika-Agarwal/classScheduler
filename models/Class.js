const mongoose = require('mongoose');

const classSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    unique: true
  },
  daysPerWeek: {
    type: Number,
    required: true,
    min: 1,
    max: 7
  },
  periodsPerDay: {
    type: Number,
    required: true,
    min: 1,
    max: 10
  },
  breakPeriods: [{
    period: Number,
    duration: Number
  }],
  constraints: {
    maxConsecutiveSubjects: {
      type: Number,
      default: 2
    },
    preferredSubjectOrder: [String],
    avoidConsecutiveSubjects: [String]
  }
}, {
  timestamps: true
});

classSchema.index({ name: 1 });

module.exports = mongoose.model('Class', classSchema);
