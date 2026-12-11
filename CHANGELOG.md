# Changelog

All notable changes to the **Nicotine & Pouch Tracker PWA** are documented in this file.

## [v0.6.2] - 2026-12-11

### Added
- **Restored Vape Logging & Touch-Friendly Puff Stepper UI:**
  - Re-introduced `Vape` as a product category in Quick-Log and Settings dropdowns.
  - **Touch-Friendly Puff Stepper (`[ - ] 5 Puffs [ + ]`):** Mobile-optimized 48px+ touch targets with responsive flex layout for seamless mobile logging.
  - **Dynamic Aerosol Load Calculation Note:** Live real-time feedback note displaying nominal mg and absorbed bioavailable load as puffs are adjusted (e.g. `5 puffs @ 20mg/mL (10W Salt) ≈ 0.54 mg nominal (0.41 mg bioavailable)`).
  - **Instant-Session Timer Bypass:** Selecting `Vape` automatically unchecks and disables the 20-minute pouch countdown timer (`#qlUseTimer`) so no active pouch alerts are triggered.
- **Dedicated Vape Hardware & E-Liquid Settings:**
  - Configurable Device Power Input (`10W` default, up to `200W`).
  - Liquid Concentration dropdown (`3mg/mL` to `50mg/mL`) + `Custom...` text input.
  - Chemical Formulation selector (`Nicotine Salt` vs `Freebase Nicotine`).
  - Default Session Puffs setting (`5 puffs`).
- **Aerosol Transport Dose Conversion Engine:**
  - Computes vaporized liquid volume per 3-second puff ($\text{Wattage} \times 3.0 \times 0.00018\text{ mL}$).
  - Computes formulation-specific bioavailable absorbed load ($75\%$ for nicotine salts vs $55\%$ for freebase).
  - Integrates session dose into 24-hour Pharmacokinetic (PK) elimination curves and Start-to-Start pacing timers.
- **Mobile Responsive CSS Layout Polish:**
  - Added `@media (max-width: 640px)` grid collapsing to prevent horizontal layout squishing on mobile smartphones.
- **Service Worker Cache Upgrade:**
  - Updated offline cache key to `nicotine-tracker-v06-2` in `sw.js`.

---

## [v0.6.1] - 2026-12-11

### Fixed
- **Multi-Device Edit & Deletion Synchronization:**
  - Added `updatedAt` millisecond timestamps across all entry creation, note/dose edits, sleep/wake toggles, and deletions.
  - **Last-Write-Wins (LWW) Delta Merge Engine:** `mergeGistData()` compares `remoteEntry.updatedAt` vs `localEntry.updatedAt` and updates local records when a newer remote edit is pulled.
  - **Soft-Deletion Tombstones (`deleted: true`):** Entry deletions sync as tombstones so deleted entries are removed across all devices during Gist pull.

---

## [v0.6.0] - 2026-12-11

### Added
- **1-Tap GitHub Gist Cloud Sync Engine:**
  - Integrated 1-tap private cloud backup & restore in Settings.
  - **4-Digit PIN Security Guard & Cancel Safety Net:** Interactive modal requiring a 4-digit PIN before pushing/pulling.
  - **Deduplicating Union Merge Engine:** Non-destructive primary-key (`id` / `startTime`) merge algorithm.
  - **Isolated Storage Security:** Dedicated `nicotineTracker_gistToken` `localStorage` key.
- **Contiguous Awake-Day Grouping (`cycleDate`):** Overnight-aware awake session grouping (4:00 AM threshold).
- **Structured Taper Plan Tracker (`21_day_2mg_pouch_taper_checklist.md`):** Centerpiece `#taperCard` with glowing status badges and dynamic quotas.
- **0 mg Ginger Substitutes & Gap Extension Analytics:** `Ginger Hard Candy (0 mg)` and `Ginger Soda (0 mg)` craving substitutes.
