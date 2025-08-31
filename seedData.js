const mongoose = require('mongoose');
const Class = require('./models/Class');
const Teacher = require('./models/Teacher');
const Subject = require('./models/Subject');
const Assignment = require('./models/Assignment');
require('dotenv').config({ path: './config.env' });

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected successfully'))
.catch(err => console.error('MongoDB connection error:', err));

// Function to seed data
async function seedData() {
  try {
    // Find the class with ID 10A
    const classData = await Class.findOne({ name: '10A' });
    if (!classData) {
      console.error('Class 10A not found');
      return;
    }
    console.log('Found class:', classData);

    // Create subjects
    const subjects = [
      { name: 'Mathematics', code: 'MATH101', category: 'Core' },
      { name: 'Science', code: 'SCI101', category: 'Core' },
      { name: 'English', code: 'ENG101', category: 'Core' },
      { name: 'History', code: 'HIST101', category: 'Core' },
      { name: 'Geography', code: 'GEO101', category: 'Core' },
      { name: 'Computer Science', code: 'CS101', category: 'Core' },
    ];

    // Create teachers
    const teachers = [
      { 
        name: 'John Smith', 
        maxLecturesPerDay: 4,
        maxLecturesPerWeek: 20,
        availability: {
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          periods: [1, 2, 3, 4, 5, 6, 7, 8]
        }
      },
      { 
        name: 'Jane Doe', 
        maxLecturesPerDay: 4,
        maxLecturesPerWeek: 20,
        availability: {
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          periods: [1, 2, 3, 4, 5, 6, 7, 8]
        }
      },
      { 
        name: 'Robert Johnson', 
        maxLecturesPerDay: 4,
        maxLecturesPerWeek: 20,
        availability: {
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          periods: [1, 2, 3, 4, 5, 6, 7, 8]
        }
      },
      { 
        name: 'Emily Davis', 
        maxLecturesPerDay: 4,
        maxLecturesPerWeek: 20,
        availability: {
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          periods: [1, 2, 3, 4, 5, 6, 7, 8]
        }
      },
      { 
        name: 'Michael Wilson', 
        maxLecturesPerDay: 4,
        maxLecturesPerWeek: 20,
        availability: {
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          periods: [1, 2, 3, 4, 5, 6, 7, 8]
        }
      },
      { 
        name: 'Sarah Brown', 
        maxLecturesPerDay: 4,
        maxLecturesPerWeek: 20,
        availability: {
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          periods: [1, 2, 3, 4, 5, 6, 7, 8]
        }
      },
    ];

    // Save subjects
    const savedSubjects = [];
    for (const subject of subjects) {
      // Check if subject already exists
      const existingSubject = await Subject.findOne({ code: subject.code });
      if (existingSubject) {
        savedSubjects.push(existingSubject);
        console.log(`Subject ${subject.name} already exists`);
      } else {
        const newSubject = new Subject(subject);
        const savedSubject = await newSubject.save();
        savedSubjects.push(savedSubject);
        console.log(`Created subject: ${savedSubject.name}`);
      }
    }

    // Save teachers
    const savedTeachers = [];
    for (const teacher of teachers) {
      // Check if teacher already exists
      const existingTeacher = await Teacher.findOne({ name: teacher.name });
      if (existingTeacher) {
        savedTeachers.push(existingTeacher);
        console.log(`Teacher ${teacher.name} already exists`);
      } else {
        // Assign subjects to teacher
        const subjectIds = savedSubjects.slice(0, 3).map(s => s._id); // Each teacher can teach 3 subjects
        teacher.subjects = subjectIds;
        
        const newTeacher = new Teacher(teacher);
        const savedTeacher = await newTeacher.save();
        savedTeachers.push(savedTeacher);
        console.log(`Created teacher: ${savedTeacher.name}`);
      }
    }

    // Create assignments (linking subjects, teachers, and class)
    const assignments = [];
    for (let i = 0; i < savedSubjects.length; i++) {
      const subject = savedSubjects[i];
      const teacher = savedTeachers[i % savedTeachers.length]; // Cycle through teachers
      
      // Check if assignment already exists
      const existingAssignment = await Assignment.findOne({
        classId: classData._id,
        subject: subject._id,
        teacher: teacher._id
      });
      
      if (existingAssignment) {
        assignments.push(existingAssignment);
        console.log(`Assignment for ${subject.name} with ${teacher.name} already exists`);
      } else {
        const assignment = new Assignment({
          classId: classData._id,
          subject: subject._id,
          teacher: teacher._id,
          weeklyLectures: 5, // Each subject has 5 lectures per week
          priority: 'Medium',
          constraints: {
            preferredDays: [],
            preferredPeriods: [],
            avoidDays: [],
            avoidPeriods: [],
            consecutiveLimit: 2
          },
          isActive: true
        });
        
        const savedAssignment = await assignment.save();
        assignments.push(savedAssignment);
        console.log(`Created assignment: ${subject.name} with ${teacher.name}`);
      }
    }

    console.log('Data seeding completed successfully!');
    console.log(`Created ${savedSubjects.length} subjects, ${savedTeachers.length} teachers, and ${assignments.length} assignments`);
    
  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    mongoose.disconnect();
    console.log('MongoDB disconnected');
  }
}

// Run the seed function
seedData();