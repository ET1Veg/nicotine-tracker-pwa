# Nicotine & Pouch Tracker (v0.4)

A lightweight, offline-first **Progressive Web App (PWA)** designed for logging nicotine pouch and product consumption, tracking active pouch dwell timers, estimating bioavailable body load, and analyzing usage triggers—with 100% local, privacy-first storage.

**Live App:** [https://github.io](https://github.io) | **Release History:** [CHANGELOG.md](CHANGELOG.md)

---

## Screenshots

| 1. Quick Log & Triggers | 2. Pacing & Body Load | 3. PK Curve & Model | 4. Log History |
| :---: | :---: | :---: | :---: |
| ![Quick Log](screenshots/screen1.png) | ![Pacing & Load](screenshots/screen2.png) | ![PK Curve & Settings](screenshots/screen3.png) | ![Log History](screenshots/screen4.png) |

---

## Core Features

### 1. Fast Logging & Active Dwell Timer
* **1-Tap Logging:** Log nicotine pouches (3mg, 6mg, or custom strengths), cigarettes, cigars, vapes, or standalone observation/sleep-wake notes.
* **Live Pouch Dwell Timer:** Tracks pouch dwell duration against a configurable target (default: `20m`), alerts when the target is reached, and provides a one-tap **Remove Pouch** button.
* **Trigger & Note Tagging:** Categorize every entry with quick-select triggers (*First of the Day*, *Food/Coffee*, *Driving*, *Work Break/Job done*, *Social*, *Stress*, *Hard Craving*, *End of Workday*, *Evening at Home*, *Watching TV*, *Last for the Day*, *Routine*) plus custom side-effect or context notes.

### 2. Pharmacokinetic & Daily Pacing Metrics
* **Start-to-Start Pacing Timer:** Displays live elapsed time since your last dose compared against your daytime average, automatically excluding overnight sleep gaps (`> 6 hrs` default).
* **Nicotine Body Load & Elimination Curve:** Models bioavailable nicotine load across the past 24 hours plus a +6-hour forecast against a daytime therapeutic zone (`1.0–2.2 mg`) using configurable absorption efficiency (default: `55%`) and elimination half-life (default: `120 mins`).
* **Daily Quota & Spend Tracking:** Tracks daily units against your daily limit along with total milligrams and daily cost based on tin price and units per tin.

### 3. Log History & Data Management
* **Detailed History Table:** Displays start time, dose/type, trigger, dwell duration, and start-to-start gap across all entries.
* **100% Local Storage & Offline Ready:** All logs and PK model settings remain strictly in your browser's `localStorage`, backed by a Service Worker (`sw.js`) and Web App Manifest (`manifest.json`) for offline home-screen use.
* **JSON / CSV Portability:** Import or export backups seamlessly across devices.

---

## Project Structure

```text
nicotine-tracker-pwa/
├── index.html      # Main app shell, dashboard cards, log form, and PK settings UI
├── style.css       # Mobile-first dark-mode responsive styling
├── app.js          # State management, PK elimination math, timers, and JSON/CSV I/O
├── manifest.json   # PWA metadata and home screen icon configuration
├── sw.js           # Service Worker for offline asset caching
├── screenshots/    # Mobile UI captures for documentation
└── README.md       # Project documentation
```

---

## Running & Syncing Across Devices

### Option A: GitHub Pages (Recommended)
1. Open [https://github.io](https://github.io) in Chrome, Firefox, or Brave.
2. Tap **Add to Home Screen / Install App** to cache it for offline use.

### Option B: Local Development Server
```bash
python3 -m http.server 8080
```
Then open `http://localhost:8080` in your browser.

### Private Cross-Device Data Sync (via Secret GitHub Gist)
Because the hosted app stores zero user data on GitHub, backups can be synced privately between devices using the GitHub CLI (`gh`):

* **Upload latest backup:**
  ```bash
  gh gist edit <GIST_ID> -f backup.json ~/Downloads/nicotine-pwa-backup.json
  ```
* **Download latest backup:**
  ```bash
  gh gist view <GIST_ID> -r > ~/Downloads/nicotine-pwa-backup.json
  ```

---

## Roadmap (v0.5 Ideas)
* Built-in 1-tap GitHub Gist sync directly inside the PWA settings panel
* Automated weekly tapering targets and trend charts
* Trigger frequency & time-of-day analytics
