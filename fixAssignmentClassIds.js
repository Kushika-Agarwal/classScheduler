// Script to fix assignments with incorrect classId
// Usage: node fixAssignmentClassIds.js

const mongoose = require("mongoose");
const Assignment = require("./models/Assignment");
const Class = require("./models/Class");

const MONGO_URI = "mongodb://localhost:27017/classScheduler"; // Change if needed

async function fixAssignments() {
  await mongoose.connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  console.log("Connected to MongoDB");

  const classes = await Class.find();
  const classMap = {};
  classes.forEach((cls) => {
    classMap[cls.name] = cls._id;
  });

  const assignments = await Assignment.find();
  let updated = 0;

  for (const assignment of assignments) {
    // If classId is not an ObjectId or doesn't match any class, try to fix
    if (
      !assignment.classId ||
      !mongoose.Types.ObjectId.isValid(assignment.classId) ||
      !classes.find((cls) => cls._id.equals(assignment.classId))
    ) {
      // Try to match by class name (if assignment.class exists)
      let className = assignment.class || assignment.className;
      if (
        !className &&
        assignment.classId &&
        typeof assignment.classId === "string"
      ) {
        // Sometimes classId is actually the class name
        className = assignment.classId;
      }
      if (className && classMap[className]) {
        assignment.classId = classMap[className];
        await assignment.save();
        updated++;
        console.log(
          `Updated assignment ${assignment._id} to classId ${classMap[className]}`
        );
      }
    }
  }

  console.log(`Updated ${updated} assignments.`);
  await mongoose.disconnect();
}

fixAssignments().catch((err) => {
  console.error(err);
  process.exit(1);
});
