
import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Quiz() {
  const [user, setUser] = useState(null);
  const [skill, setSkill] = useState('');
  const [attemptId, setAttemptId] = useState('');
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    api('/profile/me')
      .then((data) => {
        setUser(data);
        if (data.skillsToTeach?.length) {
          setSkill(data.skillsToTeach[0]);
        }
      })
      .catch((error) => setNote(error.message));
  }, []);

  async function startQuiz() {
    if (!skill) return setNote('Please select a skill first.');

    try {
      setLoading(true);
      setNote('');
      setResult(null);
      setAnswers({});
      setQuestions([]);
      setAttemptId('');

      const data = await api('/quiz/start', 'POST', { skill });
      setAttemptId(data.attemptId);
      setQuestions(data.questions);
    } catch (error) {
      setNote(error.message);
    } finally {
      setLoading(false);
    }
  }

  function selectAnswer(questionId, optionKey) {
    setAnswers((previous) => ({
      ...previous,
      [questionId]: optionKey,
    }));
  }

  async function submitQuiz() {
    if (Object.keys(answers).length !== questions.length) {
      setNote('Please answer all 20 questions before submitting.');
      return;
    }

    try {
      setLoading(true);
      setNote('');

      const formattedAnswers = questions.map((question) => ({
        questionId: question.questionId,
        selectedOption: answers[question.questionId],
      }));

      const data = await api(
        `/quiz/${attemptId}/submit`,
        'POST',
        { answers: formattedAnswers }
      );

      setResult(data);
    } catch (error) {
      setNote(error.message);
    } finally {
      setLoading(false);
    }
  }

  if (!user) return <p>{note || 'Loading quiz...'}</p>;

  return (
    <section className="card">
      <h2>AI Skill Verification</h2>
      <p>Test your knowledge and verify the skills you can teach.</p>

      {!questions.length && !result && (
        <>
          <label htmlFor="quiz-skill">Select a skill</label>
          <select
            id="quiz-skill"
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
          >
            {user.skillsToTeach?.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          {user.skillsToTeach?.length ? (
            <button onClick={startQuiz} disabled={loading}>
              {loading ? 'Generating questions...' : 'Start Quiz'}
            </button>
          ) : (
            <p>Add skills to your Profile before starting a quiz.</p>
          )}
        </>
      )}

      {questions.length > 0 && !result && (
        <>
          <h3>{skill} Quiz</h3>
          <p>Answer all {questions.length} questions. Passing score: 70%.</p>
          <p>Answered: {Object.keys(answers).length} / {questions.length}</p>

          {questions.map((question, index) => (
            <div key={question.questionId} className="quiz-question">
              <h4>{index + 1}. {question.question}</h4>

              {question.options.map((option) => (
                <label key={option.key} className="quiz-option">
                  <input
                    type="radio"
                    name={question.questionId}
                    value={option.key}
                    checked={answers[question.questionId] === option.key}
                    onChange={() => selectAnswer(question.questionId, option.key)}
                  />
                  {option.key}. {option.text}
                </label>
              ))}
            </div>
          ))}

          <button onClick={submitQuiz} disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Quiz'}
          </button>
        </>
      )}

      {result && (
        <div className="quiz-result">
          <h3>{result.passed ? 'Congratulations! You passed!' : 'Quiz not passed'}</h3>
          <p>Score: {result.score} / {questions.length}</p>
          <p>Percentage: {result.percentage ?? Math.round(
            (result.score / questions.length) * 100
          )}%</p>
          <p>
            {result.passed
              ? `${skill} has been verified successfully.`
              : 'You need at least 70% to verify this skill. You can try again.'}
          </p>
          <button onClick={startQuiz} disabled={loading}>
            {loading ? 'Generating questions...' : 'Retake Quiz'}
          </button>
        </div>
      )}

      {note && <p>{note}</p>}
    </section>
  );
}
