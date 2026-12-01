# Specification — medicine-inventory-ui
# Version: 1.0.0
# Status: APPROVED & LOCKED
# Execution readiness: READY FOR EXECUTION
# Profile: `.sdd/architecture-profile.md` v1.0.0
# Methodology depth: DETAILED

## 1. Context & Goal
Hoàn thiện data flow thật cho màn overview, inventory, add medicine dựa trên FE-BE-API; static UI hiện đã hoàn tất như mock.

## 2. Actors & Roles
- Người dùng: xem, lọc/chọn, nhập tên/quantity/unit/dose, chọn ảnh, gửi actions.
- Frontend: validation, chuyển request/response, trình bày safe state.
- Backend: API key validation, AI extract, validation/persistence, inventory source of truth, daily summary.
- API key: public client configuration, không user identity. Backend authorization/abuse policy ngoài authority của frontend.

## 3. Functional Requirements (EARS)
- REQ-001 [x] Ubiquitous: The Frontend SHALL render Vietnamese overview/inventory/add-medicine screens using React Native native components and seeded mock data until API integration tasks run.
- REQ-002 [x] Event-driven: WHEN user taps “+ Thêm thuốc” or “Uống ngay”, the UI SHALL navigate to the existing add/log route without changing the existing screen architecture. (Add navigation `[x]`; log navigation is covered by dose-log-ui.)
- REQ-003 [ ] Event-driven: WHEN overview loads for a date, the Frontend SHALL call `GET /api/dose-logs/daily-summary?date=YYYY-MM-DD` with `x-api-key` and render returned summary. Summary mapping must match Backend response before implementation.
- REQ-004 [ ] Event-driven: WHEN inventory loads or refreshes, the Frontend SHALL call `GET /api/medicines` with `x-api-key` and render returned medicines using API-01 fields.
- REQ-005 [ ] State-driven: WHILE a medicine has `name === null`, the Frontend SHALL display `Thuốc chưa đặt tên` without mutating the response DTO.
- REQ-006 [ ] Event-driven: WHEN user selects a valid JPEG/PNG/WebP photo ≤5MB and invokes extraction, the Frontend SHALL submit multipart field `photo` to `POST /api/medicines/extract-name` with `x-api-key` and process `200 { suggestedName: string | null }`.
- REQ-007 [ ] Event-driven: WHEN extraction returns null or fails, the Frontend SHALL retain image and permit manual name entry without claiming AI succeeded.
- REQ-008 [ ] Event-driven: WHEN user submits a valid medicine with name non-empty after trim OR photo, plus integer quantity ≥0, non-empty unit and integer dose ≥1, the Frontend SHALL send `POST /api/medicines`; multipart when photo exists, JSON only when no photo; attach `x-api-key`.
- REQ-009 [ ] Event-driven: WHEN create returns 201 with medicine object, the Frontend SHALL show success and refresh inventory from API rather than optimistically claiming durable persistence.
- REQ-010 [ ] Unwanted: IF neither valid non-empty name nor photo exists, THEN the Frontend SHALL block create and preserve input.
- REQ-011 [ ] Unwanted: IF 400/401/404/409 or network/invalid response occurs, THEN the UI SHALL apply ENG-02 mapping in shared_context and retain recoverable form/list state without leaking secrets or provider detail.
- REQ-012 [ ] State-driven: WHILE loading, empty, or failed, each affected screen SHALL present an accessible localized state and a deliberate retry control only for safe idempotent reads; no fixed timeout is assumed.

## 4. Non-functional requirements
- Image constraints are backend contract: JPEG/PNG/WebP, max 5 MB; verify actual image MIME/size before upload.
- No API key, image body, or raw error payload in logs/UI diagnostics.
- No frontend decrement; daily summary and inventory are server-owned.
- Accessibility: labeled fields/buttons, visible errors, loading state announced, safe-area layout.
- No performance threshold specified; do not invent one.

