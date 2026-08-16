import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { UploadCloud, FileText, CheckCircle2, ChevronRight, AlertCircle, RefreshCw } from 'lucide-react';

const ResumeUpload = () => {
  const { apiFetch, token } = useAuth();
  
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [resumeData, setResumeData] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState('');
  
  useEffect(() => {
    const fetchExistingResume = async () => {
      try {
        const data = await apiFetch('/api/profile/resume');
        if (data) {
          setResumeData(data);
          if (data.feedbackJson) {
            setFeedback(JSON.parse(data.feedbackJson));
          }
        }
      } catch (err) {
        // No resume uploaded yet
      }
    };
    fetchExistingResume();
  }, []);

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = () => {
    setDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === 'application/pdf') {
        setFile(droppedFile);
        setError('');
      } else {
        setError('Only PDF format resumes are supported.');
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type === 'application/pdf') {
        setFile(selectedFile);
        setError('');
      } else {
        setError('Only PDF format resumes are supported.');
      }
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      // Use native fetch to handle multipart file upload with auth header
      const response = await fetch('http://localhost:8080/api/profile/resume/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(errText || 'Upload failed');
      }

      const data = await response.json();
      setResumeData(data);
      if (data.feedbackJson) {
        setFeedback(JSON.parse(data.feedbackJson));
      }
      setFile(null);
    } catch (err) {
      setError(err.message || 'Failed to process resume. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1>AI Resume Feedback & Parser</h1>
        <p>Upload your resume in PDF format. FutureHire AI will parse your skills and provide a diagnostic analysis score with improvement suggestions.</p>
      </div>

      <div className="dashboard-grid">
        {/* Left Card: Uploader */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="glass-card">
            <h2>Upload Resume (PDF)</h2>
            <form onSubmit={handleUploadSubmit}>
              <div 
                style={{
                  border: `2px dashed ${dragging ? 'var(--accent-primary)' : 'var(--card-border)'}`,
                  borderRadius: 'var(--border-radius-md)',
                  padding: '3rem 2rem',
                  textAlign: 'center',
                  cursor: 'pointer',
                  background: dragging ? 'rgba(99, 102, 241, 0.05)' : 'rgba(0,0,0,0.1)',
                  transition: 'all var(--transition-fast)',
                  marginBottom: '1.5rem'
                }}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => document.getElementById('resumeFileInput').click()}
              >
                <input 
                  type="file" 
                  id="resumeFileInput" 
                  style={{ display: 'none' }} 
                  accept=".pdf"
                  onChange={handleFileChange}
                />
                <div style={{ display: 'inline-flex', padding: '1rem', background: 'rgba(99,102,241,0.1)', borderRadius: '50%', color: 'var(--accent-primary)', marginBottom: '1rem' }}>
                  <UploadCloud size={32} />
                </div>
                {file ? (
                  <div>
                    <p style={{ fontWeight: 600, color: 'white' }}>{file.name}</p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{(file.size / (1024 * 1024)).toFixed(2)} MB • Click to replace</p>
                  </div>
                ) : (
                  <div>
                    <p style={{ fontWeight: 600, color: 'white', marginBottom: '0.25rem' }}>Drag & drop your PDF resume here</p>
                    <p style={{ fontSize: '0.85rem' }}>or click to browse local files</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Maximum file size: 10MB</p>
                  </div>
                )}
              </div>

              {error && (
                <div className="badge badge-danger" style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--border-radius-sm)', marginBottom: '1rem', fontSize: '0.85rem' }}>
                  <AlertCircle size={14} style={{ verticalAlign: 'middle', marginRight: '0.35rem' }} />
                  {error}
                </div>
              )}

              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ width: '100%', padding: '0.85rem' }}
                disabled={!file || uploading}
              >
                {uploading ? (
                  <>
                    <RefreshCw size={16} className="spinner" style={{ borderLeftColor: '#fff', width: '16px', height: '16px', margin: '0' }} />
                    AI is analyzing resume text...
                  </>
                ) : (
                  'Analyze Resume'
                )}
              </button>
            </form>
          </div>

          {/* Extracted Details Summary */}
          {feedback && (
            <div className="glass-card">
              <h2>Extracted Profile</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Full Name</span>
                  <p style={{ fontWeight: 600, color: 'white' }}>{feedback.name || 'Guest User'}</p>
                </div>
                {feedback.email && (
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Email Address</span>
                    <p style={{ fontWeight: 600, color: 'white' }}>{feedback.email}</p>
                  </div>
                )}
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Education Context</span>
                  <p style={{ fontWeight: 500, color: 'white' }}>{feedback.education || 'N/A'}</p>
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Experience Context</span>
                  <p style={{ fontWeight: 500, color: 'white' }}>{feedback.experience || 'N/A'}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Card: Diagnostics */}
        <div className="glass-card">
          <h2>Diagnostic Results</h2>
          {resumeData ? (
            <div style={{ textAlign: 'center' }}>
              <div className="score-circle-wrapper" style={{ border: '4px solid rgba(255,255,255,0.05)', borderRadius: '50%' }}>
                <span className="score-circle-text">{resumeData.resumeScore}%</span>
              </div>
              <p style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                AI Evaluated Resume Quality: <span style={{ color: 'var(--success-color)', fontWeight: 600 }}>{resumeData.resumeScore >= 80 ? 'Excellent' : 'Needs Optimization'}</span>
              </p>
              
              <div style={{ textAlign: 'left', borderTop: '1px solid var(--card-border)', paddingTop: '1.5rem' }}>
                <h3 style={{ marginBottom: '1rem', color: 'var(--accent-secondary)' }}>Suggestions for Improvement</h3>
                {feedback && feedback.suggestions ? (
                  <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', listStyle: 'none' }}>
                    {feedback.suggestions.map((sug, idx) => (
                      <li key={idx} style={{ display: 'flex', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        <ChevronRight size={16} style={{ color: 'var(--accent-primary)', flexShrink: 0, marginTop: '0.2rem' }} />
                        <span>{sug}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ fontSize: '0.9rem' }}>No recommendations loaded. Run analysis to receive checklists.</p>
                )}

                <h3 style={{ marginTop: '2rem', marginBottom: '1rem', color: 'var(--accent-secondary)' }}>Parsed Technical Skills</h3>
                {feedback && feedback.skills ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {feedback.skills.map((skill, idx) => (
                      <span key={idx} className="badge badge-primary" style={{ fontSize: '0.75rem' }}>
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p style={{ fontSize: '0.9rem' }}>Skills list empty.</p>
                )}
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-secondary)' }}>
              <FileText size={48} style={{ margin: '0 auto 1.5rem', opacity: 0.3 }} />
              <p>No resume processed yet. Use the upload box on the left to start AI diagnostics.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumeUpload;
