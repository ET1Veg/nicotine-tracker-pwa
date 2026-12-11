# Changelog

All notable changes to the **Nicotine & Pouch Tracker PWA** are documented in this file.

## [v0.6.1] - 2026-12-11

### Fixed & Improved
- **Last-Write-Wins (LWW) Delta Merge Engine:** Added `updatedAt` millisecond-precision timestamps to all log entries across creation, editing, sleep-wake toggling, and timer updates.
- **Cross-Device Edit Synchronization:** `mergeGistData()` compares `remoteEntry.updatedAt` vs `localEntry.updatedAt` to propagate edits (`dose`, `note`, `trigger`, `isSleepWake`, `endTime`) seamlessly between desktop and mobile PWA sessions.
- **Soft-Deletion Tombstones:** Entry deletions are tracked with `deleted: true` tombstones so deletions sync across devices via Gist instead of re-appearing on the next pull.
- **Auto-Push On Edit/Delete:** Edits, sleep-wake toggles, and deletions automatically trigger background Gist sync when auto-push is enabled.

## [v0.6.0] - 2026-12-11
### Added
- **Safe 1-Tap GitHub Gist Cloud Sync:**
  - Integrated 1-tap backup and restore directly into the Settings panel.
  - Added 🔒 **4-Digit Security PIN Guard** modal with a clean Cancel option to prevent accidental sync taps.
  - Isolated PAT token storage in dedicated browser `localStorage` (`nicotineTracker_gistToken`) and auto-sanitized Gist upload payloads to prevent GitHub secret scanning token auto-revocation.
  - Non-destructive primary-key union merge engine (`mergeGistData`) for zero-data-loss cross-device syncing between mobile and desktop.
  - Optional **Auto-Push Gist on Log Entry** toggle.

## [v0.5.0] - 2026-12-10
### Added
- **Contiguous Awake-Day Grouping (`cycleDate`):** Replaced calendar midnight cutoffs with overnight-aware awake session grouping (4:00 AM cutoff).
- **First of the Day Auto-Trigger:** Linked `First of the Day` trigger chip directly to `Night / Sleep Wake` flag and awake-day cycle resets.
- **Structured Taper Plan Tracker:** Added centerpiece `#taperCard` with live status badges (`ON TRACK`, `QUOTA REACHED`, `LIMIT EXCEEDED`, `NICOTINE FREE!`).
- **0 mg Ginger Substitutes & Gap Extension Analytics:** Added Hard Candy and Soda options with auto-locking `0 mg` forms and gap extension metrics.
- **Standard 2mg & Dynamic Custom Dose Picker:** Native `2mg` choice and self-remembering custom mg input fields.
