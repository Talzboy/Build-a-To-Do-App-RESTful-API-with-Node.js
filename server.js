const http = require('http');
const { URL } = require('url');

const PORT = process.env.PORT || 3000;

const tasks = [];
let nextId = 1;

function sendJson(res, statusCode, payload) {
  const data = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data),
  });
  res.end(data);
}

function sendNoContent(res) {
  res.writeHead(204);
  res.end();
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';

    req.on('data', (chunk) => {
      raw += chunk;

      if (raw.length > 1e6) {
        req.destroy();
        reject(new Error('Payload too large'));
      }
    });

    req.on('end', () => {
      if (!raw) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });

    req.on('error', () => {
      reject(new Error('Error while reading request body'));
    });
  });
}

function getTaskIdFromPath(pathname) {
  const match = pathname.match(/^\/tasks\/(\d+)$/);
  if (!match) return null;
  return Number(match[1]);
}

function findTaskById(id) {
  return tasks.find((task) => task.id === id);
}

const server = http.createServer(async (req, res) => {
  const method = req.method || 'GET';
  const parsedUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const { pathname } = parsedUrl;

  if (pathname === '/tasks') {
    if (method === 'GET') {
      sendJson(res, 200, tasks);
      return;
    }

    if (method === 'POST') {
      try {
        const body = await parseJsonBody(req);

        if (typeof body.title !== 'string' || body.title.trim().length === 0) {
          sendJson(res, 400, { error: '"title" is required and must be a non-empty string.' });
          return;
        }

        if (body.completed !== undefined && typeof body.completed !== 'boolean') {
          sendJson(res, 400, { error: '"completed" must be a boolean when provided.' });
          return;
        }

        const newTask = {
          id: nextId++,
          title: body.title.trim(),
          completed: body.completed ?? false,
        };

        tasks.push(newTask);
        sendJson(res, 201, newTask);
      } catch (error) {
        if (error.message === 'Payload too large') {
          sendJson(res, 413, { error: 'Request body is too large.' });
          return;
        }

        sendJson(res, 400, { error: error.message });
      }

      return;
    }

    sendJson(res, 405, { error: 'Method not allowed on /tasks.' });
    return;
  }

  const taskId = getTaskIdFromPath(pathname);
  if (taskId !== null) {
    const task = findTaskById(taskId);

    if (!task) {
      sendJson(res, 404, { error: 'Task not found.' });
      return;
    }

    if (method === 'GET') {
      sendJson(res, 200, task);
      return;
    }

    if (method === 'PUT') {
      try {
        const body = await parseJsonBody(req);

        if (typeof body.title !== 'string' || body.title.trim().length === 0) {
          sendJson(res, 400, { error: '"title" is required and must be a non-empty string.' });
          return;
        }

        if (body.completed !== undefined && typeof body.completed !== 'boolean') {
          sendJson(res, 400, { error: '"completed" must be a boolean when provided.' });
          return;
        }

        task.title = body.title.trim();
        task.completed = body.completed ?? false;

        sendJson(res, 200, task);
      } catch (error) {
        if (error.message === 'Payload too large') {
          sendJson(res, 413, { error: 'Request body is too large.' });
          return;
        }

        sendJson(res, 400, { error: error.message });
      }

      return;
    }

    if (method === 'DELETE') {
      const index = tasks.findIndex((item) => item.id === taskId);
      tasks.splice(index, 1);
      sendNoContent(res);
      return;
    }

    sendJson(res, 405, { error: 'Method not allowed on /tasks/:id.' });
    return;
  }

  sendJson(res, 404, { error: 'Route not found.' });
});

server.listen(PORT, () => {
  console.log(`To-Do API server running on http://localhost:${PORT}`);
});
