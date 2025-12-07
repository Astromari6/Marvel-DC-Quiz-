// seed.js - Populate database with sample questions
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/quizapp';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected for seeding'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Question Schema
const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  choices: { type: [String], required: true },
  answer: { type: String, required: true },
  category: { type: String, default: 'General' },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' }
});

const Question = mongoose.model('Question', questionSchema);

// Sample Questions Data
const sampleQuestions = [
  // Programming Questions
  {
    question: "What does HTML stand for?",
    choices: [
      "Hyper Text Markup Language",
      "High Tech Modern Language",
      "Home Tool Markup Language",
      "Hyperlinks and Text Markup Language"
    ],
    answer: "Hyper Text Markup Language",
    category: "Programming",
    difficulty: "easy"
  },
  {
    question: "Which programming language is known as the 'language of the web'?",
    choices: ["Python", "JavaScript", "Java", "C++"],
    answer: "JavaScript",
    category: "Programming",
    difficulty: "easy"
  },
  {
    question: "What does CSS stand for?",
    choices: [
      "Cascading Style Sheets",
      "Computer Style Sheets",
      "Creative Style System",
      "Colorful Style Sheets"
    ],
    answer: "Cascading Style Sheets",
    category: "Programming",
    difficulty: "easy"
  },
  {
    question: "Which of the following is NOT a JavaScript framework?",
    choices: ["React", "Angular", "Vue", "Django"],
    answer: "Django",
    category: "Programming",
    difficulty: "medium"
  },
  {
    question: "What does API stand for?",
    choices: [
      "Application Programming Interface",
      "Advanced Programming Integration",
      "Application Process Integration",
      "Automated Programming Interface"
    ],
    answer: "Application Programming Interface",
    category: "Programming",
    difficulty: "medium"
  },

  // Mathematics Questions
  {
    question: "What is 15 × 8?",
    choices: ["110", "120", "130", "140"],
    answer: "120",
    category: "Mathematics",
    difficulty: "easy"
  },
  {
    question: "What is the square root of 144?",
    choices: ["10", "11", "12", "13"],
    answer: "12",
    category: "Mathematics",
    difficulty: "easy"
  },
  {
    question: "What is the value of π (pi) rounded to two decimal places?",
    choices: ["3.12", "3.14", "3.16", "3.18"],
    answer: "3.14",
    category: "Mathematics",
    difficulty: "easy"
  },
  {
    question: "If x + 5 = 12, what is the value of x?",
    choices: ["5", "6", "7", "8"],
    answer: "7",
    category: "Mathematics",
    difficulty: "medium"
  },
  {
    question: "What is 25% of 200?",
    choices: ["25", "50", "75", "100"],
    answer: "50",
    category: "Mathematics",
    difficulty: "medium"
  },

  // Science Questions
  {
    question: "What is the chemical symbol for water?",
    choices: ["H2O", "O2", "CO2", "H2O2"],
    answer: "H2O",
    category: "Science",
    difficulty: "easy"
  },
  {
    question: "How many planets are in our solar system?",
    choices: ["7", "8", "9", "10"],
    answer: "8",
    category: "Science",
    difficulty: "easy"
  },
  {
    question: "What is the largest organ in the human body?",
    choices: ["Heart", "Brain", "Liver", "Skin"],
    answer: "Skin",
    category: "Science",
    difficulty: "medium"
  },
  {
    question: "What gas do plants absorb from the atmosphere?",
    choices: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"],
    answer: "Carbon Dioxide",
    category: "Science",
    difficulty: "easy"
  },
  {
    question: "At what temperature does water boil at sea level (in Celsius)?",
    choices: ["90°C", "95°C", "100°C", "105°C"],
    answer: "100°C",
    category: "Science",
    difficulty: "medium"
  },

  // General Knowledge Questions
  {
    question: "What is the capital of France?",
    choices: ["London", "Berlin", "Paris", "Madrid"],
    answer: "Paris",
    category: "Geography",
    difficulty: "easy"
  },
  {
    question: "Which ocean is the largest?",
    choices: ["Atlantic", "Pacific", "Indian", "Arctic"],
    answer: "Pacific",
    category: "Geography",
    difficulty: "easy"
  },
  {
    question: "How many continents are there?",
    choices: ["5", "6", "7", "8"],
    answer: "7",
    category: "Geography",
    difficulty: "easy"
  },
  {
    question: "What is the longest river in the world?",
    choices: ["Amazon", "Nile", "Yangtze", "Mississippi"],
    answer: "Nile",
    category: "Geography",
    difficulty: "medium"
  },
  {
    question: "Which country has the largest population?",
    choices: ["India", "China", "United States", "Indonesia"],
    answer: "India",
    category: "Geography",
    difficulty: "medium"
  }
];

// Seed Function
async function seedDatabase() {
  try {
    // Clear existing questions
    await Question.deleteMany({});
    console.log('🗑️  Cleared existing questions');

    // Insert sample questions
    await Question.insertMany(sampleQuestions);
    console.log(`✅ Successfully added ${sampleQuestions.length} questions to the database`);

    // Display summary
    const categories = await Question.distinct('category');
    console.log('\n📊 Categories:', categories.join(', '));
    
    for (const category of categories) {
      const count = await Question.countDocuments({ category });
      console.log(`   - ${category}: ${count} questions`);
    }

    console.log('\n✨ Database seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run seeding
seedDatabase();