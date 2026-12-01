# Tasks — dose-log-ui
# Version: 1.0.0
# Status: APPROVED
# Execution readiness: READY FOR EXECUTION
# Architecture Profile: v1.0.0
# Spec: v1.0.0 APPROVED & LOCKED

## Task checklist

### T001 — Dựng static dose/history UI [x]
- Intent reference: Context DoD; SPEC REQ-001.
- Input and expected outcome: static design; existing log screen has selector/fixed-dose display/photo affordance; history has filter/cards and no edit/delete.
- Layer and file boundary: `src/app/log-dose.tsx`, `src/app/(tabs)/history.tsx`, `src/components/photo-input.tsx`, `src/data/demo-data.ts` (read-only for current docs task).
- Owner and dependencies: Frontend owner; none.
- Estimated effort: completed.
- Sizing signal: within-guideline.
- Profile binding and exact verification command: source evidence; `npx tsc --noEmit`, `npx expo lint` current revision.
- Scope category: none.
- Human checkpoint: N/A static completed.
- Shared contract and sync-back: no API behavior implemented.
- High-risk review route: N/A mock.
- Post-code review: N/A for static record.
- Execution readiness: completed; no source edit authorization.

### T002 — Verify shared client, DTO, response and error bindings
- Intent reference: SPEC REQ-002..REQ-011.
- Input and expected outcome: FE-BE-API; Backend evidence for API-01/API-04/API-05/API-06 success fields, takenAt serialization, error codes, duplicate/reconciliation support; freeze mapping before implementation.
- Layer and file boundary: `src/domain/`, `src/usecase/`, `src/infra/`, `src/interface/`, shared client/error files owned by integration owner.
- Owner and dependencies: FE-BE contract owner + Frontend owner; depends on shared client T002 inventory or coordinated handoff.
- Estimated effort: 2–4 hours.
- Sizing signal: within-guideline.
- Profile binding and exact verification command: profile v1.0.0; `npx tsc --noEmit`, `npx expo lint`; no guessed test command.
- Scope category: shared/public contract; security/config.
- Human checkpoint: required before external data/mutation.
- Shared contract and sync-back: consume FE-BE-API; contract owner handles drift and trace/sync.
- High-risk review route: formal data/mutation review.
- Post-code review: required.
- Execution readiness: sequential-handoff; blockedBy inventory shared client.
- Status: [ ]

### T003 — Nối medicine selector và photo picker runtime
- Intent reference: SPEC REQ-002/REQ-003/REQ-005.
- Input and expected outcome: API-01 selection; actual camera/library permission/cancel/MIME/5MB behavior; preserve fixed-dose read-only.
- Layer and file boundary: infra/presenter and later `src/app/log-dose.tsx`, `src/components/photo-input.tsx`; current source unchanged in docs phase.
- Owner and dependencies: Frontend owner; blockedBy T002 and approved runtime environment.
- Estimated effort: 2–4 hours.
- Sizing signal: within-guideline.
- Profile binding and exact verification command: SDK 58 docs; `npx tsc --noEmit`, `npx expo lint`, `npx expo-doctor` if config change; manual device matrix.
- Scope category: permission/runtime; external data disclosure.
- Human checkpoint: required before camera/upload.
- Shared contract and sync-back: API-01 consumer; no DTO drift.
- High-risk review route: privacy/security review.
- Post-code review: required.
- Execution readiness: sequential-handoff; blockedBy T002.
- Status: [ ]

### T004 — Kết nối POST dose-logs immutable
- Intent reference: SPEC REQ-004..REQ-007.
- Input and expected outcome: valid medicineId/takenAt/photo; multipart API-05 x-api-key; omit dose; verify Backend success; no local decrement; disable duplicate submit.
- Layer and file boundary: `src/usecase/`, `src/infra/`, `src/interface/`, later log-dose binding.
- Owner and dependencies: Frontend owner; blockedBy T002/T003 and Backend success/idempotency evidence.
- Estimated effort: 2–4 hours.
- Sizing signal: within-guideline.
- Profile binding and exact verification command: `npx tsc --noEmit`, `npx expo lint`; approved tests from T007; no auto retry.
- Scope category: business-data mutation; external/irreversible side effect.
- Human checkpoint: required immediately before test mutation and delivery.
- Shared contract and sync-back: API-05; Backend owns fixed-dose decrement and immutable record.
- High-risk review route: formal mutation/security review.
- Post-code review: required.
- Execution readiness: sequential-handoff; blockedBy T002/T003/T007.
- Status: [ ]

