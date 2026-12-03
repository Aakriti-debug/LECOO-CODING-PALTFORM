# Leecoo — Online Coding Practice Platform

Leecoo is a full-stack coding practice platform built to help users solve programming problems, run and submit code, review their submissions, and get DSA-focused assistance through an AI chatbot. It also includes an admin area for managing coding problems and uploading solution videos.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Core Workflows](#core-workflows)
- [Project Structure](#project-structure)
- [Database Models](#database-models)
- [API Endpoints](#api-endpoints)
- [Environment Variables](#environment-variables)
- [Installation and Local Setup](#installation-and-local-setup)
- [Important Integration Notes](#important-integration-notes)

## Features

### For learners

- **Account registration and login** with password hashing.
- **Cookie-based authentication** using JWT.
- **Problem catalogue** with difficulty and topic filters.
- **Problem workspace** with problem description, examples, code editor, test results, solutions, submission history, and an AI chat tab.
- **Multi-language coding** with JavaScript, Java, and C++.
- **Run code** against visible test cases.
- **Submit solutions** against hidden test cases.
- **Submission history** showing language, status, runtime, memory, passed test cases, submission time, and submitted code.
- **Solved-problem tracking** for the logged-in user.
- **DSA-focused AI assistant** powered by Google Gemini on the backend.

### For administrators

- **Admin-only routes and APIs** protected by role-based middleware.
- Create, update, and delete coding problems.
- Configure problem descriptions, difficulty, tags, visible and hidden test cases, starter code, and reference solutions.
- Generate a signed Cloudinary upload request and upload solution videos.
- Save video metadata and request video deletion.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, JavaScript |
| UI and styling | Tailwind CSS, DaisyUI, Lucide React |
| Code editor | Monaco Editor (`@monaco-editor/react`) |
| Client state | Redux Toolkit, React Redux |
| Forms and validation | React Hook Form, Zod |
| HTTP requests | Axios |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens, bcrypt, cookie-parser |
| Token invalidation | Redis |
| Code execution | Judge0 API through RapidAPI |
| AI assistance | Google Gemini API (`@google/genai`) |
| Video storage | Cloudinary |

## System Architecture

```mermaid
flowchart LR
    U[User / Admin] --> FE[React + Vite Frontend]
    FE -->|Axios + HTTP requests| BE[Express Backend]
    BE --> AUTH[JWT Authentication<br/>User / Admin Middleware]
    BE --> DB[(MongoDB<br/>Mongoose Models)]
    BE --> REDIS[(Redis<br/>Blocked Token Store)]
    BE --> J0[Judge0 API]
    BE --> GEM[Google Gemini API]
    BE --> CL[Cloudinary]
```

The frontend communicates with the Express API through an Axios client configured with cookies. The backend connects to MongoDB and Redis during startup. External services are used for code execution, AI responses, and video storage.

## Core Workflows

### 1. Authentication and authorization

1. A user registers or logs in from the React interface.
2. The backend validates registration fields and hashes the password with bcrypt.
3. The backend signs a JWT containing the user's ID, email, and role.
4. The token is stored in a cookie and sent with credentialed frontend requests.
5. `userMiddleware` verifies the JWT, loads the user, and checks Redis for a blocked-token entry.
6. `adminMiddleware` performs the same checks and additionally requires the `admin` role.
7. On logout, the token is added to Redis with an expiry matching the JWT expiry, and the cookie is cleared.

### 2. Code execution and submission

```mermaid
flowchart TD
    A[User writes code in Monaco Editor] --> B{Choose action}
    B -->|Run| C[Send code and language]
    B -->|Submit| D[Create pending submission record]
    C --> E[Use visible test cases]
    D --> F[Use hidden test cases]
    E --> G[Send batch to Judge0]
    F --> G
    G --> H[Collect Judge0 result tokens]
    H --> I[Poll for completed results]
    I --> J[Calculate status, runtime and memory]
    J --> K[Return run result or update submission]
    K --> L[Show result in frontend]
```

- The language mapping in `problemUtility.js` supports C++, Java, and JavaScript.
- **Run** uses the problem's visible test cases and returns the execution result.
- **Submit** first creates a pending submission, evaluates the code against hidden test cases, and updates the stored status and execution metrics.
- Accepted submissions are added to the user's `problemSolved` list.

### 3. AI coding assistant

The backend AI controller uses the Google Gemini SDK and the `gemini-1.5-flash` model. Its system instruction positions the assistant as a DSA tutor that can provide hints, review code, explain approaches, discuss complexity, and suggest test cases while keeping help tied to the current problem.

The AI API is protected by user authentication.

### 4. Admin problem management

Administrators can create, update, and delete problems. A problem stores its title, description, difficulty, topic tag, visible and hidden test cases, starter code, reference solutions, and creator reference.

When a problem is created or updated, the backend checks its reference solutions against the visible test cases through Judge0 before saving the problem.

### 5. Solution video upload

The admin video workflow uses a signed Cloudinary upload:

1. The frontend requests an upload signature from the backend.
2. The backend creates a signed upload payload for the selected problem.
3. The frontend uploads the video directly to Cloudinary.
4. The frontend sends the resulting Cloudinary metadata to the backend.
5. The backend verifies the Cloudinary resource and stores its metadata in MongoDB.

The current codebase contains the admin upload and delete workflow. A learner-facing video playback component was not found in the supplied `ProblemPage.jsx`.

## Project Structure

```text
leetcode/
├── BACK/
│   └── DAY9/
│       └── DAY8/
│           └── DAY4/
│               ├── src/
│               │   ├── config/
│               │   │   ├── db.js
│               │   │   └── redis.js
│               │   ├── controllers/
│               │   │   ├── solveDoubt.js
│               │   │   ├── userAuthent.js
│               │   │   ├── userProblem.js
│               │   │   ├── userSubmission.js
│               │   │   └── videoSection.js
│               │   ├── middleware/
│               │   │   ├── adminMiddleware.js
│               │   │   └── userMiddleware.js
│               │   ├── models/
│               │   │   ├── problem.js
│               │   │   ├── solutionVideo.js
│               │   │   ├── submission.js
│               │   │   └── user.js
│               │   ├── routes/
│               │   │   ├── aiChatting.js
│               │   │   ├── problemCreator.js
│               │   │   ├── submit.js
│               │   │   ├── userAuth.js
│               │   │   └── videoCreator.js
│               │   ├── utils/
│               │   │   ├── problemUtility.js
│               │   │   └── validator.js
│               │   └── index.js
│               └── package.json
└── FRONT/
    ├── public/
    ├── src/
    │   ├── assets/
    │   ├── components/
    │   │   ├── AdminDelete.jsx
    │   │   ├── AdminPanel.jsx
    │   │   ├── AdminUpdate.jsx
    │   │   ├── AdminUpload.jsx
    │   │   ├── AdminVideo.jsx
    │   │   ├── ChatAi.jsx
    │   │   └── SubmissionHistory.jsx
    │   ├── pages/
    │   │   ├── Admin.jsx
    │   │   ├── AdminUpdateForm.jsx
    │   │   ├── Homepage.jsx
    │   │   ├── Login.jsx
    │   │   ├── ProblemPage.jsx
    │   │   └── Signup.jsx
    │   ├── store/
    │   │   └── store.js
    │   ├── utils/
    │   │   └── axiosClient.js
    │   ├── App.jsx
    │   ├── authSlice.js
    │   ├── App.css
    │   ├── index.css
    │   └── main.jsx
    ├── package.json
    └── vite.config.js
```

## Database Models

| Model | Purpose | Important fields |
|---|---|---|
| `User` | User account and role | `firstName`, `lastName`, `emailId`, `password`, `role`, `problemSolved` |
| `Problem` | Coding problem definition | `title`, `description`, `difficulty`, `tags`, test cases, starter code, reference solutions, `problemCreator` |
| `Submission` | A user's code submission and result | `userId`, `problemId`, `code`, `language`, `status`, `runtime`, `memory`, test-case counts |
| `SolutionVideo` | Cloudinary solution-video metadata | `problemId`, `userId`, `cloudinaryPublicId`, `secureUrl`, `thumbnailUrl`, `duration` |

## API Endpoints

All endpoints are mounted on the backend server. The backend route prefixes are defined in `src/index.js`.

### Authentication — `/user`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/user/register` | Public | Register a user |
| POST | `/user/login` | Public | Log in |
| POST | `/user/logout` | User | Log out and block the token |
| POST | `/user/admin/register` | Admin | Register an account through the admin route |
| DELETE | `/user/deleteProfile` | User | Delete the current user's profile |
| GET | `/user/check` | User | Validate the current session |

### Problems — `/problem`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/problem/create` | Admin | Create a problem |
| PUT | `/problem/update/:id` | Admin | Update a problem |
| DELETE | `/problem/delete/:id` | Admin | Delete a problem |
| GET | `/problem/problemById/:id` | User | Get a problem by ID |
| GET | `/problem/getAllProblem` | User | Get the problem list |
| GET | `/problem/problemSolvedByUser` | User | Get problems solved by the current user |
| GET | `/problem/submittedProblem/:pid` | User | Get submission history for a problem |

### Code submissions — `/submission`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/submission/run/:id` | User | Run code against visible test cases |
| POST | `/submission/submit/:id` | User | Submit code against hidden test cases |

### AI assistant — `/ai`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/ai/chat` | User | Send a DSA assistance request to the Gemini-backed controller |

### Solution videos — `/video`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/video/create/:problemId` | Admin | Generate a signed Cloudinary upload request |
| POST | `/video/save` | Admin | Verify and save uploaded video metadata |
| DELETE | `/video/delete/:problemId` | Admin | Delete a stored solution video |

## Environment Variables

Create a `.env` file inside `BACK/DAY9/DAY8/DAY4/`. Do not commit this file or share real credentials.

```env
PORT=4000
DB_CONNECT=your_mongodb_connection_string
JWT_KEY=replace_with_a_long_random_secret
REDIS_PASS=your_redis_password
JUDGE0_KEY=your_rapidapi_judge0_key
GEMINI_KEY=your_gemini_api_key
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

**Redis configuration note:** The current `src/config/redis.js` contains the Redis Cloud hostname and port in code and reads the password from `REDIS_PASS`. Update that configuration for your own Redis instance before running the backend. Do not publish Redis credentials or connection details.

## Installation and Local Setup

### Prerequisites

- Node.js and npm
- A MongoDB database
- A Redis instance
- API credentials for Judge0 (RapidAPI), Gemini, and Cloudinary

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd leetcode
```

### 2. Configure the backend

```bash
cd BACK/DAY9/DAY8/DAY4
npm install
```

Create the `.env` file using the template above, then start the backend:

```bash
node src/index.js
```

The backend uses `PORT` from the environment file. The supplied frontend Axios client currently targets `http://localhost:4000`, so use port `4000` locally or update the frontend base URL to match your backend.

### 3. Configure the frontend

Open a second terminal:

```bash
cd FRONT
npm install
npm run dev
```

Vite serves the frontend at its development URL (the supplied backend CORS configuration allows `http://localhost:5173`).

## Important Integration Notes

The following items should be checked before presenting the repository as a fully working public demo:

1. **AI chat request path and payload:** The backend exposes `POST /ai/chat` and its controller expects `messages`, `title`, `description`, `testCases`, and `startCode`. The supplied frontend `ChatAi.jsx` currently posts to `/chat/ai` with only a `message` field. Align the frontend request and backend route/payload before claiming the end-to-end chatbot flow is verified.
2. **Video playback:** The supplied code implements admin upload, metadata storage, and deletion. The current `ProblemPage.jsx` does not render a learner-facing video player, so add/verify that UI if learners are expected to watch tutorials from the problem page.
3. **Backend npm scripts:** The supplied backend `package.json` does not define a `start` or `dev` script. The documented `node src/index.js` command runs the current entry point; you can add npm scripts later if desired.
4. **Redis connection settings:** The Redis host and port are hardcoded in `src/config/redis.js`. Move them to environment variables before sharing the project with other developers.
5. **Frontend API URL:** `src/utils/axiosClient.js` currently uses `http://localhost:4000`. Consider moving this to a Vite environment variable for deployment.

---

## Security

- Never commit `.env`, API keys, database connection strings, or Redis credentials.
- Keep `node_modules` out of Git; dependencies are restored with `npm install`.
- If any real credential has already been pushed to a public repository, revoke or rotate it with the relevant provider.
