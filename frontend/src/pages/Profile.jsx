import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Save, User, BookOpen, GraduationCap, Award, Landmark, MapPin } from 'lucide-react';

const Profile = () => {
  const { apiFetch } = useAuth();

  const [education, setEducation] = useState('');
  const [skills, setSkills] = useState('');
  const [experience, setExperience] = useState('');
  const [preferredJobRole, setPreferredJobRole] = useState('');
  const [preferredLocation, setPreferredLocation] = useState('');
  const [expectedSalary, setExpectedSalary] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await apiFetch('/api/profile');
        if (data) {
          setEducation(data.education || '');
          setSkills(data.skills || '');
          setExperience(data.experience || '');
          setPreferredJobRole(data.preferredJobRole || '');
          setPreferredLocation(data.preferredLocation || '');
          setExpectedSalary(data.expectedSalary || '');
        }
      } catch (err) {
        console.error('Failed to load profile:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');

    try {
      const updated = await apiFetch('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({
          education,
          skills,
          experience,
          preferredJobRole,
          preferredLocation,
          expectedSalary,
        }),
      });
      if (updated) {
        setMessage('Profile updated successfully! Skills parsed.');
      }
    } catch (err) {
      setError(err.message || 'Failed to save profile details.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1>My Professional Profile</h1>
        <p>Keep your profile information updated to refine your smart job match recommendations.</p>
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

      <form onSubmit={handleSave} className="glass-card">
        <h2 style={{ borderBottom: '1px solid var(--card-border)', paddingBottom: '0.75rem', marginBottom: '1.5rem' }}>Core Professional Details</h2>

        <div className="grid-2-col" style={{ margin: '0 0 1.5rem 0' }}>
          <div className="form-group">
            <label className="form-label">
              <GraduationCap size={16} style={{ verticalAlign: 'middle', marginRight: '0.35rem', color: 'var(--accent-primary)' }} />
              Highest Education
            </label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g. B.Tech in Computer Science, MCA" 
              value={education} 
              onChange={(e) => setEducation(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <Award size={16} style={{ verticalAlign: 'middle', marginRight: '0.35rem', color: 'var(--accent-primary)' }} />
              Professional Experience
            </label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g. Fresh Graduate, 2 Years at Infosys" 
              value={experience} 
              onChange={(e) => setExperience(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">
            <BookOpen size={16} style={{ verticalAlign: 'middle', marginRight: '0.35rem', color: 'var(--accent-primary)' }} />
            Skills (Comma-separated)
          </label>
          <textarea 
            className="input-field" 
            rows="3" 
            placeholder="Java, Spring Boot, MySQL, React, Git, REST APIs, Microservices" 
            value={skills} 
            onChange={(e) => setSkills(e.target.value)}
            required
            style={{ resize: 'vertical' }}
          />
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
            List skills separated by commas. These are matched with recruiter postings to calculate compatibility percentages.
          </p>
        </div>

        <h2 style={{ borderBottom: '1px solid var(--card-border)', paddingBottom: '0.75rem', marginTop: '2.5rem', marginBottom: '1.5rem' }}>Preferences & Expectations</h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
          <div className="form-group">
            <label className="form-label">
              <User size={16} style={{ verticalAlign: 'middle', marginRight: '0.35rem', color: 'var(--accent-secondary)' }} />
              Preferred Job Role
            </label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g. Java Developer" 
              value={preferredJobRole} 
              onChange={(e) => setPreferredJobRole(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <MapPin size={16} style={{ verticalAlign: 'middle', marginRight: '0.35rem', color: 'var(--accent-secondary)' }} />
              Preferred Location
            </label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g. Bangalore, Remote" 
              value={preferredLocation} 
              onChange={(e) => setPreferredLocation(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <Landmark size={16} style={{ verticalAlign: 'middle', marginRight: '0.35rem', color: 'var(--accent-secondary)' }} />
              Expected Salary
            </label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g. 8-12 LPA" 
              value={expectedSalary} 
              onChange={(e) => setExpectedSalary(e.target.value)}
            />
          </div>
        </div>

        <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={18} /> {saving ? 'Saving Profile...' : 'Save Profile Details'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Profile;
