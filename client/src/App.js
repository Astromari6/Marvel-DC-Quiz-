import React, { useState, useEffect } from 'react';
import { XCircle, Trophy, Zap, Timer, ArrowRight, RotateCcw, Home } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

// HomeScreen Component
const HomeScreen = ({ onStartQuiz, loading }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-red-600 via-blue-700 to-purple-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center">
        <div className="mb-6">
          <div className="flex justify-center gap-4 mb-4">
            <Zap className="w-16 h-16 text-red-600" />
            <Trophy className="w-16 h-16 text-blue-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Marvel & DC Quiz
          </h1>
          <p className="text-gray-600">
            Test your superhero knowledge!
          </p>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-6 mb-6 text-left">
          <h3 className="font-semibold text-gray-800 mb-3">Quiz Details:</h3>
          <ul className="space-y-2 text-gray-600">
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
              Multiple Choice Questions
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
              Timed Challenge
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
              Instant Results
            </li>
          </ul>
        </div>

        <button
          onClick={onStartQuiz}
          disabled={loading}
          className="w-full bg-gradient-to-r from-red-600 to-blue-600 text-white py-4 rounded-lg font-semibold text-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Loading Questions...' : 'Start Quiz'}
        </button>
      </div>
    </div>
  );
};

// Quiz Component
const Quiz = ({ questions, onSubmit, loading }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeElapsed, setTimeElapsed] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeElapsed(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleAnswerSelect = (questionId, choice) => {
    setAnswers({ ...answers, [questionId]: choice });
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = () => {
    const formattedAnswers = questions.map(q => ({
      questionId: q._id,
      selectedAnswer: answers[q._id] || null
    }));
    onSubmit(formattedAnswers, timeElapsed);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const currentQ = questions[currentQuestion];
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-600 via-blue-700 to-purple-900 p-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-t-2xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2 text-gray-600">
              <Timer className="w-5 h-5" />
              <span className="font-mono font-semibold text-lg">{formatTime(timeElapsed)}</span>
            </div>
            <div className="text-gray-600 font-semibold">
              Question {currentQuestion + 1} / {questions.length}
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-red-500 to-blue-500 h-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            {currentQ.question}
          </h2>
          
          <div className="space-y-3">
            {currentQ.choices.map((choice, idx) => (
              <button
                key={idx}
                onClick={() => handleAnswerSelect(currentQ._id, choice)}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                  answers[currentQ._id] === choice
                    ? 'border-blue-600 bg-blue-50 shadow-md'
                    : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    answers[currentQ._id] === choice
                      ? 'border-blue-600 bg-blue-600'
                      : 'border-gray-300'
                  }`}>
                    {answers[currentQ._id] === choice && (
                      <div className="w-3 h-3 bg-white rounded-full"></div>
                    )}
                  </div>
                  <span className="text-gray-800 font-semibold">{choice}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div className="bg-white rounded-b-2xl shadow-lg p-6 flex justify-between items-center">
          <button
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
            className="px-6 py-3 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed border-2 border-gray-300 text-gray-600 hover:bg-gray-50"
          >
            Previous
          </button>
          
          {currentQuestion === questions.length - 1 ? (
            <button
              onClick={handleSubmit}
              disabled={loading || answeredCount !== questions.length}
              className="px-8 py-3 rounded-lg bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold transition-all disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? 'Submitting...' : 'Submit Quiz'}
              <Trophy className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="px-6 py-3 rounded-lg bg-gradient-to-r from-red-600 to-blue-600 text-white font-semibold hover:shadow-lg transition-all flex items-center gap-2"
            >
              Next
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Question Navigator */}
        <div className="mt-4 bg-white rounded-2xl p-6 shadow-lg">
          <h3 className="text-sm font-semibold text-gray-600 mb-3">Quick Navigation:</h3>
          <div className="flex flex-wrap gap-2">
            {questions.map((q, index) => (
              <button
                key={index}
                onClick={() => setCurrentQuestion(index)}
                className={`w-10 h-10 rounded-lg font-semibold transition-all ${
                  index === currentQuestion
                    ? 'bg-blue-600 text-white'
                    : answers[q._id]
                    ? 'bg-green-100 text-green-700 border-2 border-green-500'
                    : 'bg-gray-100 text-gray-600 border-2 border-gray-300'
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Result Component
const Result = ({ score, total, timeElapsed, onRetry, onHome }) => {
  const percentage = Math.round((score / total) * 100);
  
  const getGrade = () => {
    if (percentage >= 90) return { text: 'Superhero Master!', color: 'text-green-600', emoji: '🦸' };
    if (percentage >= 70) return { text: 'Hero in Training!', color: 'text-blue-600', emoji: '⭐' };
    if (percentage >= 50) return { text: 'Sidekick Level!', color: 'text-yellow-600', emoji: '💪' };
    return { text: 'Keep Learning!', color: 'text-orange-600', emoji: '📚' };
  };

  const grade = getGrade();
  
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-600 via-blue-700 to-purple-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
        <div className="text-center mb-6">
          <Trophy className="w-20 h-20 text-yellow-500 mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Quiz Complete!
          </h1>
          <p className={`text-2xl font-semibold ${grade.color}`}>
            {grade.emoji} {grade.text}
          </p>
        </div>

        <div className="bg-gradient-to-r from-red-50 to-blue-50 rounded-lg p-6 mb-6">
          <div className="text-center mb-4">
            <div className="text-6xl font-bold text-gray-800 mb-2">
              {score} / {total}
            </div>
            <div className="text-2xl font-semibold text-gray-600">
              {percentage}% Correct
            </div>
          </div>
          
          <div className="space-y-3 border-t pt-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Correct Answers:</span>
              <span className="font-bold text-green-600 text-lg">{score}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Wrong Answers:</span>
              <span className="font-bold text-red-600 text-lg">{total - score}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Questions:</span>
              <span className="font-bold text-gray-700 text-lg">{total}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Time Taken:</span>
              <span className="font-bold text-blue-600 text-lg">{formatTime(timeElapsed)}</span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={onRetry}
            className="w-full bg-gradient-to-r from-red-600 to-blue-600 text-white py-4 rounded-lg font-semibold text-lg hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            Try Again
          </button>
          <button
            onClick={onHome}
            className="w-full border-2 border-gray-300 text-gray-600 py-4 rounded-lg font-semibold text-lg hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
          >
            <Home className="w-5 h-5" />
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

// Main App Component
export default function App() {
  const [screen, setScreen] = useState('home');
  const [questions, setQuestions] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchQuestions = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/questions`);
      if (!response.ok) throw new Error('Failed to fetch questions');
      const data = await response.json();
      setQuestions(data);
      setScreen('quiz');
    } catch (err) {
      setError(err.message);
      console.error('Error fetching questions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitQuiz = async (answers, timeElapsed) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers })
      });
      if (!response.ok) throw new Error('Failed to submit quiz');
      const data = await response.json();
      setResult({ ...data, timeElapsed });
      setScreen('result');
    } catch (err) {
      setError(err.message);
      console.error('Error submitting quiz:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    setResult(null);
    fetchQuestions();
  };

  const handleHome = () => {
    setResult(null);
    setQuestions([]);
    setScreen('home');
  };

  if (loading && screen !== 'quiz') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-600 via-blue-700 to-purple-900 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-2xl p-8 text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-600 via-blue-700 to-purple-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center">
          <XCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={handleHome}
            className="w-full bg-gradient-to-r from-red-600 to-blue-600 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  if (screen === 'home') {
    return <HomeScreen onStartQuiz={fetchQuestions} loading={loading} />;
  }

  if (screen === 'quiz' && questions.length > 0) {
    return <Quiz questions={questions} onSubmit={handleSubmitQuiz} loading={loading} />;
  }

  if (screen === 'result' && result) {
    return (
      <Result
        score={result.score}
        total={result.total}
        timeElapsed={result.timeElapsed}
        onRetry={handleRetry}
        onHome={handleHome}
      />
    );
  }

  return null;
}