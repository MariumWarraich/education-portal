import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Quiz = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get(`/quizzes/${id}`).then((res) => {
      setQuiz(res.data);
      setAnswers(new Array(res.data.questions.length).fill(-1));
    }).finally(() => setLoading(false));
  }, [id]);

  const selectAnswer = (qIndex, optionIndex) => {
    const next = [...answers];
    next[qIndex] = optionIndex;
    setAnswers(next);
  };

  const handleSubmit = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (answers.includes(-1)) {
      alert('Please answer every question before submitting.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post(`/quizzes/${id}/submit`, { answers });
      setResult(res.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Could not submit the quiz.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="empty-state">Loading quiz...</p>;
  if (!quiz) return <p className="empty-state">Quiz not found.</p>;

  if (result) {
    return (
      <div className="page page--narrow">
        <div className="result-card">
          <h2>Score: {result.score} / {result.totalQuestions}</h2>
          <p>You earned {result.pointsEarned} points. Total points so far: {result.totalPoints}.</p>
          <div className="result-card__actions">
            <Link to="/quizzes" className="btn btn--ghost">Back to quizzes</Link>
            <Link to="/dashboard" className="btn btn--primary">View dashboard</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page page--narrow">
      <Link to="/quizzes" className="back-link">&larr; All quizzes</Link>
      <div className="page__header">
        <span className="tag">{quiz.subject}</span>
        <h1>{quiz.title}</h1>
      </div>

      {quiz.questions.map((q, qIndex) => (
        <div className="question-card" key={qIndex}>
          <h3>{qIndex + 1}. {q.questionText}</h3>
          <div className="options">
            {q.options.map((opt, optIndex) => (
              <label
                key={optIndex}
                className={`option ${answers[qIndex] === optIndex ? 'option--selected' : ''}`}
              >
                <input
                  type="radio"
                  name={`q-${qIndex}`}
                  checked={answers[qIndex] === optIndex}
                  onChange={() => selectAnswer(qIndex, optIndex)}
                />
                {opt}
              </label>
            ))}
          </div>
        </div>
      ))}

      <button className="btn btn--primary btn--lg" onClick={handleSubmit} disabled={submitting}>
        {submitting ? 'Submitting...' : 'Submit quiz'}
      </button>
    </div>
  );
};

export default Quiz;
