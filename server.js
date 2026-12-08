const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3456;
const PUBLIC_DIR = path.join(__dirname, 'public');

let nextId = 1007;
const requests = [
  {
    request_id: 1001,
    request_no: 'GSCR-2026-1001',
    consumer_id: 'SNG-LHR-88421',
    consumer_name: 'Al-Noor Textile Mills Ltd.',
    region_code: 'LHR-NORTH',
    supply_type: 'INDUSTRIAL',
    current_load_mcf: 450,
    requested_load_mcf: 680,
    change_reason: 'Expansion of weaving unit Line-3 requires additional gas pressure.',
    priority: 'HIGH',
    status: 'PENDING',
    assigned_to: 'Sayyab Anwar',
    due_date: '2026-12-10',
    created_by: 'tariq.mahmood',
    created_at: '2026-12-06T09:15:00Z',
    audit_log: [
      { action_type: 'SUBMITTED', old_status: null, new_status: 'PENDING', remarks: 'Submitted via P&D Portal', acted_by: 'tariq.mahmood', acted_at: '2026-12-06T09:15:00Z' }
    ]
  },
  {
    request_id: 1002,
    request_no: 'GSCR-2026-1002',
    consumer_id: 'SNG-ISB-44210',
    consumer_name: 'Capital Medicos Plaza',
    region_code: 'ISB-CENTRAL',
    supply_type: 'COMMERCIAL',
    current_load_mcf: 120,
    requested_load_mcf: 210,
    change_reason: 'New backup boiler installation for winter heating.',
    priority: 'URGENT',
    status: 'UNDER_REVIEW',
    assigned_to: null,
    due_date: '2026-12-09',
    created_by: 'amna.raza',
    created_at: '2026-12-07T11:30:00Z',
    audit_log: [
      { action_type: 'SUBMITTED', old_status: null, new_status: 'PENDING', remarks: 'Initial submission', acted_by: 'amna.raza', acted_at: '2026-12-07T11:30:00Z' },
      { action_type: 'REVIEW_STARTED', old_status: 'PENDING', new_status: 'UNDER_REVIEW', remarks: 'Awaiting regional pressure feasibility check', acted_by: 'system', acted_at: '2026-12-07T14:00:00Z' }
    ]
  },
  {
    request_id: 1003,
    request_no: 'GSCR-2026-1003',
    consumer_id: 'SNG-GUJ-30192',
    consumer_name: 'Gujranwala Ceramics Pvt.',
    region_code: 'GUJ-WEST',
    supply_type: 'INDUSTRIAL',
    current_load_mcf: 300,
    requested_load_mcf: 240,
    change_reason: 'Kiln #2 decommissioned; load reduction requested.',
    priority: 'MEDIUM',
    status: 'PENDING',
    assigned_to: null,
    due_date: '2026-12-12',
    created_by: 'bilal.ahmed',
    created_at: '2026-12-07T15:45:00Z',
    audit_log: [
      { action_type: 'SUBMITTED', old_status: null, new_status: 'PENDING', remarks: 'Load reduction request', acted_by: 'bilal.ahmed', acted_at: '2026-12-07T15:45:00Z' }
    ]
  },
  {
    request_id: 1004,
    request_no: 'GSCR-2026-1004',
    consumer_id: 'SNG-MLT-11904',
    consumer_name: 'Multan Food Processing Co.',
    region_code: 'MLT-SOUTH',
    supply_type: 'INDUSTRIAL',
    current_load_mcf: 200,
    requested_load_mcf: 320,
    change_reason: 'Seasonal cold-storage & steam line upgrade.',
    priority: 'HIGH',
    status: 'APPROVED',
    assigned_to: 'Sayyab Anwar',
    due_date: '2026-12-08',
    created_by: 'sana.khan',
    created_at: '2026-12-04T10:00:00Z',
    audit_log: [
      { action_type: 'SUBMITTED', old_status: null, new_status: 'PENDING', remarks: 'Submitted', acted_by: 'sana.khan', acted_at: '2026-12-04T10:00:00Z' },
      { action_type: 'APPROVED', old_status: 'PENDING', new_status: 'APPROVED', remarks: 'Pipeline capacity verified by P&D', acted_by: 'Sayyab Anwar', acted_at: '2026-12-05T16:20:00Z' }
    ]
  },
  {
    request_id: 1005,
    request_no: 'GSCR-2026-1005',
    consumer_id: 'SNG-FSD-77821',
    consumer_name: 'Crescent Spinning Mills',
    region_code: 'FSD-EAST',
    supply_type: 'INDUSTRIAL',
    current_load_mcf: 500,
    requested_load_mcf: 950,
    change_reason: 'Major generator addition without prior distribution clearance.',
    priority: 'HIGH',
    status: 'REJECTED',
    assigned_to: 'Sayyab Anwar',
    due_date: '2026-12-07',
    created_by: 'usman.ali',
    created_at: '2026-12-03T08:20:00Z',
    audit_log: [
      { action_type: 'SUBMITTED', old_status: null, new_status: 'PENDING', remarks: 'Submitted', acted_by: 'usman.ali', acted_at: '2026-12-03T08:20:00Z' },
      { action_type: 'REJECTED', old_status: 'PENDING', new_status: 'REJECTED', remarks: 'Insufficient main-line pressure in FSD-EAST feeder', acted_by: 'Sayyab Anwar', acted_at: '2026-12-04T13:10:00Z' }
    ]
  },
  {
    request_id: 1006,
    request_no: 'GSCR-2026-1006',
    consumer_id: 'SNG-LHR-55109',
    consumer_name: 'Model Town Residency Block C',
    region_code: 'LHR-NORTH',
    supply_type: 'DOMESTIC',
    current_load_mcf: 85,
    requested_load_mcf: 115,
    change_reason: 'Addition of 12 new residential connections.',
    priority: 'MEDIUM',
    status: 'PENDING',
    assigned_to: 'Sayyab Anwar',
    due_date: '2026-12-11',
    created_by: 'zainab.noor',
    created_at: '2026-12-08T06:40:00Z',
    audit_log: [
      { action_type: 'SUBMITTED', old_status: null, new_status: 'PENDING', remarks: 'Submitted for P&D approval', acted_by: 'zainab.noor', acted_at: '2026-12-08T06:40:00Z' }
    ]
  }
];

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 1e6) req.destroy();
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        reject(e);
      }
    });
  });
}

