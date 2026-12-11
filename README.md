# Nicotine & Pouch Tracker (v0.6.2)

A lightweight, offline-first **Progressive Web App (PWA)** designed for logging nicotine pouch, vape, and product consumption, tracking active pouch dwell timers, estimating bioavailable body load, managing structured taper plans, and syncing logs across devices—with 100% local, privacy-first storage.

**Live App:** [https://github.io](https://github.io) | **Release History:** [CHANGELOG.md](CHANGELOG.md)

---

## Core Features

### 1. Fast Logging, Vape Aerosol Conversion & 0 mg Ginger Substitutes
* **1-Tap Quick Logging:** Log nicotine pouches (1.5mg, 2mg, 3mg, 4mg, 6mg, 8mg, or custom strengths), vapes, cigarettes, 0 mg craving substitutes (`Ginger Hard Candy`, `Ginger Soda`), or standalone observation/sleep-wake notes.
* **Touch-Friendly Vape Puff Stepper:** Selecting `Vape` reveals a mobile-friendly 48px+ touch stepper (`[ - ] 5 Puffs [ + ]`) with live real-time dose calculation feedback (`"5 puffs @ 20mg/mL (10W Salt) ≈ 0.54 mg nominal (0.41 mg bioavailable)"`).
* **Vape Aerosol Conversion Engine:** Converts device wattage, e-liquid concentration, formulation (Nicotine Salt vs Freebase), and puff count into bioavailable absorbed dose. Bypasses pouch dwell timers for instant session logging.
* **Auto-Locking 0 mg Substitutes:** Selecting a ginger substitute automatically locks dose inputs to `0 mg` (`N/A`) and isolates substitute logs from pacing timers and Pharmacokinetic (PK) elimination curves.
* **Live Pouch Dwell Timer:** Tracks pouch dwell duration against a 20-minute target with a one-tap **Remove Pouch** button.

### 2. Contiguous Awake-Day Grouping & Structured Taper Tracker
* **Contiguous Awake-Day Grouping (`cycleDate`):** Overcomes strict midnight cutoffs. Doses taken before 4:00 AM remain grouped with the preceding awake day, and multi-hour daytime gaps maintain continuity without splitting counts.
* **Structured Taper Plan Tracker:** Integrated 21-day step-down schedule (5→4→3→2→1→0 pouches/day) featuring glowing status badges (`ON TRACK`, `QUOTA REACHED`, `LIMIT EXCEEDED`, `NICOTINE FREE!`) and dynamic daily quota progress bars.
* **Ginger & Gap Extension Analytics:** Dashboard metrics comparing **Assisted Gap** (with ginger) vs. **Unassisted Gap** durations to quantify craving extension success.

### 3. Pharmacokinetic Modeling & Daily Pacing
* **Start-to-Start Pacing Timer:** Real-time elapsed timer benchmarking against your rolling daytime average, excluding overnight sleep gaps (`> 6 hrs` default).
* **Nicotine Body Load & Elimination Curve:** Models bioavailable nicotine load across the past 24 hours plus a +6-hour forecast against a daytime therapeutic zone using configurable half-life and absorption efficiency settings.

### 4. 1-Tap GitHub Gist Cloud Sync & Data Privacy
* **1-Tap Cloud Sync:** Built-in sync engine in Settings to push and pull backups to a secret GitHub Gist across mobile and desktop.
* **Last-Write-Wins (LWW) Edit Sync:** Millisecond `updatedAt` timestamps and soft-deletion tombstones propagate edits and deletions seamlessly across devices.
* **PIN Guard & Safety Net:** 4-digit security PIN modal with a clean Cancel option prevents accidental sync taps.
* **Full Data Portability:** 100% offline-first `localStorage` core with JSON backup export/import and CSV export.

---

## Running & Syncing Across Devices

### Option A: GitHub Pages (Recommended)
1. Open [https://github.io](https://github.io) in Chrome, Safari, or Brave.
2. Tap **Add to Home Screen / Install App** to cache it for offline use.

### Option B: Local Development Server
```bash
python3 -m http.server 8080
```
Then open `http://localhost:8080` in your browser.
