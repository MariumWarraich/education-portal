import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const Quizzes = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/quizzes').then((res) => setQuizzes(res.data)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="page">
      <div className="page__header">
        <h1>Quizzes</h1>
        <p>Check what stuck. Each quiz takes a few minutes.</p>
      </div>

      {loading ? (
        <p className="empty-state">Loading quizzes...</p>
      ) : quizzes.length === 0 ? (
        <p className="empty-state">No quizzes available yet.</p>
      ) : (
        <div className="quiz-list">
          {quizzes.map((q) => (
            <Link to={`/quizzes/${q._id}`} key={q._id} className="quiz-row">
              <div>
                <span className="tag">{q.subject}</span>
                <h3>{q.title}</h3>
              </div>
              <span className="quiz-row__meta">{q.questionCount} questions &middot; {q.level}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Quizzes;
