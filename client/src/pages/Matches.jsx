
import { useEffect, useState } from 'react';
import { api } from '../api.js';

// Interactive 3D card tilt
function tilt(e) {
  const box = e.currentTarget.getBoundingClientRect();

  const x = (e.clientX - box.left) / box.width - 0.5;
  const y = (e.clientY - box.top) / box.height - 0.5;

  e.currentTarget.style.transform = `
    perspective(900px)
    rotateY(${x * 7}deg)
    rotateX(${-y * 7}deg)
    translateY(-5px)
  `;
}

function resetTilt(e) {
  e.currentTarget.style.transform = '';
}

function getInitials(name) {
  return (name || 'User')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

export default function Matches() {
  const [matches, setMatches] = useState(null);
  const [search, setSearch] = useState('');
  const [note, setNote] = useState('');
  const [connecting, setConnecting] = useState(null);

  useEffect(() => {
    api('/matches')
      .then((data) => setMatches(data.matches))
      .catch((e) => setNote(e.message));
  }, []);

  async function connect(receiverId) {
    setConnecting(receiverId);
    setNote('');

    try {
      await api('/connections/request', 'POST', { receiverId });
      setNote('Connection request sent successfully!');
    } catch (err) {
      setNote(err.message);
    } finally {
      setConnecting(null);
    }
  }

  if (!matches) {
    return (
      <div className="matches-loading">
        <div className="matches-spinner"></div>
        <p>{note || 'Finding your learning matches...'}</p>
      </div>
    );
  }

  const shown = matches.filter((m) =>
    (m.canTeachYou || [])
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase().trim())
  );

  return (
    <section className="matches-page">

      <div className="matches-intro">
        <div>
          <span className="matches-eyebrow">
            YOUR LEARNING COMMUNITY
          </span>

          <h2>Find your learning partners</h2>

          <p>
            Connect with people who can teach you something new.
          </p>
        </div>

        <div className="matches-count">
          <span>✦</span>
          <div>
            <strong>{shown.length}</strong>
            <small>People found</small>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="matches-search">
        <span className="matches-search-icon">⌕</span>

        <input
          type="text"
          placeholder="Search by a skill, e.g. Python, React..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {search && (
          <button
            type="button"
            className="matches-clear"
            onClick={() => setSearch('')}
          >
            ✕
          </button>
        )}
      </div>

      {/* Notification */}
      {note && (
        <div className="matches-notice">
          <span>✦</span>
          {note}
          <button onClick={() => setNote('')}>×</button>
        </div>
      )}

      {/* Match cards */}
      {!shown.length ? (
        <div className="matches-empty">
          <div className="matches-empty-icon">⌕</div>
          <h3>No matches found</h3>
          <p>
            Try another skill or update the skills you want to learn
            in your profile.
          </p>
        </div>
      ) : (
        <div className="matches-grid">
          {shown.map((m) => (
            <article
              key={m.user._id}
              className="match-card"
              onMouseMove={tilt}
              onMouseLeave={resetTilt}
            >
              <div className="match-card-top">
                <div className="match-avatar">
                  {getInitials(m.user.name)}
                </div>

                {m.mutual && (
                  <span className="match-mutual">
                    ✦ Mutual match
                  </span>
                )}
              </div>

              <div className="match-person">
                <h3>{m.user.name}</h3>
                <p>Learning community member</p>
              </div>

              <div className="match-divider"></div>

              <div className="match-skill-section">
                <span className="match-label">
                  <span>✧</span> CAN TEACH YOU
                </span>

                <div className="match-skill-list">
                  {(m.canTeachYou || []).map((skill, index) => (
                    <span className="match-skill" key={`${skill}-${index}`}>
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {m.mutual && (
                <div className="match-wants">
                  <span className="match-label">
                    <span>↗</span> WANTS TO LEARN
                  </span>

                  <p>{(m.wantsFromYou || []).join(', ')}</p>
                </div>
              )}

              <button
                className="match-connect-button"
                onClick={() => connect(m.user._id)}
                disabled={connecting === m.user._id}
              >
                {connecting === m.user._id
                  ? 'Sending...'
                  : 'Connect'}
                <span>↗</span>
              </button>

              <div className="match-card-decoration"></div>
            </article>
          ))}
        </div>
      )}

    </section>
  );
}
