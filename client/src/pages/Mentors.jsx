
import { useState } from 'react';
import { api } from '../api.js';

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || '?';
}

const popularSkills = [
  'Python',
  'Java',
  'React',
  'JavaScript',
  'SQL',
  'DSA',
  'Django',
  'Machine Learning'
];

export default function Mentors() {
  const [skill, setSkill] = useState('');
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [processing, setProcessing] = useState('');
  const [requested, setRequested] = useState([]);
  const [note, setNote] = useState('');

  async function searchMentors(searchSkill = skill) {
    const query = searchSkill.trim();

    if (!query) {
      setNote('Please enter a skill or course.');
      return;
    }

    try {
      setLoading(true);
      setNote('');
      setSearched(true);
      setSkill(query);

      const data = await api(
        `/mentors/search?skill=${encodeURIComponent(query)}`
      );

      setMentors(data.mentors || []);
    } catch (err) {
      setMentors([]);
      setNote(err.message || 'Could not find mentors.');
    } finally {
      setLoading(false);
    }
  }

  async function sendRequest(mentorId) {
    try {
      setProcessing(mentorId);
      setNote('');

      await api('/connections/request', 'POST', {
        receiverId: mentorId
      });

      setRequested((prev) => [...prev, mentorId]);
      setNote('Your mentor connection request was sent successfully!');
    } catch (err) {
      setNote(err.message || 'Could not send connection request.');
    } finally {
      setProcessing('');
    }
  }

  return (
    <div className="ll-mentors-page">

      {/* Introduction */}
      <section className="ll-mentor-hero">
        <div className="ll-mentor-hero-content">
          <span className="ll-section-eyebrow">
            LEARN FROM PEOPLE
          </span>

          <h2>Find your next mentor.</h2>

          <p>
            Connect with people who have already mastered
            the skills you want to learn.
          </p>
        </div>

        <div className="ll-mentor-hero-decoration">
          <span>✦</span>
          <span>◎</span>
          <span>↗</span>
        </div>
      </section>

      {/* Search */}
      <section className="ll-mentor-search-section">

        <div className="ll-mentor-search-heading">
          <div>
            <span className="ll-section-eyebrow">
              DISCOVER EXPERTS
            </span>
            <h2>What do you want to learn?</h2>
          </div>
        </div>

        <form
          className="ll-mentor-search-box"
          onSubmit={(e) => {
            e.preventDefault();
            searchMentors();
          }}
        >
          <span className="ll-mentor-search-icon">⌕</span>

          <input
            type="text"
            placeholder="Search Python, React, DSA, SQL..."
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Searching...' : 'Find Mentors →'}
          </button>
        </form>

        <div className="ll-mentor-popular">
          <span>Popular skills:</span>

          {popularSkills.map((item) => (
            <button
              type="button"
              key={item}
              onClick={() => searchMentors(item)}
              disabled={loading}
            >
              {item}
            </button>
          ))}
        </div>

      </section>

      {/* Notifications */}
      {note && (
        <div className="ll-mentor-notice" role="status">
          {note}
        </div>
      )}

      {/* Results */}
      {searched && (
        <section className="ll-mentor-results">

          <div className="ll-mentor-results-heading">
            <div>
              <span className="ll-section-eyebrow">
                YOUR SEARCH RESULTS
              </span>

              <h2>
                Mentors for "{skill}"
              </h2>
            </div>

            <span className="ll-section-count">
              {mentors.length} found
            </span>
          </div>

          {loading ? (
            <div className="ll-mentor-empty">
              Searching for mentors...
            </div>
          ) : mentors.length === 0 ? (
            <div className="ll-mentor-empty">
              <span>◎</span>
              <h3>No mentors found yet</h3>
              <p>
                Try another skill or search term.
              </p>
            </div>
          ) : (
            <div className="ll-mentor-grid">

              {mentors.map((mentor) => (
                <article
                  className="ll-mentor-card"
                  key={mentor._id}
                >

                  <div className="ll-mentor-card-top">
                    <div className="ll-mentor-avatar">
                      {getInitials(mentor.name)}
                    </div>

                    <span className="ll-mentor-available">
                      <span />
                      Available
                    </span>
                  </div>

                  <h3>{mentor.name}</h3>

                  <p className="ll-mentor-subtitle">
                    Learn and grow together
                  </p>

                  <div className="ll-mentor-skills">
                    <span className="ll-skill-label">
                      TEACHING SKILLS
                    </span>

                    <div className="ll-skill-tags">
                      {mentor.skillsToTeach?.map((item, index) => (
                        <span key={`${item}-${index}`}>
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  {mentor.verifiedSkills?.length > 0 && (
                    <div className="ll-mentor-verified">
                      <span>✓ Verified skills</span>

                      <div className="ll-skill-tags">
                        {mentor.verifiedSkills.map((item, index) => (
                          <span key={`${item}-${index}`}>
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    className="ll-mentor-connect"
                    disabled={
                      processing === mentor._id ||
                      requested.includes(mentor._id)
                    }
                    onClick={() => sendRequest(mentor._id)}
                  >
                    {processing === mentor._id
                      ? 'Sending...'
                      : requested.includes(mentor._id)
                      ? '✓ Request Sent'
                      : 'Connect with Mentor →'}
                  </button>

                </article>
              ))}

            </div>
          )}

        </section>
      )}

      {!searched && (
        <div className="ll-mentor-welcome">
          <span>✧</span>
          <h3>Your learning journey starts here.</h3>
          <p>
            Search for a skill above to discover people
            who can help you master it.
          </p>
        </div>
      )}

    </div>
  );
}
