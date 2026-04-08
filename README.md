# To-Do App RESTful API (Node.js Core Modules)

A simple in-memory To-Do backend built with Node.js `http` module.

## Features

- RESTful CRUD routes
- Proper status codes and JSON responses
- Request body parsing and validation
- In-memory data store (array)

## Task shape

```json
{
  "id": 1,
  "title": "Learn Node HTTP module",
  "completed": false
}
```

## Run

```bash
npm start
```

Server starts on `http://localhost:3000` by default.

## Endpoints

- `GET /tasks` - get all tasks
- `GET /tasks/:id` - get one task by id
- `POST /tasks` - create task (`title` required, `completed` optional)
- `PUT /tasks/:id` - update task (`title` required, `completed` optional)
- `DELETE /tasks/:id` - delete task

## Example requests

Create a task:

```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Build API"}'
```

Get all tasks:

```bash
curl http://localhost:3000/tasks
```

Update a task:

```bash
curl -X PUT http://localhost:3000/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"title":"Build REST API","completed":true}'
```

Delete a task:

```bash
curl -X DELETE http://localhost:3000/tasks/1
```
