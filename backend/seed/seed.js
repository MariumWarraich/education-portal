// Run with: npm run seed
// Populates the database with a demo admin, a student, sample resources, and a quiz.
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Resource = require('../models/Resource');
const Quiz = require('../models/Quiz');
const Progress = require('../models/Progress');

const run = async () => {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Resource.deleteMany({}),
    Quiz.deleteMany({}),
    Progress.deleteMany({}),
  ]);

  const admin = await User.create({
    name: 'Admin Teacher',
    email: 'admin@example.com',
    password: 'admin123',
    role: 'admin',
  });

  const student = await User.create({
    name: 'Demo Student',
    email: 'student@example.com',
    password: 'student123',
    role: 'student',
  });

  await Progress.create({ user: student._id });
  await Progress.create({ user: admin._id });

  const resources = await Resource.insertMany([
    {
      title: 'Introduction to Algebra',
      description: 'A friendly walkthrough of variables, equations, and how to solve for x.',
      subject: 'Mathematics',
      level: 'beginner',
      type: 'article',
      content: 'Algebra is the branch of math that uses letters to represent unknown numbers...',
      createdBy: admin._id,
    },
    {
      title: 'Photosynthesis Explained',
      description: 'How plants convert sunlight into energy, step by step.',
      subject: 'Biology',
      level: 'beginner',
      type: 'article',
      content: 'Photosynthesis happens inside chloroplasts, using sunlight, water and CO2...',
      createdBy: admin._id,
    },
    {
      title: 'JavaScript Basics: Variables & Functions',
      description: 'Get comfortable with declaring variables and writing your first functions.',
      subject: 'Computer Science',
      level: 'beginner',
      type: 'article',
      content: 'In JavaScript, you can declare a variable using let, const, or var...',
      createdBy: admin._id,
    },
    {
      title: 'World War II: A Brief Overview',
      description: 'Key events, causes, and outcomes of WWII summarized for quick learning.',
      subject: 'History',
      level: 'intermediate',
      type: 'article',
      content: 'World War II began in 1939 and involved most of the world\'s nations...',
      createdBy: admin._id,
    },
  ]);

  await Quiz.create({
    title: 'Algebra Basics Quiz',
    subject: 'Mathematics',
    level: 'beginner',
    relatedResource: resources[0]._id,
    createdBy: admin._id,
    questions: [
      {
        questionText: 'What does the variable "x" usually represent in algebra?',
        options: ['A fixed constant', 'An unknown value', 'A type of equation', 'A geometric shape'],
        correctOptionIndex: 1,
      },
      {
        questionText: 'Solve for x: x + 5 = 12',
        options: ['5', '7', '12', '17'],
        correctOptionIndex: 1,
      },
      {
        questionText: 'What is the result of 3x when x = 4?',
        options: ['7', '12', '34', '43'],
        correctOptionIndex: 1,
      },
    ],
  });

  await Quiz.create({
    title: 'Photosynthesis Quiz',
    subject: 'Biology',
    level: 'beginner',
    relatedResource: resources[1]._id,
    createdBy: admin._id,
    questions: [
      {
        questionText: 'Where does photosynthesis mainly take place in a plant cell?',
        options: ['Nucleus', 'Mitochondria', 'Chloroplast', 'Cell wall'],
        correctOptionIndex: 2,
      },
      {
        questionText: 'Which gas do plants absorb for photosynthesis?',
        options: ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Hydrogen'],
        correctOptionIndex: 1,
      },
    ],
  });

  console.log('Seed complete:');
  console.log('  Admin login:   admin@example.com / admin123');
  console.log('  Student login: student@example.com / student123');

  await mongoose.connection.close();
  process.exit(0);
};

run().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