function computeSummary(list) {
  return {
    total: list.length,
    pending: list.filter(r => r.status === 'PENDING' || r.status === 'UNDER_REVIEW').length,
    approved: list.filter(r => r.status === 'APPROVED').length,
    rejected: list.filter(r => r.status === 'REJECTED').length,
    high_priority_pending: list.filter(
      r => (r.status === 'PENDING' || r.status === 'UNDER_REVIEW') && (r.priority === 'HIGH' || r.priority === 'URGENT')
    ).length
  };
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = urlObj.pathname;

  if (pathname === '/api/requests' && req.method === 'GET') {
    const status = (urlObj.searchParams.get('status') || '').toUpperCase();
    const region = (urlObj.searchParams.get('region') || '').toUpperCase();
    const search = (urlObj.searchParams.get('q') || '').toLowerCase();

    const regionFiltered = region ? requests.filter(r => r.region_code === region) : requests;
    const summary = computeSummary(regionFiltered);

    let filtered = regionFiltered.filter(r => {
      if (status === 'PENDING_ALL') {
        if (r.status !== 'PENDING' && r.status !== 'UNDER_REVIEW') return false;
      } else if (status && r.status !== status) {
        return false;
      }
      if (search) {
        const hay = `${r.request_no} ${r.consumer_id} ${r.consumer_name} ${r.region_code}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    const prioRank = { URGENT: 1, HIGH: 2, MEDIUM: 3, LOW: 4 };
    filtered.sort((a, b) => (prioRank[a.priority] || 9) - (prioRank[b.priority] || 9));

    return sendJson(res, 200, { summary, items: filtered });
  }

  if (pathname === '/api/requests' && req.method === 'POST') {
    try {
      const body = await parseBody(req);
      if (!body.consumer_name || !body.consumer_id || !body.region_code) {
        return sendJson(res, 400, { error: 'Consumer ID, Consumer Name, and Region are required.' });
      }
      const id = nextId++;
      const now = new Date().toISOString();
      const item = {
        request_id: id,
        request_no: `GSCR-2026-${id}`,
        consumer_id: body.consumer_id.trim(),
        consumer_name: body.consumer_name.trim(),
        region_code: body.region_code.trim().toUpperCase(),
        supply_type: (body.supply_type || 'COMMERCIAL').toUpperCase(),
        current_load_mcf: Number(body.current_load_mcf) || 0,
        requested_load_mcf: Number(body.requested_load_mcf) || 0,
        change_reason: (body.change_reason || 'Supply capacity update').trim(),
        priority: (body.priority || 'MEDIUM').toUpperCase(),
        status: 'PENDING',
        assigned_to: body.assigned_to || 'Sayyab Anwar',
        due_date: body.due_date || '2026-12-10',
        created_by: 'Sayyab Anwar',
        created_at: now,
        audit_log: [
          { action_type: 'SUBMITTED', old_status: null, new_status: 'PENDING', remarks: 'Submitted via P&D Portal', acted_by: 'Sayyab Anwar', acted_at: now }
        ]
      };
      requests.unshift(item);
      return sendJson(res, 201, { item, summary: computeSummary(requests) });
    } catch {
      return sendJson(res, 400, { error: 'Invalid JSON payload' });
    }
  }

  const actionMatch = pathname.match(/^\/api\/requests\/(\d+)\/(approve|reject)$/);
  if (actionMatch && req.method === 'POST') {
    const id = Number(actionMatch[1]);
    const action = actionMatch[2];
    const item = requests.find(r => r.request_id === id);
    if (!item) return sendJson(res, 404, { error: 'Request not found' });
    if (item.status !== 'PENDING' && item.status !== 'UNDER_REVIEW') {
      return sendJson(res, 409, { error: `Only PENDING or UNDER_REVIEW requests can be ${action}ed.` });
    }

    try {
      const body = await parseBody(req);
      const remarks = (body.remarks || '').trim();
      if (action === 'reject' && !remarks) {
        return sendJson(res, 400, { error: 'Rejection remarks are mandatory.' });
      }
      const oldStatus = item.status;
      const newStatus = action === 'approve' ? 'APPROVED' : 'REJECTED';
      const now = new Date().toISOString();

      item.status = newStatus;
      item.updated_at = now;
      item.audit_log.push({
        action_type: newStatus,
        old_status: oldStatus,
        new_status: newStatus,
        remarks: remarks || 'Approved by P&D Reviewer',
        acted_by: body.acted_by || 'Sayyab Anwar',
        acted_at: now
      });

      return sendJson(res, 200, { item, summary: computeSummary(requests) });
    } catch {
      return sendJson(res, 400, { error: 'Invalid JSON payload' });
    }
  }

  // Static files
  let filePath = pathname === '/' ? path.join(PUBLIC_DIR, 'index.html') : path.join(PUBLIC_DIR, pathname);
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404);
      return res.end('Not found');
    }
    const ext = path.extname(filePath);
    const mime = ext === '.html' ? 'text/html' : ext === '.css' ? 'text/css' : ext === '.js' ? 'application/javascript' : 'text/plain';
    res.writeHead(200, { 'Content-Type': `${mime}; charset=utf-8` });
    res.end(content);
  });
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`SNGPL Gas Supply Change Request app running at http://localhost:${PORT}`);
  });
}

module.exports = { server, requests };
