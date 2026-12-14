const test = require('node:test');
const assert = require('node:assert');
const server = require('../server');

let base;
test.before(() => new Promise((done) => server.listen(0, () => {
  base = `http://localhost:${server.address().port}`;
  done();
})));
test.after(() => server.close());

test('health check returns ok', async () => {
  const res = await fetch(`${base}/health`);
  assert.strictEqual(res.status, 200);
  assert.strictEqual((await res.json()).status, 'ok');
});

test('home page shows the app', async () => {
  const html = await (await fetch(base)).text();
  assert.match(html, /Cats vs Dogs/);
});

test('voting increases the count', async () => {
  const before = await (await fetch(`${base}/api/votes`)).json();
  await fetch(`${base}/api/vote/cats`, { method: 'POST' });
  const after = await (await fetch(`${base}/api/votes`)).json();
  assert.strictEqual(after.cats, before.cats + 1);
});

test('metrics are exposed for Prometheus', async () => {
  const text = await (await fetch(`${base}/metrics`)).text();
  assert.match(text, /http_requests_total \d+/);
});
