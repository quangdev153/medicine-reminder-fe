# Tasks — medicine-inventory-ui
# Version: 1.0.0
# Status: APPROVED
# Execution readiness: READY FOR EXECUTION
# Architecture Profile: v1.0.0
# Spec: v1.0.0 APPROVED & LOCKED

## Task checklist

### T001 — Dựng layout tĩnh theo Stitch và điều hướng thuốc [x]
- Intent reference: Context DoD; SPEC REQ-001/REQ-002.
- Input and expected outcome: Stitch-derived design and existing sample data; native overview/inventory/add routes render with static Vietnamese mock and navigation.
- Layer and file boundary: Existing `src/app/(tabs)/index.tsx`, `medicines.tsx`, `src/app/add-medicine.tsx`, `src/components/medicine-ui.tsx`, `src/theme/tokens.ts`, `src/data/demo-data.ts` (read-only in this API task; do not modify).
- Owner and dependencies: Frontend owner; none.
- Estimated effort: completed.
- Sizing signal: within-guideline.
- Profile binding and exact verification command: UI existence evidenced in source; `npx tsc --noEmit`, `npx expo lint` previously passed for current revision.
- Scope category: none.
- Human checkpoint: N/A for already completed static layout.
- Shared contract and sync-back: no wire contract implemented; no sync needed.
- High-risk review route: N/A for static mock.
- Post-code review: N/A for this planning record; original UI delivery has separate evidence.
- Execution readiness: completed; does not authorize source edit.

### T002 — Xác minh API DTO/config và thiết lập client [x]
- DTO evidence: Backend `medicine-presenter.ts` returns `{ id, name, quantity, unit, dose, photoUrl }`; `dose-log-repository.ts` and `get-daily-dose-summary.ts` define API-04 as `{ medicineId, takenCount, totalPillsTaken }[]` in Asia/Ho_Chi_Minh.
- Intent reference: Context DoD; SPEC REQ-003..REQ-005, REQ-011.
- Input and expected outcome: FE-BE-API v1.0.0, Backend test/staging evidence; agree summary fields, takenAt only if shared flow needs, error_code values, malformed-body behavior. Build typed DTOs and fetch/FormData client using EXPO_PUBLIC_API_URL / EXPO_PUBLIC_API_KEY, x-api-key without logging it.
- Layer and file boundary: `src/domain/`, `src/usecase/`, `src/infra/`, `src/shared/`; no change to protected existing presentation files unless a separate grant covers later UI binding.
- Owner and dependencies: Frontend integration owner; depends on authorized Backend contract access and shared-client owner decision.
- Estimated effort: 2–4 hours.
- Sizing signal: within-guideline.
- Profile binding and exact verification command: profile v1.0.0; `npx tsc --noEmit`; run `npx expo lint` after code. Confirm DTO with Backend before implementation.
- Scope category: shared/public contract; security/runtime configuration.
- Human checkpoint: required before client config/source mutation; record review/action.
- Shared contract and sync-back: FE-BE-API owner confirms fields; `/sdd-trace` and `/sdd-sync` if drift.
- High-risk review route: Human review for exposure/security boundary.
- Post-code review: required.
- Execution readiness: sequential-handoff; must preflight exact DTO and owner.
- Status: [ ]

### T003 — Nối GET medicines và daily summary [x]
- Intent reference: SPEC REQ-003..REQ-005, REQ-012.
- Input and expected outcome: verified API-01 and API-04 response fixtures; load/refresh overview + inventory; map quantity to view model and null name fallback; summary fields only from verified contract.
- Layer and file boundary: `src/usecase/`, `src/infra/`, `src/interface/`; later screen binding requires explicit task scope; no source edits in current documentation delivery.
- Owner and dependencies: Frontend integration owner; blockedBy T002 and Backend summary DTO evidence.
- Estimated effort: 2–4 hours.
- Sizing signal: within-guideline.
- Profile binding and exact verification command: profile v1.0.0; `npx tsc --noEmit`, `npx expo lint`; test command pending T007.
- Scope category: shared/public contract read; sensitive data access.
- Human checkpoint: required before API data access in agreed environment.
- Shared contract and sync-back: FE-BE-API; trace requirements and update shared context if drift.
- High-risk review route: Human review for data/error mapping.
- Post-code review: required.
- Execution readiness: sequential-handoff; blockedBy T002, T007 runner evidence.
- Status: [x]

