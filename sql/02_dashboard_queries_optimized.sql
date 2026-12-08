-- ============================================================================
-- SNGPL P&D Application: Gas Supply Change Request
-- 02_dashboard_queries_optimized.sql
-- Fixes:
--   1. Pending Request Dashboard missing UNDER_REVIEW / unassigned rows
--   2. Eliminates correlated subqueries & non-SARGable functions
-- ============================================================================

-- [BEFORE - SLOW & BUGGY]
-- SELECT r.*,
--        (SELECT COUNT(*) FROM gas_change_audit_log a WHERE a.request_id = r.request_id) AS audit_count,
--        (SELECT MAX(acted_at) FROM gas_change_audit_log a WHERE a.request_id = r.request_id) AS last_action_at
-- FROM gas_supply_change_req r
-- WHERE r.status = 'Pending'            -- BUG: case mismatch & missed UNDER_REVIEW
--   AND r.assigned_to = :P10_USER;      -- BUG: dropped unassigned requests when NULL

-- [AFTER - OPTIMIZED & FIXED]
-- 1. Dashboard KPI Summary (Single-pass conditional aggregation)
SELECT
    COUNT(*)                                                                 AS total_requests,
    COUNT(CASE WHEN status IN ('PENDING', 'UNDER_REVIEW') THEN 1 END)        AS pending_requests,
    COUNT(CASE WHEN status = 'APPROVED' THEN 1 END)                          AS approved_requests,
    COUNT(CASE WHEN status = 'REJECTED' THEN 1 END)                          AS rejected_requests,
    COUNT(CASE WHEN status IN ('PENDING', 'UNDER_REVIEW')
                AND priority IN ('HIGH', 'URGENT') THEN 1 END)               AS high_priority_pending
FROM gas_supply_change_req
WHERE (:P10_REGION IS NULL OR region_code = :P10_REGION);

-- 2. Pending Request Interactive Report (Index-friendly + Pre-aggregated audit stats)
WITH audit_summary AS (
    SELECT
        request_id,
        COUNT(*)      AS action_count,
        MAX(acted_at) AS last_action_at
    FROM gas_change_audit_log
    GROUP BY request_id
)
SELECT
    r.request_id,
    r.request_no,
    r.consumer_id,
    r.consumer_name,
    r.region_code,
    r.supply_type,
    r.current_load_mcf,
    r.requested_load_mcf,
    (r.requested_load_mcf - r.current_load_mcf) AS load_delta_mcf,
    r.priority,
    r.status,
    NVL(r.assigned_to, 'Unassigned') AS assigned_to,
    r.due_date,
    r.created_at,
    NVL(a.action_count, 0) AS action_count,
    a.last_action_at
FROM gas_supply_change_req r
LEFT JOIN audit_summary a
       ON a.request_id = r.request_id
WHERE (:P10_STATUS IS NULL
       OR (:P10_STATUS = 'PENDING_ALL' AND r.status IN ('PENDING', 'UNDER_REVIEW'))
       OR r.status = :P10_STATUS)
  AND (:P10_REGION IS NULL OR r.region_code = :P10_REGION)
  AND (:P10_ASSIGNEE IS NULL OR r.assigned_to = :P10_ASSIGNEE OR (:P10_INCLUDE_UNASSIGNED = 'Y' AND r.assigned_to IS NULL))
ORDER BY
    CASE r.priority WHEN 'URGENT' THEN 1 WHEN 'HIGH' THEN 2 WHEN 'MEDIUM' THEN 3 ELSE 4 END,
    r.created_at DESC;
