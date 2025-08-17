const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const courseRoutes = require('./routes/courses');
const studentRoutes = require('./routes/students');
const enrollmentRoutes = require('./routes/enrollments');

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(helmet());
app.use(morgan('combined'));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection with graceful handling
let isConnected = false;
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/course-management', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('Connected to MongoDB');
  isConnected = true;
})
.catch(err => {
  console.error('MongoDB connection error:', err);
  console.log('Running in demo mode with mock data');
  isConnected = false;
});

// Mock data for demo mode
const mockData = {
  courses: {
    total: 5,
    active: 3,
    completed: 2,
    upcoming: 0,
    overview: {
      totalCourses: 5,
      activeCourses: 3,
      completedCourses: 2,
      upcomingCourses: 0
    }
  },
  students: {
    total: 5,
    enrolled: 5,
    graduated: 0,
    new: 1,
    overview: {
      totalStudents: 5,
      enrolledStudents: 5,
      graduatedStudents: 0,
      newStudents: 1,
      avgGPA: 3.6
    },
    byMajor: [
      { major: 'Computer Science', count: 1 },
      { major: 'Mathematics', count: 1 },
      { major: 'Physics', count: 1 },
      { major: 'Chemistry', count: 1 },
      { major: 'Engineering', count: 1 }
    ]
  },
  enrollments: {
    total: 5,
    active: 3,
    completed: 1,
    pending: 1,
    overview: {
      totalEnrollments: 5,
      enrolledCount: 3,
      completedCount: 1,
      pendingCount: 1
    },
    bySemester: [
      { semester: 'Fall 2024', count: 3 },
      { semester: 'Spring 2024', count: 2 }
    ]
  },
  // Mock lists for individual pages
  coursesList: [
    { id: 1, code: 'CS101', title: 'Introduction to Computer Science', description: 'Fundamental concepts of computer science and programming', credits: 3, instructor: 'Dr. Smith', capacity: 30, enrolled: 25, semester: 'Fall', year: 2024, status: 'Active', isActive: true },
    { id: 2, code: 'MATH201', title: 'Calculus I', description: 'Differential and integral calculus', credits: 4, instructor: 'Dr. Johnson', capacity: 35, enrolled: 30, semester: 'Fall', year: 2024, status: 'Active', isActive: true },
    { id: 3, code: 'ENG101', title: 'English Composition', description: 'Academic writing and critical thinking', credits: 3, instructor: 'Prof. Davis', capacity: 25, enrolled: 20, semester: 'Fall', year: 2024, status: 'Active', isActive: true },
    { id: 4, code: 'PHYS101', title: 'Physics Fundamentals', description: 'Basic principles of physics and mechanics', credits: 4, instructor: 'Dr. Wilson', capacity: 30, enrolled: 30, semester: 'Spring', year: 2024, status: 'Completed', isActive: false },
    { id: 5, code: 'CHEM101', title: 'General Chemistry', description: 'Introduction to chemical principles and laboratory techniques', credits: 4, instructor: 'Dr. Brown', capacity: 28, enrolled: 28, semester: 'Spring', year: 2024, status: 'Completed', isActive: false }
  ],
  studentsList: [
    { id: 1, studentId: 'STU001', firstName: 'John', lastName: 'Doe', email: 'john.doe@university.edu', phone: '+1-555-0101', dateOfBirth: '2000-05-15', major: 'Computer Science', yearLevel: 'Junior', gpa: 3.8, totalCredits: 75, isActive: true, address: { street: '123 Main St', city: 'Anytown', state: 'CA', zipCode: '12345', country: 'USA' } },
    { id: 2, studentId: 'STU002', firstName: 'Jane', lastName: 'Smith', email: 'jane.smith@university.edu', phone: '+1-555-0102', dateOfBirth: '1999-08-22', major: 'Mathematics', yearLevel: 'Senior', gpa: 3.9, totalCredits: 90, isActive: true, address: { street: '456 Oak Ave', city: 'Somewhere', state: 'NY', zipCode: '67890', country: 'USA' } },
    { id: 3, studentId: 'STU003', firstName: 'Mike', lastName: 'Johnson', email: 'mike.johnson@university.edu', phone: '+1-555-0103', dateOfBirth: '2001-03-10', major: 'Physics', yearLevel: 'Sophomore', gpa: 3.5, totalCredits: 45, isActive: true, address: { street: '789 Pine Rd', city: 'Elsewhere', state: 'TX', zipCode: '11111', country: 'USA' } },
    { id: 4, studentId: 'STU004', firstName: 'Sarah', lastName: 'Williams', email: 'sarah.williams@university.edu', phone: '+1-555-0104', dateOfBirth: '2002-11-05', major: 'Chemistry', yearLevel: 'Freshman', gpa: 3.2, totalCredits: 15, isActive: true, address: { street: '321 Elm St', city: 'Nowhere', state: 'FL', zipCode: '22222', country: 'USA' } },
    { id: 5, studentId: 'STU005', firstName: 'David', lastName: 'Brown', email: 'david.brown@university.edu', phone: '+1-555-0105', dateOfBirth: '1998-12-18', major: 'Engineering', yearLevel: 'Graduate', gpa: 3.7, totalCredits: 120, isActive: true, address: { street: '654 Maple Dr', city: 'Anywhere', state: 'WA', zipCode: '33333', country: 'USA' } }
  ],
  enrollmentsList: [
    { 
      id: 1, 
      studentId: 'STU001', 
      studentName: 'John Doe',
      student: {
        firstName: 'John',
        lastName: 'Doe',
        studentId: 'STU001'
      },
      courseCode: 'CS101', 
      courseTitle: 'Introduction to Computer Science',
      course: {
        code: 'CS101',
        title: 'Introduction to Computer Science',
        credits: 3
      },
      semester: 'Fall', 
      year: 2024,
      status: 'Enrolled', 
      grade: 'A',
      attendance: 19,
      totalClasses: 20
    },
    { 
      id: 2, 
      studentId: 'STU002', 
      studentName: 'Jane Smith',
      student: {
        firstName: 'Jane',
        lastName: 'Smith',
        studentId: 'STU002'
      },
      courseCode: 'MATH201', 
      courseTitle: 'Calculus I',
      course: {
        code: 'MATH201',
        title: 'Calculus I',
        credits: 4
      },
      semester: 'Fall', 
      year: 2024,
      status: 'Enrolled', 
      grade: 'A-',
      attendance: 18,
      totalClasses: 20
    },
    { 
      id: 3, 
      studentId: 'STU003', 
      studentName: 'Mike Johnson',
      student: {
        firstName: 'Mike',
        lastName: 'Johnson',
        studentId: 'STU003'
      },
      courseCode: 'PHYS101', 
      courseTitle: 'Physics Fundamentals',
      course: {
        code: 'PHYS101',
        title: 'Physics Fundamentals',
        credits: 4
      },
      semester: 'Spring', 
      year: 2024,
      status: 'Completed', 
      grade: 'B+',
      attendance: 18,
      totalClasses: 20
    },
    { 
      id: 4, 
      studentId: 'STU004', 
      studentName: 'Sarah Williams',
      student: {
        firstName: 'Sarah',
        lastName: 'Williams',
        studentId: 'STU004'
      },
      courseCode: 'CHEM101', 
      courseTitle: 'General Chemistry',
      course: {
        code: 'CHEM101',
        title: 'General Chemistry',
        credits: 4
      },
      semester: 'Spring', 
      year: 2024,
      status: 'Completed', 
      grade: 'B',
      attendance: 17,
      totalClasses: 20
    },
    { 
      id: 5, 
      studentId: 'STU005', 
      studentName: 'David Brown',
      student: {
        firstName: 'David',
        lastName: 'Brown',
        studentId: 'STU005'
      },
      courseCode: 'ENG101', 
      courseTitle: 'English Composition',
      course: {
        code: 'ENG101',
        title: 'English Composition',
        credits: 3
      },
      semester: 'Fall', 
      year: 2024,
      status: 'Enrolled', 
      grade: 'A',
      attendance: 20,
      totalClasses: 20
    }
  ]
};

