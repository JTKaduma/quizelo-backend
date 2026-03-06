# Quizelo Backend

Backend API for a Quizelo platform built with Node.js, Express, MongoDB, and Mongoose.

## Features

- User authentication with JWT (`sign-up`, `sign-in`, `sign-out`)
- Role-aware access (`admin`, `teacher`, `student`)
- Test creation and publishing
- Question creation and assignment to tests
- Student enrollment for private tests
- Fetch available tests by role

## Tech Stack

- Node.js (ES Modules)
- Express
- MongoDB + Mongoose
- JWT (`jsonwebtoken`)
- Password hashing (`bcryptjs`)

## Prerequisites

- Node.js `>=20.19.0` (required by `mongoose@9.x`)
- npm
- MongoDB connection string

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the project root:

```env
PORT=5500
SERVER_URL=http://localhost:5500
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d
```

3. Start in development mode:

```bash
npm run dev
```

4. Or run in normal mode:

```bash
npm start
```

The app currently listens on `http://localhost:5500`.

## Scripts

- `npm run dev` - run with `nodemon`
- `npm start` - run with `node app.js`

## API Base URL

`/api/v1`

## Authentication

Protected routes require:

`Authorization: Bearer <token>`

Token is returned from `POST /api/v1/auth/sign-in`.

## Endpoints

### Auth

- `POST /api/v1/auth/sign-up` - Create a user
- `POST /api/v1/auth/sign-in` - Sign in and get JWT token
- `POST /api/v1/auth/sign-out` - Sign out (stateless response)

### Users

- `GET /api/v1/users` - Get all users
- `GET /api/v1/users/:id` - Get single user (auth required)
- `PATCH /api/v1/users/update/:id` - Update user (auth required)

### Tests

- `POST /api/v1/tests/create` - Create test (teacher/admin)
- `PATCH /api/v1/tests/:id/publish` - Update/publish test (teacher/admin)
- `POST /api/v1/tests/:id/questions` - Add one or many questions to test (teacher/admin)
- `POST /api/v1/tests/:id/enroll` - Enroll student by email (teacher/admin)
- `GET /api/v1/tests/available` - Get available tests by role (auth required)

## Example Request Bodies

### `POST /api/v1/auth/sign-up`

```json
{
  "firstName": "Jane",
  "lastName": "Doe",
  "email": "jane@example.com",
  "password": "secret123",
  "role": "student"
}
```

### `POST /api/v1/auth/sign-in`

```json
{
  "email": "jane@example.com",
  "password": "secret123"
}
```

### `POST /api/v1/tests/create`

```json
{
  "title": "Intro to Biology",
  "description": "Week 1 quiz",
  "duration": 30,
  "visibility": "public",
  "status": "draft",
  "startTime": "2026-03-07T09:00:00.000Z",
  "endTime": "2026-03-07T09:30:00.000Z"
}
```

### `POST /api/v1/tests/:id/questions`

```json
{
  "questions": [
    {
      "questionText": "What is 2 + 2?",
      "type": "single",
      "options": [
        { "text": "3", "isCorrect": false },
        { "text": "4", "isCorrect": true }
      ],
      "points": 1
    },
    {
      "questionText": "The earth is round",
      "type": "true_false",
      "options": [
        { "text": "True", "isCorrect": true },
        { "text": "False", "isCorrect": false }
      ],
      "points": 1
    }
  ]
}
```

Legacy single-question body format is still supported for backward compatibility.

## Error Response Format

Most errors are returned as:

```json
{
  "success": false,
  "error": "Error message"
}
```

## Project Structure

```text
backend/
  app.js
  config/
  controllers/
  database/
  middleware/
  models/
  routes/
```

## Current Implementation Notes

- `app.js` currently uses a hardcoded port (`5500`) instead of `PORT` from `.env`.
- `POST /api/v1/tests/:id/questions` now supports batch insert via `questions: []` and uses `:id` as the test ID.
- `POST /api/v1/tests/:id/enroll` has query/model mismatches that may affect enrollment flow.

## License

MIT - see [LICENSE](LICENSE).
