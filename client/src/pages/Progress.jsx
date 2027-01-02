
import { useEffect, useState } from 'react';
import { api } from '../api.js';

const getMilestones = (stats) => [
  {
    id: 1,
    title: 'Make your first connection',
    description: 'Connect with someone on LearnLoop.',
    icon: '🤝',
    completed: stats.acceptedConnections >= 1,
    value: stats.acceptedConnections,
  },
  {
    id: 2,
    title: 'Complete your first session',
    description: 'Take part in a learning session.',
    icon: '📅',
    completed: stats.pastSessions >= 1,
    value: stats.pastSessions,
  },
  {
    id: 3,
    title: 'Complete your first quiz',
    description: 'Test your knowledge and skills.',
    icon: '📝',
    completed: stats.totalQuizzes >= 1,
    value: stats.totalQuizzes,
  },
  {
    id: 4,
    title: 'Complete five quizzes',
    description: 'Keep practising and improving.',
    icon: '🏆',
    completed: stats.totalQuizzes >= 5,
    value: stats.totalQuizzes,
  },
];

export default function Progress() {
  const [progress, setProgress] = useState(null);
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadProgress() {
    try {
      setError('');

      const [progressData, userData] = await Promise.all([
        api('/progress'),
        api('/profile/me'),
      ]);

      setProgress(progressData);
      setUser(userData);
    } catch (err) {
      setError(err.message || 'Unable to load progress.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProgress();
  }, []);

  if (loading) {
    return <div className="progress-loading">Loading your journey...</div>;
  }

  if (error || !progress || !user) {
    return (
      <div className="progress-error">
        <p>{error || 'Unable to load your progress.'}</p>
        <button onClick={loadProgress}>Try again</button>
      </div>
    );
  }

  const { stats, quizzes } = progress;

  const milestones = getMilestones(stats);
  const completedCount = milestones.filter(
    (milestone) => milestone.completed
  ).length;

  const overallProgress = Math.round(
    (completedCount / milestones.length) * 100
  );

  const nextMilestone = milestones.find(
    (milestone) => !milestone.completed
  );

  const initial = user.name?.charAt(0).toUpperCase() || 'U';

  return (
    <div className="progress-dashboard">

      {/* Heading */}
      <div className="progress-dashboard-heading">
        <div>
          <span className="progress-eyebrow">YOUR LEARNING JOURNEY</span>
          <h2>Your growth story</h2>
          <p>Every milestone brings you closer to your learning goals.</p>
        </div>

        <button
          className="progress-refresh"
          onClick={loadProgress}
        >
          ↻ Refresh
        </button>
      </div>

      {/* Main journey */}
      <section className="journey-stage">

        <div className="journey-heading">
          <span>YOUR JOURNEY MAP</span>
          <span>{completedCount} / {milestones.length} milestones</span>
        </div>

        {/* Centre profile */}
        <div className="journey-center">
          <div className="journey-avatar-ring">
            <div className="journey-avatar">
              {initial}
            </div>
          </div>

          <h2>{user.name}</h2>
          <span className="journey-member-label">YOUR LEARNING SPACE</span>

          <div className="journey-overall-progress">
            <strong>{overallProgress}%</strong>
            <span>Journey completed</span>
          </div>

          <div className="journey-progress-track">
            <div
              className="journey-progress-fill"
              style={{ width: `${overallProgress}%` }}
            />
          </div>

          <p className="journey-motivation">
            {overallProgress === 100
              ? 'Amazing! You completed every milestone.'
              : 'Keep going. Your next achievement is waiting!'}
          </p>
        </div>

        {/* Floating milestones */}
        <div className="journey-milestones">

          {milestones.map((milestone, index) => {
            const isCurrent =
              !milestone.completed &&
              milestones.findIndex((item) => !item.completed) === index;

            return (
              <div
                key={milestone.id}
                className={`journey-milestone ${
                  milestone.completed
                    ? 'milestone-completed'
                    : isCurrent
                    ? 'milestone-current'
                    : 'milestone-locked'
                } milestone-position-${index + 1}`}
              >
                <div className="milestone-icon">
                  {milestone.completed ? '✓' : milestone.icon}
                </div>

                <div className="milestone-information">
                  <span className="milestone-number">
                    MILESTONE 0{milestone.id}
                  </span>

                  <h3>{milestone.title}</h3>
                  <p>{milestone.description}</p>

                  <span className="milestone-status">
                    {milestone.completed
                      ? 'Completed'
                      : isCurrent
                      ? 'Current milestone'
                      : 'Upcoming'}
                  </span>
                </div>
              </div>
            );
          })}

        </div>
      </section>

      {/* Next target */}
      <section className="journey-next">
        <div className="journey-next-icon">
          {nextMilestone ? nextMilestone.icon : '🏆'}
        </div>

        <div>
          <span className="progress-eyebrow">YOUR NEXT TARGET</span>
          <h3>
            {nextMilestone
              ? nextMilestone.title
              : 'All milestones completed!'}
          </h3>
          <p>
            {nextMilestone
              ? nextMilestone.description
              : 'Keep learning and set yourself a new goal.'}
          </p>
        </div>
      </section>

      {/* Learning statistics */}
      <section className="journey-statistics">
        <div>
          <span>🤝</span>
          <strong>{stats.acceptedConnections}</strong>
          <small>Connections</small>
        </div>

        <div>
          <span>📅</span>
          <strong>{stats.upcomingSessions}</strong>
          <small>Upcoming sessions</small>
        </div>

        <div>
          <span>⏳</span>
          <strong>{stats.pastSessions}</strong>
          <small>Past sessions</small>
        </div>

        <div>
          <span>📝</span>
          <strong>{stats.totalQuizzes}</strong>
          <small>Completed quizzes</small>
        </div>
      </section>

      {/* Recent quiz performance */}
      <section className="progress-activity-section">
        <div className="progress-section-title">
          <div>
            <span className="progress-eyebrow">YOUR PRACTICE</span>
            <h2>Quiz performance</h2>
          </div>
          <strong>{stats.averageScore}% average</strong>
        </div>

        {quizzes.length === 0 ? (
          <div className="progress-empty">
            <span>🌱</span>
            <h3>Your quiz journey starts here</h3>
            <p>Complete a quiz to see your performance.</p>
          </div>
        ) : (
          <div className="progress-quiz-grid">
            {quizzes.slice(0, 4).map((quiz, index) => (
              <div className="progress-quiz-float" key={quiz._id || index}>
                <div className="progress-quiz-top">
                  <span>{quiz.skill}</span>
                  <strong>{quiz.percentage}%</strong>
                </div>

                <p>
                  {quiz.score}/{quiz.totalQuestions} correct answers
                </p>

                <div className="progress-quiz-track">
                  <div
                    className="progress-quiz-fill"
                    style={{ width: `${quiz.percentage}%` }}
                  />
                </div>

                <small>
                  {quiz.passed ? '✓ Passed' : 'Keep practising'} ·{' '}
                  {new Date(quiz.createdAt).toLocaleDateString()}
                </small>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}
