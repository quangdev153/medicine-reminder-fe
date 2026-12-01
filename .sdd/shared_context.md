# Ngữ cảnh Frontend và Backend contract
# Version: 1.0.0
# Last-Updated: 2026-12-01
# Status: APPROVED
# Execution readiness: READY FOR EXECUTION
# Project Ownership: team
# Agent Execution: direct

## 1. Phạm vi và nguồn chuẩn
Frontend ứng dụng nhắc uống thuốc tiếng Việt: React Native + Expo SDK 58 + Expo Router + TypeScript. Source hiện tại là UI demo, chưa gọi Backend. Quyết định Human ngày 2026-12-01 chốt sáu API, biến môi trường và ENG-02 dưới đây; đây là contract được cung cấp, không phải kết quả kiểm thử Backend sống.

- Contract owner: Chủ dự án (Human), điều phối thay đổi giữa Frontend và Backend.
- Producer: Backend; consumers: `medicine-inventory-ui`, `dose-log-ui`.
- Ownership mặc định `team`, execution `direct` theo SDDADD; không suy số thành viên thực tế. Worker unavailable với `orchestrated` là `BLOCKED`, không fallback sang direct.
- [Architecture Profile](architecture-profile.md) sở hữu binding và verification command.
- [Registry](README.md) sở hữu trạng thái feature; task completion không đồng nghĩa approval.
- Shared-contract mutation: chỉ contract owner sửa contract đã frozen; cập nhật producer/consumer, compatibility, Spec/Plan/Tasks và trace/sync cùng nhau.

## 2. Frozen shared-contract record
### Contract: FE-BE-API
- Version: 1.0.0
- Status: FROZEN
- Owner: Chủ dự án (Human)
- Producer: Backend HTTP API
- Consumers: medicine-inventory-ui; dose-log-ui
- Compatibility: lần đầu ghi contract; chưa có API client trong source nên không có migration dữ liệu.
- Linked requirements/tasks: cả hai feature, REQ-001..REQ-006 và T002..T007.
- Review evidence: [Human contract approval](reviews/human-contract-approval-20261201.md).
- Last sync: 2026-12-01, đồng bộ cả hai feature theo yêu cầu Human.
- Shape and semantics: §§3–6 dưới đây.

## 3. Cấu hình và authentication
- Base URL: `EXPO_PUBLIC_API_URL`; API key: `EXPO_PUBLIC_API_KEY`.
- Tất cả sáu request gửi header `x-api-key` từ biến trên; không ghi giá trị vào tài liệu/source/log/test snapshot.
- Hai biến `EXPO_PUBLIC_*` là cấu hình client được nhúng vào bundle, KHÔNG là kho secret. Header này không chứng minh danh tính từng người và không thay thế authorization phía Backend.
- Không hardcode key, không log headers hoặc ảnh/dữ liệu sức khỏe. Thiếu cấu hình: báo lỗi cấu hình an toàn, không gửi request với URL/key rỗng.
- JSON không ảnh: `application/json`. FormData có ảnh: để runtime tự đặt multipart boundary; không tự gán Content-Type thiếu boundary.

## 4. Sáu API được Human chốt
### API-01 — GET /api/medicines
- Header: `x-api-key`.
- Response: mảng thuốc `{ id, name: string | null, quantity: number, unit: string, dose: number, photoUrl: string | null }`.
- UI hiển thị chính xác `"Thuốc chưa đặt tên"` khi `name === null`, không sửa DTO gốc.
- DTO dùng `quantity`; demo hiện dùng `stock`. Adapter ánh xạ, không đổi ý nghĩa tồn kho.
- `id` là định danh opaque; không tự ép UUID hay số khi chưa đối chiếu Backend.

### API-02 — POST /api/medicines/extract-name
- Header: `x-api-key`.
- Request: `multipart/form-data`, field `photo`, tối đa 5 MB; JPEG/PNG/WebP.
- Response: `200 { suggestedName: string | null }`.
- `null` là kết quả hợp lệ; không giả định tên mẫu. Cho phép người dùng sửa tên, giữ ảnh khi AI không nhận diện/lỗi để nhập thủ công.

### API-03 — POST /api/medicines
- Header: `x-api-key`.
- Request: `multipart/form-data` hoặc JSON. Fields: `photo?`, `name?`, `quantity`, `unit`, `dose`.
- Bắt buộc có tên không rỗng (sau trim) hoặc ảnh. Khi có ảnh dùng multipart; JSON chỉ cho luồng không ảnh.
- Response: `201` kèm object thuốc theo API-01.
- Chỉ phản ánh tạo thành công khi Backend xác nhận; refresh danh sách sau mutation, không coi local validation là đã lưu.

### API-04 — GET /api/dose-logs/daily-summary?date=YYYY-MM-DD
- Header: `x-api-key`.
- Query `date` đúng định dạng ngày; trả tổng hợp tiến độ uống thuốc trong ngày.
- Màn Tổng quan dùng dữ liệu này, không tiếp tục hardcode số lần/số viên hoặc suy diễn phần trăm tuân thủ.
- Human chưa đặt tên field response; các field/cách nhóm/ngữ nghĩa múi giờ phải được đối chiếu với Backend trước task mapping. Không tự sáng tác wire schema.

