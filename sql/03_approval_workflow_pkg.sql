-- ============================================================================
-- SNGPL P&D Application: Gas Supply Change Request
-- 03_approval_workflow_pkg.sql
-- Atomic Approval & Rejection Workflow with Audit Trail
-- ============================================================================

CREATE OR REPLACE PACKAGE pkg_gas_change_wf AS
    PROCEDURE submit_request (
        p_consumer_id        IN  VARCHAR2,
        p_consumer_name      IN  VARCHAR2,
        p_region_code        IN  VARCHAR2,
        p_supply_type        IN  VARCHAR2,
        p_current_load_mcf   IN  NUMBER,
        p_requested_load_mcf IN  NUMBER,
        p_change_reason      IN  VARCHAR2,
        p_priority           IN  VARCHAR2 DEFAULT 'MEDIUM',
        p_created_by         IN  VARCHAR2,
        p_request_id         OUT NUMBER
    );

    PROCEDURE approve_request (
        p_request_id IN NUMBER,
        p_acted_by   IN VARCHAR2,
        p_remarks    IN VARCHAR2 DEFAULT 'Approved by P&D Reviewer'
    );

    PROCEDURE reject_request (
        p_request_id IN NUMBER,
        p_acted_by   IN VARCHAR2,
        p_remarks    IN VARCHAR2
    );
END pkg_gas_change_wf;
/

CREATE OR REPLACE PACKAGE BODY pkg_gas_change_wf AS
    PROCEDURE submit_request (
        p_consumer_id        IN  VARCHAR2,
        p_consumer_name      IN  VARCHAR2,
        p_region_code        IN  VARCHAR2,
        p_supply_type        IN  VARCHAR2,
        p_current_load_mcf   IN  NUMBER,
        p_requested_load_mcf IN  NUMBER,
        p_change_reason      IN  VARCHAR2,
        p_priority           IN  VARCHAR2 DEFAULT 'MEDIUM',
        p_created_by         IN  VARCHAR2,
        p_request_id         OUT NUMBER
    ) IS
        v_req_no VARCHAR2(30);
    BEGIN
        v_req_no := 'GSCR-' || TO_CHAR(SYSDATE, 'YYYY') || '-' || LPAD(TRUNC(DBMS_RANDOM.VALUE(1000, 9999)), 4, '0');

        INSERT INTO gas_supply_change_req (
            request_no, consumer_id, consumer_name, region_code, supply_type,
            current_load_mcf, requested_load_mcf, change_reason, priority,
            status, created_by, created_at
        ) VALUES (
            v_req_no, p_consumer_id, p_consumer_name, p_region_code, UPPER(p_supply_type),
            p_current_load_mcf, p_requested_load_mcf, p_change_reason, UPPER(p_priority),
            'PENDING', p_created_by, SYSTIMESTAMP
        ) RETURNING request_id INTO p_request_id;

        INSERT INTO gas_change_audit_log (
            request_id, action_type, old_status, new_status, remarks, acted_by
        ) VALUES (
            p_request_id, 'SUBMITTED', NULL, 'PENDING', 'Request submitted for review', p_created_by
        );
    END submit_request;

    PROCEDURE approve_request (
        p_request_id IN NUMBER,
        p_acted_by   IN VARCHAR2,
        p_remarks    IN VARCHAR2 DEFAULT 'Approved by P&D Reviewer'
    ) IS
        v_old_status VARCHAR2(25);
    BEGIN
        SELECT status INTO v_old_status
        FROM gas_supply_change_req
        WHERE request_id = p_request_id
        FOR UPDATE;

        IF v_old_status NOT IN ('PENDING', 'UNDER_REVIEW') THEN
            RAISE_APPLICATION_ERROR(-20001, 'Only PENDING or UNDER_REVIEW requests can be approved.');
        END IF;

        UPDATE gas_supply_change_req
        SET status     = 'APPROVED',
            updated_at = SYSTIMESTAMP
        WHERE request_id = p_request_id;

        INSERT INTO gas_change_audit_log (
            request_id, action_type, old_status, new_status, remarks, acted_by
        ) VALUES (
            p_request_id, 'APPROVED', v_old_status, 'APPROVED', NVL(p_remarks, 'Approved'), p_acted_by
        );
    END approve_request;

    PROCEDURE reject_request (
        p_request_id IN NUMBER,
        p_acted_by   IN VARCHAR2,
        p_remarks    IN VARCHAR2
    ) IS
        v_old_status VARCHAR2(25);
    BEGIN
        IF TRIM(p_remarks) IS NULL THEN
            RAISE_APPLICATION_ERROR(-20002, 'Rejection remarks are mandatory.');
        END IF;

        SELECT status INTO v_old_status
        FROM gas_supply_change_req
        WHERE request_id = p_request_id
        FOR UPDATE;

        IF v_old_status NOT IN ('PENDING', 'UNDER_REVIEW') THEN
            RAISE_APPLICATION_ERROR(-20003, 'Only PENDING or UNDER_REVIEW requests can be rejected.');
        END IF;

        UPDATE gas_supply_change_req
        SET status     = 'REJECTED',
            updated_at = SYSTIMESTAMP
        WHERE request_id = p_request_id;

        INSERT INTO gas_change_audit_log (
            request_id, action_type, old_status, new_status, remarks, acted_by
        ) VALUES (
            p_request_id, 'REJECTED', v_old_status, 'REJECTED', p_remarks, p_acted_by
        );
    END reject_request;
END pkg_gas_change_wf;
/
