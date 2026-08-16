import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Briefcase, CheckCircle2, ChevronDown, ChevronUp, AlertCircle, BookOpen, MapPin, DollarSign, Sparkles } from 'lucide-react';

const JobRecommendations = () => {
  const { apiFetch } = useAuth();
  
  const [recommendations, setRecommendations] = useState([]);
  const [applications, setApplications] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [expandedJobId, setExpandedJobId] = useState(null);
  const [applyLoadingId, setApplyLoadingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [viewType, setViewType] = useState('recommendations'); // 'recommendations' or 'all'

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      setMessage('');
      
      // Load applications to check what has been applied to
      const appData = await apiFetch('/api/applications/my-applications');
      setApplications(appData);

      if (viewType === 'recommendations') {
        const recData = await apiFetch('/api/jobs/recommendations');
        setRecommendations(recData);
      } else {
        const allJobs = await apiFetch('/api/jobs');
        // Map all jobs to fit the recommendation structure
        const mappedJobs = allJobs.map(job => ({
          job,
          matchScore: null,
          matchingSkills: [],
          missingSkills: job.skillsRequired ? job.skillsRequired.split(',') : [],
          reasons: [],
          courseRecommendations: []
        }));
        setRecommendations(mappedJobs);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch job matches.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [viewType]);

  const toggleExpand = (jobId) => {
    setExpandedJobId(expandedJobId === jobId ? null : jobId);
  };

  const handleApply = async (jobId) => {
    setApplyLoadingId(jobId);
    setError('');
    setMessage('');

    try {
      const app = await apiFetch(`/api/applications/apply/${jobId}`, {
        method: 'POST'
      });
      if (app) {
        setMessage(`Successfully applied for ${app.job.title} at ${app.job.company}!`);
        // Refresh application state
        const appData = await apiFetch('/api/applications/my-applications');
        setApplications(appData);
      }
    } catch (err) {
      setError(err.message || 'Failed to submit job application.');
    } finally {
      setApplyLoadingId(null);
    }
  };

  const isApplied = (jobId) => {
    return applications.some(app => app.job.id === jobId);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1>Smart Job Matches & Openings</h1>
          <p>AI compares your profile against listed jobs to calculate compatibility and skill gaps.</p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', background: 'var(--bg-secondary)', padding: '0.25rem', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--card-border)' }}>
          <button 
            className={`btn ${viewType === 'recommendations' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
            onClick={() => setViewType('recommendations')}
          >
            <Sparkles size={14} /> AI Matches
          </button>
          <button 
            className={`btn ${viewType === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
            onClick={() => setViewType('all')}
          >
            <Briefcase size={14} /> Browse All
          </button>
        </div>
      </div>

      {message && (
        <div className="badge badge-success" style={{ width: '100%', padding: '1rem', borderRadius: 'var(--border-radius-sm)', marginBottom: '1.5rem', display: 'block', fontSize: '0.9rem' }}>
          {message}
        </div>
      )}

      {error && (
        <div className="badge badge-danger" style={{ width: '100%', padding: '1rem', borderRadius: 'var(--border-radius-sm)', marginBottom: '1.5rem', display: 'block', fontSize: '0.9rem' }}>
          {error}
        </div>
      )}

      {recommendations.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <Briefcase size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
          <h2>No jobs matches found</h2>
          <p>Recruiters haven't posted any jobs matching your profile requirements yet.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {recommendations.map((rec) => {
            const { job, matchScore, matchingSkills, missingSkills, reasons, courseRecommendations } = rec;
            const isJobExpanded = expandedJobId === job.id;
            const applied = isApplied(job.id);

            return (
              <div key={job.id} className="glass-card hoverable" style={{ padding: '1.5rem 2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'white', marginBottom: '0.25rem' }}>{job.title}</h3>
                    <p style={{ fontWeight: 600, color: 'var(--accent-secondary)', marginBottom: '0.75rem' }}>{job.company}</p>
                    
                    <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <MapPin size={14} /> {job.location || 'Not Specified'}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <DollarSign size={14} /> {job.salary || 'Competitive'}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                    {matchScore !== null && (
                      <div className={`badge ${matchScore >= 80 ? 'badge-success' : matchScore >= 50 ? 'badge-warning' : 'badge-danger'}`} style={{ fontSize: '0.9rem', padding: '0.4rem 1rem' }}>
                        {matchScore}% Match
                      </div>
                    )}
                    
                    <button 
                      className={`btn ${applied ? 'btn-secondary' : 'btn-primary'}`}
                      disabled={applied || applyLoadingId === job.id}
                      onClick={() => handleApply(job.id)}
                      style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem' }}
                    >
                      {applyLoadingId === job.id ? 'Applying...' : applied ? 'Applied' : 'Apply Now'}
                    </button>

                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '0.5rem', borderRadius: '50%' }}
                      onClick={() => toggleExpand(job.id)}
                    >
                      {isJobExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>
                </div>

                {/* Expanded Details */}
                {isJobExpanded && (
                  <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--card-border)', paddingTop: '1.5rem', animation: 'fadeIn 0.3s ease' }}>
                    <div className="grid-2-col" style={{ margin: 0, gap: '2rem' }}>
                      {/* Left: Description & Requirements */}
                      <div>
                        <h4 style={{ color: 'white', marginBottom: '0.5rem' }}>Job Description</h4>
                        <p style={{ fontSize: '0.9rem', whiteSpace: 'pre-wrap', marginBottom: '1.5rem' }}>{job.description}</p>
                        
                        <h4 style={{ color: 'white', marginBottom: '0.5rem' }}>Required Skills</h4>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                          {job.skillsRequired ? (
                            job.skillsRequired.split(',').map((s, i) => (
                              <span key={i} className="badge badge-secondary" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--card-border)' }}>
                                {s.trim()}
                              </span>
                            ))
                          ) : (
                            <span style={{ fontSize: '0.9rem' }}>None specified</span>
                          )}
                        </div>
                      </div>

                      {/* Right: AI Analysis Dashboard */}
                      {matchScore !== null && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--card-border)', padding: '1.25rem', borderRadius: 'var(--border-radius-md)' }}>
                          <div>
                            <h4 style={{ color: 'white', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                              <Sparkles size={16} style={{ color: 'var(--accent-secondary)' }} />
                              Match Analysis
                            </h4>
                            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem' }}>
                              {reasons.map((r, i) => (
                                <li key={i} style={{ color: 'var(--success-color)' }}>{r}</li>
                              ))}
                            </ul>
                          </div>

                          {/* Skill Gap */}
                          <div>
                            <h4 style={{ color: 'white', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                              <AlertCircle size={16} style={{ color: 'var(--warning-color)' }} />
                              Skill Gap Detected
                            </h4>
                            {missingSkills.length > 0 ? (
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                                {missingSkills.map((ms, i) => (
                                  <span key={i} className="badge badge-danger" style={{ fontSize: '0.75rem' }}>
                                    {ms}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <p style={{ fontSize: '0.85rem', color: 'var(--success-color)' }}>0 Skill Gaps! You have all the required core skills.</p>
                            )}
                          </div>

                          {/* Learning Suggestions */}
                          {missingSkills.length > 0 && (
                            <div>
                              <h4 style={{ color: 'white', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                <BookOpen size={16} style={{ color: 'var(--accent-primary)' }} />
                                Suggested Courses
                              </h4>
                              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem' }}>
                                {courseRecommendations.map((c, i) => (
                                  <li key={i} style={{ color: 'var(--text-secondary)' }}>• Learn {c}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default JobRecommendations;