// Routes (only use if connected)
if (isConnected) {
  app.use('/api/courses', courseRoutes);
  app.use('/api/students', studentRoutes);
  app.use('/api/enrollments', enrollmentRoutes);
}

// Mock endpoints for demo mode
app.get('/api/courses/stats/overview', (req, res) => {
  if (isConnected) {
    // Use real routes if connected
    return courseRoutes(req, res, () => {});
  }
  res.json(mockData.courses);
});

app.get('/api/students/stats/overview', (req, res) => {
  if (isConnected) {
    // Use real routes if connected
    return studentRoutes(req, res, () => {});
  }
  res.json(mockData.students);
});

app.get('/api/enrollments/stats/overview', (req, res) => {
  if (isConnected) {
    // Use real routes if connected
    return enrollmentRoutes(req, res, () => {});
  }
  res.json(mockData.enrollments);
});

// Mock list endpoints for individual pages
app.get('/api/courses', (req, res) => {
  if (isConnected) {
    // Use real routes if connected
    return courseRoutes(req, res, () => {});
  }
  
  const { search, semester, year } = req.query;
  let filteredCourses = mockData.coursesList;
  
  // Apply search filter
  if (search && search.trim()) {
    filteredCourses = filteredCourses.filter(course =>
      course.title.toLowerCase().includes(search.toLowerCase()) ||
      course.code.toLowerCase().includes(search.toLowerCase()) ||
      course.instructor.toLowerCase().includes(search.toLowerCase())
    );
  }
  
  // Apply semester filter
  if (semester && semester.trim()) {
    filteredCourses = filteredCourses.filter(course => course.semester === semester);
  }
  
  // Apply year filter
  if (year && year.trim()) {
    filteredCourses = filteredCourses.filter(course => course.year.toString() === year);
  }
  
  res.json({
    courses: filteredCourses,
    total: filteredCourses.length,
    page: 1,
    limit: 10
  });
});

