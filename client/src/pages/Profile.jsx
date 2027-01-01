
import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Profile() {
  const [user, setUser] = useState(null);
  const [teach, setTeach] = useState('');
  const [learn, setLearn] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [mentorSaving, setMentorSaving] = useState(false);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const data = await api('/profile/me');

        setUser(data);
        setTeach((data.skillsToTeach || []).join(', '));
        setLearn((data.skillsToLearn || []).join(', '));
      } catch (error) {
        setNote(error.message || 'Unable to load profile.');
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, []);

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setNote('');

    const skillsToTeach = teach
      .split(',')
      .map(skill => skill.trim())
      .filter(Boolean);

    const skillsToLearn = learn
      .split(',')
      .map(skill => skill.trim())
      .filter(Boolean);

    try {
      const updatedUser = await api('/profile/me', 'PUT', {
        skillsToTeach,
        skillsToLearn,
      });

      setUser(updatedUser);
      setTeach((updatedUser.skillsToTeach || skillsToTeach).join(', '));
      setLearn((updatedUser.skillsToLearn || skillsToLearn).join(', '));
      setNote('Your profile has been updated successfully.');
    } catch (error) {
      setNote(error.message || 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleMentorAvailability() {
    const nextStatus = !user.availableAsMentor;

    if (nextStatus && !(user.skillsToTeach || []).length) {
      setNote('Please add at least one teaching skill before becoming a mentor.');
      return;
    }

    try {
      setMentorSaving(true);
      setNote('');

      const result = await api(
        '/profile/mentor-availability',
        'PUT',
        { availableAsMentor: nextStatus }
      );

      setUser(prev => ({
        ...prev,
        availableAsMentor: result.availableAsMentor
      }));

      setNote(
        result.availableAsMentor
          ? 'You are now visible in Find Mentors!'
          : 'Your mentor availability has been disabled.'
      );
    } catch (error) {
      setNote(error.message || 'Unable to update mentor availability.');
    } finally {
      setMentorSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="loading-spinner"></div>
        <p>Loading your profile...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="profile-error card">
        <h2>Unable to load profile</h2>
        <p>{note}</p>
      </div>
    );
  }

  const verifiedSkills = user.verifiedSkills || [];
  const teachingSkills = user.skillsToTeach || [];
  const learningSkills = user.skillsToLearn || [];
  const isMentor = user.availableAsMentor || false;

  const initials = user.name
    .split(' ')
    .map(part => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="profile-page">

      <div className="profile-heading">
        <div>
          <span className="profile-eyebrow">YOUR SPACE</span>
          <h1>My Profile</h1>
          <p>Manage your skills and showcase what you know.</p>
        </div>
      </div>

      <section className="profile-hero">
        <div className="profile-avatar">
          {initials}
        </div>

        <div className="profile-identity">
          <h2>{user.name}</h2>
          <p>{user.email}</p>
          <span className="profile-member-badge">
            LearnLoop Member
          </span>
        </div>
      </section>

      {/* Mentor availability */}
      <section className="ll-mentor-availability-card">

        <div className="ll-mentor-availability-info">
          <span className="ll-mentor-availability-icon">✦</span>

          <div>
            <span className="profile-eyebrow">SHARE YOUR KNOWLEDGE</span>
            <h2>Become a Mentor</h2>

            <p>
              Help other learners by teaching the skills
              you already know.
            </p>

            <span className={
              isMentor
                ? 'll-mentor-status ll-mentor-status-active'
                : 'll-mentor-status'
            }>
              <span />
              {isMentor ? 'You are available as a mentor' : 'You are currently hidden from mentor search'}
            </span>
          </div>
        </div>

        <button
          type="button"
          className={`ll-mentor-toggle ${isMentor ? 'active' : ''}`}
          onClick={toggleMentorAvailability}
          disabled={mentorSaving}
          aria-pressed={isMentor}
          aria-label="Toggle mentor availability"
        >
          <span className="ll-mentor-toggle-circle" />
        </button>

        <div className="ll-mentor-availability-footer">
          {mentorSaving
            ? 'Updating your availability...'
            : isMentor
            ? 'Other members can now discover you in Find Mentors.'
            : 'Turn this on to appear when learners search for your teaching skills.'}
        </div>

      </section>

      <section className="profile-overview">
        <div className="profile-overview-card">
          <span className="profile-overview-icon">🎓</span>
          <div>
            <h3>{teachingSkills.length}</h3>
            <p>Skills to Teach</p>
          </div>
        </div>

        <div className="profile-overview-card">
          <span className="profile-overview-icon">📚</span>
          <div>
            <h3>{learningSkills.length}</h3>
            <p>Skills to Learn</p>
          </div>
        </div>

        <div className="profile-overview-card">
          <span className="profile-overview-icon">🏅</span>
          <div>
            <h3>{verifiedSkills.length}</h3>
            <p>Verified Skills</p>
          </div>
        </div>
      </section>

      <div className="profile-content-grid">

        <form className="profile-edit-card" onSubmit={save}>
          <div className="profile-section-heading">
            <div>
              <span className="profile-section-icon">✏️</span>
              <h2>Edit Your Skills</h2>
            </div>
            <p>Update the skills you can share and the ones you want to develop.</p>
          </div>

          <label htmlFor="teach">
            Skills I Can Teach
          </label>

          <textarea
            id="teach"
            value={teach}
            onChange={e => setTeach(e.target.value)}
            placeholder="Example: Python, React, JavaScript"
            rows={4}
          />

          <small>Separate each skill with a comma.</small>

          <label htmlFor="learn">
            Skills I Want to Learn
          </label>

          <textarea
            id="learn"
            value={learn}
            onChange={e => setLearn(e.target.value)}
            placeholder="Example: MongoDB, Node.js, UI Design"
            rows={4}
          />

          <small>Separate each skill with a comma.</small>

          <button
            type="submit"
            className="profile-save-button"
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>

          {note && (
            <p className="profile-note" role="status">
              {note}
            </p>
          )}
        </form>

        <div className="profile-skills-card">
          <div className="profile-section-heading">
            <div>
              <span className="profile-section-icon">🏆</span>
              <h2>Verified Skills</h2>
            </div>
            <p>Skills you've successfully demonstrated through quizzes.</p>
          </div>

          {verifiedSkills.length > 0 ? (
            <div className="profile-skill-list">
              {verifiedSkills.map((skill, index) => (
                <span className="profile-verified-skill" key={index}>
                  <span>✓</span>
                  {typeof skill === 'string' ? skill : skill.name}
                </span>
              ))}
            </div>
          ) : (
            <div className="profile-empty-state">
              <span>🌱</span>
              <h3>No verified skills yet</h3>
              <p>
                Complete a skill quiz and pass it to earn your first verified skill.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
