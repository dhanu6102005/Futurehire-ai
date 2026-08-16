import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FileText, Briefcase, Award, MessageSquare, ArrowRight, CheckCircle2, 
  Clock, AlertCircle, Sparkles, PlusCircle, CheckSquare
} from 'lucide-react';

const Dashboard = () => {
  const { user, apiFetch } = useAuth();
  const navigate = useNavigate();

  const [resume, setResume] = useState(null);
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && user.role === 'RECRUITER') {
      navigate('/recruiter');
      return;
    }

    const loadData = async () => {
      try {
        setLoading(true);
        // Load resume info
        try {
          const resData = await apiFetch('/api/profile/resume');
          setResume(resData);
        } catch (e) {
          // No resume uploaded yet
        }

        // Load applications
        try {
          const appData = await apiFetch('/api/applications/my-applications');
          setApplications(appData);
        } catch (e) {}

        // Load interviews
        try {
          const intData = await apiFetch('/api/ai/mock-interview/history');
          setInterviews(intData);
        } catch (e) {}

        // Load profile
        try {
          const profData = await apiFetch('/api/profile');
          setProfile(profData);
        } catch (e) {}

        // Load job recommendations
        try {
          const recData = await apiFetch('/api/jobs/recommendations');
          // take top 3 recommendations
          setRecommendations(recData.slice(0, 3));
        } catch (e) {}

      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user, navigate]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <div>
          <div className="spinner"></div>
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Loading Dashboard Analytics...</p>
        </div>
      </div>
    );
  }

  // Get latest interview
  const latestInterview = interviews.length > 0 ? interviews[0] : null;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h1 style={{ marginBottom: '0.25rem' }}>Welcome back, {user?.name}!</h1>
          <p>Here is your personalized career guidance dashboard.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link to="/career-assistant" className="btn btn-secondary" style={{ border: '1px solid rgba(99,102,241,0.3)' }}>
            <MessageSquare size={16} /> Talk to Coach
          </Link>
          <Link to="/resume" className="btn btn-primary">
            <PlusCircle size={16} /> Upload Resume
          </Link>
        </div>
      </div>

      {/* Main Grid: Info + Left Column / Quick list */}
      <div className="dashboard-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Key Metrics row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
            <div className="glass-card hoverable" style={{ padding: '1.5rem', textAlign: 'center' }}>
              <div style={{ display: 'inline-flex', padding: '0.75rem', background: 'rgba(99,102,241,0.1)', borderRadius: 'var(--border-radius-sm)', marginBottom: '1rem', color: 'var(--accent-primary)' }}>
                <FileText size={24} />
              </div>
              <h3 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.25rem' }}>
                {resume ? `${resume.resumeScore}/100` : 'N/A'}
              </h3>
              <p style={{ fontSize: '0.85rem' }}>AI Resume Score</p>
            </div>

            <div className="glass-card hoverable" style={{ padding: '1.5rem', textAlign: 'center' }}>
              <div style={{ display: 'inline-flex', padding: '0.75rem', background: 'rgba(6,182,212,0.1)', borderRadius: 'var(--border-radius-sm)', marginBottom: '1rem', color: 'var(--accent-secondary)' }}>
                <Briefcase size={24} />
              </div>
              <h3 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.25rem' }}>
                {applications.length}
              </h3>
              <p style={{ fontSize: '0.85rem' }}>Jobs Applied</p>
            </div>

            <div className="glass-card hoverable" style={{ padding: '1.5rem', textAlign: 'center' }}>
              <div style={{ display: 'inline-flex', padding: '0.75rem', background: 'rgba(16,185,129,0.1)', borderRadius: 'var(--border-radius-sm)', marginBottom: '1rem', color: 'var(--success-color)' }}>
                <Award size={24} />
              </div>
              <h3 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.25rem' }}>
                {latestInterview ? `${latestInterview.score}%` : 'N/A'}
              </h3>
              <p style={{ fontSize: '0.85rem' }}>Latest Mock Score</p>
            </div>
          </div>

          {/* AI Recommended Jobs Card */}
          <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2>Smart Job Matches</h2>
              <Link to="/recommendations" style={{ color: 'var(--accent-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.9rem', fontWeight: 600 }}>
                View All Recommendations <ArrowRight size={16} />
              </Link>
            </div>

            {recommendations.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem' }}>
                <p>No job recommendations found. Complete your profile details or post jobs to start matching!</p>
                <Link to="/profile" className="btn btn-secondary" style={{ marginTop: '1rem' }}>Complete Profile</Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {recommendations.map((rec, index) => (
                  <div key={rec.job.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', border: '1px solid var(--card-border)', borderRadius: 'var(--border-radius-sm)', background: 'rgba(255,255,255,0.01)' }}>
                    <div>
                      <h4 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.25rem' }}>{rec.job.title}</h4>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{rec.job.company} • {rec.job.location}</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                      <div style={{ textAlign: 'right' }}>
                        <span className={`badge ${rec.matchScore >= 80 ? 'badge-success' : rec.matchScore >= 50 ? 'badge-warning' : 'badge-danger'}`} style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}>
                          {rec.matchScore}% Match
                        </span>
                      </div>
                      <Link to="/recommendations" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                        Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Core Skills Summary */}
          <div className="glass-card">
            <h2>Your Skills Profile</h2>
            {profile && profile.skills ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {profile.skills.split(',').map((skill, idx) => (
                  <span key={idx} className="badge badge-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                    {skill.trim()}
                  </span>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '1rem' }}>
                <p>No skills linked yet. Add skills in the profile tab or upload a resume to extract them automatically.</p>
                <Link to="/profile" className="btn btn-secondary" style={{ marginTop: '1rem' }}>Add Skills Manually</Link>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: Timeline + Quick Prep */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Quick Actions / Interview Prep */}
          <div className="glass-card" style={{ background: 'linear-gradient(to bottom, rgba(99,102,241,0.08) 0%, rgba(17,24,39,0.7) 100%)' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'white' }}>
              <Sparkles size={20} style={{ color: 'var(--accent-secondary)' }} />
              AI Mock Prep
            </h2>
            <p style={{ fontSize: '0.85rem', marginBottom: '1.5rem' }}>
              Ready to test your technical skills? Start an interactive mock interview session to get evaluated by AI.
            </p>
            <Link to="/mock-interview" className="btn btn-primary" style={{ width: '100%' }}>
              Start Mock Interview
            </Link>
          </div>

          {/* Job Applications Timeline */}
          <div className="glass-card">
            <h2>Recent Applications</h2>
            {applications.length === 0 ? (
              <p style={{ fontSize: '0.9rem', textAlign: 'center', padding: '1rem 0' }}>No active applications. Discover jobs and apply to track updates.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '1rem' }}>
                {applications.slice(0, 4).map((app) => (
                  <div key={app.id} style={{ display: 'flex', gap: '1rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div style={{ 
                        padding: '0.25rem', 
                        background: app.status === 'SELECTED' ? 'rgba(16,185,129,0.15)' : app.status === 'REJECTED' ? 'rgba(239,68,68,0.15)' : 'rgba(99,102,241,0.15)',
                        color: app.status === 'SELECTED' ? 'var(--success-color)' : app.status === 'REJECTED' ? 'var(--error-color)' : 'var(--accent-primary)',
                        borderRadius: '50%'
                      }}>
                        {app.status === 'SELECTED' ? <CheckCircle2 size={16} /> : app.status === 'APPLIED' ? <Clock size={16} /> : <AlertCircle size={16} />}
                      </div>
                      <div style={{ width: '1px', flex: 1, background: 'var(--card-border)', margin: '0.5rem 0' }}></div>
                    </div>
                    <div style={{ flex: 1 }}>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>{app.job.title}</h4>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{app.job.company}</p>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.25rem' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          Match Score: {app.matchScore}%
                        </span>
                        <span className={`badge ${
                          app.status === 'SELECTED' ? 'badge-success' : 
                          app.status === 'REJECTED' ? 'badge-danger' : 
                          app.status === 'SHORTLISTED' ? 'badge-primary' : 'badge-warning'
                        }`} style={{ fontSize: '0.7rem' }}>
                          {app.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
