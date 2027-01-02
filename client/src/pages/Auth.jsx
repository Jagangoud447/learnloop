
import { useState } from 'react';
import { api } from '../api.js';
import './Auth.css';

export default function Auth({ onDone }) {
  const [isSignup, setSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const form = Object.fromEntries(new FormData(e.target));

    try {
      const result = await api(
        isSignup ? '/auth/signup' : '/auth/login',
        'POST',
        form
      );

      if (!result?.token) {
        throw new Error('Authentication token was not received.');
      }

      localStorage.setItem('token', result.token);

      if (typeof onDone === 'function') {
        onDone();
      }

    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  function switchMode() {
    setSignup(prev => !prev);
    setError('');
    setShowPassword(false);
  }

  return (
    <main className="ll-auth-page">
      <section className="ll-auth-shell">

        <div className="ll-auth-visual">

          <div className="ll-auth-brand">
            <div className="ll-brand-icon">L</div>
            <span>learn<span>loop</span></span>
          </div>

          <div className="ll-visual-content">

            <div className="ll-status">
              <span className="ll-status-dot"></span>
              A COMMUNITY THAT GROWS TOGETHER
            </div>

            <h1>
              Knowledge is
              <br />
              better when
              <br />
              <span>shared.</span>
            </h1>

            <p className="ll-visual-description">
              Meet curious minds, exchange your skills,
              and turn what you know into something
              extraordinary.
            </p>

            <div className="ll-network-scene">

              <div className="ll-network-ring ring-one"></div>
              <div className="ll-network-ring ring-two"></div>
              <div className="ll-network-ring ring-three"></div>

              <svg
                className="ll-network-lines"
                viewBox="0 0 500 350"
                fill="none"
              >
                <path d="M250 175 L100 65 L70 240 L250 175 L405 75 L425 250 L250 175" />
                <path d="M100 65 L405 75 M70 240 L425 250 M100 65 L250 175 L425 250" />
              </svg>

              <div className="ll-network-core">
                <span>∞</span>
                <small>LEARNLOOP</small>
              </div>

              <div className="ll-profile-node profile-one">
                <span>JD</span>
                <small>Design</small>
              </div>

              <div className="ll-profile-node profile-two">
                <span>AK</span>
                <small>Python</small>
              </div>

              <div className="ll-profile-node profile-three">
                <span>SR</span>
                <small>React</small>
              </div>

              <div className="ll-profile-node profile-four">
                <span>MK</span>
                <small>UI/UX</small>
              </div>

              <div className="ll-floating-tag tag-one">
                <span>✦</span> Skill exchange
              </div>

              <div className="ll-floating-tag tag-two">
                <span>↗</span> New connections
              </div>

            </div>

            <div className="ll-visual-bottom">
              <div className="ll-bottom-line"></div>
              <span>TEACH SOMETHING. LEARN SOMETHING.</span>
            </div>

          </div>
        </div>

        {/* Authentication Form */}
        <div className="ll-auth-form-panel">

          <div className="ll-form-top">
            <span className="ll-form-top-label">
              YOUR LEARNING JOURNEY STARTS HERE
            </span>

            <div className="ll-form-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>

          <div className="ll-auth-form">

            <div className="ll-form-heading">
              <div className="ll-form-icon">
                {isSignup ? '✧' : '✦'}
              </div>

              <h2>
                {isSignup ? 'Create account' : 'Welcome back.'}
              </h2>

              <p>
                {isSignup
                  ? 'Join the community and start exchanging skills.'
                  : 'Your next learning experience is waiting.'}
              </p>
            </div>

            <form onSubmit={submit}>

              {isSignup && (
                <div className="ll-field">
                  <label htmlFor="ll-name">Full name</label>

                  <input
                    id="ll-name"
                    name="name"
                    type="text"
                    placeholder="Your full name"
                    autoComplete="name"
                    required
                  />
                </div>
              )}

              <div className="ll-field">
                <label htmlFor="ll-email">Email address</label>

                <input
                  id="ll-email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </div>

              <div className="ll-field">
                <label htmlFor="ll-password">Password</label>

                <div className="ll-password">
                  <input
                    id="ll-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    autoComplete={
                      isSignup ? 'new-password' : 'current-password'
                    }
                    minLength={6}
                    required
                  />

                  <button
                    type="button"
                    className="ll-show-password"
                    onClick={() => setShowPassword(prev => !prev)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              {error && (
                <div className="ll-auth-error">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="ll-auth-submit"
                disabled={loading}
              >
                <span>
                  {loading
                    ? 'Please wait...'
                    : isSignup
                      ? 'Create your account'
                      : 'Sign in to LearnLoop'}
                </span>

                {!loading && (
                  <span className="ll-submit-arrow">↗</span>
                )}
              </button>

            </form>

            <div className="ll-auth-switch">
              <span>
                {isSignup
                  ? 'Already part of LearnLoop?'
                  : 'New to LearnLoop?'}
              </span>

              <button
                type="button"
                onClick={switchMode}
              >
                {isSignup ? 'Sign in' : 'Create an account'}
              </button>
            </div>

          </div>

          <div className="ll-form-footer">
            <span>© 2027 LearnLoop</span>
            <span>Built for curious minds <b>✦</b></span>
          </div>

        </div>

      </section>
    </main>
  );
}
