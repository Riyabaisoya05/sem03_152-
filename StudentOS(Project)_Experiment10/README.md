# StudentOS

**Your academic life, organized beautifully.**

A Personal Student Productivity & Academic Management System built with the **MERN Stack** (MongoDB Atlas, Express.js, React.js + Vite, Node.js).

---

## 📌 Problem Statement

Students often juggle assignments, exam schedules, syllabus checklists, daily study habits, personal goals, and revision notes across scattered notebooks, spreadsheets, and messaging apps. This fragmentation causes missed deadlines, weak syllabus visibility, inconsistent study habits, and unnecessary academic stress.

## 💡 Proposed Solution

**StudentOS** brings a student's entire academic workflow into one calm, modern, responsive workspace. Every metric, chart, progress bar, and reminder updates dynamically from real MongoDB data tied privately to the authenticated student.

---

## ✨ Key Features

1. **Authentication & Profile** — Registration, login, JWT authentication, bcrypt password hashing, protected routes, profile editing, daily study goal, avatar colors, and password change.
2. **Dynamic Dashboard** — Personalized greeting, 6 live stat cards (Total Tasks, Completed, Pending, Subjects, Syllabus Progress, Study Streak), Today's Tasks with instant check-off, Subject Progress bars, Weekly Study Activity bar chart (Recharts), Upcoming Deadlines, and Daily Motivation.
3. **Task Management** — Full CRUD, categories (`Assignment`, `Homework`, `Revision`, `Exam Preparation`, `Personal`, `Custom`), priority & status color coding, subject linking, search, filters, and deadline/priority sorting.
4. **Subject Management** — Attractive accent-colored subject cards with course codes, instructor names, unit/topic counts, and auto-calculated completion percentages.
5. **Syllabus & Topic Tracker** — Full 4-level hierarchy: **Subject → Unit → Topic → Subtopic**. Add/edit/delete units, topics, and subtopics with checklist toggles that automatically recalculate unit-level and subject-level completion percentages.
6. **Academic Calendar** — Monthly grid with month navigation, today highlight, and color coding:
   - 🟢 Green: Deadlines more than 2 days away
   - 🔴 Red: Urgent deadlines within 2 days
   - 🔵 Blue: General events & reminders
   - 🟣 Purple: Examinations
7. **Habit Tracker** — 5 default habits (`Daily Study`, `Reading`, `Coding Practice`, `Exercise`, `Revision`), custom habit CRUD, interactive weekly check-in matrix, streak counters, weekly consistency score, and quick daily study hours logger.
8. **Goals Module** — Academic, Personal, Career, and Skill Development goals with interactive progress sliders, target dates, and completion states.
9. **Analytics Dashboard** — 5 live Recharts visualizations:
   - Weekly productivity bar chart
   - Completed vs. in-progress vs. pending tasks pie chart
   - Subject-wise syllabus progress bar chart
   - Habit consistency horizontal bar chart
   - 14-day study hours trend line chart
10. **Smart Revision & Quiz Module** — Randomly selects completed syllabus topics from any chosen subject for one-topic-at-a-time active recall with checklist tracking, revision history, statistics, **plus** a custom MCQ Quiz Builder with automatic grading and answer explanations.
11. **Notifications & Reminders** — Automatically generates deduplicated reminders for overdue tasks, upcoming deadlines, examinations, and approaching goal targets, surfaced in the navbar bell with unread count.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite, React Router DOM, Axios, Recharts, Lucide React, CSS3 |
| **Backend** | Node.js, Express 5, REST API |
| **Database** | MongoDB Atlas, Mongoose 9 |
| **Security & Auth** | JSON Web Tokens (JWT), bcryptjs, CORS, User-scoped queries |
| **Tools** | VS Code, Git/GitHub, Postman |

---

## 📂 Project Structure

```text
StudentOS/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB Atlas connection
│   ├── controllers/               # Business logic for all modules
│   ├── middleware/
│   │   ├── auth.js                # JWT protect middleware
│   │   └── errorHandler.js        # 404 & centralized error handler
│   ├── models/                    # 12 Mongoose schemas
│   │   ├── User.js
│   │   ├── Subject.js
│   │   ├── Unit.js
│   │   ├── Topic.js               # Includes embedded Subtopics
│   │   ├── Task.js
│   │   ├── Event.js
│   │   ├── Habit.js
│   │   ├── HabitLog.js
│   │   ├── Goal.js
│   │   ├── Revision.js
│   │   ├── QuizQuestion.js
│   │   └── Notification.js
│   ├── routes/                    # Organized REST API routes
│   ├── utils/
│   │   ├── defaults.js            # Default habits for new users
│   │   ├── jwt.js                 # Token sign & verify helpers
│   │   ├── notifications.js       # Smart reminder sync engine
│   │   ├── progress.js            # Auto-progress & streak calculators
│   │   └── seed.js                # Safe demo data seed script
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/            # Sidebar, Navbar, Modal, StatCard, TaskCard, etc.
│   │   ├── context/               # AuthContext, ToastContext
│   │   ├── pages/                 # All 12 pages
│   │   ├── services/              # Axios instance with JWT interceptor
│   │   ├── utils/                 # Date, event color, and formatting helpers
│   │   ├── App.jsx
│   │   ├── index.css              # Design system (Lavender, Soft Pink, Cream)
│   │   └── main.jsx
│   ├── vite.config.js             # Dev proxy (/api -> http://localhost:5000)
│   └── package.json
├── .gitignore
├── PRESENTATION_NOTES.md          # B.Tech college presentation guide
└── README.md
```

