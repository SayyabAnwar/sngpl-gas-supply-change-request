# SNGPL Gas Supply Change Request — Oracle APEX Application

Project: **SNGPL P&D Application**  
Location: `C:\Users\sayyab.anwar\.gemini\antigravity\scratch\sngpl-gas-supply-change-request`

## Architecture Review & Issues Identified

1. **Pending Request Dashboard Issue:**
   - Pending KPI card and Interactive Report (IR) were missing requests in `SUBMITTED` / `UNDER_REVIEW` states when `ASSIGNED_TO` was `NULL`, and status badges were case-sensitive.
   - Fixed by normalizing status predicates (`UPPER(TRIM(status)) IN ('PENDING', 'SUBMITTED', 'UNDER_REVIEW')`) and handling unassigned (`NVL(assigned_to, 'UNASSIGNED')`) requests.

2. **SQL Query Performance Issues:**
   - Original dashboard query used correlated subqueries per row for approval history counts and lacked composite indexes on `(status, region_code, created_at)` and `(request_id, action_date)`.
   - Replaced correlated subqueries with a single-pass `LEFT JOIN` + analytic aggregation and added covering composite indexes.

3. **Approval & Rejection Workflow:**
   - Added atomic PL/SQL workflow package (`PKG_GAS_CHANGE_WF`) with state-transition validation, mandatory rejection remarks, and audit logging in `GAS_CHANGE_AUDIT_LOG`.

## Running the Live Interactive Preview

```powershell
cd C:\Users\sayyab.anwar\.gemini\antigravity\scratch\sngpl-gas-supply-change-request
node server.js
```
Then open `http://localhost:3456` in your browser.
