// Week 14_2 Lab: a simple Node.js server (no Express, only built-in modules + dotenv)
require('dotenv').config();

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;

function sendText(res, status, text) {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(text);
}

function sendJSON(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data, null, 2));
}

const server = http.createServer((req, res) => {
  // Use URL so "/time?x=1" still matches the "/time" route
  const { pathname } = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (req.method !== 'GET') {
    return sendText(res, 405, 'Method Not Allowed');
  }

  if (pathname === '/') {
    return sendText(res, 200, 'Welcome');
  }

  if (pathname === '/time') {
    return sendJSON(res, 200, { time: new Date().toISOString() });
  }

  // Bonus: read data.json from disk without blocking the server
  if (pathname === '/data') {
    return fs.readFile(path.join(__dirname, 'data.json'), 'utf8', (err, raw) => {
      if (err) return sendJSON(res, 500, { error: 'Could not read data.json' });
      try {
        sendJSON(res, 200, JSON.parse(raw));
      } catch {
        sendJSON(res, 500, { error: 'data.json is not valid JSON' });
      }
    });
  }

  sendText(res, 404, 'Not Found');
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});