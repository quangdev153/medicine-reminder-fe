# Plan — medicine-inventory-ui
# Version: 1.0.0
# Status: APPROVED
# Execution readiness: READY FOR EXECUTION
# Architecture Profile: v1.0.0
# Methodology depth: DETAILED

## Architectural Approach
Giữ UI Expo Router và tokens, thay nguồn mock bằng workflow qua port + fetch/FormData adapter. Không source edit trong phiên tài liệu. API wire contract canonical: [FE-BE-API v1.0.0](../../shared_context.md).

## Components and boundaries
| Component/layer | Future owned paths | Responsibility |
| --- | --- | --- |
| Domain | src/domain/medicine.ts | API-01 DTO và model; name nullable, quantity, unit, dose, photoUrl |
| Usecase/ports | src/usecase/medicine-inventory.ts | load/extract/create và validate name-or-photo; không HTTP dependency |
| Infra | src/infra/api-client.ts; medicine-api.ts | env config, x-api-key, native fetch/FormData, typed result |
| Shared | src/shared/errors/ | ENG-02 parsing/sanitization; shared contract owned by contract owner |
| Presenter | src/interface/medicine-presenter.ts | quantity→stock; null→Thuốc chưa đặt tên; summary mapping verified |
| Presentation | existing overview/inventory/add routes, photo-input.tsx | loading/form/photo/navigation; no inventory persistence logic |
| Tests | tests/unit/; tests/integration/ | runner setup task before exact test command; native manual checklist |

Các path mới là plan của phase thực thi, không được tạo trong phiên tài liệu. Shared client/errors chỉ có một owner, dose feature consume, không parallel-edit.

## REQ-to-Component Mapping and Data Flow
- REQ-001/002: giữ existing native layout và route navigation, T001 completed layout-only.
- REQ-003: date selection → workflow → API-04 `GET /api/dose-logs/daily-summary?date=YYYY-MM-DD` → verified summary presenter → overview (T002/T005).
- REQ-004/005: mount/refresh → API-01 `GET /api/medicines` → Medicine DTO → null fallback/quantity mapper → inventory (T003).
- REQ-006/007: camera/library → MIME/size validate → API-02 multipart photo, x-api-key → 200 suggestedName nullable → editable form (T004).
- REQ-008/009/010: validated name-or-photo + quantity/unit/dose → API-03 multipart/JSON → 201 medicine → refresh inventory (T005).
- REQ-011/012: config + ENG-02 safe error presenter + loading/empty/retry state (T002/T006).
- Mỗi request: EXPO_PUBLIC_API_URL + path; EXPO_PUBLIC_API_KEY → x-api-key; no credentials in logs; multipart boundary owned by runtime.

## State-change classification and shared-contract impact
| Flow | Category | Checkpoint |
| --- | --- | --- |
| GET/format | none, sensitive-data read precautions | approved task scope |
| extract photo upload | external side effect/data disclosure | valid user-selected image + approved task; no real data without authorization |
| create | business-data mutation | deliberate user submit + approved task; no automatic POST retry |
| config/permission/test packages | security/runtime/dependency | explicit task/checkpoint before changes |
| shared client/error DTO | shared/public contract | contract owner sequential handoff |

FE-BE-API v1.0.0 stays frozen; producer Backend; consumers both features. No DB migration. DTO contract changes require trace/sync and Human review; no independent code inventing fields.

## Consistency Map
| Requirement | Plan / Task | Verification | Sync/review |
| --- | --- | --- | --- |
| 001–002 | presentation / T001 | source baseline & route read | layout-only done; no new approval claims |
| 003 | summary presenter / T002,T005 | Backend fixture evidence; typecheck; selected tests | mapping verified before UI bind |
| 004–005 | DTO/inventory / T003 | typecheck + tests after runner setup | FE-BE-API owner |
| 006–007 | photo/extract / T004 | camera/library manual matrix + API fixture tests | permission checkpoint; post-code review |
| 008–010 | create workflow / T005 | valid/invalid form, multipart/JSON, response tests | mutation checkpoint; post-code review |
| 011–012 | errors/state / T006 | 400/401/404/409/network/malformed payload | ENG-02 review |

Exact current commands: `npx tsc --noEmit`, `npx expo lint`; export `npx expo export --platform web` for routing/bundle, not behavior test. Test command must be selected/evidenced in T007 before tests, no fabricated npm test. `npx expo-doctor` for permission/dependency config changes.

## Dependencies
T002 config/client/DTO evidence before integration; T007 runner setup before behavior test execution. T003 inventory → T004 photo/extract → T005 create/summary → T006 error coverage → T007 verification. Native image-picker dependency already installed; do not reinstall without evidence.

## Risks & Mitigations
1. EXPO_PUBLIC key recoverable: document public config; no secret claim, Backend authorization remains owner.
2. AI null/error and stale extraction response: retain manual edit/photo, map result only to matching active image; no fake success.
3. Duplicate create: submit loading guard and no ambiguous automatic retry.
4. Summary DTO unspecified: T002 inspect Backend response before mapper; no guessed fields.
5. Native permission/file metadata gaps: real device cancellation/denial/MIME/size tests before declaring complete.

## Questions for Human reviewer
Không còn câu hỏi quyết định Human cho 6 endpoint/env/ENG-02. Assumptions được nêu: giữ native fetch, existing UI and no new DB; DTO evidence and runner selection là prerequisite task, không ngầm phê duyệt schema/package. Nếu evidence Backend khác contract, dừng qua sdd-update thay vì sửa spec ngầm.

## Rollback and Change Impact Record
Chỉ rollback code của task tương lai, không rollback UI/source trong phiên tài liệu. Mutation thực tế không tự xóa dữ liệu để rollback; dùng Backend test environment và reconciliation. Đồng bộ Context/Spec/Tasks và shared contract trước execution; no DB migration/runtime change now.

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
- Scope: medicine-inventory-ui Plan
- Recommendation: Thực thi prerequisites rồi integration theo dependency, không vượt contract Human.
- Evidence: locked Spec; profile; source route/component layout; FE-BE-API.
- Risks and assumptions: response mapper/test runner chưa implement; public key và real camera test.
- Alternatives considered: fetch trong từng screen hoặc migrate UI; rejected vì coupling/scope.
- Required human decision: persist supplied approval; không tự cấp grant.

## Human Final Review
- Status: APPROVED
- Decision: Ghi nhận quyết định Human phê duyệt sáu API, environment/x-api-key, ENG-02 và phạm vi tài liệu hai feature; layout/mock [x], camera/API/error implementation/tests [ ] và kiểm chứng DTO vẫn là task thực thi.
- Reviewer: Chủ dự án (Human)
- Reviewed at: 2026-12-01T13:42:40.330Z
- Follow-up: Khi Human yêu cầu triển khai, chạy /add-execute --feature=medicine-inventory-ui --task=T002 sau task preflight/checkpoint/grant; không thực thi source trong phiên tài liệu này.
