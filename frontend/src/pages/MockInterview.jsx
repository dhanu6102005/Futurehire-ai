import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Award, CheckCircle2, ChevronRight, ChevronLeft, HelpCircle, Sparkles, RefreshCw } from 'lucide-react';

const MockInterview = () => {
  const { apiFetch } = useAuth();

  const [step, setStep] = useState(1); // 1: Setup, 2: Questions, 3: Results
  const [role, setRole] = useState('Java Developer');
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentIdx, setCurrentIdx] = useState(0);

  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [evaluation, setEvaluation] = useState(null);
  const [error, setError] = useState('');

  const loadHistory = async () => {
    try {
      const data = await apiFetch('/api/ai/mock-interview/history');
      setHistory(data);
    } catch (err) {
      console.error('Failed to load history:', err);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleStart = async (e) => {
    e.preventDefault();
    if (!role.trim()) return;

    setLoading(true);
    setError('');

    try {
      const data = await apiFetch(`/api/ai/mock-interview/start?role=${encodeURIComponent(role)}`);
      // data is a JSON list of questions
      let parsedQ = data;
      if (typeof data === 'string') {
        parsedQ = JSON.parse(data);
      }
      setQuestions(parsedQ);
      setAnswers({});
      setCurrentIdx(0);
      setStep(2);
    } catch (err) {
      setError(err.message || 'Failed to fetch interview questions.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (text) => {
    setAnswers({
      ...answers,
      [questions[currentIdx].id]: text
    });
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
    }
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx(currentIdx - 1);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');

    // Compile questions and answers
    const qaList = questions.map(q => ({
      question: q.question,
      answer: answers[q.id] || ''
    }));

    try {
      const response = await apiFetch('/api/ai/mock-interview/submit', {
        method: 'POST',
        body: JSON.stringify({
          role,
          answersJson: JSON.stringify(qaList)
        })
      });

      if (response && response.feedbackJson) {
        setEvaluation(JSON.parse(response.feedbackJson));
        setStep(3);
        loadHistory(); // refresh history list
      }
    } catch (err) {
      setError(err.message || 'Failed to submit and evaluate your interview answers.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setStep(1);
    setRole('Java Developer');
    setQuestions([]);
    setAnswers({});
    setEvaluation(null);
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1>AI Mock Interview Prep</h1>
        <p>Hone your software engineering knowledge. Select a target role and receive custom situational questions evaluated by AI.</p>
      </div>

      {error && (
        <div className="badge badge-danger" style={{ width: '100%', padding: '1rem', borderRadius: 'var(--border-radius-sm)', marginBottom: '1.5rem', display: 'block', fontSize: '0.9rem' }}>
          {error}
        </div>
      )}

      {/* Step 1: Configuration Form */}
      {step === 1 && (
        <div className="dashboard-grid" style={{ marginTop: 0 }}>
          <form onSubmit={handleStart} className="glass-card">
            <h2>Configure Interview Session</h2>
            
            <div className="form-group">
              <label className="form-label">Target Job Role</label>
              <select 
                className="input-field"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="Java Developer">Java Developer</option>
                <option value="Frontend Developer (React)">Frontend Developer (React)</option>
                <option value="Python Backend Developer">Python Backend Developer</option>
                <option value="Full Stack Software Engineer">Full Stack Software Engineer</option>
                <option value="Data Scientist">Data Scientist</option>
              </select>
            </div>

            <div className="form-group" style={{ marginTop: '1.5rem' }}>
              <label className="form-label">Or Custom Role</label>
              <input 
                type="text" 
                className="input-field" 
                placeholder="e.g. Android Engineer, Devops"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1.5rem' }} disabled={loading}>
              {loading ? 'Generating Technical Questions...' : 'Start Mock Session'}
            </button>
          </form>

          {/* Right sidebar: Past Results */}
          <div className="glass-card">
            <h2>Mock Session History</h2>
            {history.length === 0 ? (
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>You haven't completed any mock interviews yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {history.map((h) => (
                  <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', border: '1px solid var(--card-border)', borderRadius: 'var(--border-radius-sm)' }}>
                    <div>
                      <h4 style={{ fontSize: '0.9rem', fontWeight: 700 }}>{h.role}</h4>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(h.date).toLocaleDateString()}</p>
                    </div>
                    <span className={`badge ${h.score >= 80 ? 'badge-success' : h.score >= 50 ? 'badge-warning' : 'badge-danger'}`} style={{ fontSize: '0.75rem' }}>
                      {h.score}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Step 2: Question Panel */}
      {step === 2 && questions.length > 0 && (
        <div className="glass-card" style={{ maxWidth: '750px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--card-border)', paddingBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--accent-secondary)', fontWeight: 600 }}>Role: {role}</span>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Question {currentIdx + 1} of {questions.length}</span>
          </div>

          <div style={{ minHeight: '120px' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'white', lineHeight: 1.5, marginBottom: '1.5rem' }}>
              {questions[currentIdx].question}
            </h3>
          </div>

          <div className="form-group">
            <label className="form-label">Your Technical Response</label>
            <textarea 
              className="input-field" 
              rows="6"
              placeholder="Type your explanation, or paste short code blocks here..."
              value={answers[questions[currentIdx].id] || ''}
              onChange={(e) => handleAnswerChange(e.target.value)}
              style={{ resize: 'vertical', fontFamily: 'monospace' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}>
            <button 
              className="btn btn-secondary" 
              onClick={handlePrev}
              disabled={currentIdx === 0}
            >
              <ChevronLeft size={16} /> Back
            </button>

            {currentIdx < questions.length - 1 ? (
              <button 
                className="btn btn-secondary" 
                onClick={handleNext}
                disabled={!(answers[questions[currentIdx].id] || '').trim()}
              >
                Next <ChevronRight size={16} />
              </button>
            ) : (
              <button 
                className="btn btn-primary" 
                onClick={handleSubmit}
                disabled={loading || !(answers[questions[currentIdx].id] || '').trim()}
              >
                {loading ? 'Submitting Answers...' : 'Submit Answers'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Step 3: Evaluation & Feedback */}
      {step === 3 && evaluation && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="glass-card" style={{ textAlign: 'center' }}>
            <div className="score-circle-wrapper">
              <span className="score-circle-text">{evaluation.score}%</span>
            </div>
            <h2>Mock Session Evaluation</h2>
            <p style={{ maxWidth: '600px', margin: '0 auto 1.5rem', color: 'var(--text-secondary)' }}>
              {evaluation.overallFeedback}
            </p>
            <button className="btn btn-primary" onClick={handleReset}>
              Configure New Session
            </button>
          </div>

          {/* Question breakdown */}
          <div className="glass-card">
            <h2>Detailed Question Breakdown</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginTop: '1.5rem' }}>
              {evaluation.questionsFeedback && evaluation.questionsFeedback.map((fb, idx) => (
                <div key={idx} style={{ borderBottom: idx < evaluation.questionsFeedback.length - 1 ? '1px solid var(--card-border)' : 'none', paddingBottom: '2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <h3 style={{ color: 'white', flex: 1, margin: 0, paddingRight: '1rem' }}>Q{idx + 1}: {fb.question}</h3>
                    <span className={`badge ${
                      fb.rating === 'Excellent' ? 'badge-success' : 
                      fb.rating === 'Good' ? 'badge-primary' : 
                      fb.rating === 'Average' ? 'badge-warning' : 'badge-danger'
                    }`} style={{ fontSize: '0.75rem' }}>
                      {fb.rating}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem', paddingLeft: '0.5rem' }}>
                    <div>
                      <strong style={{ color: 'var(--text-muted)' }}>Your Answer:</strong>
                      <p style={{ background: 'rgba(0,0,0,0.1)', padding: '0.75rem', borderRadius: 'var(--border-radius-sm)', marginTop: '0.25rem', fontFamily: 'monospace' }}>
                        {fb.answer || '(No Answer)'}
                      </p>
                    </div>

                    <div>
                      <strong style={{ color: 'var(--accent-secondary)' }}>AI Evaluation Feedback:</strong>
                      <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{fb.suggestions}</p>
                    </div>

                    <div>
                      <strong style={{ color: 'var(--success-color)' }}>Expected Core Contents:</strong>
                      <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{fb.correctAnswer}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MockInterview;
