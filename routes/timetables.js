// const express = require("express");
// const router = express.Router();
// const mongoose = require("mongoose");
// const Timetable = require("../models/Timetable");
// const TimetableScheduler = require("../utils/scheduler");
// const PDFDocument = require("pdfkit");
// const createCsvWriter = require("csv-writer").createObjectCsvWriter;
// const fs = require("fs");
// const generateTimetable = require("../utils/scheduler");
// const Assignment = require("../models/Assignment");

// // Generate new timetable (POST with body)
// router.post("/generate", async (req, res) => {
//   try {
//     const { name, version, classes, teachers, subjects, constraints, classId } =
//       req.body;

//     if (!classId) {
//       return res
//         .status(400)
//         .json({ success: false, error: "Class ID is required" });
//     }

//     const assignments = await Assignment.find({ classId });
//     const result = await generateTimetable({
//       version,
//       classes,
//       teachers,
//       subjects,
//       constraints,
//       classId,
//       assignments,
//     });

//     if (!result.success) {
//       console.log(result);
//       return res.status(400).json({
//         success: false,
//         error: result.error || "Failed to generate timetable",
//         metadata: result.metadata,
//       });
//     }

//     const timetable = new Timetable({
//       name: name || `Timetable ${Date.now()}`,
//       version: version || 1,
//       class: classId,
//       schedule: result.timetable,
//       metadata: result.metadata,
//       createdBy: req.body.createdBy || "System",
//       teacherConstraints: constraints?.teacherConstraints || [],
//     });

//     const savedTimetable = await timetable.save();
//     const populatedTimetable = await Timetable.findById(savedTimetable._id)
//       .populate("class")
//       .populate("schedule.subject")
//       .populate("schedule.teacher");

//     res.status(201).json({
//       success: true,
//       message: "Timetable generated successfully",
//       timetable: populatedTimetable,
//       metadata: result.metadata,
//     });
//   } catch (error) {
//     console.error("❌ Error in /api/timetables/generate:", error);
//     res
//       .status(500)
//       .json({ success: false, error: error.message, stack: error.stack });
//   }
// });

// // ✅ Generate timetable via GET (query params)
// router.get("/generate", async (req, res) => {
//   try {
//     const { name, version } = req.query;
//     const classId = req.query.classId || req.query.class; // accept both keys
//     if (!classId) {
//       return res.status(400).json({ message: "Class ID is required" });
//     }

//     const scheduler = new TimetableScheduler();
//     const assignments = await Assignment.find({ classId });
//     const result = await scheduler.generateTimetable({
//       classId,
//       version,
//       assignments
//     });
//     if (!result.success) {
//       console.warn("Scheduler failed (GET):", result.error, result.metadata);
//       return res.status(400).json({
//         message: result.error || "Failed to generate timetable",
//         error: result.error,
//         metadata: result.metadata,
//       });
//     }

//     const timetable = new Timetable({
//       name: name || `Timetable ${Date.now()}`,
//       version: version || 1,
//       class: classId,
//       schedule: result.timetable,
//       metadata: result.metadata,
//       createdBy: "System",
//     });

//     const savedTimetable = await timetable.save();
//     const populatedTimetable = await Timetable.findById(savedTimetable._id)
//       .populate("class")
//       .populate("schedule.subject")
//       .populate("schedule.teacher");

//     res.status(201).json({
//       success: true,
//       message: "Timetable generated successfully",
//       timetable: populatedTimetable,
//       metadata: result.metadata,
//     });
//   } catch (error) {
//     console.error("Error in GET /api/timetables/generate:", error);
//     res.status(500).json({ message: error.message, stack: error.stack });
//   }
// });

// // Get all timetables
// router.get("/", async (req, res) => {
//   try {
//     const timetables = await Timetable.find()
//       .populate("class")
//       .sort({ createdAt: -1 });
//     res.json(timetables);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // Get timetables by class
// router.get("/class/:classId", async (req, res) => {
//   try {
//     const timetables = await Timetable.find({ class: req.params.classId })
//       .populate("class")
//       .sort({ version: -1 });
//     res.json(timetables);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // Get timetables by teacher
// router.get("/teacher/:teacherId", async (req, res) => {
//   try {
//     const timetables = await Timetable.find()
//       .populate("class")
//       .populate("schedule.subject")
//       .populate("schedule.teacher");

//     const teacherTimetables = timetables.filter((timetable) => {
//       for (const day in timetable.schedule) {
//         for (const period in timetable.schedule[day]) {
//           if (
//             timetable.schedule[day][period] &&
//             timetable.schedule[day][period].teacher === req.params.teacherId
//           ) {
//             return true;
//           }
//         }
//       }
//       return false;
//     });

//     res.json(teacherTimetables);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // ✅ Get single timetable (validate ObjectId)
// router.get("/:id", async (req, res) => {
//   try {
//     const { id } = req.params;

//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return res.status(400).json({ message: "Invalid timetable ID" });
//     }

//     const timetable = await Timetable.findById(id)
//       .populate("class")
//       .populate("schedule.subject")
//       .populate("schedule.teacher");

//     if (!timetable) {
//       return res.status(404).json({ message: "Timetable not found" });
//     }

//     res.json(timetable);
//   } catch (error) {
//     res.status(500).json({ message: error.message, stack: error.stack });
//   }
// });

// module.exports = router;

// routes/timetables.js (excerpt)
const express = require("express");
const router = express.Router();
const Timetable = require("../models/Timetable");
const { generateTimetables } = require("../utils/scheduler");

// POST /api/timetables/generate
router.post("/generate", async (req, res) => {
  try {
    const {
      name,
      version,
      classes,
      teachers,
      subjects,
      assignments, // optional
      constraints,
      classId, // optional; we can schedule multiple classes too
      workingDays, // optional override
      periodsPerDay, // optional override
      maxSolutions, // optional override
    } = req.body;

    if (!classes || !classes.length) {
      return res
        .status(400)
        .json({ success: false, error: "classes[] required" });
    }
    if (!subjects || !subjects.length) {
      return res
        .status(400)
        .json({ success: false, error: "subjects[] required" });
    }
    if (!teachers || !teachers.length) {
      return res
        .status(400)
        .json({ success: false, error: "teachers[] required" });
    }

    const result = generateTimetables({
      classes,
      teachers,
      subjects,
      assignments, // you can omit and rely on subjects.periodsPerWeek
      constraints,
      workingDays,
      periodsPerDay,
      maxSolutions,
    });

    if (!result.success) {
      return res.status(400).json(result);
    }

    // Save ONLY the best solution (index 0). You can save all if you want.
    const best = result.solutions[0];

    // If you want to save one per class (your schema uses `class` as ObjectId):
    const saved = [];
    for (const cls of classes) {
      const grid = best.schedule[String(cls._id)];
      if (!grid) continue;

      const timetableDoc = new Timetable({
        name: name || `Timetable ${cls.name} v${version || 1}`,
        version: version || 1,
        class: cls._id,
        schedule: grid, // Map-like object: day -> period -> {subjectId, teacherId}
        metadata: {
          generatedAt: new Date(),
          algorithm: result.metadata.algorithm,
          generationTime: undefined,
        },
        createdBy: req.user?.id || "System",
      });

      const savedDoc = await timetableDoc.save();
      saved.push(savedDoc);
    }

    res.status(201).json({
      success: true,
      message: "Generated timetables",
      options: result.solutions, // multiple options to preview in UI
      saved: saved.map((s) => ({ id: s._id, class: s.class, name: s.name })),
      metadata: result.metadata,
    });
  } catch (err) {
    console.error("Generate error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