## 5. Data Model
Wire Medicine = `{ id, name: string|null, quantity: number, unit: string, dose: number, photoUrl: string|null }`. Local form: optional photo URI/name, quantity, unit, dose. API DTO `quantity` maps to existing presentational `stock`; preserve `name:null` at boundary and format only in presenter. Summary response fields must be discovered from Backend before mapping. API-03 response is medicine object; no additional fields assumed.

## 6. Error Handling (ENG-02)
Payload `{error_code,message,request_id,timestamp}`. 400 validation/missing photo/name; 401 missing/wrong key; 404 medicine missing; 409 stock/conflict. Preserve input; show sanitized message or generic fallback. Don't assume error_code equals status. Don't log key/PII/photo/provider detail. For malformed error response, fail safely. No automatic mutation retry.

## 7. Acceptance Criteria
- [ ] Overview shows backend daily summary for date after contract DTO mapping is verified.
- [ ] Inventory renders API medicines and null-name fallback.
- [ ] Add form supports manual entry, optional photo and extract-name response; null/error stays editable.
- [ ] Create enforces name-or-photo, quantity/unit/dose and correct JSON/multipart submission; success only after 201.
- [ ] Loading/empty/error and refresh behavior work and are accessible.
- [ ] Unit/integration/manual camera/picker tests pass under approved test plan.
- [x] Static layout/mock/navigation task completed in the existing source, not a statement of API/camera completion.

## 8. Out of Scope
Backend code; real AI implementation; reminders/alarm creation; health advice; schedule management; local durable persistence; inventory mutations outside API-03/dose-log contract; editing/deleting existing medicine; UI source edits in this documentation update.

## Feature Lock
- Locked scope: API-enabled overview summary, inventory listing, add medicine/photo extraction/create, safe error/state handling.
- Deferred work: backend implementation, alarm setup, edit/delete medicine, AI beyond Backend endpoint, offline write queue.
- Change path: `/sdd-update --feature=medicine-inventory-ui --artifact=spec --bump=major --reason="..."`.
- Lock boundary: this feature only.

## Adversarial quality pass
- Premortem: public key harvested; mitigation note that Expo env key is public and Backend must not treat it as user auth.
- Premortem: duplicate create on retry; no automatic retry after ambiguous mutation response.
- Premortem: extract null presented as recognized; explicit null/manual fallback.
- Walkthrough: no image/name validation 400; wrong key 401; deleted item 404; conflict 409; upload permission/cancel; empty list; invalid summary response. Backend summary field mapping and error_code enum are not invented; status/meaning known, exact code remains Backend mapping.
- Findings disposition: behavior resolved by approved contract; DTO subfields/testing command assigned as pre-implementation evidence tasks.

## Changelog
- 1.0.0 (2026-12-01): Initial locked scope and contracts from Human instruction.

## AI Agent Recommendation
- Status: PENDING HUMAN REVIEW
- Scope: medicine-inventory-ui SPEC v1.0.0
- Recommendation: Lock requirements as supplied and defer DTO/test implementation to evidence-backed tasks.
- Evidence: Human-provided FE-BE-API v1.0.0; existing static UI paths; Constitution ENG-02.
- Risks and assumptions: API key is public; API-04 response fields and error_code codes require Backend mapping; this Spec does not invent them.
- Alternatives considered: guess response fields/test runner; rejected as unsupported.
- Required human decision: Human requested approval and identified reviewer as Chủ dự án (Human); decision record maintained separately.

## Human Final Review
- Status: APPROVED
- Decision: Ghi nhận quyết định Human phê duyệt sáu API, environment/x-api-key, ENG-02 và phạm vi tài liệu hai feature; layout/mock [x], camera/API/error implementation/tests [ ] và kiểm chứng DTO vẫn là task thực thi.
- Reviewer: Chủ dự án (Human)
- Reviewed at: 2026-12-01T13:42:40.330Z
- Follow-up: Khi Human yêu cầu triển khai, chạy /add-execute --feature=medicine-inventory-ui --task=T002 sau task preflight/checkpoint/grant; không thực thi source trong phiên tài liệu này.
