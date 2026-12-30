# StudentOS — B.Tech College Presentation Guide

Use this structured script to present **StudentOS** confidently during your Full-Stack Development project viva/demo.

---

## 1. Elevator Pitch (30 seconds)
> "Good morning/afternoon everyone. Our project is **StudentOS** — a personal student productivity and academic management platform built using the **MERN stack**. Its tagline is *'Your academic life, organized beautifully.'* Instead of juggling tasks, syllabus PDFs, calendars, and revision notes across different apps, StudentOS brings everything into one calm, responsive workspace where every statistic updates live from MongoDB."

---

## 2. Problem Statement & Motivation
- Students manage assignments, semester syllabi, exams, habits, and goals in fragmented tools.
- Lack of clear syllabus visibility makes it hard to know how prepared you are before exams.
- Generic admin dashboards feel cold and overwhelming — students need an approachable personal workspace.

---

## 3. Architecture Overview
- **Frontend:** React 19 + Vite SPA using React Router DOM, Axios (with JWT request/response interceptors), Recharts for real-time data visualization, and Lucide icons.
- **Backend:** Node.js + Express 5 REST API organized into clean MVC-style layers (`models`, `controllers`, `routes`, `middleware`, `utils`).
- **Database:** MongoDB Atlas with **12 Mongoose collections** (`Users`, `Subjects`, `Units`, `Topics`, `Tasks`, `Events`, `Habits`, `HabitLogs`, `Goals`, `Revisions`, `QuizQuestions`, `Notifications`).
- **Security:** Passwords hashed with `bcryptjs` (salt factor 10), stateless JWT authentication (`7d` expiry), protected middleware, strict user-ID ownership filtering on every database query, and `.env` ignored from Git.

---

## 4. Live Demo Flow (Recommended 4–5 Minutes)
1. **Login / Registration:** Show JWT authentication, password validation, and protected route redirect.
2. **Dashboard:** Highlight the personalized greeting, 6 live stat cards, Today's Tasks quick toggle, Subject Progress bars, Weekly Study Activity chart, Upcoming Deadlines, and Daily Motivation quote.
3. **Subjects & Syllabus Tracker:** Open **Operating System** and show the 4-level hierarchy (`Subject → Unit → Topic → Subtopic`). Tick a topic checkbox and point out how the unit %, subject %, and overall dashboard syllabus % recalculate automatically using `(Completed Topics / Total Topics) × 100`.
4. **Tasks:** Filter by status/priority, search by keyword, sort by deadline, and create a new task.
5. **Calendar:** Show the color-coded month grid (Red = urgent deadline ≤2 days, Green = deadline >2 days, Purple = exams, Blue = events/reminders) and click a date to inspect scheduled events.
6. **Habits & Study Logger:** Check off a habit in the weekly matrix and log today's study hours — show how streaks and charts update immediately.
7. **Goals:** Adjust a goal's progress slider and show status switching automatically to Completed at 100%.
8. **Smart Revision & Quiz:** Generate a random revision session from completed topics, step through one topic card at a time, mark reviewed, then switch to Practice Quiz to answer MCQs and view the graded score with explanations.
9. **Analytics & Notifications:** Walk through all 5 Recharts visualizations and open the navbar bell showing auto-synced reminders.

---

## 5. Likely Viva Questions & Crisp Answers

**Q: How is syllabus progress calculated?**
A: Whenever a topic is added, toggled, or deleted, a backend utility (`utils/progress.js`) runs `Completed Topics / Total Topics × 100` for that subject and persists the updated percentage on the `Subject` document. Unit-level progress is computed dynamically when fetching subject details.

**Q: How do you prevent one user from viewing another user's tasks or subjects?**
A: Every protected route runs our JWT `protect` middleware, which attaches `req.user`. Every Mongoose query (`find`, `findOneAndUpdate`, `findOneAndDelete`) strictly scopes by `{ user: req.user._id }`.

**Q: Why did you store `subtopics` inside `Topic` instead of a separate collection?**
A: Subtopics are tightly coupled to their parent topic and are always fetched and updated alongside it. Embedding them keeps queries fast, atomic, and clean while fulfilling the exact 12-collection schema design.

**Q: Are the Analytics charts hardcoded?**
A: No. Every chart fetches live aggregations from `GET /api/analytics` computed from the authenticated user's `Tasks`, `Subjects`, `Topics`, `Habits`, `HabitLogs`, and completed `Revisions`. Empty states are displayed when insufficient data exists.
