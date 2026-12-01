# Architecture Profile — medicine-reminder-fe
# Version: 1.0.0
# Status: APPROVED
# Execution readiness: READY FOR EXECUTION

## 1. Nguồn và binding
Repository evidence → profile được Human phê duyệt; không áp backend Node/server template lên Expo mobile. Node là toolchain, không phải mobile runtime. Không thêm DB/ORM, framework HTTP server hoặc dependency mới.

| Concern | Binding | Evidence |
| --- | --- | --- |
| Language | TypeScript ~6.0.3 strict | package.json; tsconfig.json |
| Framework/runtime | Expo ~58.1.0; React Native 0.88.1; React 19.3.0 | package.json; app.json |
| Navigation | Expo Router ~58.0.33, src/app | package.json; src/app/_layout.tsx; (tabs)/_layout.tsx |
| Package manager | npm | package-lock.json; không có bun.lock |
| UI | Native components, SafeAreaView, lucide-react-native | src/components/medicine-ui.tsx; src/theme/tokens.ts |
| Photo | expo-image-picker ~58.0.10 | package.json; src/components/photo-input.tsx; chưa xác minh native runtime |
| HTTP client | Native fetch + FormData, không thêm HTTP package | runtime React Native; contract Human chọn multipart/JSON; đây là adapter dự kiến, chưa implement |
| Configuration | EXPO_PUBLIC_API_URL, EXPO_PUBLIC_API_KEY → x-api-key | quyết định Human, không đọc/in giá trị .env |
| Validation | TypeScript guards và validation nhỏ cục bộ | form hiện có; không thêm schema library |
| Persistence/DB | Backend sở hữu, Frontend không có DB | source hiện tại chỉ local state/demo |
| Automated tests | Chưa có test runner trong package.json | task verification setup trước test; không ghi npm test giả |

## 2. Layout và dependency direction
- Giữ `src/app/`, `src/components/`, `src/theme/`, `src/data/`, `src/constants/` hiện tại. Phiên tài liệu này không sửa bất kỳ file nào trong src.
- Khi thực thi phase API: domain DTO/model thuần ở `src/domain/`; workflow/ports ở `src/usecase/`; HTTP/config/error adapter ở `src/infra/`; presenter mapping ở `src/interface/`; typed errors ở `src/shared/`.
- `src/app`/components là presentation, gọi workflow/presenter; usecase phụ thuộc domain/ports; infra implement ports. Không để screen tự trừ tồn kho hoặc truy cập DB.
- Chỉ tạo folder/module khi task thực sự cần; không migrate UI hay sao chép src placeholder từ template.
- Trước thay đổi Expo/RN API đọc SDK major và official versioned docs theo AGENTS.md.