### T004 — Kết nối expo-image-picker và extract-name [x]
- Intent reference: SPEC REQ-006, REQ-007, REQ-011.
- Input and expected outcome: verified camera/library behavior; permission denial/cancel/oversize/unsupported type and 5MB cap; multipart photo with x-api-key; 200 suggestedName nullable; keep manual edit on null/error.
- Layer and file boundary: `src/infra/`, usecase/presenter and later add-form binding, `app.json`/plugin only if documented SDK 58 evidence requires it; current `src/` UI remains unmodified by this docs task.
- Owner and dependencies: Frontend owner; blockedBy T002, T007; expo-image-picker already in package.json.
- Estimated effort: 2–4 hours.
- Sizing signal: within-guideline.
- Profile binding and exact verification command: exact SDK docs + `npx tsc --noEmit`, `npx expo lint`; manual Android/iOS runtime matrix; doctor if config changes.
- Scope category: external side effect/data disclosure; permission/runtime config.
- Human checkpoint: required before real photo upload and permission/config changes.
- Shared contract and sync-back: API-02; trace/sync on drift.
- High-risk review route: privacy/security review.
- Post-code review: required.
- Execution readiness: sequential-handoff; blockedBy T002/T007.
- Status: [x]

### T005 — Kết nối POST medicines và UX trạng thái [x]
- Intent reference: SPEC REQ-008..REQ-012.
- Input and expected outcome: enforce name-or-photo, quantity integer ≥0, non-empty unit, dose integer ≥1; multipart with photo else JSON; only show success after 201; refresh list; accessible loading/empty/error and preserve input.
- Layer and file boundary: usecase/infra/presenter and later form binding; no local durable persistence.
- Owner and dependencies: Frontend owner; blockedBy T002/T003/T004 and confirmed response mapping.
- Estimated effort: 2–4 hours.
- Sizing signal: within-guideline.
- Profile binding and exact verification command: `npx tsc --noEmit`, `npx expo lint`; approved test runner from T007.
- Scope category: business-data mutation; external side effect.
- Human checkpoint: required before create against non-test Backend.
- Shared contract and sync-back: API-03, contract owner only for drift; `/sdd-trace`, `/sdd-sync` as needed.
- High-risk review route: Human review of mutation and key boundary.
- Post-code review: required.
- Execution readiness: sequential-handoff; blockedBy T002–T004/T007.
- Status: [x]

### T006 — ENG-02 hardening [x]
- Intent reference: SPEC REQ-011.
- Input and expected outcome: test 400/401/404/409, invalid JSON, network failure; safe Vietnamese message, request_id handling, no key/body/stack/PII leakage, no automatic mutation retry.
- Layer and file boundary: `src/shared/`, `src/infra/`, approved presentation binding only.
- Owner and dependencies: Frontend owner; blockedBy T002 and T005.
- Estimated effort: 1–3 hours.
- Sizing signal: within-guideline.
- Profile binding and exact verification command: ENG-02 + `npx tsc --noEmit`, `npx expo lint`; tests after T007.
- Scope category: security/config and shared error contract.
- Human checkpoint: required before error-contract changes.
- Shared contract and sync-back: FE-BE-API and Constitution ENG-02; no change to Constitution itself.
- High-risk review route: security review by authorized Human.
- Post-code review: required.
- Execution readiness: sequential-handoff; blockedBy T002/T005/T007.
- Status: [x]