app.get('/api/students', (req, res) => {
  if (isConnected) {
    // Use real routes if connected
    return studentRoutes(req, res, () => {});
  }
  
  const { search, major, yearLevel } = req.query;
  let filteredStudents = mockData.studentsList;
  
  // Apply search filter
  if (search && search.trim()) {
    filteredStudents = filteredStudents.filter(student =>
      student.firstName.toLowerCase().includes(search.toLowerCase()) ||
      student.lastName.toLowerCase().includes(search.toLowerCase()) ||
      student.studentId.toLowerCase().includes(search.toLowerCase()) ||
      student.email.toLowerCase().includes(search.toLowerCase())
    );
  }
  
  // Apply major filter
  if (major && major.trim()) {
    filteredStudents = filteredStudents.filter(student => student.major === major);
  }
  
  // Apply year level filter
  if (yearLevel && yearLevel.trim()) {
    filteredStudents = filteredStudents.filter(student => student.yearLevel === yearLevel);
  }
  
  res.json({
    students: filteredStudents,
    total: filteredStudents.length,
    page: 1,
    limit: 10
  });
});

app.get('/api/enrollments', (req, res) => {
  if (isConnected) {
    // Use real routes if connected
    return enrollmentRoutes(req, res, () => {});
  }
  
  const { search, status, semester, year } = req.query;
  let filteredEnrollments = mockData.enrollmentsList;
  
  // Apply search filter
  if (search && search.trim()) {
    filteredEnrollments = filteredEnrollments.filter(enrollment =>
      enrollment.studentName.toLowerCase().includes(search.toLowerCase()) ||
      enrollment.courseTitle.toLowerCase().includes(search.toLowerCase()) ||
      enrollment.studentId.toLowerCase().includes(search.toLowerCase()) ||
      enrollment.courseCode.toLowerCase().includes(search.toLowerCase())
    );
  }
  
  // Apply status filter
  if (status && status.trim()) {
    filteredEnrollments = filteredEnrollments.filter(enrollment => enrollment.status === status);
  }
  
  // Apply semester filter
  if (semester && semester.trim()) {
    filteredEnrollments = filteredEnrollments.filter(enrollment => enrollment.semester === semester);
  }
  
  // Apply year filter
  if (year && year.trim()) {
    filteredEnrollments = filteredEnrollments.filter(enrollment => enrollment.year.toString() === year);
  }
  
  res.json({
    enrollments: filteredEnrollments,
    total: filteredEnrollments.length,
    page: 1,
    limit: 10
  });
});

