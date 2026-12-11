# Changelog

All notable changes to the **Nicotine & Pouch Tracker PWA** are documented in this file.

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

---

## [v0.4.1] - 2026-11-29
### Fixed
- **Restored Collapsible Log History (#2):** Wrapped the Log History table in a native collapsible `<details>` container (`Tap to expand`) so it starts collapsed by default for cleaner mobile scrolling.
- **Simplified Backup Export Filename (#4):** Renamed the default JSON backup export from `nicotine-pwa-v03-backup.json` to `tracker-backup.json` for easier typing and Gist sync on Android devices.
- **PWA Icon Assets & Lowercase Directory (#5):** Added crisp vector SVG (`icons/icon-vector.svg`) and multi-size `.ico`/PNG icon assets in `icons/`, removed legacy `icon.png`, and updated `index.html`, `manifest.json`, and `README.md` live-app links (`https://github.io`).
- **Service Worker Cache & Deployment Updates (#7):** Updated `sw.js` (`nic-tracker-v04-1`) to cache the new `icons/` assets and use a network-first fetch strategy so deployed updates appear immediately while preserving offline fallback.

## [v0.4] - 2026-11-27
### Added
- **Collapsible Log History:** Redesigned the Log History card to display a compact preview of the 3 most recent entries by default with an expandable **Show All** toggle for cleaner mobile scrolling.
- **Documentation & Screenshots:** Added `README.md` with mobile UI capture sequence and Secret GitHub Gist cross-device sync instructions.

### Changed
- **Version & Service Worker Sync:** Updated application title, header badge, and Service Worker cache (`nic-tracker-v04`) for reliable GitHub Pages deployment and offline updates.

## [v0.3] - 2026-11-25
### Added
- **Pharmacokinetic Body Load & Elimination Curve:** Real-time bioavailable nicotine load calculation and 24-hour history + 6-hour forecast chart against a configurable daytime therapeutic zone (`1.0–2.2 mg`).
- **Start-to-Start Pacing & Sleep Cutoff:** Live pacing timer comparing intervals against daytime averages while excluding overnight sleep gaps (`> 6 hrs` default).
- **20-Minute Pouch Dwell Timer:** Active countdown upon insertion with target-reached alerts and one-tap **Remove Pouch** logging.
- **Observation & Sleep-Wake Logs:** Support for isolated `Note Only` entries and `Night / Sleep Wake` flags that do not reset pacing timers.
- **Data Portability:** Full JSON backup export/import and CSV export.

## [v0.1 – v0.2] - 2026-11-20
### Added
- Initial offline-first PWA architecture (`index.html`, `style.css`, `app.js`, `manifest.json`, `sw.js`).
- 1-tap quick logging for nicotine pouches, cigarettes, cigars, and vapes with trigger pills, daily limits, and tin cost tracking.
