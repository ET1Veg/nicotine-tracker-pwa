# Nicotine & Pouch Tracker (v0.6.2)

A lightweight, offline-first **Progressive Web App (PWA)** designed for logging nicotine pouch, vape, and product consumption, tracking active pouch dwell timers, estimating bioavailable body load, managing structured taper plans, and syncing logs across devices—with 100% local, privacy-first storage.

**Live App:** [https://github.io](https://github.io) | **Release History:** [CHANGELOG.md](CHANGELOG.md)

---

## Screenshots

| 1. Quick Log & Triggers | 2. Pacing & Body Load | 3. Taper Plan & PK Curve | 4. Log History & Sync |
| :---: | :---: | :---: | :---: |
| ![Quick Log](screenshots/Screen1.jpg) | ![Pacing & Load](screenshots/Screen2.jpg) | ![PK Curve & Settings](screenshots/Screen3.jpg) | ![Log History](screenshots/Screen4.jpg) |

---

## Core Features

### 1. Fast Logging, Vape Aerosol Conversion & 0 mg Ginger Substitutes
* **1-Tap Quick Logging:** Log nicotine pouches (1.5mg, 2mg, 3mg, 4mg, 6mg, 8mg, or custom strengths), e-cigarettes (`Vape`), 0 mg craving substitutes (`Ginger Hard Candy`, `Ginger Soda`), or standalone observation/sleep-wake notes.
* **Vape Hardware & Aerosol Transport Conversion Engine:** Converts puff counts ($Y$), device wattage ($Z\text{ Watts}$), e-liquid concentration ($X\text{ mg/mL}$), and chemical formulation (Nicotine Salt vs. Freebase) into absorbed bioavailable nicotine load without requiring manual calculations.
* **Interactive Puff Stepper:** Selecting `Vape` displays a Quick-Log puff stepper (`[ - ] 5 Puffs [ + ]`) with live dynamic calculation feedback notes. Automatically disables 20-minute pouch dwell countdown timers for instant aerosol sessions.
* **Auto-Locking 0 mg Substitutes:** Selecting a ginger substitute automatically locks dose inputs to `0 mg` (`N/A`) and isolates substitute logs from pacing timers and Pharmacokinetic (PK) elimination curves.
* **Live Pouch Dwell Timer:** Tracks pouch dwell duration against a 20-minute target, alerts when target is reached, and provides a one-tap **Remove Pouch** button.
* **Trigger & Context Tagging:** Categorize every entry with quick-select triggers (*First of the Day*, *Food/Coffee*, *Driving*, *Work Break/Job done*, *Social*, *Stress*, *Hard Craving*, *End of Workday*, *Evening at Home*, *Watching TV*, *Last for the Day*, *Routine*) plus custom notes. `First of the Day` automatically links to the `isSleepWake` flag and opens a new awake session.

### 2. Contiguous Awake-Day Grouping & Structured Taper Tracker
* **Contiguous Awake-Day Grouping (`cycleDate`):** Overcomes strict midnight cutoffs. Doses taken before 4:00 AM remain grouped with the preceding awake day, and multi-hour daytime gaps maintain continuity without splitting counts.
* **Structured Taper Plan Tracker:** Integrated 21-day step-down schedule (5→4→3→2→1→0 pouches/day) featuring glowing status badges (`ON TRACK`, `QUOTA REACHED`, `LIMIT EXCEEDED`, `NICOTINE FREE!`) and dynamic daily quota progress bars. Supports 21-Day Standard, 14-Day Aggressive, and 30-Day Gentle presets.
* **Ginger & Gap Extension Analytics:** Dashboard metrics comparing **Assisted Gap** (with ginger) vs. **Unassisted Gap** durations to quantify craving extension success.

### 3. Pharmacokinetic Modeling & Daily Pacing
* **Start-to-Start Pacing Timer:** Real-time elapsed timer benchmarking against your rolling daytime average, excluding overnight sleep gaps (`> 6 hrs` default).
* **Nicotine Body Load & Elimination Curve:** Models bioavailable nicotine load across the past 24 hours plus a +6-hour forecast against a daytime therapeutic zone using configurable half-life and absorption efficiency settings. Integrates 12-substep numerical absorption integration for both oral pouches and vape sessions.

### 4. 1-Tap GitHub Gist Cloud Sync & Data Privacy
* **1-Tap Cloud Sync:** Built-in sync engine directly inside Settings to push and pull backups to a secret GitHub Gist across mobile and desktop.
* **Last-Write-Wins (LWW) Delta Merge:** Millisecond-precision `updatedAt` timestamp tracking propagates note edits, dose modifications, sleep/wake toggles, and deletion tombstones across devices.
* **PIN Guard & Safety Net:** 4-digit security PIN modal with a clean Cancel option prevents accidental sync taps.
* **Isolated Token Security:** Dedicated `localStorage` token storage prevents token leakages in backup files and GitHub secret-scanning revocations.
* **Full Data Portability:** 100% offline-first `localStorage` core with JSON backup export/import and CSV export.

---

## Project Structure

```text
nicotine-tracker-pwa/
├── index.html      # Main app shell, quick log, vape stepper, taper tracker card, PK settings & Gist sync UI
├── style.css       # Mobile-first dark-mode responsive stylesheet
├── app.js          # State engine, vape transport math, awake-day grouping, PK elimination math, Gist sync & merge
├── manifest.json   # PWA metadata and home screen icon configuration
├── sw.js           # Service Worker for offline asset caching (v0.6.2)
├── screenshots/    # Mobile UI captures for documentation
├── CHANGELOG.md    # Chronological version release summary
└── README.md       # Project documentation
```

---

## Running & Syncing Across Devices

### Option A: GitHub Pages (Recommended)
1. Open `https://<your-username>.github.io/nicotine-tracker-pwa/` in Chrome, Safari, or Brave.
2. Tap **Add to Home Screen / Install App** to cache it for offline use.

### Option B: Local Development Server
```bash
python3 -m http.server 8080 --bind 127.0.0.1
```
Then open `http://127.0.0.1:8080/` in your browser.
