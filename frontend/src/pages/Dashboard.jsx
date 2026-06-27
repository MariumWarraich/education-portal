import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import ProgressRing from '../components/ProgressRing';

const Dashboard = () => {
  const { user } = useAuth();
  const [progress, setProgress] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/progress/me'), api.get('/progress/leaderboard')])
      .then(([progressRes, leaderboardRes]) => {
        setProgress(progressRes.data);
        setLeaderboard(leaderboardRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="empty-state">Loading your dashboard...</p>;

  return (
    <div className="page">
      <div className="page__header">
        <h1>Welcome back, {user.name.split(' ')[0]}</h1>
        <p>Here's where you stand.</p>
      </div>

      <div className="dashboard-grid">
        <div className="card card--ring">
          <ProgressRing percent={progress.averageScorePercent} label="avg. quiz score" />
        </div>

        <div className="card stat-card">
          <span className="stat-card__value">{progress.totalPoints}</span>
          <span className="stat-card__label">Total points</span>
        </div>

        <div className="card stat-card">
          <span className="stat-card__value">{progress.resourcesViewed.length}</span>
          <span className="stat-card__label">Resources completed</span>
        </div>

        <div className="card stat-card">
          <span className="stat-card__value">{progress.quizzesTaken}</span>
          <span className="stat-card__label">Quizzes taken</span>
        </div>
      </div>

      <div className="dashboard-columns">
        <div className="panel">
          <h2>Recent quiz attempts</h2>
          {progress.quizAttempts.length === 0 ? (
            <p className="empty-state">No quizzes taken yet. <Link to="/quizzes">Take one now</Link>.</p>
          ) : (
            <ul className="attempt-list">
              {progress.quizAttempts.slice().reverse().slice(0, 6).map((a, i) => (
                <li key={i}>
                  <span>{a.quiz?.title || 'Quiz'}</span>
                  <span>{a.score}/{a.totalQuestions}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="panel">
          <h2>Leaderboard</h2>
          {leaderboard.length === 0 ? (
            <p className="empty-state">No data yet.</p>
          ) : (
            <ol className="leaderboard">
              {leaderboard.map((entry, i) => (
                <li key={i}>
                  <span>{i + 1}. {entry.name}</span>
                  <span>{entry.totalPoints} pts</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