### API-05 — POST /api/dose-logs
- Header: `x-api-key`.
- Request: `multipart/form-data`: `medicineId`, `takenAt`, `photo` bắt buộc, `alarmOccurrenceId?`.
- Backend tự trừ `dose` cố định của thuốc và tạo bản ghi bất biến. Frontend hiển thị dose read-only, không gửi dose tùy chỉnh và không tự trừ tồn kho lần hai.
- `alarmOccurrenceId` chỉ gửi nếu có nguồn hợp lệ; không tạo tính năng báo thức trong scope này.
- Không tự retry mutation khi mất response hoặc lỗi mạng; tránh trừ hai lần. Đối chiếu trạng thái bằng GET trước khi cho người dùng thử lại.
- Human chưa quy định success status/body hoặc format chính xác của `takenAt`; task adapter đối chiếu trước mapping. Không mặc định 201/object hay idempotency guarantee chưa được cung cấp.

### API-06 — GET /api/dose-logs
- Header: `x-api-key`.
- Query tùy chọn `medicineId`; thiếu query nghĩa là tất cả thuốc.
- Response: danh sách lịch sử bất biến, kèm ảnh xác nhận. Lọc bằng định danh thuốc, không dùng tên làm khóa.
- Không có UI/API sửa hoặc xóa trong phạm vi Frontend.
- Tên field cụ thể của bản ghi/ảnh, sort và pagination chưa được Human quy định: task adapter đối chiếu response trước mapping; không tự thêm pagination endpoint.

## 5. ENG-02
Payload Backend: `{ error_code, message, request_id, timestamp }`. `error_code` không được mặc định là HTTP status; không tự đặt enum mã Backend.

| HTTP status | Ý nghĩa đã chốt | Hành vi Frontend |
| --- | --- | --- |
| 400 | Validation, thiếu ảnh, thiếu cả tên lẫn ảnh | Giữ form/ảnh, hiển thị thông báo an toàn gắn input phù hợp. |
| 401 | Sai/thiếu x-api-key | Báo cấu hình/quyền truy cập, không in key hoặc retry tự động. |
| 404 | Không tìm thấy thuốc | Báo thuốc không còn tồn tại, refresh lựa chọn/danh sách. |
| 409 | Hết tồn kho hoặc xung đột | Giữ input, refresh tồn kho/lịch sử; không trừ local hoặc gửi lại tự động. |

- Không đưa raw stack trace, provider detail, PII hay key vào UI/log. Chỉ hiển thị `message` sau kiểm tra/sanitize; nếu payload lỗi sai cấu trúc dùng thông báo tiếng Việt chung.
- Có thể hiển thị request_id an toàn để hỗ trợ; không log toàn bộ payload.
- Lỗi mạng, response không hợp lệ hoặc lỗi ngoài bảng: thông báo chung, giữ input, kết thúc loading; không giả mạo payload ENG-02 do Backend trả.

## 6. Phần đã chốt và kiểm tra thực thi
Các đường dẫn/method, header, trường Human đã chỉ định, fallback, fixed-dose và lịch sử bất biến đều APPROVED. Không còn chờ quyết định Human cho các mục này.
Response DTO chưa được cung cấp đầy đủ ở API-04..06 là bước đối chiếu tích hợp trong T002, không phải quyền tự invent field hoặc thay đổi contract. Chỉ những task cần mapping đó mới chờ kết quả đối chiếu; READY FOR EXECUTION cho phép bắt đầu task prerequisite, không khẳng định mọi task runnable hoặc đã có execution grant.

## Change Impact Record
- Changed assumption: bổ sung đầy đủ sáu API và ENG-02/environment do Human chốt; không còn API chưa biết đường dẫn.
- Classification: shared/public contract; security/runtime configuration (tài liệu, chưa đổi runtime).
- Downstream: Context/Spec/Plan/Tasks cả hai feature đồng bộ lần đầu; source/tests không thay đổi.
- Trace/sync: requirement → component → task ghi trong mỗi PLAN; FE-BE-API v1.0.0 shared record này là nguồn canonical.
- Review follow-up: chỉ thực thi task qua add-execute sau preflight; không bắt đầu API trong phiên tài liệu này.

## AI Agent Recommendation
- Status: PENDING HUMAN REVIEW
- Scope: FE-BE-API v1.0.0, môi trường và ENG-02
- Recommendation: Persist quyết định APPROVED đã được Human cung cấp; giữ ranh giới wire schema chưa có và runtime verification.
- Evidence: yêu cầu Human 2026-12-01; source demo và hash baseline.
- Risks and assumptions: public Expo key không phải secret; DTO chưa đầy đủ phải đối chiếu khi tích hợp.
- Alternatives considered: invent DTO hoặc chuyển proxy; không chọn vì vượt quyết định Human.
- Required human decision: quyết định đã cung cấp, reviewer xác nhận là Chủ dự án (Human); xem review record.

## Human Final Review
- Status: APPROVED
- Decision: Approved the six FE-BE-API contracts, Expo environment/header convention, ENG-02 mapping, and documentation readiness; API implementation remains task-scoped and not completed here.
- Reviewer: Chủ dự án (Human)
- Reviewed at: 2026-12-01T20:06:07+07:00
- Follow-up: Begin with `/add-execute --feature=medicine-inventory-ui --task=T002` only after task preflight, exact DTO evidence, checkpoint and grant; do not modify protected UI for this documentation approval.
