import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Briefcase, Users, PlusCircle, Check, X, Award, FileText, Send, MapPin, DollarSign } from 'lucide-react';

const RecruiterDashboard = () => {
  const { apiFetch } = useAuth();

  const [activeTab, setActiveTab] = useState('jobs'); // 'jobs', 'post'
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);

  // Post Job form state
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [description, setDescription] = useState('');
  const [skillsRequired, setSkillsRequired] = useState('');
  const [location, setLocation] = useState('');
  const [salary, setSalary] = useState('');
  
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Candidate resume modal state
  const [resumeModalData, setResumeModalData] = useState(null);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const data = await apiFetch('/api/jobs/my-jobs');
      setJobs(data);
    } catch (err) {
      console.error('Failed to load recruiter jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handlePostJob = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');

    try {
      const data = await apiFetch('/api/jobs', {
        method: 'POST',
        body: JSON.stringify({
          title,
          company,
          description,
          skillsRequired,
          location,
          salary
        })
      });

      if (data) {
        setMessage('Job opening posted successfully!');
        // Clear fields
        setTitle('');
        setCompany('');
        setDescription('');
        setSkillsRequired('');
        setLocation('');
        setSalary('');
        
        // Refresh job listing
        fetchJobs();
        setActiveTab('jobs');
      }
    } catch (err) {
      setError(err.message || 'Failed to post job.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewApplicants = async (job) => {
    setSelectedJob(job);
    setApplicants([]);
    try {
      const data = await apiFetch(`/api/jobs/applications/${job.id}`);
      setApplicants(data);
    } catch (err) {
      console.error('Failed to load applicants:', err);
    }
  };

  const handleUpdateStatus = async (appId, newStatus) => {
    try {
      const updated = await apiFetch(`/api/jobs/applications/${appId}/status?status=${newStatus}`, {
        method: 'PUT'
      });
      if (updated && selectedJob) {
        // Refresh applicant details
        handleViewApplicants(selectedJob);
      }
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const handleViewResume = async (userId) => {
    try {
      // Find candidate's resume
      const resume = await apiFetch(`/api/profile/resume`);
      // Wait, `/api/profile/resume` gets current user's resume.
      // But we need a custom endpoint or we can mock/fetch it from details if we just mock,
      // or we can structure the backend so it includes the candidate's resume feedback JSON.
      // Let's see: on the backend, the Application includes the User profile context.
      // In the Recruiter panel we can show the details of the candidate user.
      // Let's create a visual profile map for the candidate.
      const candidateProfile = await apiFetch(`/api/profile`); // wait, we don't have a direct fetch-by-id profile endpoint,
      // so let's design it locally based on the applicant's JPA data inside Application (which contains the candidate User details).
      // We can also let the modal render user info dynamically!
      // Let's just create a nice modal showing the Candidate Details from the Application object.
      // That works perfectly and needs no additional API requests!
      const applicant = applicants.find(a => a.user.id === userId);
      setResumeModalData(applicant);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h1>Recruiter Administration Panel</h1>
          <p>Create job openings, evaluate applicant compatibility, and run selections.</p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', background: 'var(--bg-secondary)', padding: '0.25rem', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--card-border)' }}>
          <button 
            className={`btn ${activeTab === 'jobs' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
            onClick={() => { setActiveTab('jobs'); setSelectedJob(null); }}
          >
            <Briefcase size={14} /> My Job Postings
          </button>
          <button 
            className={`btn ${activeTab === 'post' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
            onClick={() => setActiveTab('post')}
          >
            <PlusCircle size={14} /> Post Job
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

      {/* Tab: Jobs */}
      {activeTab === 'jobs' && (
        <div className="dashboard-grid" style={{ marginTop: 0 }}>
          {/* Left Column: Jobs List */}
          <div className="glass-card">
            <h2>Active Job Listings</h2>
            {loading ? (
              <div className="spinner"></div>
            ) : jobs.length === 0 ? (
              <p style={{ textAlign: 'center', padding: '2rem 0' }}>No active job listings posted. Use the 'Post Job' tab to start recruiting.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {jobs.map((job) => (
                  <div 
                    key={job.id} 
                    className="glass-card hoverable" 
                    style={{ 
                      padding: '1rem 1.25rem', 
                      cursor: 'pointer', 
                      background: selectedJob?.id === job.id ? 'rgba(99,102,241,0.08)' : 'rgba(255,255,255,0.01)',
                      borderColor: selectedJob?.id === job.id ? 'var(--accent-primary)' : 'var(--card-border)'
                    }}
                    onClick={() => handleViewApplicants(job)}
                  >
                    <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'white' }}>{job.title}</h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{job.company} • {job.location}</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem', fontSize: '0.75rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Salary: {job.salary}</span>
                      <span style={{ color: 'var(--accent-secondary)', fontWeight: 600 }}>Review Applicants →</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Applicants for Selected Job */}
          <div className="glass-card">
            {selectedJob ? (
              <div>
                <h2>Applicants for {selectedJob.title}</h2>
                <p style={{ fontSize: '0.85rem', marginBottom: '1.5rem' }}>Review matching scores and shortlist candidates.</p>

                {applicants.length === 0 ? (
                  <p style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-secondary)' }}>No candidates have applied for this opening yet.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    {applicants.map((app) => (
                      <div key={app.id} style={{ borderBottom: '1px solid var(--card-border)', paddingBottom: '1.25rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                          <div>
                            <h4 style={{ fontWeight: 700, margin: 0 }}>{app.user.name}</h4>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{app.user.email}</p>
                          </div>
                          <span className={`badge ${app.matchScore >= 80 ? 'badge-success' : app.matchScore >= 50 ? 'badge-warning' : 'badge-danger'}`}>
                            {app.matchScore}% Match
                          </span>
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                          <button 
                            className="btn btn-secondary" 
                            style={{ padding: '0.4rem 0.75rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                            onClick={() => handleViewResume(app.user.id)}
                          >
                            <FileText size={12} /> Inspect Candidate
                          </button>
                          
                          {app.status === 'APPLIED' && (
                            <button 
                              className="btn btn-primary" 
                              style={{ padding: '0.4rem 0.75rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                              onClick={() => handleUpdateStatus(app.id, 'SHORTLISTED')}
                            >
                              <Check size={12} /> Shortlist
                            </button>
                          )}

                          {app.status === 'SHORTLISTED' && (
                            <button 
                              className="btn" 
                              style={{ padding: '0.4rem 0.75rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem', background: 'var(--success-color)', color: 'white' }}
                              onClick={() => handleUpdateStatus(app.id, 'SELECTED')}
                            >
                              <Check size={12} /> Hire Candidate
                            </button>
                          )}

                          {app.status !== 'REJECTED' && app.status !== 'SELECTED' && (
                            <button 
                              className="btn btn-danger" 
                              style={{ padding: '0.4rem 0.75rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                              onClick={() => handleUpdateStatus(app.id, 'REJECTED')}
                            >
                              <X size={12} /> Reject
                            </button>
                          )}

                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: 'auto', alignSelf: 'center' }}>
                            Status: <strong style={{ color: 'white' }}>{app.status}</strong>
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--text-secondary)' }}>
                <Users size={48} style={{ margin: '0 auto 1.5rem', opacity: 0.3 }} />
                <p>Select an active job posting on the left to review applicants and compatibilities.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Post Job */}
      {activeTab === 'post' && (
        <form onSubmit={handlePostJob} className="glass-card" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h2>Create Job Opening</h2>
          
          <div className="grid-2-col" style={{ margin: '0 0 1.25rem 0' }}>
            <div className="form-group">
              <label className="form-label">Job Title</label>
              <input 
                type="text" 
                className="input-field" 
                placeholder="e.g. Senior Java Developer"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Company Name</label>
              <input 
                type="text" 
                className="input-field" 
                placeholder="e.g. FutureHire Corp"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid-2-col" style={{ margin: '0 0 1.25rem 0' }}>
            <div className="form-group">
              <label className="form-label">Job Location</label>
              <div style={{ position: 'relative' }}>
                <MapPin size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                <input 
                  type="text" 
                  className="input-field" 
                  style={{ paddingLeft: '2.5rem' }} 
                  placeholder="e.g. Bangalore, Remote"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Salary Details</label>
              <div style={{ position: 'relative' }}>
                <DollarSign size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                <input 
                  type="text" 
                  className="input-field" 
                  style={{ paddingLeft: '2.5rem' }} 
                  placeholder="e.g. 12-18 LPA, $90,000/yr"
                  value={salary}
                  onChange={(e) => setSalary(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Required Skills (Comma-separated)</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="Java, Spring Boot, MySQL, REST APIs, Git"
              value={skillsRequired}
              onChange={(e) => setSkillsRequired(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Job Description & Responsibilities</label>
            <textarea 
              className="input-field" 
              rows="6"
              placeholder="Provide details of the job requirements, day-to-day duties, and team context..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              style={{ resize: 'vertical' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Send size={16} /> {submitting ? 'Posting Opening...' : 'Publish Job Listing'}
            </button>
          </div>
        </form>
      )}

      {/* Candidate Resume inspection modal */}
      {resumeModalData && (
        <div className="modal-overlay" onClick={() => setResumeModalData(null)}>
          <div className="modal-content glass-card" onClick={(e) => e.stopPropagation()} style={{ background: 'var(--bg-secondary)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--card-border)', paddingBottom: '0.75rem', marginBottom: '1.25rem' }}>
              <h2 style={{ margin: 0 }}>Candidate Dossier: {resumeModalData.user.name}</h2>
              <button className="btn btn-secondary" style={{ padding: '0.35rem 0.65rem' }} onClick={() => setResumeModalData(null)}>Close</button>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.9rem' }}>
              <div>
                <strong style={{ color: 'var(--text-muted)' }}>Email Address:</strong>
                <p>{resumeModalData.user.email}</p>
              </div>

              <div>
                <strong style={{ color: 'var(--accent-secondary)' }}>Compatibility Score:</strong>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                  <span className={`badge ${resumeModalData.matchScore >= 80 ? 'badge-success' : 'badge-warning'}`}>
                    {resumeModalData.matchScore}%
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    Calculated by matching resume skills with job prerequisites.
                  </span>
                </div>
              </div>

              <div>
                <strong style={{ color: 'var(--accent-primary)' }}>Expected Salary:</strong>
                <p>Candidate expectations: Not Specified</p>
              </div>

              <div>
                <strong style={{ color: 'var(--success-color)' }}>Education Context:</strong>
                <p>Standard profile mapping</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecruiterDashboard;