### T005 — Refresh authoritative inventory and daily summary
- Intent reference: SPEC REQ-006.
- Input and expected outcome: verified POST success or reconciliation; GET API-01 and API-04 refresh; UI never locally decrements or claims uncertain write.
- Layer and file boundary: usecase/infra/presenter plus explicit later screen binding.
- Owner and dependencies: Frontend owner; blockedBy T004 and inventory T003.
- Estimated effort: 1–3 hours.
- Sizing signal: within-guideline.
- Profile binding and exact verification command: `npx tsc --noEmit`, `npx expo lint`; exact behavior tests from T007.
- Scope category: business-data read after mutation.
- Human checkpoint: required for reconciliation behavior.
- Shared contract and sync-back: API-01/API-04; trace sync if response differs.
- High-risk review route: mutation consistency review.
- Post-code review: required.
- Execution readiness: sequential-handoff; blockedBy T004.
- Status: [ ]

### T006 — Nối GET dose-logs, filter và bất biến
- Intent reference: SPEC REQ-008/REQ-009.
- Input and expected outcome: API-06 list with optional medicineId and proof image; render all/filter, no edit/delete, verify empty/error/image mapping.
- Layer and file boundary: `src/infra/`, `src/interface/`, later history route binding.
- Owner and dependencies: Frontend owner; blockedBy T002 and response field evidence.
- Estimated effort: 2–4 hours.
- Sizing signal: within-guideline.
- Profile binding and exact verification command: `npx tsc --noEmit`, `npx expo lint`; approved tests T007.
- Scope category: sensitive-data read.
- Human checkpoint: required for real log/photo test data.
- Shared contract and sync-back: API-06; no delete/edit endpoint.
- High-risk review route: privacy/data handling review.
- Post-code review: required.
- Execution readiness: sequential-handoff; blockedBy T002/T007.
- Status: [ ]

### T007 — ENG-02, state matrix and test verification
- Intent reference: SPEC REQ-010/REQ-011.
- Input and expected outcome: 400/401/404/409/network/malformed response; safe mapping, loading/empty/retry; selected test runner; device permission/cancel and ambiguous POST reconciliation tests.
- Layer and file boundary: shared errors, tests/, approved UI binding only.
- Owner and dependencies: QA/Frontend owner; blockedBy T002–T006.
- Estimated effort: 2–4 hours.
- Sizing signal: within-guideline.
- Profile binding and exact verification command: `npx tsc --noEmit`, `npx expo lint`, `npx expo-doctor` if config; test command must be selected/evidenced first; web export only bundle check.
- Scope category: shared error contract; runtime/test config if dependency added.
- Human checkpoint: required before real mutation test, new dependency or error contract change.
- Shared contract and sync-back: FE-BE-API/ENG-02; post-code review and trace/sync.
- High-risk review route: formal security/mutation review.
- Post-code review: required.
- Execution readiness: sequential-handoff; no automatic retry.
- Status: [ ]

## Dependency order
T002 → T003 → T004 → T005 → T006 → T007. No API, camera runtime, ENG-02 or automated test task is complete.

## AI Agent Recommendation
- Status: PENDING HUMAN REVIEW
- Scope: dose-log-ui TASKS
- Recommendation: Verify shared response/idempotency binding, then execute mutation/read tasks sequentially with checkpoints.
- Evidence: locked Spec, profile, shared context, existing UI source.
- Risks and assumptions: immutable POST and duplicate reconciliation need Backend evidence; photo test data sensitive.
- Alternatives considered: optimistic decrement/local retry; rejected.
- Required human decision: persist supplied approval; only add-execute with grants may execute.

## Human Final Review
- Status: APPROVED
- Decision: Ghi nhận quyết định Human phê duyệt sáu API, environment/x-api-key, ENG-02 và phạm vi tài liệu hai feature; layout/mock [x], camera/API/error implementation/tests [ ] và kiểm chứng DTO vẫn là task thực thi.
- Reviewer: Chủ dự án (Human)
- Reviewed at: 2026-12-01T13:42:40.330Z
- Follow-up: Khi Human yêu cầu triển khai, chạy /add-execute --feature=dose-log-ui --task=T002 sau task preflight/checkpoint/grant; không thực thi source trong phiên tài liệu này.