// Individual item endpoints
app.get('/api/courses/:id', (req, res) => {
  if (isConnected) {
    // Use real routes if connected
    return courseRoutes(req, res, () => {});
  }
  
  const courseId = parseInt(req.params.id);
  const course = mockData.coursesList.find(c => c.id === courseId);
  
  if (!course) {
    return res.status(404).json({ error: 'Course not found' });
  }
  
  res.json(course);
});

app.get('/api/students/:id', (req, res) => {
  if (isConnected) {
    // Use real routes if connected
    return studentRoutes(req, res, () => {});
  }
  
  const studentId = parseInt(req.params.id);
  const student = mockData.studentsList.find(s => s.id === studentId);
  
  if (!student) {
    return res.status(404).json({ error: 'Student not found' });
  }
  
  res.json(student);
});

app.get('/api/enrollments/:id', (req, res) => {
  if (isConnected) {
    // Use real routes if connected
    return enrollmentRoutes(req, res, () => {});
  }
  
  const enrollmentId = parseInt(req.params.id);
  const enrollment = mockData.enrollmentsList.find(e => e.id === enrollmentId);
  
  if (!enrollment) {
    return res.status(404).json({ error: 'Enrollment not found' });
  }
  
  res.json(enrollment);
});

// POST endpoints for creating new items
app.post('/api/courses', (req, res) => {
  if (isConnected) {
    // Use real routes if connected
    return courseRoutes(req, res, () => {});
  }
  
  const newCourse = {
    id: mockData.coursesList.length + 1,
    ...req.body,
    status: 'Active'
  };
  
  mockData.coursesList.push(newCourse);
  res.status(201).json(newCourse);
});

app.post('/api/students', (req, res) => {
  if (isConnected) {
    // Use real routes if connected
    return studentRoutes(req, res, () => {});
  }
  
  const newStudent = {
    id: mockData.studentsList.length + 1,
    studentId: `STU${String(mockData.studentsList.length + 1).padStart(3, '0')}`,
    ...req.body,
    isActive: true
  };
  
  mockData.studentsList.push(newStudent);
  res.status(201).json(newStudent);
});

app.post('/api/enrollments', (req, res) => {
  if (isConnected) {
    // Use real routes if connected
    return enrollmentRoutes(req, res, () => {});
  }
  
  const newEnrollment = {
    id: mockData.enrollmentsList.length + 1,
    ...req.body,
    status: 'Enrolled'
  };
  
  mockData.enrollmentsList.push(newEnrollment);
  res.status(201).json(newEnrollment);
});

// PUT endpoints for updating items
app.put('/api/courses/:id', (req, res) => {
  if (isConnected) {
    // Use real routes if connected
    return courseRoutes(req, res, () => {});
  }
  
  const courseId = parseInt(req.params.id);
  const courseIndex = mockData.coursesList.findIndex(c => c.id === courseId);
  
  if (courseIndex === -1) {
    return res.status(404).json({ error: 'Course not found' });
  }
  
  mockData.coursesList[courseIndex] = { ...mockData.coursesList[courseIndex], ...req.body };
  res.json(mockData.coursesList[courseIndex]);
});

app.put('/api/students/:id', (req, res) => {
  if (isConnected) {
    // Use real routes if connected
    return studentRoutes(req, res, () => {});
  }
  
  const studentId = parseInt(req.params.id);
  const studentIndex = mockData.studentsList.findIndex(s => s.id === studentId);
  
  if (studentIndex === -1) {
    return res.status(404).json({ error: 'Student not found' });
  }
  
  mockData.studentsList[studentIndex] = { ...mockData.studentsList[studentIndex], ...req.body };
  res.json(mockData.studentsList[studentIndex]);
});

