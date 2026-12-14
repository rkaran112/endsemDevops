const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const db = require('./db');

const PORT = process.env.PORT || 3000;
const VERSION = process.env.APP_VERSION || 'dev';
const TITLE = process.env.APP_TITLE || 'Cats vs Dogs';
let requests = 0;

// Metrics in the text format that Prometheus reads
function metrics() {
  const cpu = process.cpuUsage();
  return [
    '# TYPE http_requests_total counter',
    `http_requests_total ${requests}`,
    '# TYPE process_cpu_seconds_total counter',
    `process_cpu_seconds_total ${(cpu.user + cpu.system) / 1e6}`,
    '# TYPE process_resident_memory_bytes gauge',
    `process_resident_memory_bytes ${process.memoryUsage().rss}`,
    '',
  ].join('\n');
}

function send(res, code, type, body) {
  res.writeHead(code, { 'Content-Type': type });
  res.end(body);
}
const json = (res, code, data) => send(res, code, 'application/json', JSON.stringify(data));

async function handler(req, res) {
  const url = req.url.split('?')[0];
  if (url === '/metrics') return send(res, 200, 'text/plain; version=0.0.4', metrics());
  if (url === '/health') return json(res, 200, { status: 'ok', version: VERSION });
  requests++;

  try {
    if (url === '/api/votes') {
      return json(res, 200, { ...(await db.countVotes()), version: VERSION, title: TITLE, pod: os.hostname() });
    }
    const vote = url.match(/^\/api\/vote\/(cats|dogs)$/);
    if (vote && req.method === 'POST') {
      await db.addVote(vote[1]);
      return json(res, 200, await db.countVotes());
    }
    if (url === '/load') { // burns CPU, used to test the CPU alert
      let x = 0;
      for (let i = 0; i < 5e6; i++) x += Math.sqrt(i);
      return json(res, 200, { result: Math.round(x) });
    }
    const files = { '/': ['index.html', 'text/html'], '/logo.png': ['logo.png', 'image/png'] };
    if (files[url]) {
      const [name, type] = files[url];
      return send(res, 200, type, fs.readFileSync(path.join(__dirname, 'public', name)));
    }
    json(res, 404, { error: 'not found' });
  } catch (err) {
    json(res, 500, { error: 'database unavailable' });
    console.error(err.message);
  }
}

const server = http.createServer(handler);
if (require.main === module) {
  server.listen(PORT, () => console.log(`Cats vs Dogs v${VERSION} on port ${PORT}`));
  process.on('SIGTERM', () => process.exit(0));
}
module.exports = server;
