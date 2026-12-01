# Specification — dose-log-ui
# Version: 1.0.0
# Status: APPROVED & LOCKED
# Execution readiness: READY FOR EXECUTION
# Profile: `.sdd/architecture-profile.md` v1.0.0
# Methodology depth: FORMAL

## 1. Context & Goal
Thay dữ liệu demo ở flow ghi uống/history bằng Backend contract, giữ camera/photo required, fixed-dose, immutable logs.

## 2. Actors & Roles
User selects medicine/proof; Frontend validates and presents; Backend authenticates configured x-api-key, owns stock mutation and immutable log persistence. Public key is not user identity; user authorization/abuse control remains Backend-owned.

## 3. Functional Requirements (EARS)
- REQ-001 [x] Ubiquitous: The Frontend SHALL render static dose-log screen with medicine selection, fixed-dose read-only, photo-required affordance, and history filter/cards without edit/delete actions.
- REQ-002 [ ] Event-driven: WHEN user opens log from a medicine action, the Frontend SHALL preserve `medicineId`; WHEN no id exists, it SHALL require a valid selection before submission.
- REQ-003 [ ] State-driven: WHILE selecting a medicine, the Frontend SHALL show that medicine's fixed dose as read-only and SHALL NOT submit a user-adjustable dose.
- REQ-004 [ ] Event-driven: WHEN a user confirms a log with valid `medicineId`, `takenAt`, and selected/captured photo, the Frontend SHALL submit multipart `POST /api/dose-logs` with fields `medicineId`, `takenAt`, `photo`, optional `alarmOccurrenceId`, and `x-api-key`.
- REQ-005 [ ] State-driven: WHILE photo is absent, canceled, invalid type, or >5MB, the Frontend SHALL prevent POST and preserve a recoverable state.
- REQ-006 [ ] Event-driven: WHEN Backend accepts POST, the Frontend SHALL render success only on the contract success response and refresh medicine inventory and daily summary; Frontend SHALL NOT decrement stock locally because Backend applies fixed dose.
- REQ-007 [ ] Unwanted: IF network/response is ambiguous after POST, THEN the Frontend SHALL NOT auto-retry the mutation and SHALL guide reconciliation before another attempt.
- REQ-008 [ ] Event-driven: WHEN history loads or medicine filter changes, the Frontend SHALL call `GET /api/dose-logs` with optional `medicineId` and `x-api-key`, presenting returned immutable records and confirmation photos.
- REQ-009 [ ] Ubiquitous: The Frontend SHALL expose no edit/delete action for dose records.
- REQ-010 [ ] Unwanted: IF ENG-02 error status 400/401/404/409 occurs, THEN the Frontend SHALL preserve recoverable state and show sanitized localized feedback without key, stack, PII, or provider detail.
- REQ-011 [ ] State-driven: WHILE history or log request is loading/empty/error, the UI SHALL show accessible state; safe GET may be retried, POST must be deliberate.

## 4. Non-functional requirements
- Photo JPEG/PNG/WebP ≤5MB per contract; camera/library permission errors/cancel handled, no fake icon treated as evidence.
- Preserve `takenAt` date/time semantics; exact serialization must match Backend before adapter implementation.
- Never auto-repeat non-idempotent POST absent an explicit server idempotency contract.
- No fixed timeout, pagination, or alarm behavior invented.

## 5. Data Model
POST request fields from API-05; no dose field. Response status/body currently unspecified—implementation task must verify Backend contract before mapping success. API-06 response list includes immutable logs and confirmation image; field names, sort, pagination are not specified and must be read from Backend prior to DTO mapping. Filter sends medicineId; does not filter local sample data in connected mode.

## 6. Error Handling — ENG-02
Standard payload `{error_code,message,request_id,timestamp}`. Status meanings: 400 validation/missing photo; 401 missing/wrong key; 404 medicine not found; 409 insufficient stock/conflict. Do not equate error_code and HTTP status; Backend mapping table/error code values need implementation evidence. Sanitize, preserve input, no auto POST retry. Invalid error body gets generic message. No raw stack/provider/PII/key logs.

## 7. Acceptance Criteria
- [ ] Photo is actually selected/captured and validated before request; permission/cancel/oversize handled.
- [ ] API-05 sends required fields and key; no dose field; verifies successful response before success UI.
- [ ] Backend—not Frontend—decrements fixed dose once; inventory and overview refresh after accepted log.
- [ ] Ambiguous POST does not auto-retry; duplicate prevention/reconciliation behavior follows verified Backend support.
- [ ] API-06 history by all/medicine, shows confirmation image, no edit/delete.
- [ ] ENG-02, loading/empty/error, tests/manual device validation pass.
- [x] Static layout/mock medicine selector, fixed-dose display, photo affordance, history cards/filter and no edit/delete are present; actual camera/API remains unchecked.

## 8. Out of Scope
Backend implementation; alarm creation; editing/deleting logs; local stock mutation; offline mutation queue; medical advice; source UI modification in documentation update.

## Feature Lock
- Locked scope: photo-required immutable log through API-05 and read-only/filterable history through API-06, fixed-dose and server refresh.
- Deferred work: alarm generation, edits/deletes, offline POST queue, server API/schema changes.
- Change path: `/sdd-update --feature=dose-log-ui --artifact=spec --bump=major --reason="..."`.
- Lock boundary: this feature only.

## Adversarial quality pass
- Double POST after lost response can double subtract: never automatic retry; verify server idempotency/reconciliation capability before retry UX.
- Missing photo/permission denial: block submission; retain state and offer library fallback.
- Wrong/deleted medicine or depleted stock: map 404/409, refresh; don't mutate local quantity.
- Public API key leakage: no UI/log exposure; Backend cannot treat app key as user auth.
- Invalid response shape: don't assert success or fabricate logs.
- Disposition: contract invariants approved; server idempotency/error-code/response fields and runtime permission behavior are verification prerequisites, not invented rules.

## Changelog
- 1.0.0 (2026-12-01): Human-approved contract scope and invariants.

## AI Agent Recommendation
- Status: PENDING HUMAN REVIEW
- Scope: dose-log-ui SPEC v1.0.0
- Recommendation: Lock supplied requirements; keep unprovided response/idempotency details as verification tasks.
- Evidence: Human API contract; Constitution ENG-02; source routes/photo component/history fixture.
- Risks and assumptions: no idempotency guarantee, response schema, or native verification evidence provided.
- Alternatives considered: retry POST or decrement local stock; rejected as unsafe.
- Required human decision: Human approval supplied; reviewer identified as Chủ dự án (Human).

## Human Final Review
- Status: APPROVED
- Decision: Ghi nhận quyết định Human phê duyệt sáu API, environment/x-api-key, ENG-02 và phạm vi tài liệu hai feature; layout/mock [x], camera/API/error implementation/tests [ ] và kiểm chứng DTO vẫn là task thực thi.
- Reviewer: Chủ dự án (Human)
- Reviewed at: 2026-12-01T13:42:40.330Z
- Follow-up: Khi Human yêu cầu triển khai, chạy /add-execute --feature=dose-log-ui --task=T002 sau task preflight/checkpoint/grant; không thực thi source trong phiên tài liệu này.
