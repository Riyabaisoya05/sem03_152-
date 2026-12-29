# FSD Semester 3 – Practical Work

A collection of Full Stack Development (FSD) class notes, laboratory experiments, and assignments completed while learning JavaScript, Node.js, Express.js, REST APIs, GraphQL, and MongoDB.

This repository contains separate practice programs. It is **not one single application**; run each experiment from its own folder.

## Technologies Used

- **HTML, CSS, JavaScript** – web pages, DOM manipulation, and browser-side practice
- **Node.js** – core modules, HTTP servers, file-system operations, asynchronous programming, and events
- **Express.js** – routing, middleware, and REST API development
- **MongoDB and Mongoose** – database connections, schemas, models, and CRUD operations
- **GraphQL** – schemas, queries, mutations, and resolvers

## Repository Structure

```text
sem03_152--main/
├── MT01_PRACTICAL/             # Product API using Node.js HTTP and JSON file storage
│   └── public/                 # HTML, CSS, and client-side JavaScript
├── MT02_Practical/             # Student CRUD API using Express and MongoDB
├── assignments/
│   ├── assignment01/           # JavaScript quiz application
│   ├── assignment02/           # Student API practice
│   ├── assignment03/           # Express + Mongoose student API
│   └── assignment04/           # Mongoose student model and experiment
├── class_notes/                # Class examples and revision practice
├── experiment/
│   ├── experiment01/           # Events and EventEmitter
│   ├── experiment02fs_module/  # File system, sync/async code, and promises
│   ├── experiment03/           # Basic Node.js HTTP server
│   ├── experiment04/           # GraphQL API using Express
│   ├── experiment05/           # HTTP methods practice
│   ├── experiment06/           # Express routes and HTML pages
│   └── experiment09/           # Student CRUD API using Express and MongoDB
├── Eventemitter.js             # Event emitter example
└── README.md
```

## Requirements

1. [Node.js](https://nodejs.org/) (LTS version recommended)
2. npm (included with Node.js)
3. [MongoDB Community Server](https://www.mongodb.com/try/download/community) for MongoDB-based experiments
4. A code editor such as [Visual Studio Code](https://code.visualstudio.com/)
5. Postman or Thunder Client for testing API requests

Check the installed versions:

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

There is no root-level `package.json`. Install dependencies **inside the folder of the experiment or assignment you want to run**.

## Running Experiments

### Experiment 1 – Events and EventEmitter

Demonstrates Node.js event handling and custom event emitters.

```bash
node experiment/experiment01/emitter_exp1a.js
node experiment/experiment01/dom_exp1b.js
node experiment/experiment01/exp1c.js
```

### Experiment 2 – File System and Asynchronous Programming

Covers file operations, synchronous and asynchronous execution, and promises.

```bash
node experiment/experiment02fs_module/sync.js
node experiment/experiment02fs_module/Async.js
node experiment/experiment02fs_module/promises.js
```

Run these commands from the repository root so relative file paths resolve as expected.

### Experiment 3 – Basic HTTP Server

```bash
node experiment/experiment03/http_server.js
```

Open `http://localhost:3000` in a browser. Stop the server with `Ctrl + C`.

### Experiment 4 – GraphQL API

```bash
cd experiment/experiment04
npm install
node exp.js
```

Open `http://localhost:4000/graphql` to use the GraphiQL interface. The sample student data is stored in memory and resets when the server restarts.

### Experiment 5 – HTTP Methods

```bash
node experiment/experiment05/httpmethod.js
```

The example is intended for practicing `GET`, `POST`, `PUT`, and `DELETE` requests on `/data`. Use Postman or Thunder Client to send requests to `http://localhost:3000/data`.

### Experiment 6 – Express Routing

```bash
node experiment/experiment06/server_express.js
```

| URL | Page |
| --- | --- |
| `http://localhost:3000/` | Home |
| `http://localhost:3000/home` | Home |
| `http://localhost:3000/about` | About |
| `http://localhost:3000/contact` | Contact |

### Experiment 9 – Student CRUD API with MongoDB

Start the local MongoDB service, then run:

```bash
cd experiment/experiment09
npm install
node server.js
```

The server connects to the local MongoDB database `studentDB` and listens on port `3000`.

| HTTP Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/students` | Add a student |
| `GET` | `/students` | Retrieve all students |
| `PUT` | `/students/:id` | Update a student by MongoDB ID |
| `DELETE` | `/students/:id` | Delete a student by MongoDB ID |

Example JSON body for `POST /students`:

```json
{
  "name": "Riya Baisoya",
  "age": 21,
  "course": "B.Tech"
}
```

Send the request to `http://localhost:3000/students` with the header `Content-Type: application/json`.

## Running MT01 Practical – Product Management API

The `MT01_PRACTICAL` folder contains a product management application built with Node.js core modules. Product data is stored in `products.json`; the frontend files are in `public/`.

From the repository root:

```bash
node MT01_PRACTICAL/server.js
```

Open `http://localhost:3000`.

| HTTP Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/products` | Get all products |
| `POST` | `/products` | Add a product |
| `GET` | `/products/:id` | Find a product by ID |
| `PUT` | `/products/:id` | Update a product |
| `DELETE` | `/products/:id` | Delete a product |

Example JSON body:

```json
{
  "id": 101,
  "name": "Keyboard",
  "price": 1200,
  "category": "Accessories"
}
```

## Running MT02 – Student API with MongoDB

Start the local MongoDB service, then open a terminal in the project folder:

```bash
cd MT02_Practical
npm install
node server.js
```

The API listens on `http://localhost:5000` and connects to the `studentDB` database.

| HTTP Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/` | API welcome message |
| `GET` | `/students` | Get all students |
| `GET` | `/students/:id` | Get one student |
| `POST` | `/students` | Add a student |
| `PUT` | `/students/:id` | Update a student |
| `DELETE` | `/students/:id` | Delete a student |

Example JSON body:

```json
{
  "name": "Riya Baisoya",
  "age": 21,
  "course": "B.Tech"
}
```

## Assignments and Class Notes

- `assignments/assignment01/` – quiz interface and JavaScript logic
- `assignments/assignment02/` – student API practice
- `assignments/assignment03/` – Express and Mongoose student API
- `assignments/assignment04/` – student model and CRUD-related practice
- `class_notes/` – HTML, CSS, JavaScript, DOM, and revision examples

For folders containing a `package.json`, run `npm install` from that folder before running its Node.js entry file.

## Important Notes

- Run commands from the directory specified in each section. Relative file paths may depend on the current working directory.
- Do not run `npm install` at the repository root; there is no root `package.json`.
- MongoDB examples require a running MongoDB server and a reachable database connection.
- Different examples use ports such as `3000`, `4000`, and `5000`. Stop another server if it is already using the required port.
- Some examples use in-memory data, which is lost when the process stops.
- Use Postman, Thunder Client, or another API client to test `POST`, `PUT`, and `DELETE` requests.
- This repository contains individual learning exercises; not every folder is designed to be deployed as a production application.

## Author

**Riya Baisoya**  
B.Tech – Semester 3

## License

This repository is intended for educational and academic practice.