---

## 🗄️ Database Design (12 Collections)

All user-owned records store a `user` ObjectId reference (`ref: "User"`) with indexes and strict ownership filtering in every controller so users can never access or modify another student's private data.

- **Users** — Account profile, hashed password, academic details, daily study goal.
- **Subjects** — Course metadata, accent color, cached unit count and completion %.
- **Units** — Ordered units linked to `Subject`.
- **Topics** — Linked to `Subject` & `Unit`, completion status, notes, and embedded `subtopics[]`.
- **Tasks** — Academic/personal tasks with priority, category, due date, status, and `completedAt`.
- **Events** — Calendar entries (`Event`, `Deadline`, `Exam`, `Reminder`).
- **Habits** — Daily habits with target minutes, color, and default flag.
- **HabitLogs** — Unique per `(user, habit, date)` storing completion & `studyMinutes`.
- **Goals** — Category, start/target dates, progress percentage, and status.
- **Revisions** — Smart revision sessions referencing randomly sampled completed topics.
- **QuizQuestions** — 4-option MCQs linked to optional subjects with `correctAnswer` & explanation.
- **Notifications** — Auto-synced reminders with `dedupeKey` preventing duplicate alerts.

---

## ⚙️ Environment Configuration

Create `backend/.env` (use `backend/.env.example` as a reference — **never commit `.env`**):

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_strong_random_secret_key
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

---

## 🚀 Installation & Running Locally

### 1. Backend Setup

```bash
cd backend
npm install
npm run dev
```

*(Optional)* Seed realistic sample data for a demo account:

```bash
npm run seed
```

### 2. Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` and proxies `/api` requests to the backend at `http://localhost:5000`.

### Production Build Check

```bash
cd frontend
npm run build
```

---

## 🔌 REST API Overview

| Base Path | Key Endpoints |
| --- | --- |
| `/api/auth` | `POST /register`, `POST /login`, `GET /me`, `PUT /profile`, `PUT /change-password` |
| `/api/dashboard` | `GET /dashboard` |
| `/api/analytics` | `GET /analytics` |
| `/api/tasks` | `GET /`, `POST /`, `PUT /:id`, `PATCH /:id/toggle`, `DELETE /:id` |
| `/api/subjects` | `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id` |
| `/api/syllabus` | `POST /units`, `PUT/DELETE /units/:id`, `POST /topics`, `PUT/DELETE /topics/:id`, `PATCH /topics/:id/toggle`, `POST /topics/:id/subtopics`, `PATCH/DELETE /topics/:id/subtopics/:subId` |
| `/api/events` | `GET /?month&year`, `POST /`, `PUT /:id`, `DELETE /:id` |
| `/api/habits` | `GET /`, `POST /`, `PUT /:id`, `DELETE /:id`, `POST /:id/toggle`, `POST /study-log`, `GET /logs` |
| `/api/goals` | `GET /`, `POST /`, `PUT /:id`, `DELETE /:id` |
| `/api/revisions` | `GET /`, `POST /generate`, `PUT /:id`, `DELETE /:id` |
| `/api/quiz` | `GET /`, `POST /`, `POST /submit`, `DELETE /:id` |
| `/api/notifications` | `GET /`, `PATCH /:id/read`, `PATCH /read-all`, `DELETE /:id` |

---

## 🖼️ Screenshots

Add screenshots of your running StudentOS app here before final submission:

- `docs/screenshots/dashboard.png` — Personalized Dashboard
- `docs/screenshots/syllabus-tracker.png` — Subject → Unit → Topic → Subtopic Tracker
- `docs/screenshots/calendar.png` — Color-coded Academic Calendar
- `docs/screenshots/analytics.png` — Recharts Productivity Analytics
- `docs/screenshots/smart-revision.png` — Smart Revision Flashcards & Quiz

---

## 🔮 Future Scope

- Built-in Pomodoro focus timer linked directly to daily study logs
- Email/browser push notifications for upcoming exams
- PDF syllabus import & study plan auto-generation
- Collaborative study rooms and shared quiz decks
- Mobile companion app (React Native / PWA)
