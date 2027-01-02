
import { useEffect, useState } from 'react';

import { api } from './api.js';

import Auth from './pages/Auth.jsx';
import Profile from './pages/Profile.jsx';
import Matches from './pages/Matches.jsx';
import Mentors from './pages/Mentors.jsx';
import Connections from './pages/Connections.jsx';
import Chat from './pages/Chat.jsx';
import Quiz from './pages/Quiz.jsx';
import Progress from './pages/Progress.jsx';

const pages = {
  Profile,
  Matches,
  Mentors,
  Connections,
  Quiz,
  Progress,
};

const navigation = [
  { name: 'Profile', icon: '◉', description: 'Your learning space' },
  { name: 'Matches', icon: '✧', description: 'Discover people' },
  { name: 'Mentors', icon: '♧', description: 'Find your mentor' },
  { name: 'Connections', icon: '◎', description: 'Your network' },
  { name: 'Quiz', icon: '✎', description: 'Test your skills' },
  { name: 'Progress', icon: '↗', description: 'Track your growth' },
];

export default function App() {
  const [loggedIn, setLoggedIn] = useState(
    !!localStorage.getItem('token')
  );

  const [tab, setTab] = useState('Profile');
  const [chatConnectionId, setChatConnectionId] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  // Load logged-in user's profile
  useEffect(() => {
    if (!loggedIn) {
      setCurrentUser(null);
      return;
    }

    async function loadUser() {
      try {
        const data = await api('/profile/me');
        setCurrentUser(data);
      } catch (error) {
        console.error('Could not load user profile:', error);
      }
    }

    loadUser();
  }, [loggedIn]);

  // Generate user initials
  const initials = currentUser?.name
    ? currentUser.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(part => part[0].toUpperCase())
        .join('')
    : 'LL';

  // Sidebar logout
  function logout() {
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');

    setCurrentUser(null);
    setChatConnectionId(null);
    setTab('Profile');
    setLoggedIn(false);
  }

  if (!loggedIn || !localStorage.getItem('token')) {
    return <Auth onDone={() => setLoggedIn(true)} />;
  }

  const Page = pages[tab];

  return (
    <div className="ll-app">

      {/* Sidebar */}
      <aside className="ll-sidebar">

        <div className="ll-brand">
          <div className="ll-brand-logo">L</div>

          <div className="ll-brand-text">
            <h2>LearnLoop</h2>
            <span>LEARN • SHARE • GROW</span>
          </div>
        </div>

        <div className="ll-sidebar-section">
          <span className="ll-sidebar-label">WORKSPACE</span>

          <nav className="ll-navigation">
            {navigation.map((item) => (
              <button
                key={item.name}
                type="button"
                className={`ll-nav-item ${
                  tab === item.name ? 'll-nav-active' : ''
                }`}
                onClick={() => setTab(item.name)}
              >
                <span className="ll-nav-icon">
                  {item.icon}
                </span>

                <span className="ll-nav-text">
                  <strong>{item.name}</strong>
                  <small>{item.description}</small>
                </span>

                {tab === item.name && (
                  <span className="ll-nav-indicator" />
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="ll-sidebar-bottom">

          <div className="ll-sidebar-tip">
            <span className="ll-tip-icon">✦</span>
            <strong>Keep growing!</strong>
            <p>
              Every skill you share creates an opportunity to learn.
            </p>
          </div>

          <button
            type="button"
            className="ll-logout-button"
            onClick={logout}
          >
            <span>↪</span>
            Log out
          </button>

        </div>

      </aside>

      {/* Main Workspace */}
      <div className="ll-workspace">

        {/* Topbar */}
        <header className="ll-topbar">

          <div className="ll-breadcrumb">
            <span>Workspace</span>
            <span className="ll-breadcrumb-divider">/</span>
            <strong>
              {tab === 'Chat' ? 'Chat' : tab}
            </strong>
          </div>

          <div className="ll-topbar-right">

            <span className="ll-online-indicator">
              <span />
              Connected
            </span>

            {/* Static user initials - no dropdown */}
            <div
              className="ll-topbar-avatar"
              aria-label="User initials"
              title={currentUser?.name || 'LearnLoop Member'}
            >
              {initials}
            </div>

          </div>

        </header>

        {/* Main Content */}
        <main className="ll-main-content">

          <div className="ll-page-heading">

            <div>
              <span className="ll-eyebrow">
                YOUR LEARNING JOURNEY
              </span>

              <h1>
                {tab === 'Chat'
                  ? 'Your Conversation'
                  : tab === 'Profile'
                  ? 'Welcome to LearnLoop'
                  : tab}
              </h1>

              <p>
                {tab === 'Profile'
                  ? 'Share what you know. Discover what you can learn.'
                  : tab === 'Mentors'
                  ? 'Find people who can guide your learning journey.'
                  : `Explore your ${tab.toLowerCase()} and keep moving forward.`}
              </p>
            </div>

          </div>

          <section className="ll-page-content">

            {tab === 'Connections' ? (

              <Connections
                onOpenChat={(connectionId) => {
                  setChatConnectionId(connectionId);
                  setTab('Chat');
                }}
              />

            ) : tab === 'Chat' ? (

              <Chat
                connectionId={chatConnectionId}
                onBack={() => setTab('Connections')}
              />

            ) : (

              <Page />

            )}

          </section>

        </main>

      </div>

    </div>
  );
}
