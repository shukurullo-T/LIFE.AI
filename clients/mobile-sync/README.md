# LIFE AI — Qurilmalar Sinxronizatsiyasi

Barcha qurilmalar yagona akkaunt va Bearer token (`Authorization: Bearer lai_...`) orqali sinxronlanadi:

1. **Windows Desktop Agent** (`clients/windows-agent/life-ai-agent.ps1`):
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\clients\windows-agent\life-ai-agent.ps1 -SyncToken "lai_..."
   ```
2. **Brauzer Extension** (`clients/browser-extension/`): Chrome/Edge’da *Load unpacked* orqali yuklab, tokenni kiriting.
3. **Android (`UsageStatsManager`)**: `clients/mobile-sync/AndroidUsageSync.kt` (`PACKAGE_USAGE_STATS` foydalanuvchi ruxsati bilan).
4. **iOS (`Screen Time API`)**: `clients/mobile-sync/IOSScreenTimeSync.swift` (`FamilyControls` ruxsati bilan).

Barcha mijozlar faqat `POST /api/sync/screen-time` va `GET /api/sync/focus-status` bilan ishlaydi — shaxsiy xabarlar hech qachon yig‘ilmaydi.
