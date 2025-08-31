const mongoose = require('mongoose');
const Assignment = require('./models/Assignment');
const Class = require('./models/Class');
const Teacher = require('./models/Teacher');
const Subject = require('./models/Subject');
require('dotenv').config({ path: './config.env' });

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected successfully'))
.catch(err => console.error('MongoDB connection error:', err));

// Function to fetch assignments and format them for the scheduler
async function fetchAssignmentsForClass(classId) {
  try {
    // Find the class
    const classData = await Class.findById(classId);
    if (!classData) {
      console.error('Class not found');
      return null;
    }
    
    // Find all assignments for this class
    const assignments = await Assignment.find({ 
      classId: classId,
      isActive: true 
    })
    .populate('subject')
    .populate('teacher');
    
    console.log(`Found ${assignments.length} assignments for class ${classData.name}`);
    
    // Format assignments for the scheduler
    const formattedSubjects = assignments.map(assignment => ({
      _id: assignment.subject._id,
      name: assignment.subject.name,
      classId: assignment.classId,
      teacherId: assignment.teacher._id,
      periodsPerWeek: assignment.weeklyLectures,
      priority: assignment.priority
    }));
    
    // Get all teachers involved
    const teacherIds = [...new Set(assignments.map(a => a.teacher._id.toString()))];
    const teachers = await Teacher.find({ _id: { $in: teacherIds } });
    
    return {
      class: classData,
      subjects: formattedSubjects,
      teachers: teachers
    };
  } catch (error) {
    console.error('Error fetching assignments:', error);
    return null;
  }
}

// Function to generate and save a timetable
async function generateAndSaveTimetable(classId) {
  try {
    const data = await fetchAssignmentsForClass(classId);
    if (!data) {
      console.error('Failed to fetch assignment data');
      return;
    }
    
    console.log('Formatted subjects for scheduler:', data.subjects);
    
    // Now you can use this data to call your timetable generation endpoint
    // For example, using axios to make a POST request to your API
    // Or directly calling the generateTimetable function
    
    const generateTimetable = require('./utils/scheduler');
    
    const result = await generateTimetable({
      classes: [data.class],
      teachers: data.teachers,
      subjects: data.subjects,
      constraints: {
        teacherConstraints: data.teachers.map(t => ({
          teacherId: t._id,
          maxLecturesPerDay: t.maxLecturesPerDay || 4
        }))
      },
      classId: classId,
      periodsPerDay: data.class.periodsPerDay || 8,
      workingDays: data.class.daysPerWeek || 5
    });
    
    console.log('Timetable generation result:', result);
    
    if (result.success) {
      // Save the timetable to the database
      const Timetable = require('./models/Timetable');
      
      const timetable = new Timetable({
        name: `Timetable for ${data.class.name} - ${new Date().toLocaleDateString()}`,
        version: 1,
        class: classId,
        schedule: result.timetable,
        metadata: result.metadata,
        createdBy: 'Script',
      });
      
      const savedTimetable = await timetable.save();
      console.log('Timetable saved successfully:', savedTimetable._id);
    } else {
      console.error('Failed to generate timetable:', result.error);
    }
  } catch (error) {
    console.error('Error generating timetable:', error);
  } finally {
    mongoose.disconnect();
    console.log('MongoDB disconnected');
  }
}

// Get class ID from command line argument or use a default
const classId = process.argv[2] || '68aa23cd820f3ded7a800060'; // Replace with your class ID

// Run the function
generateAndSaveTimetable(classId);