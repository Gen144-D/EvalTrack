# MongoDB Migration Guide

This guide explains how to migrate your EvalTrack data from SQL to MongoDB using Mongoose models.

## Project Structure

```
server/
├── models/
│   ├── Program.js
│   ├── User.js
│   ├── Course.js
│   ├── Student.js
│   ├── StudentGrade.js
│   ├── StudentEnrollment.js
│   ├── Curriculum.js
│   ├── CurriculumCourse.js
│   ├── AiReport.js
│   └── CourseOffering.js
├── routes/
│   ├── students.js
│   └── courses.js
├── scripts/
│   └── migrate.js
├── db.js
├── index.js
└── package.json
```

## Mongoose Models

All database schemas are defined as Mongoose models:

- **Program**: Degree programs (BSIT, BSEMC)
- **User**: System users (students, instructors, admins)
- **Course**: Course information and prerequisites
- **Student**: Student records linked to programs
- **StudentGrade**: Grade records with pass/fail status
- **StudentEnrollment**: Course enrollments per term
- **Curriculum**: Program curriculum definitions
- **CurriculumCourse**: Course assignments in curriculum
- **AiReport**: AI-generated evaluation reports
- **CourseOffering**: Course sections and schedules

## Running the Migration

```bash
npm run migrate
```

This will:
1. Clear existing collections
2. Insert sample data from your SQL schema
3. Create proper MongoDB indexes
4. Verify data consistency

## API Endpoints

Once the server is running, use these endpoints:

### Students
```
GET  /api/students              # Get all students
GET  /api/students/:id          # Get student by ID
GET  /api/students/:id/grades   # Get student's grades
POST /api/students              # Create new student
PUT  /api/students/:id          # Update student
```

### Courses
```
GET  /api/courses               # Get all courses
GET  /api/courses/:code         # Get course by code
POST /api/courses               # Create new course
```

## Starting the Server

```bash
npm run dev
```

The server will connect to MongoDB and start on port 5000.

## Data Relationships

MongoDB uses references (populate) instead of foreign keys:

```javascript
// Example: Get student with populated user and grades
const student = await Student.findById('107655')
  .populate('user_id', 'name email')
  .populate({
    path: 'studentGrades',
    populate: { path: 'course_code' }
  });
```

## Adding Sample Data

To add more data, modify `scripts/migrate.js`:

```javascript
await Student.insertMany([
  {
    _id: 'NEW_ID',
    user_id: 'NEW_USER_ID',
    program_code: 'BSIT',
    // ... more fields
  }
]);
```

Then run the migration again.

## Indexing

Models include automatic indexes for:
- student_id
- course_code  
- user_id
- program_code
- email (unique)
- course code (unique)

Performance is optimized for common queries.
