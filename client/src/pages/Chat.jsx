
import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { api } from '../api.js';

const SOCKET_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function Chat({ connectionId, onBack }) {
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  const [messages, setMessages] = useState([]);
  const [myId, setMyId] = useState('');
  const [text, setText] = useState('');
  const [note, setNote] = useState('Loading conversation...');
  const [joined, setJoined] = useState(false);

  useEffect(() => {
    let active = true;
    let socket;

    async function startChat() {
      try {
        const [me, history] = await Promise.all([
          api('/profile/me'),
          api(`/chat/${connectionId}`),
        ]);

        if (!active) return;

        setMyId(me._id);
        setMessages(history.messages);
        setNote('');

        const token = localStorage.getItem('token');

        socket = io(SOCKET_URL, {
          auth: { token },
        });

        socketRef.current = socket;

        socket.on('connect', () => {
          socket.emit('join_chat', { connectionId });
        });

        socket.on('chat_joined', () => {
          setJoined(true);
          setNote('');
        });

        socket.on('new_message', (message) => {
          setMessages((previous) => {
            if (previous.some((item) => item._id === message._id)) {
              return previous;
            }

            return [...previous, message];
          });
        });

        socket.on('chat_error', (message) => {
          setNote(message);
        });

        socket.on('connect_error', (error) => {
          setJoined(false);
          setNote(error.message || 'Unable to connect to chat');
        });

        socket.on('disconnect', () => {
          setJoined(false);
          setNote('Disconnected. Reconnecting...');
        });

      } catch (error) {
        if (active) {
          setNote(error.message);
        }
      }
    }

    startChat();

    return () => {
      active = false;

      if (socket) {
        socket.disconnect();
      }

      socketRef.current = null;
    };
  }, [connectionId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    });
  }, [messages]);

  function sendMessage(e) {
    e.preventDefault();

    const messageText = text.trim();

    if (!messageText || !joined || !socketRef.current) {
      return;
    }

    socketRef.current.emit('send_message', {
      connectionId,
      text: messageText,
    });

    setText('');
  }

  return (
    <section className="chat-page">

      <header className="chat-header">

        <div className="chat-header-left">
          <button
            className="chat-back-button"
            onClick={onBack}
            type="button"
          >
            <span>←</span> Back to Connections
          </button>

          <div className="chat-heading">
            <div className="chat-heading-icon">✉</div>

            <div>
              <h2>LearnLoop Chat</h2>
              <p>Connect, share and learn together</p>
            </div>
          </div>
        </div>

        <div className={`chat-status ${joined ? 'online' : 'offline'}`}>
          <span className="chat-status-dot"></span>
          {joined ? 'Connected' : 'Connecting...'}
        </div>

      </header>

      <div className="chat-conversation">

        <div className="chat-welcome">
          <span>✦</span>
          <p>Your learning conversation starts here.</p>
        </div>

        {messages.length === 0 && (
          <div className="chat-empty">
            <div className="chat-empty-icon">💬</div>
            <h3>Start a conversation</h3>
            <p>Say hello and begin sharing knowledge!</p>
          </div>
        )}

        <div className="chat-message-list">

          {messages.map((message) => {
            const senderId =
              message.sender?._id || message.sender;

            const mine = senderId === myId;

            return (
              <div
                key={message._id}
                className={`chat-message-row ${mine ? 'mine' : 'theirs'}`}
              >

                {!mine && (
                  <div className="chat-message-avatar">
                    {message.sender?.name?.charAt(0)?.toUpperCase() || '?'}
                  </div>
                )}

                <div className={`chat-message-bubble ${mine ? 'mine' : 'theirs'}`}>

                  <span className="chat-sender-name">
                    {mine ? 'You' : message.sender?.name || 'User'}
                  </span>

                  <p>{message.text}</p>

                  <span className="chat-message-time">
                    {new Date(message.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>

                </div>

              </div>
            );
          })}

          <div ref={messagesEndRef} />

        </div>

      </div>

      {note && (
        <p className="chat-note">{note}</p>
      )}

      <form className="chat-composer" onSubmit={sendMessage}>

        <div className="chat-input-wrapper">
          <span className="chat-input-icon">✎</span>

          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a message..."
            disabled={!joined}
          />
        </div>

        <button
          className="chat-send-button"
          type="submit"
          disabled={!joined || !text.trim()}
        >
          Send <span>➤</span>
        </button>

      </form>

      <div className="chat-footer-text">
        <span>✦</span> Every conversation is an opportunity to learn.
      </div>

    </section>
  );
}
