# FSD Semester 3

A collection of Full Stack Development (FSD) laboratory experiments, assignments, and small web applications built with HTML, CSS, JavaScript, Node.js, Express, GraphQL, and MongoDB.

## Projects and Topics

- **JavaScript basics:** DOM manipulation, events, functions, forms, and calculator examples
- **Node.js:** HTTP servers, file-system operations, promises, async/await, events, and modules
- **Express:** REST APIs for students and products
- **MongoDB:** Mongoose models and CRUD operations
- **GraphQL:** An in-memory GraphQL student API with queries and mutations
- **Frontend practice:** Calculator, student dashboard, navigation pages, and a student-management interface

## Repository Structure

| Path | Description |
| --- | --- |
| `javascript/` | Vanilla JavaScript and browser DOM examples |
| `calculator/` | Browser calculator interface |
| `student_dashboard/` | Student dashboard with add, delete, filter, and search behavior |
| `Node_js/` | Standalone Node.js scripts |
| `fsmodule/` | Node.js file-system examples |
| `server/` | Basic Node.js HTTP server |
| `graphql/` | Express and GraphQL student API |
| `inventory-management/` | In-memory Express inventory REST API |
| `Experiment/` | Semester experiment implementations |
| `Assignment/` | Assignment submissions |
| `MT1_LABEXAM/` | Mid-term lab examination code |

## Prerequisites

- [Node.js](https://nodejs.org/) 18 or later
- npm
- [MongoDB](https://www.mongodb.com/) Community Server for the MongoDB-backed examples
- A modern web browser

## Getting Started

Clone the repository and install the root dependencies:

```bash
git clone https://github.com/priyanshuwork127/fsd_sem3.git
cd fsd_sem3
npm install
```

Several folders contain their own `package.json` and dependencies. Install dependencies inside the relevant folder before running that example.

## Running the Examples

### Static frontend pages

Open an HTML file directly in a browser, or serve the repository with a simple local server:

```bash
npx serve .
```

Useful starting pages include:

- `calculator/index.html`
- `student_dashboard/index.html`
- `javascript/calculator.html`
- `javascript/student info system/studentinfo.html`

### Basic Node.js scripts

Run standalone scripts from the repository root:

```bash
node Node_js/add.js
node server/exp3.js
node Experiment/exp2.js
node fsmodule/promise.js
```

Some scripts create temporary files or terminate automatically after demonstrating a concept.

### Inventory REST API

```bash
cd inventory-management
npm install
npm start
```

The API runs at `http://localhost:3000`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/products` | Create a product |
| `GET` | `/products` | List all products |
| `GET` | `/products/:id` | Get a product by ID |
| `PUT` | `/products/:id` | Replace a product |
| `DELETE` | `/products/:id` | Delete a product |

Example request:

```bash
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Laptop","price":55000,"category":"Electronics"}'
```

Inventory data is stored in memory and is reset when the server restarts.

### GraphQL API

Install the root dependencies, then run:

```bash
npm install
node graphql/graphql.js
```

Open `http://localhost:4000/graphql` to use GraphiQL. The API provides student queries and mutations and stores data in memory.

Example query:

```graphql
query {
  students {
    id
    name
    branch
    semester
    cgpa
  }
}
```

### MongoDB student API

Start MongoDB locally, then install and run the experiment:

```bash
cd Experiment/exp9
npm install
node server.js
```

The server listens on `http://localhost:3000` and uses the `student_db` database with MongoDB at `mongodb://127.0.0.1:27017`.

Available routes:

- `POST /students`
- `GET /students`
- `PUT /students/:id`
- `DELETE /students/:id`

### Student management UI with MongoDB

Install and start the Express server in `Experiment/exp7&8`:

```bash
cd "Experiment/exp7&8"
npm install
node studentApp.js
```

The API and UI run at `http://localhost:5000`. Open `http://localhost:5000/student-management.html` to add, search, update, and delete student records.

Ensure MongoDB is running at `mongodb://127.0.0.1:27017` and that the `student_db` database is available.

## Notes

- Examples are organized by semester work rather than as one deployable application.
- Ports and database settings may differ between experiments; check the relevant server file before running.
- Some in-browser pages use in-memory arrays and do not persist data after refresh.
- A few directories include committed `node_modules`; installing dependencies in the relevant package directory is still recommended for a clean setup.

## Contributing

1. Fork the repository.
2. Create a branch for your change.
3. Keep new examples organized under the appropriate experiment or assignment folder.
4. Add or update relevant setup instructions.
5. Open a pull request.
