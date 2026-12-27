import http from 'node:http';
import fs from 'node:fs';
import { promises as fsp } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildBufferPayload } from './studentFormatter.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'students.json');

export function createStudentHttpServer() {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    res.setHeader('Access-Control-Allow-Origin', '*');

    if (req.method === 'GET' && url.pathname === '/api/students/stream') {
      // Stream JSON directly from disk using fs.createReadStream
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      fs.createReadStream(DATA_FILE, { encoding: 'utf8' }).pipe(res);
      return;
    }

    if (req.method === 'GET' && url.pathname === '/api/students') {
      const raw = await fsp.readFile(DATA_FILE, 'utf8');
      const students = JSON.parse(raw);
      const { buffer, byteLength } = buildBufferPayload(students);
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': byteLength
      });
      res.end(buffer);
      return;
    }

    if (req.method === 'GET' && url.pathname.startsWith('/api/students/')) {
      const id = Number(url.pathname.split('/').pop());
      const raw = await fsp.readFile(DATA_FILE, 'utf8');
      const students = JSON.parse(raw);
      const found = students.find((s) => s.studentId === id);
      if (!found) {
        const errBuf = Buffer.from(JSON.stringify({ message: `Student not found: ${id}` }), 'utf8');
        res.writeHead(404, { 'Content-Type': 'application/json', 'Content-Length': errBuf.length });
        res.end(errBuf);
        return;
      }
      const { buffer, byteLength } = buildBufferPayload(found);
      res.writeHead(200, { 'Content-Type': 'application/json', 'Content-Length': byteLength });
      res.end(buffer);
      return;
    }

    const notFound = Buffer.from(JSON.stringify({ message: 'Route not found' }), 'utf8');
    res.writeHead(404, { 'Content-Type': 'application/json', 'Content-Length': notFound.length });
    res.end(notFound);
  });
}

const isMainModule = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMainModule) {
  const port = Number(process.env.NODE_SERVER_PORT || 4000);
  const server = createStudentHttpServer();
  server.listen(port, () => {
    console.log(`StudentHub Node.js HTTP Server listening on http://localhost:${port}/api/students`);
  });
}
