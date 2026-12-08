const assert = require('assert');
const http = require('http');
const { server } = require('../server');

function request(method, path, body) {
  return new Promise((resolve, reject) => {
    const req = http.request({ hostname: '127.0.0.1', port: 0, path, method, headers: { 'Content-Type': 'application/json' } }, res => {
      let data = '';
      res.on('data', c => (data += c));
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(data) }));
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;

  const call = (method, path, body) =>
    new Promise((resolve, reject) => {
      const req = http.request(
        { hostname: '127.0.0.1', port, path, method, headers: { 'Content-Type': 'application/json' } },
        res => {
          let data = '';
          res.on('data', c => (data += c));
          res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(data) }));
        }
      );
      req.on('error', reject);
      if (body) req.write(JSON.stringify(body));
      req.end();
    });

  // 1. Dashboard pending filter includes PENDING + UNDER_REVIEW + unassigned
  const pendingRes = await call('GET', '/api/requests?status=PENDING_ALL');
  assert.strictEqual(pendingRes.status, 200);
  assert.strictEqual(pendingRes.body.summary.pending, 4);
  assert.strictEqual(pendingRes.body.items.length, 4);

  // 2. Reject without remarks fails (400)
  const badReject = await call('POST', '/api/requests/1002/reject', { remarks: '   ' });
  assert.strictEqual(badReject.status, 400);

  // 3. Reject with remarks succeeds & logs audit
  const goodReject = await call('POST', '/api/requests/1002/reject', { remarks: 'Pressure drop in ISB-CENTRAL' });
  assert.strictEqual(goodReject.status, 200);
  assert.strictEqual(goodReject.body.item.status, 'REJECTED');
  assert.strictEqual(goodReject.body.summary.pending, 3);

  // 4. Approve pending request succeeds & logs audit
  const approveRes = await call('POST', '/api/requests/1001/approve', { remarks: 'Feasibility cleared' });
  assert.strictEqual(approveRes.status, 200);
  assert.strictEqual(approveRes.body.item.status, 'APPROVED');
  assert.strictEqual(approveRes.body.summary.pending, 2);

  // 5. Re-approving an already approved request fails (409)
  const reApprove = await call('POST', '/api/requests/1001/approve', { remarks: 'Duplicate' });
  assert.strictEqual(reApprove.status, 409);

  // 6. Create new request succeeds
  const createRes = await call('POST', '/api/requests', {
    consumer_id: 'SNG-LHR-99901',
    consumer_name: 'Test Industrial Unit',
    region_code: 'LHR-NORTH',
    current_load_mcf: 100,
    requested_load_mcf: 200,
    priority: 'HIGH'
  });
  assert.strictEqual(createRes.status, 201);
  assert.strictEqual(createRes.body.item.status, 'PENDING');
  assert.strictEqual(createRes.body.summary.pending, 3);

  console.log('ALL 6 WORKFLOW & DASHBOARD TESTS PASSED');
  server.close();
})().catch(err => {
  console.error(err);
  server.close();
  process.exit(1);
});
