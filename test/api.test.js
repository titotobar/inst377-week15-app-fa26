const test = require('node:test');
const assert = require('node:assert');
const app = require('../index.js');

let server;
let baseUrl;

test.before(() => {
  // port 0 lets the computer pick any free port
  server = app.listen(0);
  baseUrl = 'http://localhost:' + server.address().port;
});

test.after(() => {
  server.close();
});

test('GET /api/health says ok', async () => {
  const res = await fetch(baseUrl + '/api/health');
  assert.strictEqual(res.status, 200);
});

test('GET /api/exercise-info without a term gives 400', async () => {
  const res = await fetch(baseUrl + '/api/exercise-info');
  assert.strictEqual(res.status, 400);
});

test('POST /api/workouts with no machine name gives 400', async () => {
  const res = await fetch(baseUrl + '/api/workouts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sets: 3, reps: 10 })
  });
  assert.strictEqual(res.status, 400);
});

test('POST /api/workouts with too many sets gives 400', async () => {
  const res = await fetch(baseUrl + '/api/workouts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ machine_name: 'Leg Press', sets: 99, reps: 10 })
  });
  assert.strictEqual(res.status, 400);
});