### T007 — Test strategy and end-to-end verification
- Dependency split approved: test infrastructure setup is completed before T003 as a T002 prerequisite; T007 now means run final verification after T003–T006.
- Intent reference: Spec acceptance criteria.
- Input and expected outcome: select/evidence a compatible test runner and exact command; test DTO/form/error cases and Backend integration using approved test environment; manual camera/library flow and iOS/Android permissions; web build route sanity.
- Layer and file boundary: tests/ and any approved test config only; no test runner package until human approval if dependency required.
- Owner and dependencies: QA/Frontend owner; blockedBy T002–T006 as applicable.
- Estimated effort: 2–4 hours.
- Sizing signal: within-guideline.
- Profile binding and exact verification command: `npx tsc --noEmit`, `npx expo lint`, `npx expo-doctor` if config change, `npx expo export --platform web`; behavior test command selected and approved before use.
- Scope category: dependency/runtime config if runner install; external API test data otherwise.
- Human checkpoint: required for new test dependency and real Backend test data.
- Shared contract and sync-back: report contract drift and `/sdd-trace`/`/sdd-sync`.
- High-risk review route: Human review of photo/API tests and exposure.
- Post-code review: required.
- Execution readiness: sequential-handoff; no tests until runner command evidence exists.
- Status: [ ]

## Dependency order
T002 → T003 → T004 → T005 → T006 → T007; T007 runner selection is prerequisite for automated behavior tests. No API integration task is marked complete.

## Execution amendment — 2026-12-01
- Human checkpoint: APPROVED; reviewer Chủ dự án (Human), explicit option “Duyệt và triển khai”; recorded 2026-12-01T14:05:48.390Z.
- Approved current scope replaces documentation-only source restrictions for this execution: src/api/client.ts, src/api/medicines.ts, src/types/, src/helpers/ for photo validation/upload, src/hooks/ for focus/refresh, src/app/(tabs)/index.tsx and medicines.tsx, src/app/add-medicine.tsx, src/components/medicine-ui.tsx and photo-input.tsx, app.json, tests/ and scripts/run-unit-tests.cjs. No Backend edits, deploy, live mutation requests, or new dependency.
- Domain types in src/types; HTTP adapter in src/api; helpers/hooks own workflow/presentation lifecycle. Existing theme/navigation appearance preserved.
- Verified Backend source: medicine-presenter.ts MedicineResponse; dose-log-repository.ts DailyDoseSummary {medicineId:string,takenCount:number,totalPillsTaken:number}[]; get-daily-dose-summary.ts for timezone.
- Test binding: installed Node 22.21.1 node:test + installed TypeScript transpiler; exact command node scripts/run-unit-tests.cjs. No package install. Test infrastructure prerequisite runs before T003–T006, final T007 verification runs after; replaces circular dependencies on final T007.
- Task dependency order: T002 → test infrastructure prerequisite → T003 → T004 → T005 → T006 → T007 final validation.
- Exact checks: node scripts/run-unit-tests.cjs; npx tsc --noEmit; npx expo lint; npx expo-doctor; npx expo export --platform web.
- Photo/native manual and live Backend mutation verification remain unchecked unless observed; don't mark all T007 complete from static checks.

## AI Agent Recommendation
- Status: PENDING HUMAN REVIEW
- Scope: medicine-inventory-ui TASKS
- Recommendation: Run T002 prerequisites first, then dependent work only through `/add-execute`.
- Evidence: two locked requirements, profile, existing source files and package scripts.
- Risks and assumptions: API response field mapping, test runner, native permissions require live evidence.
- Alternatives considered: parallel shared-client edits; rejected due shared boundary.
- Required human decision: Persist approved task scope; later `/add-execute --feature=medicine-inventory-ui --task=T002` only after all grant preconditions.

