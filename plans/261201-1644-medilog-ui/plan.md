# MediLog UI

## Outcome and scope
Recreate all five existing MediLog Stitch screens as native Expo/TypeScript screens with Vietnamese sample data, three tabs, working navigation, editable local forms and mandatory photo selection for dose confirmation. No backend, real AI recognition, persistence or notifications.

## Evidence
- Existing Expo SDK 58 / React Native 0.88 project uses `src/app` and npm.
- Stitch project `10075681795645324421`: read all five screens and their complete HTML exports.
- Design tokens: #F9FAF9 canvas, #14B8A6 teal, #0D9488 deep teal, #1F2937 text, #6B7280 secondary, #ECFDF5 mint, #F0FDFA soft teal; 24px cards; 20px page margins; soft shadows.
- Preserve native components only; lucide icons and image-picker are already installed.

## Implementation
1. Extract tokens, shared native UI and Vietnamese fixtures.
2. Replace starter routes with root Stack, three-tab layout and overview/inventory/history screens.
3. Add four-field medicine form and dose confirmation screen with actual image picker, local validation and explicit demo feedback. AI badge must identify itself as demo, not claim real recognition.
4. Verify TypeScript, lint and production bundling where available; independent code review.

## Acceptance criteria
- All five screens reachable; add/log routes hide tabs and support safe back navigation.
- Medicine identity passed from each Uống ngay button to dose screen.
- History filters work; no edit/delete actions.
- Photo required before confirming a dose. No sample image accepted as user confirmation.
- Static data clearly identified as demonstration; no claimed server writes or AI calls.
- Typecheck and lint pass, or blockers reported accurately.

## Safety and rollback
Keep unrelated files and secrets untouched. Only replace read starter route files. Revert scoped UI changes to restore starter routes; no database or server changes.
