

## Plan: Remove Report Forge Panel + Add Admin Bypass for Testing

### 1. Remove Report Forge Floating Button & Panel
The Report Forge is a floating button + slide-out panel rendered globally in `DataAgent.tsx` (lines 1049-1069). Will remove:
- The floating button (`!reportForgeOpen` block)
- The `<ReportForge>` component render
- The `reportForgeOpen` state variable
- The `ReportForge` import and `PanelRightOpen` icon import

### 2. Add Admin Bypass to FeatureGate
Modify `FeatureGate.tsx` to check if the current user's email matches your admin email. If admin, skip all plan/credit checks and render children directly.

**How it works:**
- In `FeatureGate`, call `useAuth()` to get the current user
- If `user.email` matches the admin email (your Firebase email), bypass all gates
- All features become accessible without plan or credit restrictions

### Files to modify:
- `src/pages/DataAgent.tsx` — Remove Report Forge floating panel, state, and imports
- `src/components/data-agent/FeatureGate.tsx` — Add admin email bypass check

### Security note:
This uses Firebase Auth email (server-verified, not client-editable) so it cannot be spoofed by other users.