## Human Final Review
- Status: APPROVED
- Decision: Ghi nhận quyết định Human phê duyệt sáu API, environment/x-api-key, ENG-02 và phạm vi tài liệu hai feature; layout/mock [x], camera/API/error implementation/tests [ ] và kiểm chứng DTO vẫn là task thực thi.
- Reviewer: Chủ dự án (Human)
- Reviewed at: 2026-12-01T13:42:40.330Z
- Follow-up: Khi Human yêu cầu triển khai, chạy /add-execute --feature=medicine-inventory-ui --task=T002 sau task preflight/checkpoint/grant; không thực thi source trong phiên tài liệu này.

## Current Handoff State

## Execution Record — E-inventory-20261201
- Coordinator: current /add-execute session
- Project ownership: team
- Agent execution: direct
- Governance resolution: canonical; no overrides
- Human checkpoint: APPROVED; explicit authorization to record execution and implement Feature 1 on 2026-12-01, reviewer Chủ dự án (Human).
- Selection: T002–T007; sequential-handoff under approved execution amendment.
- Frozen contract: FE-BE-API v1.0.0; owner Chủ dự án (Human).
- Runtime identity evidence: UNVERIFIED
- Runtime enforcement evidence: UNVERIFIED; cooperative records only, no host enforcement claim.
- Shadow Plan: types/client, tests, read hooks/screens, validated photo helper, extraction/create, ENG-02 and verification. No Backend edits or live POST tests.
- Allowed commands: node scripts/run-unit-tests.cjs; npx tsc --noEmit; npx expo lint; npx expo-doctor; npx expo export --platform web.
- Post-code review: required; native/live verification remains open unless observed.

### Grant T002 — E-inventory-20261201
- Grant ID: E-inventory-20261201-T002-A1
- Attempt: 1
- Route: direct
- Consumer reference: inventory-session-20261201-T002
- State: RUNNING
- Consumption: CONSUMED
- Host claim: UNVERIFIED
- Boundary/checkpoint/commands: approved execution amendment and Human authorization; no scope expansion.

### Grant T003 — E-inventory-20261201
- Grant ID: E-inventory-20261201-T003-A1
- Attempt: 1
- Route: direct
- Consumer reference: inventory-session-20261201-T003
- State: RUNNING
- Consumption: CONSUMED
- Host claim: UNVERIFIED
- Boundary/checkpoint/commands: approved execution amendment and Human authorization; no scope expansion.

### Grant T004 — E-inventory-20261201
- Grant ID: E-inventory-20261201-T004-A1
- Attempt: 1
- Route: direct
- Consumer reference: inventory-session-20261201-T004
- State: RUNNING
- Consumption: CONSUMED
- Host claim: UNVERIFIED
- Boundary/checkpoint/commands: approved execution amendment and Human authorization; no scope expansion.

### Grant T005 — E-inventory-20261201
- Grant ID: E-inventory-20261201-T005-A1
- Attempt: 1
- Route: direct
- Consumer reference: inventory-session-20261201-T005
- State: RUNNING
- Consumption: CONSUMED
- Host claim: UNVERIFIED
- Boundary/checkpoint/commands: approved execution amendment and Human authorization; no scope expansion.

### Grant T006 — E-inventory-20261201
- Grant ID: E-inventory-20261201-T006-A1
- Attempt: 1
- Route: direct
- Consumer reference: inventory-session-20261201-T006
- State: RUNNING
- Consumption: CONSUMED
- Host claim: UNVERIFIED
- Boundary/checkpoint/commands: approved execution amendment and Human authorization; no scope expansion.

### Grant T007 — E-inventory-20261201
- Grant ID: E-inventory-20261201-T007-A1
- Attempt: 1
- Route: direct
- Consumer reference: inventory-session-20261201-T007
- State: RUNNING
- Consumption: CONSUMED
- Host claim: UNVERIFIED
- Boundary/checkpoint/commands: approved execution amendment and Human authorization; no scope expansion.
