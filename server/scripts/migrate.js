const mongoose = require('mongoose');
const Program = require('../models/Program');
const User = require('../models/User');
const Course = require('../models/Course');
const Student = require('../models/Student');
const StudentGrade = require('../models/StudentGrade');
const StudentEnrollment = require('../models/StudentEnrollment');
const Curriculum = require('../models/Curriculum');
const CurriculumCourse = require('../models/CurriculumCourse');
const AiReport = require('../models/AiReport');
const CourseOffering = require('../models/CourseOffering');

const db = 'mongodb://genesisdiaz_db_user:xGaS1479ozJMGxSU@ac-laqtmte-shard-00-00.vig3uoh.mongodb.net:27017,ac-laqtmte-shard-00-01.vig3uoh.mongodb.net:27017,ac-laqtmte-shard-00-02.vig3uoh.mongodb.net:27017/?ssl=true&replicaSet=atlas-p5f9zs-shard-0&authSource=admin&appName=Cluster0';

async function migrate() {
  try {
    await mongoose.connect(db);
    console.log('MongoDB Connected');

    // Clear existing collections
    await Promise.all([
      Program.deleteMany({}),
      User.deleteMany({}),
      Course.deleteMany({}),
      Student.deleteMany({}),
      StudentGrade.deleteMany({}),
      StudentEnrollment.deleteMany({}),
      Curriculum.deleteMany({}),
      CurriculumCourse.deleteMany({}),
      AiReport.deleteMany({}),
      CourseOffering.deleteMany({})
    ]);

    // Migrate Programs
    await Program.insertMany([
      {
        code: 'BSIT',
        name: 'Bachelor of Science in Information Technology',
        description: '4-year degree program focusing on IT fundamentals and applications',
        total_units: 156
      },
      {
        code: 'BSEMC',
        name: 'Bachelor of Science in Entertainment and Multimedia Computing',
        description: '4-year degree program focusing on multimedia and entertainment technologies',
        total_units: 166
      }
    ]);
    console.log('✓ Programs migrated');

    // Migrate Users
    await User.insertMany([
      {
        _id: '107655',
        name: 'genesis diaz',
        email: 'genesis.diaz@jmc.edu.ph',
        password: 'password',
        role: 'student',
        program: 'BSIT',
        year_level: '1',
        student_type: 'regular',
        status: 'Active'
      },
      {
        _id: '112233',
        name: 'kenet yosores',
        email: 'kenetyosores3@gmail.com',
        password: 'password',
        role: 'student',
        program: 'BSIT',
        year_level: '1',
        student_type: 'regular',
        must_change_password: true,
        status: 'Active'
      },
      {
        _id: 'ADMIN001',
        name: 'Janette Claro',
        email: 'janette.claro@jmc.edu.ph',
        password: 'admin',
        role: 'admin',
        status: 'Active'
      },
      {
        _id: 'programhead_001',
        name: 'Jerwin Carreon',
        email: 'jerwin.carreon@jmc.edu.ph',
        password: 'programhead',
        role: 'instructor',
        status: 'Active'
      }
    ]);
    console.log('✓ Users migrated');

    // Migrate Courses
    const coursesData = [
      { code: 'GE 1', title: 'Understanding the Self', units: 3.0, course_type: 'GE' },
      { code: 'GE 2', title: 'Mathematics in the Modern World', units: 3.0, course_type: 'GE' },
      { code: 'GE 3', title: 'Purposive Communication', units: 3.0, course_type: 'GE' },
      { code: 'IT 101', title: 'Introduction to Computing', units: 3.0, course_type: 'IT' },
      { code: 'IT 102', title: 'Computer Programming 1', units: 3.0, course_type: 'IT' },
      { code: 'IT 103', title: 'Computer Programming 2', units: 3.0, course_type: 'IT', prerequisites: 'IT 102' },
      { code: 'CAP 101', title: 'Capstone Project & Research 1', units: 3.0, course_type: 'CAP' },
      { code: 'CAP 102', title: 'Capstone Project & Research 2', units: 3.0, course_type: 'CAP', prerequisites: 'CAP 101' }
    ];
    await Course.insertMany(coursesData);
    console.log('✓ Courses migrated');

    // Migrate Students
    await Student.insertMany([
      {
        _id: '107655',
        user_id: '107655',
        program_code: 'BSIT',
        student_type: 'regular',
        year_level: 1,
        enrollment_status: 'active',
        date_admitted: new Date('2026-04-03'),
        gpa: 0.00,
        total_units_earned: 0
      },
      {
        _id: '112233',
        user_id: '112233',
        program_code: 'BSIT',
        student_type: 'regular',
        year_level: 1,
        enrollment_status: 'active',
        date_admitted: new Date('2026-04-06'),
        gpa: 0.00,
        total_units_earned: 0
      }
    ]);
    console.log('✓ Students migrated');

    // Migrate Student Enrollments
    await StudentEnrollment.insertMany([
      { student_id: '112233', course_code: 'GE 1', term: '1st Year - 1st Semester', status: 'Enrolled' },
      { student_id: '112233', course_code: 'IT 102', term: '1st Year - 1st Semester', status: 'Enrolled' }
    ]);
    console.log('✓ Student Enrollments migrated');

    // Migrate Student Grades
    await StudentGrade.insertMany([
      {
        student_id: '107655',
        course_code: 'IT 301',
        term: '1st Year - 2nd Semester',
        final_grade: 90.00,
        grade_status: 'passed',
        remarks: 'Genesis, excellent work in IT 301, your 90% grade showcases exceptional skills and dedication.'
      },
      {
        student_id: '112233',
        course_code: 'GE 1',
        term: '1st Year - 1st Semester',
        final_grade: 90.00,
        grade_status: 'passed',
        remarks: 'Excellent work, Kenet, your 90% in GE 1 demonstrates outstanding academic achievement.'
      }
    ]);
    console.log('✓ Student Grades migrated');

    // Migrate Curriculum
    const curriculum = await Curriculum.create({
      program_code: 'BSIT',
      curriculum_name: 'BSIT Curriculum 2024',
      description: 'Current BSIT curriculum effective 2024',
      effective_date: new Date('2024-06-01'),
      is_active: true,
      total_units: 156
    });
    console.log('✓ Curriculum migrated');

    // Migrate Curriculum Courses
    await CurriculumCourse.insertMany([
      { curriculum_id: curriculum._id, course_code: 'IT 101', year_level: 1, semester: '1st' },
      { curriculum_id: curriculum._id, course_code: 'IT 102', year_level: 1, semester: '1st' },
      { curriculum_id: curriculum._id, course_code: 'IT 103', year_level: 1, semester: '2nd' },
      { curriculum_id: curriculum._id, course_code: 'CAP 101', year_level: 3, semester: 'Summer' }
    ]);
    console.log('✓ Curriculum Courses migrated');

    // Migrate AI Reports
    await AiReport.insertMany([
      {
        student_id: '107655',
        report_text: 'Genesis Diaz has consistently demonstrated academic excellence with a high pass rate.',
        metadata: { total_completed: 35, pass_rate: 100, confidence: 0.95 }
      }
    ]);
    console.log('✓ AI Reports migrated');

    console.log('\n✅ Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Migration Error:', error);
    process.exit(1);
  }
}

migrate();
