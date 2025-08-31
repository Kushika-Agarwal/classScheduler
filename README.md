# Class Scheduling System (MERN Stack)

A comprehensive class scheduling system that uses intelligent algorithms to generate conflict-free timetables for educational institutions.

## 🚀 Features

### Core Functionality
- **CRUD Operations**: Full management of Teachers, Classes, Subjects, and Assignments
- **Intelligent Scheduling**: Advanced backtracking algorithm with greedy heuristics
- **Conflict Detection**: Automatic detection and prevention of scheduling conflicts
- **Constraint Management**: Support for teacher availability, class limits, and preferences
- **Timetable Generation**: Automated creation of weekly schedules
- **Version Control**: Multiple timetable versions with conflict tracking

### Advanced Features
- **Teacher Management**: Availability, subject expertise, daily/weekly limits
- **Class Configuration**: Days per week, periods per day, break periods
- **Subject Categorization**: Core/Elective, difficulty levels, period preferences
- **Assignment System**: Class-Subject-Teacher relationships with weekly requirements
- **Real-time Validation**: Instant conflict detection during data entry

### Technical Features
- **Backtracking Algorithm**: DFS-based scheduling with conflict resolution
- **Greedy Heuristics**: Priority-based assignment ordering
- **Hash-based Lookups**: Efficient conflict checking using data structures
- **Graph Concepts**: Similar to graph coloring for teacher-class assignments
- **Responsive UI**: Modern React interface with Bootstrap styling

## 🏗️ Architecture

### Backend (Node.js + Express)
- **Models**: MongoDB schemas with validation and indexing
- **Routes**: RESTful API endpoints for all entities
- **Scheduler**: Core algorithm implementation in `utils/scheduler.js`
- **Database**: MongoDB with Mongoose ODM

### Frontend (React)
- **Components**: Modular React components for each entity
- **State Management**: React hooks for local state
- **Routing**: React Router for navigation
- **UI Framework**: React Bootstrap for responsive design

### Database Schema
```
Teachers: name, subjects[], availability, limits, preferences
Classes: name, daysPerWeek, periodsPerDay, constraints
Subjects: name, code, category, difficulty, period preferences
Assignments: class, subject, teacher, weeklyLectures, priority
Timetables: schedule, metadata, versioning
```

## 🛠️ Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd classScheduler
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Environment Configuration**
   ```bash
   # Copy and edit the environment file
   cp config.env .env
   # Update MongoDB URI and other settings
   ```

4. **Start the application**
   ```bash
   # Terminal 1: Start backend
   npm run dev
   
   # Terminal 2: Start frontend
   npm run client
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## 📖 Usage Guide

### 1. Initial Setup
1. **Add Subjects**: Create academic subjects with categories and difficulty levels
2. **Add Classes**: Define classes with scheduling parameters
3. **Add Teachers**: Create teacher profiles with availability and subject expertise
4. **Create Assignments**: Link classes, subjects, and teachers with weekly requirements

### 2. Generate Timetable
1. Navigate to Timetables section
2. Click "Generate Timetable"
3. Select class and provide timetable name
4. System automatically generates conflict-free schedule
5. Review generated timetable and metadata

### 3. Manage Data
- **Teachers**: Manage availability, subjects, and constraints
- **Classes**: Configure scheduling parameters and break periods
- **Subjects**: Organize by category and difficulty
- **Assignments**: Set priorities and weekly lecture requirements

## 🔧 API Endpoints

### Teachers
- `GET /api/teachers` - List all teachers
- `POST /api/teachers` - Create new teacher
- `GET /api/teachers/:id` - Get teacher details
- `PATCH /api/teachers/:id` - Update teacher
- `DELETE /api/teachers/:id` - Delete teacher

### Classes
- `GET /api/classes` - List all classes
- `POST /api/classes` - Create new class
- `GET /api/classes/:id` - Get class details
- `PATCH /api/classes/:id` - Update class
- `DELETE /api/classes/:id` - Delete class

### Subjects
- `GET /api/subjects` - List all subjects
- `POST /api/subjects` - Create new subject
- `GET /api/subjects/:id` - Get subject details
- `PATCH /api/subjects/:id` - Update subject
- `DELETE /api/subjects/:id` - Delete subject

### Assignments
- `GET /api/assignments` - List all assignments
- `POST /api/assignments` - Create new assignment
- `GET /api/assignments/:id` - Get assignment details
- `PATCH /api/assignments/:id` - Update assignment
- `DELETE /api/assignments/:id` - Delete assignment

### Timetables
- `GET /api/timetables` - List all timetables
- `POST /api/timetables/generate` - Generate new timetable
- `GET /api/timetables/:id` - Get timetable details
- `DELETE /api/timetables/:id` - Delete timetable

## 🧮 Algorithm Details

### Backtracking with Greedy Heuristics
1. **Initialization**: Create empty timetable grid
2. **Assignment Sorting**: Order by priority, weekly lectures, and difficulty
3. **Recursive Placement**: Try placing assignments in available slots
4. **Conflict Detection**: Check teacher availability, class constraints, consecutive limits
5. **Backtracking**: Remove assignment if conflicts found and try alternative slots
6. **Optimization**: Use greedy heuristics to reduce search space

### Conflict Detection
- **Teacher Conflicts**: Double-booking, availability, daily/weekly limits
- **Class Conflicts**: Multiple subjects in same period
- **Constraint Violations**: Consecutive subject limits, break periods
- **Assignment Requirements**: Weekly lecture count validation

## 🎯 DSA Concepts Implemented

1. **Backtracking/DFS**: Core scheduling algorithm
2. **Greedy Algorithms**: Priority-based assignment ordering
3. **Hash Maps/Sets**: Fast conflict checking
4. **Graph Theory**: Teacher-class assignment relationships
5. **Arrays/Matrices**: Timetable grid representation
6. **Tree Traversal**: Recursive scheduling exploration

## 🚀 Future Enhancements

- **Room Allocation**: Physical classroom assignment
- **Teacher Preferences**: Advanced preference scoring
- **Partial Locking**: Lock specific time slots
- **Fairness Algorithms**: Equitable period distribution
- **Export Features**: PDF/CSV timetable export
- **Mobile App**: React Native mobile application
- **Real-time Updates**: WebSocket integration
- **Analytics Dashboard**: Scheduling insights and reports

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the code comments

## 🎉 Acknowledgments

- Built with modern web technologies
- Inspired by educational scheduling challenges
- Implements advanced algorithmic concepts
- Designed for scalability and maintainability
