import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const app = express();
const PORT = 3001;
const JWT_SECRET = 'skillance-secret-key-2024';

// Middleware
app.use(cors());
app.use(express.json());

// In-memory database (replace with real database in production)
const users = [
  {
    id: 1,
    email: 'student@skillance.com',
    password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
    name: 'John Student',
    role: 'student',
    enrolledCourses: [1, 2],
    completedLessons: ['1-1', '1-2', '2-1']
  },
  {
    id: 2,
    email: 'instructor@skillance.com',
    password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
    name: 'Jane Instructor',
    role: 'instructor',
    courses: [1, 2, 3]
  },
  {
    id: 3,
    email: 'admin@skillance.com',
    password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
    name: 'Admin User',
    role: 'admin',
    permissions: ['manage_users', 'manage_courses', 'view_analytics']
  }
];

const courses = [
  {
    id: 1,
    title: 'Complete React Development',
    description: 'Master React.js from basics to advanced concepts including hooks, context, and testing.',
    instructor: 'Jane Instructor',
    instructorId: 2,
    category: 'Web Development',
    price: 89.99,
    rating: 4.8,
    students: 1250,
    duration: '12 hours',
    level: 'Intermediate',
    image: 'https://images.pexels.com/photos/11035380/pexels-photo-11035380.jpeg?auto=compress&cs=tinysrgb&w=800',
    lessons: [
      { id: '1-1', title: 'Introduction to React', duration: '15:30', videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4' },
      { id: '1-2', title: 'Components and JSX', duration: '22:45', videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_2mb.mp4' },
      { id: '1-3', title: 'State and Props', duration: '18:20', videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4' },
      { id: '1-4', title: 'Handling Events', duration: '16:10', videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4' }
    ]
  },
  {
    id: 2,
    title: 'Python for Data Science',
    description: 'Learn Python programming with focus on data analysis, visualization, and machine learning basics.',
    instructor: 'Jane Instructor',
    instructorId: 2,
    category: 'Data Science',
    price: 109.99,
    rating: 4.9,
    students: 890,
    duration: '18 hours',
    level: 'Beginner',
    image: 'https://images.pexels.com/photos/1181671/pexels-photo-1181671.jpeg?auto=compress&cs=tinysrgb&w=800',
    lessons: [
      { id: '2-1', title: 'Python Basics', duration: '25:00', videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4' },
      { id: '2-2', title: 'Data Structures', duration: '30:15', videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_2mb.mp4' },
      { id: '2-3', title: 'NumPy and Pandas', duration: '35:40', videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4' }
    ]
  },
  {
    id: 3,
    title: 'UI/UX Design Fundamentals',
    description: 'Create beautiful and user-friendly interfaces with modern design principles and tools.',
    instructor: 'Jane Instructor',
    instructorId: 2,
    category: 'Design',
    price: 69.99,
    rating: 4.7,
    students: 675,
    duration: '8 hours',
    level: 'Beginner',
    image: 'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg?auto=compress&cs=tinysrgb&w=800',
    lessons: [
      { id: '3-1', title: 'Design Principles', duration: '20:00', videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4' },
      { id: '3-2', title: 'Color Theory', duration: '18:30', videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4' },
      { id: '3-3', title: 'Typography', duration: '22:15', videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4' }
    ]
  },
  {
    id: 4,
    title: 'Node.js Backend Development',
    description: 'Build scalable backend applications with Node.js, Express, and MongoDB.',
    instructor: 'Jane Instructor',
    instructorId: 2,
    category: 'Web Development',
    price: 94.99,
    rating: 4.6,
    students: 532,
    duration: '15 hours',
    level: 'Advanced',
    image: 'https://images.pexels.com/photos/1181677/pexels-photo-1181677.jpeg?auto=compress&cs=tinysrgb&w=800',
    lessons: [
      { id: '4-1', title: 'Node.js Fundamentals', duration: '28:45', videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4' },
      { id: '4-2', title: 'Express Framework', duration: '32:20', videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_2mb.mp4' }
    ]
  }
];

const studyMaterials = [
  {
    id: 1,
    title: 'React.js Complete Guide',
    type: 'pdf',
    category: 'Web Development',
    courseId: 1,
    url: 'https://example.com/react-guide.pdf',
    size: '2.5 MB',
    pages: 150,
    downloadCount: 1250
  },
  {
    id: 2,
    title: 'Python Data Structures Cheat Sheet',
    type: 'pdf',
    category: 'Data Science',
    courseId: 2,
    url: 'https://example.com/python-cheatsheet.pdf',
    size: '1.2 MB',
    pages: 25,
    downloadCount: 890
  },
  {
    id: 3,
    title: 'UI/UX Design Principles Handbook',
    type: 'pdf',
    category: 'Design',
    courseId: 3,
    url: 'https://example.com/design-handbook.pdf',
    size: '3.8 MB',
    pages: 200,
    downloadCount: 675
  }
];

const roadmaps = [
  {
    id: 1,
    title: 'Frontend Developer Roadmap',
    description: 'Complete path to becoming a frontend developer',
    category: 'Web Development',
    difficulty: 'Beginner to Advanced',
    estimatedTime: '6-12 months',
    steps: [
      { id: 1, title: 'HTML & CSS Basics', completed: true, courses: [1] },
      { id: 2, title: 'JavaScript Fundamentals', completed: true, courses: [1] },
      { id: 3, title: 'React.js', completed: false, courses: [1] },
      { id: 4, title: 'State Management', completed: false, courses: [] },
      { id: 5, title: 'Testing', completed: false, courses: [] }
    ]
  },
  {
    id: 2,
    title: 'Data Science Roadmap',
    description: 'Path to becoming a data scientist',
    category: 'Data Science',
    difficulty: 'Intermediate to Advanced',
    estimatedTime: '8-15 months',
    steps: [
      { id: 1, title: 'Python Programming', completed: false, courses: [2] },
      { id: 2, title: 'Statistics & Math', completed: false, courses: [] },
      { id: 3, title: 'Data Analysis', completed: false, courses: [2] },
      { id: 4, title: 'Machine Learning', completed: false, courses: [] },
      { id: 5, title: 'Deep Learning', completed: false, courses: [] }
    ]
  }
];

// Auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.sendStatus(401);
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Auth routes
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  
  const user = users.find(u => u.email === email);
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  const { password: _, ...userWithoutPassword } = user;
  res.json({ token, user: userWithoutPassword });
});

app.post('/api/auth/register', async (req, res) => {
  const { email, password, name, role = 'student' } = req.body;
  
  if (users.find(u => u.email === email)) {
    return res.status(400).json({ message: 'Email already exists' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = {
    id: users.length + 1,
    email,
    password: hashedPassword,
    name,
    role,
    enrolledCourses: [],
    completedLessons: []
  };

  users.push(newUser);

  const token = jwt.sign(
    { id: newUser.id, email: newUser.email, role: newUser.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  const { password: _, ...userWithoutPassword } = newUser;
  res.json({ token, user: userWithoutPassword });
});

// Course routes
app.get('/api/courses', (req, res) => {
  const { category, search, level } = req.query;
  let filteredCourses = courses;

  if (category && category !== 'All') {
    filteredCourses = filteredCourses.filter(course => course.category === category);
  }

  if (search) {
    filteredCourses = filteredCourses.filter(course =>
      course.title.toLowerCase().includes(search.toLowerCase()) ||
      course.description.toLowerCase().includes(search.toLowerCase())
    );
  }

  if (level && level !== 'All') {
    filteredCourses = filteredCourses.filter(course => course.level === level);
  }

  res.json(filteredCourses);
});

app.get('/api/courses/:id', (req, res) => {
  const course = courses.find(c => c.id === parseInt(req.params.id));
  if (!course) {
    return res.status(404).json({ message: 'Course not found' });
  }
  res.json(course);
});

app.post('/api/courses/:id/enroll', authenticateToken, (req, res) => {
  const courseId = parseInt(req.params.id);
  const user = users.find(u => u.id === req.user.id);
  
  if (!user.enrolledCourses.includes(courseId)) {
    user.enrolledCourses.push(courseId);
  }

  res.json({ message: 'Enrolled successfully' });
});

app.get('/api/user/profile', authenticateToken, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  const { password: _, ...userWithoutPassword } = user;
  
  const enrolledCoursesData = courses.filter(c => user.enrolledCourses.includes(c.id));
  
  res.json({
    ...userWithoutPassword,
    enrolledCoursesData
  });
});

app.post('/api/lessons/:lessonId/complete', authenticateToken, (req, res) => {
  const { lessonId } = req.params;
  const user = users.find(u => u.id === req.user.id);
  
  if (!user.completedLessons.includes(lessonId)) {
    user.completedLessons.push(lessonId);
  }

  res.json({ message: 'Lesson completed' });
});

// Admin routes
app.get('/api/admin/stats', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied' });
  }

  const stats = {
    totalUsers: users.length,
    totalCourses: courses.length,
    totalStudents: users.filter(u => u.role === 'student').length,
    totalInstructors: users.filter(u => u.role === 'instructor').length,
    totalEnrollments: users.reduce((acc, user) => acc + (user.enrolledCourses?.length || 0), 0),
    recentUsers: users.slice(-5).map(u => ({ id: u.id, name: u.name, email: u.email, role: u.role }))
  };

  res.json(stats);
});

app.get('/api/admin/users', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied' });
  }

  const usersData = users.map(u => {
    const { password, ...userWithoutPassword } = u;
    return userWithoutPassword;
  });

  res.json(usersData);
});

// Study Materials routes
app.get('/api/study-materials', (req, res) => {
  const { category, courseId } = req.query;
  let filteredMaterials = studyMaterials;

  if (category && category !== 'All') {
    filteredMaterials = filteredMaterials.filter(material => material.category === category);
  }

  if (courseId) {
    filteredMaterials = filteredMaterials.filter(material => material.courseId === parseInt(courseId));
  }

  res.json(filteredMaterials);
});

// Roadmaps routes
app.get('/api/roadmaps', (req, res) => {
  const { category } = req.query;
  let filteredRoadmaps = roadmaps;

  if (category && category !== 'All') {
    filteredRoadmaps = filteredRoadmaps.filter(roadmap => roadmap.category === category);
  }

  res.json(filteredRoadmaps);
});

app.get('/api/roadmaps/:id', (req, res) => {
  const roadmap = roadmaps.find(r => r.id === parseInt(req.params.id));
  if (!roadmap) {
    return res.status(404).json({ message: 'Roadmap not found' });
  }
  res.json(roadmap);
});

// AI Chat routes
app.post('/api/ai/chat', authenticateToken, async (req, res) => {
  const { message, provider } = req.body;
  
  // Simulate AI response (in production, integrate with actual APIs)
  const responses = {
    chatgpt: `ChatGPT: I understand you're asking about "${message}". Here's a comprehensive explanation with examples and best practices...`,
    gemini: `Gemini: Based on your question about "${message}", I can provide detailed insights and practical solutions...`
  };

  setTimeout(() => {
    res.json({
      response: responses[provider] || responses.chatgpt,
      provider,
      timestamp: new Date().toISOString()
    });
  }, 1000);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});