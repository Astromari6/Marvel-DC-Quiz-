// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/quizapp';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected successfully'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Question Schema & Model
const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true,
    trim: true
  },
  choices: {
    type: [String],
    required: true,
    validate: {
      validator: function(v) {
        return v.length >= 2;
      },
      message: 'Must have at least 2 choices'
    }
  },
  answer: {
    type: String,
    required: true
  },
  category: {
    type: String,
    default: 'General'
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Question = mongoose.model('Question', questionSchema);

// ============================================
// API ROUTES
// ============================================

// GET /api/questions - Fetch all quiz questions
app.get('/api/questions', async (req, res) => {
  try {
    const questions = await Question.find().select('-answer');
    
    if (questions.length === 0) {
      return res.status(404).json({ 
        message: 'No questions found. Please add questions to the database.' 
      });
    }

    // Shuffle questions for variety
    const shuffled = questions.sort(() => Math.random() - 0.5);
    
    res.json(shuffled);
  } catch (error) {
    console.error('Error fetching questions:', error);
    res.status(500).json({ 
      message: 'Error fetching questions', 
      error: error.message 
    });
  }
});

// POST /api/submit - Submit answers and calculate score
app.post('/api/submit', async (req, res) => {
  try {
    const { answers } = req.body;

    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({ 
        message: 'Invalid request. Answers array is required.' 
      });
    }

    let score = 0;
    const results = [];

    // Check each answer
    for (const answer of answers) {
      const question = await Question.findById(answer.questionId);
      
      if (!question) {
        continue;
      }

      const isCorrect = question.answer === answer.selectedAnswer;
      
      if (isCorrect) {
        score++;
      }

      results.push({
        questionId: question._id,
        question: question.question,
        selectedAnswer: answer.selectedAnswer,
        correctAnswer: question.answer,
        isCorrect
      });
    }

    res.json({
      score,
      total: answers.length,
      percentage: Math.round((score / answers.length) * 100),
      results
    });
  } catch (error) {
    console.error('Error submitting quiz:', error);
    res.status(500).json({ 
      message: 'Error submitting quiz', 
      error: error.message 
    });
  }
});

// POST /api/add-question - Add a new question (Admin feature)
app.post('/api/add-question', async (req, res) => {
  try {
    const { question, choices, answer, category, difficulty } = req.body;

    // Validation
    if (!question || !choices || !answer) {
      return res.status(400).json({ 
        message: 'Question, choices, and answer are required.' 
      });
    }

    if (!Array.isArray(choices) || choices.length < 2) {
      return res.status(400).json({ 
        message: 'At least 2 choices are required.' 
      });
    }

    if (!choices.includes(answer)) {
      return res.status(400).json({ 
        message: 'Answer must be one of the choices.' 
      });
    }

    const newQuestion = new Question({
      question,
      choices,
      answer,
      category,
      difficulty
    });

    await newQuestion.save();

    res.status(201).json({ 
      message: 'Question added successfully', 
      question: newQuestion 
    });
  } catch (error) {
    console.error('Error adding question:', error);
    res.status(500).json({ 
      message: 'Error adding question', 
      error: error.message 
    });
  }
});

// GET /api/questions/:id - Get a specific question (with answer for admin)
app.get('/api/questions/:id', async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    res.json(question);
  } catch (error) {
    console.error('Error fetching question:', error);
    res.status(500).json({ 
      message: 'Error fetching question', 
      error: error.message 
    });
  }
});

// PUT /api/questions/:id - Update a question
app.put('/api/questions/:id', async (req, res) => {
  try {
    const { question, choices, answer, category, difficulty } = req.body;

    const updatedQuestion = await Question.findByIdAndUpdate(
      req.params.id,
      { question, choices, answer, category, difficulty },
      { new: true, runValidators: true }
    );

    if (!updatedQuestion) {
      return res.status(404).json({ message: 'Question not found' });
    }

    res.json({ 
      message: 'Question updated successfully', 
      question: updatedQuestion 
    });
  } catch (error) {
    console.error('Error updating question:', error);
    res.status(500).json({ 
      message: 'Error updating question', 
      error: error.message 
    });
  }
});

// DELETE /api/questions/:id - Delete a question
app.delete('/api/questions/:id', async (req, res) => {
  try {
    const deletedQuestion = await Question.findByIdAndDelete(req.params.id);

    if (!deletedQuestion) {
      return res.status(404).json({ message: 'Question not found' });
    }

    res.json({ 
      message: 'Question deleted successfully', 
      question: deletedQuestion 
    });
  } catch (error) {
    console.error('Error deleting question:', error);
    res.status(500).json({ 
      message: 'Error deleting question', 
      error: error.message 
    });
  }
});

// GET /api/stats - Get quiz statistics
app.get('/api/stats', async (req, res) => {
  try {
    const totalQuestions = await Question.countDocuments();
    const categories = await Question.distinct('category');
    const difficulties = await Question.aggregate([
      { $group: { _id: '$difficulty', count: { $sum: 1 } } }
    ]);

    res.json({
      totalQuestions,
      categories,
      difficulties
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ 
      message: 'Error fetching statistics', 
      error: error.message 
    });
  }
});

// Root route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Quiz API Server',
    version: '1.0.0',
    endpoints: {
      'GET /api/questions': 'Fetch all questions',
      'POST /api/submit': 'Submit quiz answers',
      'POST /api/add-question': 'Add new question',
      'GET /api/questions/:id': 'Get specific question',
      'PUT /api/questions/:id': 'Update question',
      'DELETE /api/questions/:id': 'Delete question',
      'GET /api/stats': 'Get quiz statistics'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    message: 'Something went wrong!', 
    error: err.message 
  });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 API available at http://localhost:${PORT}`);
});