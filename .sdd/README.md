# Vòng đời SDD và sổ đăng ký feature

## Trạng thái adoption
- Status: APPROVED
- Execution readiness: READY FOR EXECUTION
- Source template: `khangpqvn/SDDADD` commit `16f9ce55ee0cc322dbbf492fb2fdac876738068c`
- Adoption review: [adopt-medicine-reminder-fe.md](reviews/adopt-medicine-reminder-fe.md)
- Human contract approval: [human-contract-approval-20261201.md](reviews/human-contract-approval-20261201.md)

## Governance dùng chung
- `CONSTITUTION.md`: hard security, data, architecture and engineering rules.
- `AGENTS.md`: existing Expo/mobile project rules; preserved and not overwritten.
- `CLAUDE.md`: architecture memory for the repository.
- `architecture-profile.md`: approved Expo/TypeScript bindings and exact verification commands.
- `shared_context.md`: frozen FE-BE-API v1.0.0 contract, environment and ENG-02.
- `constraints/`: global, business and safety constraints.
- `mcp-config.yaml`: execution policy specification, not host enforcement evidence.

## Feature registry

| Feature slug | Tên feature | Status | Execution readiness | Path |
| :--- | :--- | :--- | :--- | :--- |
| `medicine-inventory-ui` | Tổng quan, tủ thuốc, thêm thuốc mới | APPROVED | READY FOR EXECUTION | `features/medicine-inventory-ui/` |
| `dose-log-ui` | Ghi nhận uống thuốc và lịch sử | APPROVED | READY FOR EXECUTION | `features/dose-log-ui/` |

## Cấu trúc feature
Mỗi feature có `CONTEXT.md`, `SPEC.md`, `PLAN.md`, `TASKS.md`. Tĩnh UI/mock đã hoàn tất được đánh dấu `[x]`; API thật, runtime camera/library, ENG-02 implementation và tests còn `[ ]` trong Tasks.

- Context: intent, boundary, glossary, describe-back, methodology.
- Spec: EARS requirements, error contract, acceptance and Feature Lock.
- Plan: architecture/data flow, state change, consistency, risks and questions.
- Tasks: atomic owner/dependency/checkpoint/command records.

## Contract and execution rule
`FE-BE-API v1.0.0` is frozen in `shared_context.md`. Approval makes artifacts ready for task preflight; it does not create an execution grant. Use `/add-execute` only with the persisted task boundary and exact approved command. Contract drift requires `/sdd-update`, review and trace/sync before implementation.

## Verification
Approved commands are listed in `architecture-profile.md`: `npx tsc --noEmit`, `npx expo lint`, `npx expo-doctor`, and `npx expo export --platform web`. No automated test runner is approved yet; the feature T007 tasks must establish one before running behavior tests.
