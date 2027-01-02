
import { useEffect, useState } from 'react';
import { api } from '../api.js';

function getInitials(name = '') {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || '?';
}

export default function Connections({ onOpenChat }) {
  const [data, setData] = useState(null);
  const [note, setNote] = useState('');
  const [processing, setProcessing] = useState('');

  async function load() {
    try {
      const [me, received, accepted] = await Promise.all([
        api('/profile/me'),
        api('/connections/received'),
        api('/connections/accepted'),
      ]);

      setData({
        myId: me._id,
        requests: (received.requests || []).filter(
          (r) => r?.sender
        ),
        connections: (accepted.connections || []).filter(
          (c) => c?.sender && c?.receiver
        ),
      });

      setNote('');
    } catch (err) {
      setNote(err.message || 'Unable to load connections.');
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function respond(id, status) {
    try {
      setProcessing(id);

      await api(`/connections/${id}/respond`, 'PATCH', { status });

      setNote(
        status === 'accepted'
          ? 'Connection request accepted!'
          : 'Connection request rejected.'
      );

      await load();
    } catch (err) {
      setNote(err.message || 'Unable to update request.');
    } finally {
      setProcessing('');
    }
  }

  if (!data) {
    return (
      <div className="ll-connections-loading">
        {note || 'Loading your connections...'}
      </div>
    );
  }

  return (
    <div className="ll-connections-page">

      {note && (
        <div className="ll-connections-notice" role="status">
          {note}
        </div>
      )}

      {/* Overview */}
      <div className="ll-connections-overview">

        <div className="ll-connection-stat">
          <span className="ll-stat-icon">✉</span>
          <div>
            <strong>{data.requests.length}</strong>
            <span>Pending requests</span>
          </div>
        </div>

        <div className="ll-connection-stat">
          <span className="ll-stat-icon">◎</span>
          <div>
            <strong>{data.connections.length}</strong>
            <span>Your connections</span>
          </div>
        </div>

      </div>

      {/* Incoming requests */}
      <section className="ll-connection-section">

        <div className="ll-connection-section-heading">
          <div>
            <span className="ll-section-eyebrow">NEW PEOPLE</span>
            <h2>Requests for you</h2>
            <p>People interested in exchanging skills with you.</p>
          </div>

          <span className="ll-section-count">
            {data.requests.length} requests
          </span>
        </div>

        {!data.requests.length ? (
          <div className="ll-connection-empty">
            <span>✉</span>
            <h3>You're all caught up!</h3>
            <p>No pending requests at the moment.</p>
          </div>
        ) : (
          <div className="ll-connections-grid">

            {data.requests.map((r) => {
              const senderName = r.sender?.name || 'Unknown user';

              return (
                <article className="ll-person-card" key={r._id}>

                  <div className="ll-person-card-top">
                    <div className="ll-person-avatar">
                      {getInitials(senderName)}
                    </div>

                    <span className="ll-pending-badge">
                      Pending
                    </span>
                  </div>

                  <h3>{senderName}</h3>

                  <div className="ll-person-skills">
                    <span className="ll-skill-label">
                      Can teach
                    </span>

                    <div className="ll-skill-tags">
                      {r.sender.skillsToTeach?.length ? (
                        r.sender.skillsToTeach.map((skill, index) => (
                          <span key={`${skill}-${index}`}>
                            {skill}
                          </span>
                        ))
                      ) : (
                        <small>Not specified</small>
                      )}
                    </div>
                  </div>

                  <div className="ll-person-skills">
                    <span className="ll-skill-label">
                      Wants to learn
                    </span>

                    <div className="ll-skill-tags ll-learn-tags">
                      {r.sender.skillsToLearn?.length ? (
                        r.sender.skillsToLearn.map((skill, index) => (
                          <span key={`${skill}-${index}`}>
                            {skill}
                          </span>
                        ))
                      ) : (
                        <small>Not specified</small>
                      )}
                    </div>
                  </div>

                  <div className="ll-request-actions">
                    <button
                      type="button"
                      className="ll-accept-button"
                      disabled={processing === r._id}
                      onClick={() => respond(r._id, 'accepted')}
                    >
                      {processing === r._id
                        ? 'Please wait...'
                        : '✓ Accept'}
                    </button>

                    <button
                      type="button"
                      className="ll-reject-button"
                      disabled={processing === r._id}
                      onClick={() => respond(r._id, 'rejected')}
                    >
                      Reject
                    </button>
                  </div>

                </article>
              );
            })}

          </div>
        )}

      </section>

      {/* Accepted connections */}
      <section className="ll-connection-section">

        <div className="ll-connection-section-heading">
          <div>
            <span className="ll-section-eyebrow">YOUR COMMUNITY</span>
            <h2>Your connections</h2>
            <p>Continue learning and sharing knowledge together.</p>
          </div>

          <span className="ll-section-count">
            {data.connections.length} people
          </span>
        </div>

        {!data.connections.length ? (
          <div className="ll-connection-empty">
            <span>◎</span>
            <h3>Your network starts here</h3>
            <p>
              Discover people with useful skills and send them
              a connection request from Matches.
            </p>
          </div>
        ) : (
          <div className="ll-connections-grid">

            {data.connections.map((c) => {
              const other =
                String(c.sender._id) === String(data.myId)
                  ? c.receiver
                  : c.sender;

              const otherName = other?.name || 'Unknown user';

              return (
                <article
                  className="ll-person-card ll-connected-card"
                  key={c._id}
                >

                  <div className="ll-person-card-top">
                    <div className="ll-person-avatar ll-connected-avatar">
                      {getInitials(otherName)}
                    </div>

                    <span className="ll-connected-badge">
                      <span />
                      Connected
                    </span>
                  </div>

                  <h3>{otherName}</h3>

                  <p className="ll-person-email">
                    ✉ {other?.email || 'Email unavailable'}
                  </p>

                  <div className="ll-connected-footer">
                    <span>Ready to exchange skills?</span>

                    <button
                      type="button"
                      className="ll-message-button"
                      onClick={() => onOpenChat(c._id)}
                    >
                      Message <span>→</span>
                    </button>
                  </div>

                </article>
              );
            })}

          </div>
        )}

      </section>

    </div>
  );
}
