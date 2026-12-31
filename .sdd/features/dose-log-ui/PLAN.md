# Plan — dose-log-ui
# Version: 1.0.0
# Status: APPROVED
# Execution readiness: READY FOR EXECUTION
# Architecture Profile: v1.0.0
# Methodology depth: FORMAL

## Architectural Approach
Giữ native presentation/Expo Router; workflow điều phối fixed-dose immutable logging, native fetch/FormData adapter theo [FE-BE-API](../../shared_context.md), không decrement local. Shared client/errors dùng từ inventory feature để tránh duplicate code hoặc parallel edits.

## Components
| Layer | Future paths | Responsibility |
| --- | --- | --- |
| Domain | src/domain/dose-log.ts | Request DTO theo API-05; immutable history model theo Backend evidence |
| Usecase/port | src/usecase/dose-log.ts | required photo, selection, request lifecycle/reconciliation; no transport dependency |
| Infra | src/infra/dose-log-api.ts | API-05 POST, API-06 GET, x-api-key; consume shared api-client/errors |
| Presenter | src/interface/dose-log-presenter.ts | History/date/thumbnail mapping theo verified response |
| Presentation | src/app/log-dose.tsx; src/app/(tabs)/history.tsx; src/components/photo-input.tsx | show fixed dose, photo capture/select, filter/log states |
| Tests | tests/unit/; tests/integration/ | Runner setup prerequisite, no invented command |

Không tạo hoặc sửa source trong phiên này. Những path trên chỉ được ghi khi task/grant preflight hợp lệ ở phase nối API.

## REQ-to-Component Mapping and Data Flow
- REQ-001 → existing layout, T001 done layout/mock only.
- REQ-002/003 → API-01 `GET /api/medicines` selector, preserve route medicineId, fixed-dose read-only; T003.
- REQ-004/005 → image-picker validated photo + medicineId/takenAt → workflow → API-05 multipart `POST /api/dose-logs` → verified success → refresh GET medicine/daily-summary; T004/T005.
- REQ-006/007 → Backend owns atomic fixed-dose decrement/log creation. Frontend loading guard; no local decrement; ambiguous response reconciles via GET before another submit; T005.
- REQ-008/009 → filter medicineId? → API-06 `GET /api/dose-logs` → verified immutable records and proof URL → history; T006.
- REQ-010/011 → shared ENG-02 + localized loading/empty/error/retry UI; T005/T006/T007.
- All requests use EXPO_PUBLIC_API_URL and EXPO_PUBLIC_API_KEY → x-api-key. Config is public bundle data, not private storage.

## State machine and invariants
States: selecting → ready (medicineId/time/photo validated) → submitting → confirmed OR failed OR uncertain.
- Missing/invalid photo never enters submitting.
- Dose is server medicine fixed dose, read-only; request omits dose.
- While submitting disable repeat submit. confirmed only after verified Backend success response; response code/body must be confirmed in T002.
- On network ambiguity, uncertain; don't auto POST again. Read/reconcile rather than assume success/failure.
- Backend success record is immutable; history has no edit/delete transition.
- Optional alarmOccurrenceId is pass-through only when an actual value is available; no alarm creation flow.

## State-change classification / shared-contract impact
| Flow | Category | Checkpoint |
| --- | --- | --- |
| history read/filter | none (health-data handling) | approved scope, safe diagnostics |
| photo permissions/upload | permission/runtime; external disclosure | explicit user action, valid consent/test data, task checkpoint |
| log POST | business-data mutation, irreversible record | deliberate confirm, Backend atomic behavior verification |
| api-client/errors/DTO | shared/public contract | contract owner, sequential handoff |

Contract FE-BE-API v1.0.0 producer Backend; consumers two features; compatibility first integration. No DB migration or default data delete. Shared shape drift must stop, trace/sync, update/review affected artifacts.

## Consistency Map
| REQ | Plan / Task | Exact/current validation | Trace/sync and review |
| --- | --- | --- | --- |
| 001 | layout / T001 | source hash/read-back | static-only evidence |
| 002–003 | selector/dose / T003 | npx tsc --noEmit; npx expo lint | API-01 consume, no ownership mutation |
| 004–005 | photo/POST / T004,T005 | typecheck/lint; camera manual matrix; tests after setup | permission/mutation checkpoints |
| 006–007 | state/reconciliation / T005 | real Backend fixture or approved test transport; no invented guarantee | high-risk post-code review |
| 008–009 | history / T006 | filter/error/image mapping tests after setup | API-06 wire evidence |
| 010–011 | errors/states / T007 | 400/401/404/409/network/malformed body tests | ENG-02 post-code review |

## Dependencies and validation
Inventory shared T002 before client reuse; dose T002 verifies takenAt, API-05 success and API-06 field mapping; T003 → T004 → T005 → T006 → T007. Runner setup precedes behavior tests. Exact current checks: `npx tsc --noEmit`, `npx expo lint`, `npx expo-doctor` for native config, `npx expo export --platform web` for bundling only. Test command selected/evidenced before tests, not inferred npm test.

## Risks & Mitigations
1. Duplicate POST double-subtracts: no auto retry; pending/uncertain states, verify Backend reconciliation behavior.
2. Server success after client timeout: do not fabricate fail or local stock adjustment; refresh authoritative data.
3. Photo sensitive/large/unsupported: validate MIME/size; avoid logging content; verify native upload metadata.
4. Invalid/deleted medicine, exhausted quantity: handle 404/409 and refresh; no UI override of fixed dose.
5. Unspecified response/time wire fields: T002 confirms before mapping; no assumed sorting/pagination/idempotency key.

## Questions for Human reviewer
No remaining Human decision for approved six endpoint paths/env/ENG-02. Operational checks of Backend response/time/idempotency support are T002 evidence gates, not permission to invent. If Backend differs from provided contract, stop and report concrete drift.

## Rollback / Change Impact Record
Docs-only now; future changes rollback per bounded task, never delete immutable Backend records to roll back a UI. Source unchanged now. Updated Context/Spec/Plan/Tasks and shared record together; no runtime or schema change.

## AI Agent Recommendation
- Status: PENDING HUMAN REVIEW
- Scope: dose-log-ui Plan
- Recommendation: Begin prerequisite verification then bounded integrations; no source changes in this request.
- Evidence: FE-BE-API v1.0.0; locked Spec; profile; UI source.
- Risks and assumptions: server success/time fields not provided; no auto POST retry; native tests required.
- Alternatives considered: optimistic local decrement/retry; rejected.
- Required human decision: persist explicit supplied approval; no grant or runtime evidence fabricated.

## Human Final Review
- Status: APPROVED
- Decision: Ghi nhận quyết định Human phê duyệt sáu API, environment/x-api-key, ENG-02 và phạm vi tài liệu hai feature; layout/mock [x], camera/API/error implementation/tests [ ] và kiểm chứng DTO vẫn là task thực thi.
- Reviewer: Chủ dự án (Human)
- Reviewed at: 2026-12-01T13:42:40.330Z
- Follow-up: Khi Human yêu cầu triển khai, chạy /add-execute --feature=dose-log-ui --task=T002 sau task preflight/checkpoint/grant; không thực thi source trong phiên tài liệu này.
