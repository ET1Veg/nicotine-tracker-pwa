# Changelog

All notable changes to the **Nicotine & Pouch Tracker PWA** are documented in this file.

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