## 3. Backend integration binding (FE-BE-API v1.0.0)
Canonical shape và HTTP semantics ở [shared context](shared_context.md#4-sáu-api-được-human-chốt).

| API | Contract summary | Consumer |
| --- | --- | --- |
| GET /api/medicines | Array {id,name nullable,quantity,unit,dose,photoUrl nullable} | inventory; selector dose |
| POST /api/medicines/extract-name | multipart photo ≤5MB JPEG/PNG/WebP; 200 {suggestedName nullable} | add medicine |
| POST /api/medicines | multipart hoặc JSON; photo?/name?,quantity,unit,dose; tên không rỗng hoặc ảnh; 201 medicine | add medicine |
| GET /api/dose-logs/daily-summary?date=YYYY-MM-DD | Tổng hợp tiến độ trong ngày | overview |
| POST /api/dose-logs | multipart medicineId,takenAt,photo bắt buộc,alarmOccurrenceId?; Backend trừ fixed dose, immutable | log dose |
| GET /api/dose-logs | medicineId?; danh sách immutable kèm ảnh | history |

Tất cả gửi x-api-key từ EXPO_PUBLIC_API_KEY, base URL EXPO_PUBLIC_API_URL. Frontend xử lý name===null bằng `Thuốc chưa đặt tên`. Không dùng stock demo làm tên wire field. Mapping summary/history/success log và timestamp phải đối chiếu Backend trong task prerequisite; Human chưa cung cấp đủ wire field để tự sinh DTO cuối cùng.

## 4. Security / ENG-02
- Expo public variables nằm trong bundle: key không giữ bí mật, không là user identity. Không tự chuyển proxy hoặc đổi cơ chế Human chọn; Backend vẫn chịu authorization/abuse policy.
- ENG-02: `{ error_code, message, request_id, timestamp }`. HTTP 400 validation/thiếu ảnh/tên+ảnh; 401 key; 404 thuốc; 409 hết tồn/xung đột. error_code tách HTTP status; không tự invent enum.
- Sanitized message hoặc fallback tiếng Việt; không raw stack/provider/secret/PII; không log key/ảnh/request body.
- Mutation không auto retry khi response không rõ; Backend sở hữu trừ tồn. Native permission config và test runner là task riêng, không được ngầm thay dependency/config.

## 5. Approved verification commands
Các lệnh tồn tại theo AGENTS.md/package.json và được chấp nhận cho validation, không cho phép deploy/commit.
- Command: npx tsc --noEmit
- Status: APPROVED
- Evidence: TypeScript dependency + AGENTS.md.
- Command: npx expo lint
- Status: APPROVED
- Evidence: package.json scripts.lint + eslint.config.js.
- Command: npx expo-doctor
- Status: APPROVED
- Evidence: AGENTS.md; kiểm tra SDK config, không dùng làm test behavior.
- Command: npx expo export --platform web
- Status: APPROVED
- Evidence: Expo Router web server output + lần export thành công ở phase UI.

Không có exact automated test command hiện tại; task T007 chọn và chứng minh runner/command trước viết/running tests. Không khai báo test pass khi chỉ typecheck. Manual test cần Android/iOS thật hoặc emulator, permissions, upload và Backend test data được cho phép.

## 6. Artifact/execution gate
Specs APPROVED & LOCKED; Context/Plan/Tasks APPROVED theo quyết định Human được ghi bền vững. READY FOR EXECUTION là sẵn sàng đi vào preflight/task prerequisites, không là mọi task đã xong hoặc execution grant. Test binding/DTO task chưa có evidence thì chỉ task phụ thuộc bị block; không tự bypass.

## Change Impact Record
- First adoption profile ghi stack hiện có và HTTP integration đã được Human chốt.
- Scope: shared/public contract; security/config tài liệu; không source/dependency change.
- Sync: FE-BE-API v1.0.0 và Consistency Map của hai feature; không DB migration.
- Rollback: phục hồi riêng tài liệu; không thay dữ liệu/ảnh.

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
- Scope: architecture-profile v1.0.0
- Recommendation: Persist lựa chọn stack hiện có và sáu API, environment/ENG-02 của Human; thực thi tuần tự prerequisites.
- Evidence: package.json; app.json; tsconfig.json; AGENTS.md; shared_context.md; source baseline.
- Risks and assumptions: key Expo công khai; response mapping và test runner phải được xác minh trong task.
- Alternatives considered: backend Node baseline hoặc thêm axios/DB; không phù hợp scope.
- Required human decision: Human đã yêu cầu APPROVED và xác nhận reviewer Chủ dự án (Human).

## Human Final Review
- Status: APPROVED
- Decision: Ghi nhận quyết định Human phê duyệt sáu API, environment/x-api-key, ENG-02 và phạm vi tài liệu hai feature; layout/mock [x], camera/API/error implementation/tests [ ] và kiểm chứng DTO vẫn là task thực thi.
- Reviewer: Chủ dự án (Human)
- Reviewed at: 2026-12-01T13:42:40.330Z
- Follow-up: Khi Human yêu cầu triển khai, bắt đầu task T002 của medicine-inventory-ui qua /add-execute sau preflight/checkpoint/grant; không thực thi API/source trong phiên tài liệu này.
