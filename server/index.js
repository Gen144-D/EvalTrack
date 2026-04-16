const express = require('express');
const connectDB = require('./db.js');
const studentsRouter = require('./routes/students');
const coursesRouter = require('./routes/courses');
const usersRouter = require('./routes/users');
const authRouter = require('./routes/auth');
const programsRouter = require('./routes/programs');
const gradesRouter = require('./routes/grades');

const app = express();

// Middleware
app.use(express.json());

// CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Basic routes
app.get('/', (req, res) => {
  res.json({
    message: 'EvalTrack API is running',
    status: 'ok',
    version: '1.0.0'
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/students', studentsRouter);
app.use('/api/courses', coursesRouter);
app.use('/api/users', usersRouter);
app.use('/api/auth', authRouter);
app.use('/api/programs', programsRouter);
app.use('/api/grades', gradesRouter);

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

// 404
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
async function start() {
  try {
    await connectDB();

    const PORT = 5000;

    app.listen(PORT, () => {
      console.log(`\n🚀 Server is running on port ${PORT}`);
      console.log(`📍 MongoDB Connected successfully\n`);

      // Clean & beautiful endpoints table
      console.log('📋 Available API Endpoints:');
      console.table([
        { Method: 'POST', Path: '/api/auth/login', Description: 'Login' },
        { Method: 'POST', Path: '/api/auth/register', Description: 'Register' },

        { Method: 'GET', Path: '/api/students', Description: 'Get all students' },
        { Method: 'GET', Path: '/api/students/search/:query', Description: 'Search students' },
        { Method: 'GET', Path: '/api/students/:id', Description: 'Get student by ID' },
        { Method: 'GET', Path: '/api/students/:id/grades', Description: 'Get student grades' },
        { Method: 'POST', Path: '/api/students', Description: 'Create student' },
        { Method: 'PUT', Path: '/api/students/:id', Description: 'Update student' },

        { Method: 'GET', Path: '/api/courses', Description: 'Get all courses' },
        { Method: 'GET', Path: '/api/courses/:code', Description: 'Get course by code' },
        { Method: 'POST', Path: '/api/courses', Description: 'Create course' },
        { Method: 'PUT', Path: '/api/courses/:code', Description: 'Update course' },
        { Method: 'DELETE', Path: '/api/courses/:code', Description: 'Delete course' },

        { Method: 'GET', Path: '/api/users', Description: 'Get all users' },
        { Method: 'GET', Path: '/api/users/:id', Description: 'Get user by ID' },
        { Method: 'POST', Path: '/api/users', Description: 'Create user' },
        { Method: 'PUT', Path: '/api/users/:id', Description: 'Update user' },
        { Method: 'DELETE', Path: '/api/users/:id', Description: 'Delete user' },

        { Method: 'GET', Path: '/api/programs', Description: 'Get all programs' },
        { Method: 'GET', Path: '/api/programs/:code', Description: 'Get program by code' },
        { Method: 'POST', Path: '/api/programs', Description: 'Create program' },
        { Method: 'PUT', Path: '/api/programs/:code', Description: 'Update program' },

        { Method: 'GET', Path: '/api/grades', Description: 'Get all grades' },
        { Method: 'POST', Path: '/api/grades', Description: 'Save grade' },
        { Method: 'GET', Path: '/api/grades/student/:id', Description: 'Get student grades' },
        { Method: 'PUT', Path: '/api/grades/:id', Description: 'Update grade' },
      ]);

      console.log(`\n🏃‍♂️ port running: http://localhost:${PORT}`);
      console.log(`\n🔗 Quick Test: http://localhost:${PORT}/api/students`);
      console.log(`📄 Root: http://localhost:${PORT}/`);
      console.log(`❤️  Health: http://localhost:${PORT}/health\n`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

start();