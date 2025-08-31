// const mongoose = require("mongoose");

// const timetableSchema = new mongoose.Schema(
//   {
//     name: {
//       type: String,
//       required: true,
//       trim: true,
//     },
//     version: {
//       type: Number,
//       default: 1,
//     },
//     // Use field name "class" for compatibility with routes, but allow alias "classId"
//     class: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Class",
//       required: true,
//       alias: "classId",
//     },
//     schedule: {
//       type: Map,
//       of: {
//         day: String,
//         period: Number,
//         subject: { type: mongoose.Schema.Types.ObjectId, ref: "Subject" },
//         teacher: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
//         assignment: {
//           type: mongoose.Schema.Types.ObjectId,
//           ref: "Assignment",
//         },
//       },
//     },
//     metadata: {
//       generatedAt: { type: Date, default: Date.now },
//       conflicts: [String],
//       warnings: [String],
//       generationTime: Number,
//       algorithm: String,
//     },
//     isActive: { type: Boolean, default: true },
//     createdBy: String,
//     notes: String,
//     // Optional UI-sent constraints bundle
//     teacherConstraints: [
//       {
//         teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
//         maxLecturesPerDay: Number,
//       },
//     ],
//   },
//   { timestamps: true }
// );

// // Indexes for efficient querying
// timetableSchema.index({ class: 1, version: 1 });
// timetableSchema.index({ isActive: 1 });

// module.exports = mongoose.model("Timetable", timetableSchema);

const mongoose = require("mongoose");

const timetableSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    version: {
      type: Number,
      default: 1,
    },

    // Class this timetable belongs to
    class: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Class",
      required: true,
      alias: "classId",
    },

    // Timetable schedule (day -> period -> details)
    schedule: {
      type: Map,
      of: [
        {
          period: { type: Number, required: true },
          subject: { type: mongoose.Schema.Types.ObjectId, ref: "Subject" },
          teacher: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
          assignment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Assignment",
          },
          // Substitution support
          substituteTeacher: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Teacher",
            default: null,
          },
          isSubstituteUsed: { type: Boolean, default: false },
        },
      ],
    },

    // Meta information about generation
    metadata: {
      generatedAt: { type: Date, default: Date.now },
      conflicts: [String],
      warnings: [String],
      generationTime: Number,
      algorithm: String,
    },

    // Constraints for teachers (limits)
    teacherConstraints: [
      {
        teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
        maxLecturesPerDay: Number,
        maxLecturesPerWeek: Number,
        unavailableDays: [String], // e.g., ["Monday", "Wednesday"]
      },
    ],

    isActive: { type: Boolean, default: true },
    createdBy: String,
    notes: String,
  },
  { timestamps: true }
);

// Indexes for faster lookups
timetableSchema.index({ class: 1, version: 1 });
timetableSchema.index({ isActive: 1 });

module.exports = mongoose.model("Timetable", timetableSchema);
