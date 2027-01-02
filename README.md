# LearnLoop 🚀

LearnLoop is a peer-to-peer skill exchange and learning platform where users can discover people with complementary skills, connect with mentors and peers, communicate in real time, take quizzes, and track their learning progress.

The goal of LearnLoop is to create a collaborative learning environment where people can share their knowledge, learn new skills, and grow together.

## 🌐 Live Project

**Try the deployed application:**

- 🚀 **Live Project:** https://learnloop-puce-ten.vercel.app/
- 💚 **Backend Health Check:** https://learnloop-backend-8jvz.onrender.com/api/health
- 💻 **GitHub Repository:** https://github.com/Jagangoud447/learnloop

## ✨ Features

- **Authentication:** User registration and login with password hashing and JWT authentication.
- **Profile Management:** View and update user profiles and skills.
- **Skill Matching:** Discover users with complementary skills.
- **Mentorship:** Search for mentors and manage mentor availability.
- **Connections:** Send, receive, accept, or reject connection requests.
- **Real-Time Chat:** Communicate with accepted connections using Socket.IO.
- **AI-Powered Quizzes:** Generate and attempt quizzes using the OpenRouter API.
- **Learning Progress:** View quiz performance and learning progress.

## 🛠️ Tech Stack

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
- OpenRouter API for AI-powered quiz generation.

### Deployment
- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas
- **Version Control:** Git and GitHub

## 🏗️ Application Architecture

LearnLoop follows a client-server architecture.

1. The React frontend handles the user interface and user interactions.
2. The frontend communicates with the Express backend through REST APIs.
3. Express routes handle authentication, profiles, matching, connections, chat, quizzes, and progress.
4. Mongoose models interact with MongoDB to store and retrieve application data.
5. JWT authentication protects authorized API operations.
6. Socket.IO enables real-time communication between accepted connections.
7. The quiz functionality integrates with OpenRouter to generate quiz questions.

### Application Workflow

```text
                 USER
                   |
                   v
          React Frontend
           (React + Vite)
                   |
          REST API / Socket.IO
                   |
                   v
          Node.js + Express
                   |
          -------------------
          |        |        |
          v        v        v
        Auth     Routes   Socket.IO
          |        |        |
          ---------+---------
                   |
                   v
              Mongoose
                   |
                   v
             MongoDB Atlas

          Quiz Generation
                   |
                   v
              OpenRouter
```

## 📁 Project Structure

```text
LearnLoop/
│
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

## ⚙️ Getting Started

Follow these instructions to run LearnLoop locally.

### Prerequisites

- Node.js and npm
- MongoDB database
- OpenRouter API key for AI quiz functionality
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Jagangoud447/learnloop.git
cd learnloop
```

### 2. Set Up the Backend

Navigate to the server directory:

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

Replace the placeholder values with your own credentials.

Start the backend:

```bash
npm start
```

The backend runs on:

```text
http://localhost:5000
```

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

Start the frontend development server:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

### 4. Build for Production

To create a production build of the frontend:

```bash
cd client
npm run build
```

## 🔌 API Endpoints

Base URL:

```text
/api
```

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
| PATCH | `/connections/:id/respond` | Respond to a connection request |
| GET | `/connections/accepted` | Get accepted connections |
| GET | `/chat/:connectionId` | Retrieve conversation |
| POST | `/quiz/start` | Start a quiz |
| POST | `/quiz/:attemptId/submit` | Submit quiz answers |
| GET | `/progress` | Get learning progress |

Most application endpoints require JWT authentication through the Authorization header.

```text
Authorization: Bearer <your_token>
```

## 🧪 Testing and Verification

The following application workflows have been manually tested:

- User registration and login.
- Profile management.
- Skill matching and connection requests.
- Accepting connections and real-time chat.
- Quiz generation and submission.
- Learning progress tracking.

The deployed frontend and backend health endpoint were also checked.

**Testing approach:**
- Verified the main user workflows through the application.
- Checked API responses during development and debugging.
- Investigated backend and database connection issues.
- Verified authentication and authorization logic through source-code inspection.

Note: These are manual functional checks and code inspections, not results from an automated test suite.

## 🤖 AI-Assisted Development Using Code0

The Code0 VS Code extension was used as a read-only code review and analysis tool during LearnLoop development.

It helped inspect the existing implementation, identify potential improvement areas, and improve understanding of the project's architecture and backend logic.

Code0 was not authorized to modify project source files. Its findings were independently reviewed against the actual implementation.

### Activity 1: MERN Architecture Review

**Objective:** Understand the project structure and evaluate the separation of frontend, backend, routes, models, and middleware.

**How Code0 helped:**
- Inspected the overall MERN application architecture.
- Reviewed the organization of frontend and backend files.
- Highlighted potential improvements related to maintainability, modularity, and scalability.

**Independent verification:**
- Reviewed the actual client and server directory structures.
- Compared the architectural observations with the existing implementation.

**Outcome:** Obtained a better understanding of the application's architecture and identified potential areas for future improvement without modifying source code.

### Activity 2: Backend API Quality Review

**Objective:** Review backend route implementation, request validation, error handling, database operations, and authentication usage.

**How Code0 helped:**
- Analysed Express route files.
- Reported potential issues involving request validation and error handling.
- Reviewed database query patterns and backend maintainability.

**Independent verification:**
- Compared the reported findings with the actual Express routes and Mongoose operations.
- Checked whether the reported issues were supported by the implementation.
- Distinguished genuine improvement opportunities from findings that were not applicable.

**Outcome:** Improved understanding of backend API quality and identified areas that could be improved in future development. No source files were modified.

### Activity 3: Authentication and Security Review

**Objective:** Evaluate authentication, password handling, JWT verification, authorization, and frontend token management.

**How Code0 helped:**
- Reviewed password hashing and authentication flows.
- Analysed JWT middleware and token verification.
- Inspected frontend token storage and API authorization.
- Reviewed Socket.IO authentication and chat access checks.

**Independent verification:**
- Inspected the User model and authentication routes.
- Verified that passwords are hashed using bcrypt during signup.
- Reviewed JWT authentication middleware.
- Checked frontend token handling in the API helper.
- Inspected Socket.IO authorization checks for accepted connection members.

**Outcome:** Improved understanding of the application's authentication and access-control implementation. Potential hardening recommendations were distinguished from confirmed vulnerabilities. No source files were modified.

### Responsible Use of AI Tools

Code0 was used to support code understanding and review, not as a replacement for independent development or verification.

All reported findings were evaluated against the actual source code before being accepted or rejected. The developer retained responsibility for understanding the implementation and deciding whether changes were necessary.

## 🔐 Security

- Passwords are hashed using bcryptjs before being stored.
- JWT is used for authentication.
- Protected operations verify user authorization.
- Environment variables are used for database credentials and API secrets.
- Secret environment files should not be committed to GitHub.

## 🚀 Future Improvements

Potential areas for future improvement include:

- Adding automated backend and frontend tests.
- Improving consistency of API validation and error handling.
- Adding rate limiting and security-related HTTP headers.
- Improving code modularity as the application grows.
- Expanding automated testing of real-time chat and quiz workflows.

## 👨‍💻 Repository

**GitHub:** https://github.com/Jagangoud447/learnloop

---

**LearnLoop — Learn Together. Grow Together.**
## Screenshots

### Login Page
![LearnLoop Login](screenshots/login.png)

### Dashboard
![LearnLoop Dashboard](screenshots/dashboard.png)

### Mentors
![LearnLoop Mentors](screenshots/mentors.png)

### Progress Tracking
![LearnLoop Progress](screenshots/progress.png)