app.put('/api/enrollments/:id', (req, res) => {
  if (isConnected) {
    // Use real routes if connected
    return enrollmentRoutes(req, res, () => {});
  }
  
  const enrollmentId = parseInt(req.params.id);
  const enrollmentIndex = mockData.enrollmentsList.findIndex(e => e.id === enrollmentId);
  
  if (enrollmentIndex === -1) {
    return res.status(404).json({ error: 'Enrollment not found' });
  }
  
  const updatedEnrollment = { ...mockData.enrollmentsList[enrollmentIndex], ...req.body };
  
  // Update related fields if student or course changed
  if (req.body.student) {
    const student = mockData.studentsList.find(s => s.studentId === req.body.student);
    if (student) {
      updatedEnrollment.studentId = student.studentId;
      updatedEnrollment.studentName = `${student.firstName} ${student.lastName}`;
      updatedEnrollment.student = {
        firstName: student.firstName,
        lastName: student.lastName,
        studentId: student.studentId
      };
    }
  }
  
  if (req.body.course) {
    const course = mockData.coursesList.find(c => c.code === req.body.course);
    if (course) {
      updatedEnrollment.courseCode = course.code;
      updatedEnrollment.courseTitle = course.title;
      updatedEnrollment.course = {
        code: course.code,
        title: course.title,
        credits: course.credits
      };
    }
  }
  
  mockData.enrollmentsList[enrollmentIndex] = updatedEnrollment;
  res.json(mockData.enrollmentsList[enrollmentIndex]);
});

// DELETE endpoints
app.delete('/api/courses/:id', (req, res) => {
  if (isConnected) {
    // Use real routes if connected
    return courseRoutes(req, res, () => {});
  }
  
  const courseId = parseInt(req.params.id);
  const courseIndex = mockData.coursesList.findIndex(c => c.id === courseId);
  
  if (courseIndex === -1) {
    return res.status(404).json({ error: 'Course not found' });
  }
  
  mockData.coursesList.splice(courseIndex, 1);
  res.json({ message: 'Course deleted successfully' });
});

app.delete('/api/students/:id', (req, res) => {
  if (isConnected) {
    // Use real routes if connected
    return studentRoutes(req, res, () => {});
  }
  
  const studentId = parseInt(req.params.id);
  const studentIndex = mockData.studentsList.findIndex(s => s.id === studentId);
  
  if (studentIndex === -1) {
    return res.status(404).json({ error: 'Student not found' });
  }
  
  mockData.studentsList.splice(studentIndex, 1);
  res.json({ message: 'Student deleted successfully' });
});

app.delete('/api/enrollments/:id', (req, res) => {
  if (isConnected) {
    // Use real routes if connected
    return enrollmentRoutes(req, res, () => {});
  }
  
  const enrollmentId = parseInt(req.params.id);
  const enrollmentIndex = mockData.enrollmentsList.findIndex(e => e.id === enrollmentId);
  
  if (enrollmentIndex === -1) {
    return res.status(404).json({ error: 'Enrollment not found' });
  }
  
  mockData.enrollmentsList.splice(enrollmentIndex, 1);
  res.json({ message: 'Enrollment deleted successfully' });
});

// Additional utility endpoints
app.get('/api/courses/search', (req, res) => {
  if (isConnected) {
    // Use real routes if connected
    return courseRoutes(req, res, () => {});
  }
  
  const { q } = req.query;
  let filteredCourses = mockData.coursesList;
  
  if (q) {
    filteredCourses = mockData.coursesList.filter(course => 
      course.title.toLowerCase().includes(q.toLowerCase()) ||
      course.code.toLowerCase().includes(q.toLowerCase())
    );
  }
  
  res.json({
    courses: filteredCourses,
    total: filteredCourses.length
  });
});

app.get('/api/students/search', (req, res) => {
  if (isConnected) {
    // Use real routes if connected
    return studentRoutes(req, res, () => {});
  }
  
  const { q } = req.query;
  let filteredStudents = mockData.studentsList;
  
  if (q) {
    filteredStudents = mockData.studentsList.filter(student => 
      student.firstName.toLowerCase().includes(q.toLowerCase()) ||
      student.lastName.toLowerCase().includes(q.toLowerCase()) ||
      student.studentId.toLowerCase().includes(q.toLowerCase())
    );
  }
  
  res.json({
    students: filteredStudents,
    total: filteredStudents.length
  });
});

app.get('/api/enrollments/search', (req, res) => {
  if (isConnected) {
    // Use real routes if connected
    return enrollmentRoutes(req, res, () => {});
  }
  
  const { q } = req.query;
  let filteredEnrollments = mockData.enrollmentsList;
  
  if (q) {
    filteredEnrollments = mockData.enrollmentsList.filter(enrollment => 
      enrollment.studentName.toLowerCase().includes(q.toLowerCase()) ||
      enrollment.courseTitle.toLowerCase().includes(q.toLowerCase()) ||
      enrollment.courseCode.toLowerCase().includes(q.toLowerCase())
    );
  }
  
  res.json({
    enrollments: filteredEnrollments,
    total: filteredEnrollments.length
  });
});

