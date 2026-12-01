# Context — medicine-inventory-ui
# Version: 1.0.0
# Status: APPROVED
# Execution readiness: READY FOR EXECUTION

## Intent Packet
- WHAT: Người dùng xem tổng quan và tủ thuốc, thêm thuốc có tùy chọn ảnh/nhận diện tên rồi lưu thuốc mới.
- WHY: Duy trì danh sách thuốc và liều để người dùng tham chiếu khi ghi uống.
- Definition of Done: danh sách lấy từ Backend; tên null fallback; ảnh/name extraction và create theo FE-BE-API; UI loading/error/empty/accessibility; tests.
- Boundaries: overview `src/app/(tabs)/index.tsx`, inventory `medicines.tsx`, form `src/app/add-medicine.tsx`; shared UI/photo `src/components/medicine-ui.tsx`, `photo-input.tsx`; data model/mapping, network, tests ngoài `src/` cũ nếu ranh giới approved.
- Exclusions: tư vấn y tế, thay đổi liều điều trị, schedule/notifications, API/backend implementation, persistence local, xác nhận AI không dựa response server.
- Decision owner: Chủ dự án (Human), contract owner cho FE-BE-API.

## Evidence and current behavior
Static UI đã có routes, form 4 field, `expo-image-picker` dependency/control photo, static cards và navigation. Source đang dùng mock `medicines`/demo date. `name` UI sample mặc định và AI badge là demo; API chưa gọi. `PhotoInput` có camera/library path nhưng runtime/native permission chưa được xác minh. Task `[x]` chỉ xác nhận layout/mock/navigation đã dựng, không khẳng định kết nối, AI, persist hoặc camera runtime hoàn tất.

## Domain glossary
- Medicine: id, nullable name, quantity, unit, fixed dose, nullable photoUrl theo API-01.
- Name extraction: đề xuất từ ảnh, response có thể null; người dùng là người xác nhận/sửa.
- Inventory: số lượng do Backend trả; Backend là chủ sở hữu cập nhật tồn.
- Demo UI: dữ liệu trong `src/data/demo-data.ts`, không phải nguồn thật.

## Contract and constraints
Dùng FE-BE-API v1.0.0 trong `.sdd/shared_context.md`: API-01 GET medicines; API-02 POST extract-name; API-03 POST medicines; API-04 daily-summary cho overview. Header/env, body, image type/size, fallback null và ENG-02 theo shared context. DTO API `quantity` ↔ demo `stock` mapping. EXPO_PUBLIC key là public bundle config, không phải secret. Không tự invent summary DTO/error enum.

## Methodology Profile
- Depth: DETAILED
- Rationale: nhiều HTTP/image flows, user data, fixed-dose and upload errors.
- Risk posture: elevated
- High-risk review route: `.sdd/reviews/` integration/post-code review trước delivery
- Unresolved-decision owner: Chủ dự án (Human)

## Questions and disposition
- Exact API-04 summary fields: deferred đến task adapter, đối chiếu Backend trước mapping.
- Native camera/photos permissions and Expo Go/dev-build coverage: deferred task verification.
- Test runner and behavior coverage command: deferred; chọn/evidence trước chạy test.
- Loading/empty UX content and refresh policy: task/spec acceptance defines conservative state; thresholds unspecified (no invented timeout).

## Describe-back record
- WHAT understood: hiển thị/sửa/quản lý thông tin thuốc và đề xuất tên từ ảnh; persist chỉ khi server thành công.
- WHY understood: giữ danh sách thuốc nhất quán để đọc/ghi nhận liều, không đưa lời khuyên điều trị.
- Definition of Done understood: API-01..04, ENG-02, ảnh/form, trạng thái và tests.
- Boundaries and exclusions understood: chỉ UI/integration Frontend; Backend vẫn owner tồn kho/AI.
- Assumptions and unknowns: API-04 response fields và test runner cần xác minh; public key không phải secret.
- Material questions and disposition: endpoint and common contracts resolved by Human; mapping/test/camera runtime deferred to task preflight.
- Consistency check: khớp request Human, Constitution, profile và source static; không claim mock là API behavior.

## AI Agent Recommendation
- Status: PENDING HUMAN REVIEW
- Scope: medicine-inventory-ui Context
- Recommendation: Ghi nhận scope/API của Human; giữ validation/testing details phụ thuộc downstream adapter.
- Evidence: `src/app/(tabs)/index.tsx`, `medicines.tsx`, `add-medicine.tsx`; `src/components/medicine-ui.tsx`, `photo-input.tsx`; `src/data/demo-data.ts`; FE-BE-API v1.0.0.
- Risks and assumptions: client key exposure; AI null/error; summary DTO chưa map; camera runtime chưa kiểm chứng.
- Alternatives considered: giữ mock-only hoặc thay UI; không chọn vì nhiệm vụ là plan API mà không sửa src.
- Required human decision: đã cung cấp bởi Human; xem `.sdd/reviews/human-contract-approval-20261201.md`.

## Human Final Review
- Status: APPROVED
- Decision: Ghi nhận quyết định Human phê duyệt sáu API, environment/x-api-key, ENG-02 và phạm vi tài liệu hai feature; layout/mock [x], camera/API/error implementation/tests [ ] và kiểm chứng DTO vẫn là task thực thi.
- Reviewer: Chủ dự án (Human)
- Reviewed at: 2026-12-01T13:42:40.330Z
- Follow-up: Khi Human yêu cầu triển khai, chạy /add-execute --feature=medicine-inventory-ui --task=T002 sau task preflight/checkpoint/grant; không thực thi source trong phiên tài liệu này.
