# Context — dose-log-ui
# Version: 1.0.0
# Status: APPROVED
# Execution readiness: READY FOR EXECUTION

## Intent Packet
- WHAT: Ghi nhận uống thuốc với ảnh bắt buộc và liều read-only; xem lịch sử bất biến, lọc theo thuốc.
- WHY: Giữ lịch sử xác nhận và tồn kho do Backend quản lý nhất quán.
- Definition of Done: API-05 gửi ảnh/medicineId/takenAt, optional alarmOccurrenceId; Backend trừ fixed dose, API-06 hiển thị lịch sử/ảnh, ENG-02 và tests.
- Boundaries: `src/app/log-dose.tsx`, `src/app/(tabs)/history.tsx`, selection từ MedicineCard, PhotoInput và API integration future layers.
- Exclusions: edit/delete logs, tùy chỉnh liều tại log screen, alarm creation, Backend code, offline write queue, thay đổi UI trong phiên tài liệu.
- Decision owner: Chủ dự án (Human).

## Evidence
Log screen hiện chọn thuốc từ demo/route medicineId, hiển thị dose read-only, kiểm tra ảnh local và giờ; chưa POST/trừ tồn. History dùng sample array và icon mẫu làm thumbnail, không là ảnh xác nhận thật; không nút sửa/xóa. PhotoInput có camera/library code nhưng giữ task runtime/integration unchecked.

## Glossary and business rules
- Fixed dose: `dose` từ medicine response, Backend quyết định lượng trừ; không input dose trong API-05.
- Confirmation photo: ảnh người dùng chọn/chụp cho lần uống, không dùng ảnh/icon sample làm proof.
- Immutable log: sau server success không có action edit/delete.
- Occurrence: alarmOccurrenceId tùy chọn chỉ truyền khi có nguồn, không tạo báo thức trong feature.
- FE-BE-API v1.0.0: API-01 cho selector; API-05 POST logs; API-06 GET logs medicineId?; API-04 dùng ở overview cần refresh sau successful log.

## Methodology Profile
- Depth: FORMAL
- Rationale: mutation tồn kho, ảnh sức khỏe, bản ghi bất biến và nguy cơ submit trùng.
- Risk posture: high
- High-risk review route: persisted integration/post-code review bởi Human trước delivery; Backend xác nhận atomic stock/log behavior.
- Unresolved-decision owner: Chủ dự án (Human)

## Contract and constraint disposition
Sáu endpoint/header/body đã được Human chốt trong shared_context; không còn quyết định Human pending cho các mục này. Exact response fields API-05/06 và takenAt serialization là task đối chiếu Backend trước mapping, không invent schema. Idempotency guarantee không được cung cấp: không auto retry POST. Test runner/physical device verification là task tiếp theo.

## Describe-back record
- WHAT understood: Người dùng chọn thuốc, gửi ảnh/thời gian, xem log sau Backend xác nhận.
- WHY understood: Không ghi nhận/trừ kho giả hoặc trùng, lịch sử không chỉnh sửa.
- Definition of Done understood: fixed-dose/photo invariants, API-05/06, refresh, safe errors, tests.
- Boundaries and exclusions understood: Backend sở hữu atomic mutation; Frontend không double-decrement, không edit/delete.
- Assumptions and unknowns: response field mapping và runtime test deferred tới prerequisite tasks; no automatic POST retry.
- Material questions and disposition: contract/env/ENG-02 resolved by Human; wire mapping verification is task, not permission to guess.
- Consistency check: khớp UI demo, shared context và inventory feature ownership.

## AI Agent Recommendation
- Status: PENDING HUMAN REVIEW
- Scope: dose-log-ui Context
- Recommendation: Ghi nhận approved intent; preserve immutable/photo/fixed-dose constraints và Backend verification.
- Evidence: log-dose.tsx; history.tsx; photo-input.tsx; shared_context.md.
- Risks and assumptions: double submit, key exposure, ảnh sức khỏe, chưa có Backend runtime evidence.
- Alternatives considered: local decrement/offline retry; không phù hợp contract.
- Required human decision: approval đã cung cấp; reviewer Chủ dự án (Human).

## Human Final Review
- Status: APPROVED
- Decision: Ghi nhận quyết định Human phê duyệt sáu API, environment/x-api-key, ENG-02 và phạm vi tài liệu hai feature; layout/mock [x], camera/API/error implementation/tests [ ] và kiểm chứng DTO vẫn là task thực thi.
- Reviewer: Chủ dự án (Human)
- Reviewed at: 2026-12-01T13:42:40.330Z
- Follow-up: Khi Human yêu cầu triển khai, chạy /add-execute --feature=dose-log-ui --task=T002 sau task preflight/checkpoint/grant; không thực thi source trong phiên tài liệu này.