// Bulk operations
app.post('/api/courses/bulk', (req, res) => {
  if (isConnected) {
    // Use real routes if connected
    return courseRoutes(req, res, () => {});
  }
  
  const { courses } = req.body;
  const newCourses = courses.map((course, index) => ({
    id: mockData.coursesList.length + index + 1,
    ...course,
    status: 'Active'
  }));
  
  mockData.coursesList.push(...newCourses);
  res.status(201).json({ message: `${newCourses.length} courses added successfully` });
});

app.post('/api/students/bulk', (req, res) => {
  if (isConnected) {
    // Use real routes if connected
    return studentRoutes(req, res, () => {});
  }
  
  const { students } = req.body;
  const newStudents = students.map((student, index) => ({
    id: mockData.studentsList.length + index + 1,
    studentId: `STU${String(mockData.studentsList.length + index + 1).padStart(3, '0')}`,
    ...student,
    isActive: true
  }));
  
  mockData.studentsList.push(...newStudents);
  res.status(201).json({ message: `${newStudents.length} students added successfully` });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Course Management API is running',
    database: isConnected ? 'MongoDB Connected' : 'Demo Mode (No Database)',
    mode: isConnected ? 'production' : 'demo'
  });
});

// Manifest.json endpoint for frontend
app.get('/manifest.json', (req, res) => {
  res.json({
    "short_name": "Course Management",
    "name": "Course Management System",
    "icons": [
      {
        "src": "favicon.ico",
        "sizes": "64x64 32x32 24x24 16x16",
        "type": "image/x-icon"
      }
    ],
    "start_url": ".",
    "display": "standalone",
    "theme_color": "#000000",
    "background_color": "#ffffff"
  });
});

// Favicon endpoint
app.get('/favicon.ico', (req, res) => {
  res.status(204).end(); // No content
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Recent Activity endpoint
app.get('/api/activity', (req, res) => {
  if (isConnected) {
    // In a real app, this would query the database for recent activities
    return res.json({ activities: [] });
  }
  
  // Mock recent activities based on actual data
  const activities = [
    {
      id: 1,
      type: 'enrollment',
      message: `Student ${mockData.enrollmentsList[0]?.studentName || 'John Doe'} enrolled in ${mockData.enrollmentsList[0]?.courseTitle || 'CS101'}`,
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
      color: 'blue'
    },
    {
      id: 2,
      type: 'course',
      message: `Course "${mockData.coursesList[0]?.title || 'Introduction to Computer Science'}" is now active`,
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
      color: 'green'
    },
    {
      id: 3,
      type: 'student',
      message: `New student ${mockData.studentsList[0]?.firstName || 'John'} ${mockData.studentsList[0]?.lastName || 'Doe'} registered`,
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
      color: 'purple'
    }
  ];
  
  res.json({ activities });
});

// Admin Authentication endpoint
app.post('/api/auth/login', (req, res) => {
  if (isConnected) {
    // In a real app, this would query the database for user authentication
    return res.json({ error: 'Database authentication not implemented in demo mode' });
  }
  
  const { username, password } = req.body;
  
  // Demo admin credentials (in production, use proper authentication)
  const adminCredentials = {
    username: 'admin',
    password: 'admin123'
  };
  
  if (username === adminCredentials.username && password === adminCredentials.password) {
    res.json({
      success: true,
      message: 'Login successful',
      user: {
        id: 1,
        username: 'admin',
        name: 'System Administrator',
        role: 'admin'
      },
      token: 'demo-token-' + Date.now() // In production, use JWT tokens
    });
  } else {
    res.status(401).json({
      success: false,
      message: 'Invalid username or password'
    });
  }
});

// Logout endpoint
app.post('/api/auth/logout', (req, res) => {
  res.json({
    success: true,
    message: 'Logout successful'
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Mode: ${isConnected ? 'Production' : 'Demo'}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
}); 