const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema(
  {
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Class",
      required: true,
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Teacher",
      required: true,
    },
    weeklyLectures: {
      type: Number,
      required: true,
      min: 1,
      max: 20,
    },
    priority: {
      type: String,
      enum: ["High", "Medium", "Low"],
      default: "Medium",
    },
    constraints: {
      preferredDays: [String],
      preferredPeriods: [Number],
      avoidDays: [String],
      avoidPeriods: [Number],
      consecutiveLimit: {
        type: Number,
        default: 2,
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient querying
assignmentSchema.index(
  { classId: 1, subject: 1, teacher: 1 },
  { unique: true }
);
assignmentSchema.index({ teacher: 1 });
assignmentSchema.index({ classId: 1 });

module.exports = mongoose.model("Assignment", assignmentSchema);
