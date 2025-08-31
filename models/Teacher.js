const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  subjects: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: true
  }],
  availability: {
    days: [{
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      required: true
    }],
    periods: [{
      type: Number,
      min: 1,
      max: 10,
      required: true
    }]
  },
  maxLecturesPerDay: {
    type: Number,
    required: true,
    min: 1,
    max: 10
  },
  maxLecturesPerWeek: {
    type: Number,
    required: true,
    min: 1,
    max: 50
  },
  breakRequirement: {
    type: Number,
    default: 1,
    min: 0,
    max: 3
  },
  preferences: {
    preferredDays: [String],
    preferredPeriods: [Number],
    avoidDays: [String],
    avoidPeriods: [Number]
  }
}, {
  timestamps: true
});

// Index for efficient querying
teacherSchema.index({ name: 1 });
teacherSchema.index({ subjects: 1 });

module.exports = mongoose.model('Teacher', teacherSchema);
