# LearnLoop

A peer-to-peer skill exchange and learning platform where users can discover people with complementary skills, connect with mentors and peers, communicate, take quizzes, and track their learning progress.

## Features

- **Authentication:** User registration and login.
- **Profile Management:** View and update user profiles.
- **Skill Matching:** Discover users with complementary skills.
- **Mentorship:** Search for mentors and manage mentor availability.
- **Connections:** Send, receive, accept, or reject connection requests.
- **Real-Time Chat:** Communicate with accepted connections.
- **AI-Powered Quizzes:** Generate and attempt quizzes.
- **Learning Progress:** View quiz performance and learning progress.

## Tech Stack

### Frontend
- React 19
- Vite 8
- JavaScript
- CSS
- Socket.IO Client

### Backend
- Node.js
- Express 5
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs
- Socket.IO

### AI Integration
- OpenRouter API for quiz generation.

## Project Structure

```text
LearnLoop/
├── client/
│   ├── src/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   └── package.json
│
├── server/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── index.js
│   └── package.json
│
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB database
- OpenRouter API key for AI quiz functionality

### 1. Clone the Repository

```bash
git clone https://github.com/Jagangoud447/learnloop.git
cd learnloop
```

### 2. Set Up the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
OPENROUTER_API_KEY=your_openrouter_api_key
```

Start the backend:

```bash
node index.js
```

The backend runs on `http://localhost:5000` by default.

### 3. Set Up the Frontend

Open another terminal from the project root:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## API Endpoints

Base URL: `/api`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check server health |
| POST | `/auth/signup` | Register a user |
| POST | `/auth/login` | Log in |
| GET | `/profile/me` | Get current profile |
| PUT | `/profile/me` | Update profile |
| PUT | `/profile/mentor-availability` | Update mentor availability |
| GET | `/mentors/search` | Search mentors |
| GET | `/matches` | Find skill matches |
| POST | `/connections/request` | Send connection request |
| GET | `/connections/received` | Get received requests |
| PATCH | `/connections/:id/respond` | Respond to a request |
| GET | `/connections/accepted` | Get accepted connections |
| GET | `/chat/:connectionId` | Retrieve conversation |
| POST | `/quiz/start` | Start a quiz |
| POST | `/quiz/:attemptId/submit` | Submit quiz answers |
| GET | `/progress` | Get learning progress |

Most application endpoints require JWT authentication.

## Development

Build the frontend for production:

```bash
cd client
npm run build
```

## Security

- Passwords are hashed using bcryptjs.
- JWT is used for authentication.
- Environment variables are used for database credentials and API secrets.
- Secret environment files should not be committed to GitHub.

## Repository

[GitHub – LearnLoop](https://github.com/Jagangoud447/learnloop)