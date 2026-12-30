# Full Stack Development (FSD) – Semester 3

A collection of practical experiments, assignments, class notes, and mini-projects completed as part of the Semester 3 Full Stack Development coursework.

The repository covers JavaScript fundamentals, Node.js, Express.js, REST APIs, GraphQL, MongoDB, Mongoose, and React. Each experiment or assignment is maintained in its own folder and should be run independently.

## Contents

- [Technologies](#technologies)
- [Repository Structure](#repository-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Practical Experiments](#practical-experiments)
- [Assignments and Class Notes](#assignments-and-class-notes)
- [StudentOS Project](#studentos-project)
- [Common Issues](#common-issues)
- [Author](#author)

## Technologies

| Area | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript, React, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| API Development | REST API, GraphQL |
| Authentication | JSON Web Token (JWT), bcryptjs |
| Tools | npm, Git, GitHub, VS Code, Postman / Thunder Client |

## Repository Structure

```text
sem03_152-/
├── MT01_PRACTICAL/                 # Product management API using Node.js
│   └── public/                     # Frontend files
├── MT02_Practical/                 # Student CRUD API using Express and MongoDB
├── StudentOS(Project)_Experiment10/
│   ├── backend/                    # Express REST API, MongoDB, authentication
│   ├── frontend/                   # React + Vite application
│   ├── README.md                   # Detailed StudentOS documentation
│   └── PRESENTATION_NOTES.md
├── assignments/
│   ├── assignment01/               # JavaScript quiz application
│   ├── assignment02/               # Student API practice
│   ├── assignment03/               # Express and Mongoose student API
│   └── assignment04/               # Mongoose student model / CRUD practice
├── class_notes/                    # Class examples and revision practice
├── experiment/
│   ├── experiment01/               # Events and EventEmitter
│   ├── experiment02fs_module/      # File system and asynchronous programming
│   ├── experiment03/               # Basic Node.js HTTP server
│   ├── experiment04/               # GraphQL API
│   ├── experiment05/               # HTTP methods
│   ├── experiment06/               # Express routing and HTML pages
│   └── experiment09/               # Student CRUD API with MongoDB
├── Eventemitter.js                 # EventEmitter example
└── README.md
```

## Prerequisites

Install the following before running the practicals:

1. [Node.js](https://nodejs.org/) (LTS version recommended)
2. npm (installed with Node.js)
3. [MongoDB Community Server](https://www.mongodb.com/try/download/community) or a MongoDB Atlas account for database-based exercises
4. [Visual Studio Code](https://code.visualstudio.com/) or another code editor
5. Postman or Thunder Client for testing API endpoints

Verify Node.js and npm:

```bash
node --version
npm --version
```

## Getting Started

Clone the repository:

```bash
git clone https://github.com/Riyabaisoya05/sem03_152-.git
cd sem03_152-
```

**Important:** There is no root-level `package.json`. Install dependencies inside the individual project folder that you want to run.

For a folder that contains `package.json`:

```bash
cd path/to/project-folder
npm install
```

Then run the entry file or npm script specified in that project's section below.

## Practical Experiments

### Experiment 1 – Events and EventEmitter

Practices event handling and custom events in Node.js.

Run from the repository root:

```bash
node experiment/experiment01/emitter_exp1a.js
node experiment/experiment01/dom_exp1b.js
node experiment/experiment01/exp1c.js
```

### Experiment 2 – File System and Asynchronous Programming

Covers file operations, synchronous and asynchronous execution, and promises.

Run from the repository root:

```bash
node experiment/experiment02fs_module/sync.js
node experiment/experiment02fs_module/Async.js
node experiment/experiment02fs_module/promises.js
```

### Experiment 3 – Basic HTTP Server

```bash
node experiment/experiment03/http_server.js
```

Open `http://localhost:3000` in your browser. Stop the server using `Ctrl + C`.

### Experiment 4 – GraphQL API

```bash
cd experiment/experiment04
npm install
node exp.js
```

Open `http://localhost:4000/graphql` to access the GraphiQL interface, if enabled by the application. The sample data is maintained in memory and resets when the server restarts.

### Experiment 5 – HTTP Methods

```bash
node experiment/experiment05/httpmethod.js
```

Use Postman or Thunder Client to practice `GET`, `POST`, `PUT`, and `DELETE` requests on the `/data` endpoint. The example uses port `3000`.

### Experiment 6 – Express Routing

```bash
node experiment/experiment06/server_express.js
```

The example uses port `3000`.

| Route | Page |
|---|---|
| `/` | Home |
| `/home` | Home |
| `/about` | About |
| `/contact` | Contact |

### Experiment 9 – Student CRUD API with MongoDB

Make sure your local MongoDB service is running before starting the application.

```bash
cd experiment/experiment09
npm install
node server.js
```

The server connects to the local MongoDB database `studentDB` and uses port `3000`.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/students` | Add a student |
| GET | `/students` | Retrieve all students |
| PUT | `/students/:id` | Update a student by MongoDB ID |
| DELETE | `/students/:id` | Delete a student by MongoDB ID |

Example request body:

```json
{
  "name": "Student Name",
  "age": 21,
  "course": "B.Tech"
}
```

Send requests to `http://localhost:3000/students` with the `Content-Type: application/json` header.

## Other Practicals

### MT01 – Product Management API

This practical uses Node.js core modules and stores product information in `products.json`. Frontend files are available in the `public` folder.

Run from the repository root:

```bash
node MT01_PRACTICAL/server.js
```

Open `http://localhost:3000`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/products` | Get all products |
| POST | `/products` | Add a product |
| GET | `/products/:id` | Find a product |
| PUT | `/products/:id` | Update a product |
| DELETE | `/products/:id` | Delete a product |

### MT02 – Student API with MongoDB

Start MongoDB, then run:

```bash
cd MT02_Practical
npm install
node server.js
```

The API listens on `http://localhost:5000` and connects to the `studentDB` database.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | API welcome message |
| GET | `/students` | Get all students |
| GET | `/students/:id` | Get one student |
| POST | `/students` | Add a student |
| PUT | `/students/:id` | Update a student |
| DELETE | `/students/:id` | Delete a student |

Example JSON body:

```json
{
  "name": "Student Name",
  "age": 21,
  "course": "B.Tech"
}
```

## Assignments and Class Notes

| Folder | Contents |
|---|---|
| `assignments/assignment01/` | JavaScript quiz application |
| `assignments/assignment02/` | Student API practice |
| `assignments/assignment03/` | Express and Mongoose student API |
| `assignments/assignment04/` | Student model and CRUD-related practice |
| `class_notes/` | HTML, CSS, JavaScript, DOM, and revision examples |

For assignments or class-note folders that contain a `package.json`, run `npm install` from that folder before running the relevant JavaScript file.

## StudentOS Project

**StudentOS – Your academic life, organized beautifully.**

StudentOS is a personal student productivity and academic management application developed using the MERN stack. It brings academic tasks, subjects, syllabus progress, calendar events, habits, goals, analytics, and revision activities into one workspace.

### Main Features

- User registration and login with JWT authentication
- Personal dashboard with task and study-progress summaries
- Task creation, updating, completion, deletion, search, and filtering
- Subject and syllabus organization
- Syllabus hierarchy: Subject → Unit → Topic → Subtopic
- Academic calendar for events, exams, and deadlines
- Habit tracking and study logs
- Personal and academic goal tracking
- Productivity analytics
- Smart revision sessions and quiz functionality
- Notifications and reminders

### Technology Stack

- **Frontend:** React, Vite, React Router, Axios, Recharts, Lucide React
- **Backend:** Node.js and Express
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT and bcryptjs

### Run StudentOS

Open two terminals.

**Terminal 1 – Backend**

```bash
cd "StudentOS(Project)_Experiment10/backend"
npm install
```

Create a `.env` file in the `backend` folder using `.env.example` as a reference:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=replace_with_a_strong_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Start the backend:

```bash
npm run dev
```

**Terminal 2 – Frontend**

```bash
cd "StudentOS(Project)_Experiment10/frontend"
npm install
npm run dev
```

Open the local URL shown by Vite, normally `http://localhost:5173`.

Optional backend demo-data seeding:

```bash
cd "StudentOS(Project)_Experiment10/backend"
npm run seed
```

Build the frontend for a production build check:

```bash
cd "StudentOS(Project)_Experiment10/frontend"
npm run build
```

For the complete project details and API overview, refer to `StudentOS(Project)_Experiment10/README.md`.

## Common Issues

- **`npm` reports that `package.json` is missing:** Move into the specific project folder before running `npm install` or an npm script.
- **MongoDB connection error:** Check that the MongoDB service is running or that your Atlas URI, network access, and database credentials are correct.
- **Port already in use:** Stop the other process using that port or configure a different port if the project supports it.
- **`Cannot GET /`:** The server may not define a route for `/`. Try the endpoint documented for that experiment, such as `/students` or `/graphql`.
- **Module not found:** Run `npm install` in the relevant folder and check that the dependency is listed in its `package.json`.

## Author

**Riya Baisoya**  
B.Tech – Semester 3

## License

This repository is intended for educational and academic practice.
