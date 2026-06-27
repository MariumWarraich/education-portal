# Pathway — Education Portal

A full-stack education portal: free learning resources, a quiz system, and student
progress tracking.

- **Frontend:** React (Vite) + React Router
- **Backend:** Node.js + Express
- **Database:** MongoDB (Mongoose)
- **Auth:** JWT (JSON Web Tokens)

## Project structure

```
education-portal/
├── backend/
│   ├── config/db.js          MongoDB connection
│   ├── models/                User, Resource, Quiz, Progress
│   ├── middleware/auth.js     JWT auth + admin guard
│   ├── routes/                auth, resources, quizzes, progress
│   ├── seed/seed.js           Demo data
│   └── server.js              Express app entry point
└── frontend/
    └── src/
        ├── api/axios.js       Pre-configured axios client
        ├── context/AuthContext.jsx
        ├── components/        Navbar, ResourceCard, ProgressRing, ProtectedRoute
        └── pages/              Home, Login, Register, Resources, Quiz(zes), Dashboard, Admin
```

## 1. Prerequisites

- [Node.js](https://nodejs.org/) v18+
- A MongoDB database — either:
  - Install [MongoDB Community Server](https://www.mongodb.com/try/download/community) and run it locally, or
  - Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas) and copy its connection string

## 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and set:
```
MONGO_URI=mongodb://127.0.0.1:27017/education_portal   # or your Atlas URI
JWT_SECRET=replace_with_a_long_random_string
```

Load demo data (an admin account, a student account, sample resources and quizzes):
```bash
npm run seed
```

Start the API:
```bash
npm run dev      # uses nodemon, auto-restarts on changes
# or
npm start
```

The API runs at `http://localhost:5000`. Check it's alive: `GET http://localhost:5000/api/health`.

Demo accounts created by the seed script:
- **Admin:** admin@example.com / admin123
- **Student:** student@example.com / student123

## 3. Frontend setup

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The app runs at `http://localhost:5173` and proxies `/api/*` requests to the backend
at `http://localhost:5000` (see `vite.config.js`).

## 4. Using it

1. Visit `http://localhost:5173`
2. Register a new account, or log in with one of the demo accounts above
3. Browse **Resources**, open one, and mark it as completed
4. Take a **Quiz** related to a resource
5. Check your **Dashboard** for points, average score, and the leaderboard
6. If logged in as the admin account, visit **Admin** to add new resources

## 5. API reference (quick)

| Method | Endpoint                       | Auth        | Description                       |
|--------|--------------------------------|-------------|------------------------------------|
| POST   | /api/auth/register             | —           | Create account                     |
| POST   | /api/auth/login                | —           | Log in                             |
| GET    | /api/auth/me                   | required    | Current user profile               |
| GET    | /api/resources                 | —           | List resources (filterable)        |
| GET    | /api/resources/:id              | —           | Resource detail                    |
| POST   | /api/resources/:id/view         | required    | Mark a resource as viewed          |
| POST   | /api/resources                 | admin       | Create resource                    |
| PUT    | /api/resources/:id              | admin       | Update resource                    |
| DELETE | /api/resources/:id              | admin       | Delete resource                    |
| GET    | /api/quizzes                   | —           | List quizzes (no answers)          |
| GET    | /api/quizzes/:id                 | —           | Quiz questions (no answers)        |
| POST   | /api/quizzes/:id/submit          | required    | Submit answers, get score          |
| POST   | /api/quizzes                   | admin       | Create quiz                        |
| DELETE | /api/quizzes/:id                 | admin       | Delete quiz                        |
| GET    | /api/progress/me                | required    | Your stats (points, attempts, etc.)|
| GET    | /api/progress/leaderboard        | —           | Top 10 by points                   |

To create a quiz via the API (e.g. with curl or Postman), log in as the admin and POST to
`/api/quizzes` with a body like:

```json
{
  "title": "Cell Biology Basics",
  "subject": "Biology",
  "level": "beginner",
  "questions": [
    {
      "questionText": "What is the powerhouse of the cell?",
      "options": ["Nucleus", "Mitochondria", "Ribosome", "Golgi apparatus"],
      "correctOptionIndex": 1
    }
  ]
}
```

## 6. Opening this in VS Code

Open the `education-portal` folder in VS Code, then use two integrated terminals —
one running `backend` (`npm run dev`) and one running `frontend` (`npm run dev`) — so
both servers stay up while you edit.

## 7. Where to go next

- Add password-reset / email verification
- Add pagination on the resources list
- Let admins create/edit quizzes from the UI (currently API-only)
- Add unit tests (Jest + Supertest for backend, Vitest + React Testing Library for frontend)
- Deploy: backend to Render/Railway, frontend to Vercel/Netlify, database to MongoDB Atlas
