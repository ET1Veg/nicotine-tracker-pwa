# Changelog

All notable changes to the **Nicotine & Pouch Tracker PWA** are documented in this file.

## [v0.6.2] - 2026-12-11

### Added
- **Re-Introduced Vape Logging Option:**
  - Added `Vape` back to Quick-Log and Settings product type dropdowns.
  - Selecting `Vape` automatically unchecks and disables the 20-minute pouch dwell countdown option (`#qlUseTimer`) to reflect instant aerosol inhalation.
- **Interactive Vape Puff Stepper UI:**
  - Added Quick-Log Vape Session Puff Stepper (`[ - ] 5 Puffs [ + ]`).
  - Added live dynamic calculation feedback note (`5 puffs @ 20mg/mL (10W Salt) ≈ 0.41 mg absorbed load`).
- **Dedicated Vape Hardware & E-Liquid Settings:**
  - Configurable Device Power Output (`#vapeWattageInput`, default: `10W`).
  - E-Liquid Concentration Picker (`#vapeStrengthSelect`, `3` to `50 mg/mL` + `Custom...` input).
  - Chemical Formulation Selector (`#vapeFormulationSelect`): Nicotine Salt (75% pulmonary bioavailability) vs. Freebase Nicotine (55% mucosal bioavailability).
  - Default Session Puffs input (`#vapeDefaultPuffsInput`, default: `5`).
- **Wattage & Aerosol Transport Dose Conversion Engine:**
  - Computes vaporized e-liquid volume per 3s puff ($W \times 3.0 \times 0.00018\text{ mL}$).
  - Derives total nominal nicotine yield and formulation-specific bioavailable absorbed load.
  - Feeds absorbed vape session dose into the 24-hour Pharmacokinetic (PK) elimination curve and Start-to-Start pacing timers.

### Changed
- Updated Service Worker cache key to `nicotine-tracker-v06-2`.

---

## [v0.6.1] - 2026-12-11

### Fixed
- **Last-Write-Wins (LWW) Delta Merging:** Added millisecond-precision `updatedAt` timestamp tracking to all entries to enable cross-device synchronization for note edits and sleep/wake toggles.
- **Soft-Deletion Tombstones:** Implemented `deleted: true` tombstones so entry deletions propagate across devices during Gist sync without re-appearing.
- **Auto-Push Trigger on Edits:** Note edits, dose modifications, sleep/wake toggles, and entry deletions trigger automatic Gist background synchronization when auto-push is enabled.

---

## [v0.6.0] - 2026-12-11

### Added
- **1-Tap GitHub Gist Cloud Sync Engine:**
  - Integrated 1-tap private cloud backup & restore directly in the Settings panel for seamless cross-device log syncing (phone + desktop).
  - **4-Digit PIN Security Guard & Cancel Safety Net:** Interactive modal requiring a 4-digit PIN before pushing/pulling, with a clean Cancel option to prevent accidental sync taps.
  - **Deduplicating Union Merge Engine:** Non-destructive primary-key (`id` / `startTime`) merge algorithm ensuring zero data loss when syncing entries logged across different devices.
  - **Isolated Storage Security:** Dedicated `nicotineTracker_gistToken` `localStorage` key separated from `state` serialization to prevent secret-scanning auto-revocations by GitHub.
  - **Auto-Push Mode:** Optional toggle to automatically sync new log entries to Gist in the background.
- **Contiguous Awake-Day Grouping (`cycleDate`):**
  - Replaced strict calendar midnight cutoffs with overnight-aware awake session grouping (4:00 AM threshold).
  - Multi-hour daytime gaps maintain awake-day continuity without falsely splitting daily counts.
  - Automatic historical backfill (`backfillCycleDates`) on state load and JSON import.
- **`First of the Day` Auto-Trigger Linkage:**
  - Selecting `First of the Day` automatically checks the `Night / Sleep Wake` flag and opens a new awake-day `cycleDate` session.
- **Structured Taper Plan Tracker (`21_day_2mg_pouch_taper_checklist.md`):**
  - Centerpiece `#taperCard` with real-time visual status badges: `ON TRACK` (Green), `QUOTA REACHED` (Amber), `LIMIT EXCEEDED` (Red), and `NICOTINE FREE!` (Teal).
  - Dynamic quota targeting on `#todayCountDisplay` (`0 / 5`, `0 / 4`, etc.) with animated progress bar.
  - Configurable schedule controls in Settings: Start Date picker, 1-tap **Restart Plan Today** button, and curve presets (21-Day Standard, 14-Day Aggressive, 30-Day Gentle).
- **0 mg Ginger Substitutes & Gap Extension Analytics:**
  - Added `Ginger Hard Candy (0 mg)` and `Ginger Soda (0 mg)` craving substitutes with auto-locking `0 mg` forms.
  - 0 mg logs strictly isolated from Start-to-Start pacing timers and PK elimination curves.
  - Dashboard analytics card tracking **Assisted Gap** vs. **Unassisted Gap** durations and net gap extension percentage.
- **Standard 2mg & Dynamic Custom Dose Picker:**
  - Added native `2mg` option to Quick-Log and Settings dropdowns.
  - Added `Custom...` option with inline input field that auto-remembers new strengths for 1-tap re-use.

### Fixed
- **Stale Pouch Dwell Timer Resolution:** `updateTimers()` strictly targets the latest nicotine dose, eliminating phantom overage alerts.
- **Service Worker Cache Upgrade:** Updated cache key to `nicotine-tracker-v06-0` in `sw.js`.
