# Research Note: Oral Nicotine Pouch Pharmacokinetic Modeling & Algorithm Development
### This is for informational purposes only. For medical advice or diagnosis, consult a professional. 
## 1. Executive Summary & Architectural Motivation

This research note documents the theoretical framework, physiological mechanisms, mathematical algorithms, and application architecture behind oral nicotine pouch tracking and pharmacokinetic (PK) body-load estimation in the Nicotine & Pouch Tracker Progressive Web Application (PWA).

Oral nicotine pouches (e.g., ZYN, ON!, VELO) represent a distinct pharmacological delivery matrix compared to combustible tobacco, electronic cigarettes, or transdermal patches. Nicotine extraction from an oral pouch occurs via buccal transmucosal absorption across the oral mucosa. The rate and magnitude of nicotine absorption are strictly governed by pouch dwell duration inside the mouth, nominal pouch strength ($D_{\text{nom}}$), mucosal tissue permeability, and pH-dependent unprotonated nicotine fractions.

The primary objective of the application's PK engine is to translate simple user interactions—such as logging a pouch insertion, running a 20-minute active dwell countdown, or tapping "Remove Pouch"—into a real-time, continuous estimation of bioavailable plasma nicotine load ($L(t)$ in milligrams). This report details the single-compartment metabolic elimination model, the 12-substep numerical release integration algorithm, the Start-to-Start pacing interval math, the contiguous awake-day session grouping logic (`cycleDate`), the structured 21-day taper schedule mechanics, and the 0 mg craving intervention analytics.

---

## 2. Physiological Mechanics of Buccal Transmucosal Absorption

Understanding oral pouch pharmacokinetics requires analyzing how nicotine travels from a synthetic pouch matrix into systemic blood circulation.

### 2.1 Buccal Transmucosal vs. Gastrointestinal Absorption

When a pouch is placed between the upper lip and gum, nicotine dissolves in local salivary secretions and diffuses across the non-keratinized stratified squamous epithelium of the buccal mucosa:

* **Direct Systemic Access:** Venous drainage from the oral cavity drains directly into the superior vena cava, bypassing hepatic first-pass metabolism. This ensures high systemic bioavailability ($\sim 50\%\text{--}60\%$, modeled at $55\%$ default in the PWA).
* **Swallowed Fraction & Hepatic Clearance:** A fraction of salivary nicotine is swallowed into the gastrointestinal (GI) tract. Swallowed nicotine undergoes extensive hepatic first-pass metabolism via cytochrome P450 2A6 (CYP2A6) enzymes, converting it to inactive metabolites (primarily cotinine) with low oral bioavailability ($\sim 20\%\text{--}30\%$).
* **pH Modulation & Freebase Fraction:** Modern pouches incorporate alkaline buffering agents (such as sodium carbonate and sodium bicarbonate) to raise local salivary pH to approximately $7.8\text{--}8.5$. At elevated pH, a higher proportion of nicotine exists in its unprotonated (freebase) state, which dramatically accelerates lipophilic epithelial cell membrane passage.

---

## 3. Mathematical Dwell Extraction & Bioavailability Algorithm

Unlike instant-delivery modalities, oral pouch extraction is a time-dependent process. The application calculates net absorbed dose ($	ext{absorbedMg}$) based on nominal pouch dose, bioavailability efficiency, and real-time or recorded dwell duration.

### 3.1 Nominal Dose & Effective Dwell Window

The user defines or selects a nominal pouch dose ($D_{\text{nom}}$, e.g., $2\text{ mg}$, $3\text{ mg}$, $4\text{ mg}$, $6\text{ mg}$, $8\text{ mg}$, or custom strengths). Dwell duration ($	ext{dwellMs}$) is calculated from insertion timestamp ($	ext{startTime}$) to removal timestamp ($	ext{endTime}$):

$$	ext{dwellMs} = \max(60,000, \min(	ext{endTime} - 	ext{startTime}, 25 	imes 60,000))$$

The effective dwell time is clamped between a minimum baseline of 1 minute ($60,000\text{ ms}$) and a physiological extraction ceiling of 25 minutes ($1,500,000\text{ ms}$).

### 3.2 Dwell Extraction Ratio

In vivo dissolution studies reveal that nicotine release from oral pouch matrices follows near-linear initial extraction kinetics that plateau after approximately 20 minutes. The PWA models this with a normalized extraction ratio ($	ext{extractionRatio}$):

$$	ext{extractionRatio} = \min\left(1.0, rac{	ext{dwellMs}}{20 	imes 60,000	ext{ ms}}
ight)$$

* At $10	ext{ minutes}$ of dwell time, $	ext{extractionRatio} = 0.50$ ($50\%$ of extractable dose released).
* At $20	ext{ minutes}$ (the default target dwell), $	ext{extractionRatio} = 1.00$ ($100\%$ of extractable dose released).
* At $\ge 25	ext{ minutes}$, $	ext{extractionRatio}$ remains capped at $1.00$ to reflect complete pouch depletion.

### 3.3 Systemic Absorbed Dose Equation

Combining nominal dose ($D_{\text{nom}}$), user-configurable bioavailability efficiency ($	ext{bioavailPct}$, default $55\%$), and extraction ratio yields the net absorbed dose:

$$	ext{absorbedMg} = D_{\text{nom}} 	imes \left(rac{	ext{bioavailPct}}{100}
ight) 	imes 	ext{extractionRatio}$$

#### Worked Example Matrix Across Doses and Dwell Times

The table below illustrates net absorbed bioavailable dose ($	ext{absorbedMg}$) calculated by the PWA engine across standard pouch strengths and dwell durations assuming default $55\%$ bioavailability:

| Nominal Dose ($D_{\text{nom}}$) | 5m Dwell ($	ext{Ratio } 0.25$) | 10m Dwell ($	ext{Ratio } 0.50$) | 15m Dwell ($	ext{Ratio } 0.75$) | 20m Target Dwell ($	ext{Ratio } 1.00$) |
| :--- | :--- | :--- | :--- | :--- |
| **2.0 mg (ON! / Step-Down)** | $0.14	ext{ mg}$ | $0.28	ext{ mg}$ | $0.41	ext{ mg}$ | $\mathbf{0.55	ext{ mg}}$ |
| **3.0 mg (ZYN / Standard)** | $0.21	ext{ mg}$ | $0.41	ext{ mg}$ | $0.62	ext{ mg}$ | $\mathbf{0.83	ext{ mg}}$ |
| **4.0 mg (VELO / Medium)** | $0.28	ext{ mg}$ | $0.55	ext{ mg}$ | $0.83	ext{ mg}$ | $\mathbf{1.10	ext{ mg}}$ |
| **6.0 mg (ZYN / High)** | $0.41	ext{ mg}$ | $0.83	ext{ mg}$ | $1.24	ext{ mg}$ | $\mathbf{1.65	ext{ mg}}$ |
| **8.0 mg (ON! / Extra High)** | $0.55	ext{ mg}$ | $1.10	ext{ mg}$ | $1.65	ext{ mg}$ | $\mathbf{2.20	ext{ mg}}$ |

---

## 4. Single-Compartment Metabolic Elimination & Sub-Step Integration

Once absorbed, nicotine in blood plasma undergoes continuous enzymatic elimination, primarily cleared by hepatic CYP2A6 enzymes.

### 4.1 First-Order Elimination Rate Constant

The elimination process is modeled as first-order exponential decay. Given the user-configurable biological half-life ($	ext{halfLifeMin}$, default $120	ext{ minutes}$ / 2 hours), the elimination rate constant $k$ is calculated as:

$$k = rac{\ln(2)}{	ext{halfLifeMin} 	imes 60,000	ext{ ms}} pprox 5.776 	imes 10^{-7}	ext{ ms}^{-1}$$

### 4.2 12-Substep Numerical Absorption Release Integration

In physiological reality, a pouch does not dump its entire absorbed dose instantaneously at insertion. To generate a realistic, smooth plasma uptake curve, the PWA divides the effective dwell duration ($	ext{dwellMs}$) into 12 equal numerical sub-steps:

$$	ext{dt} = rac{	ext{dwellMs}}{12}$$

$$	ext{stepDose} = rac{	ext{absorbedMg}}{12}$$

For each sub-step $s \in \{0, 1, \dots, 11\}$, the sub-step release timestamp $t_{	ext{release}, s}$ is established at the interval midpoint:

$$t_{	ext{release}, s} = 	ext{startTime} + (s + 0.5) 	imes 	ext{dt}$$

### 4.3 Cumulative Body Load Equation

At any target evaluation timestamp $t$, the net active bioavailable body load $L(t)$ in milligrams is calculated by summing the remaining un-eliminated portions of all sub-step doses from all historical nicotine entries up to time $t$:

$$L(t) = \sum_{e \in 	ext{entries}} \sum_{s=0}^{11} \left( 	ext{stepDose}_{e,s} 	imes e^{-k 	imes (t - t_{	ext{release}, e, s})} 
ight) \quad 	ext{for } t_{	ext{release}, e, s} \le t$$

---

## 5. Daytime Therapeutic Zone & Metabolic Forecast Curve

To help users visualize their metabolic state and avoid over-saturation or severe withdrawal, the PWA renders a 30-hour dynamic pharmacokinetic chart (`#pkChart`).

### 5.1 30-Hour Sampling Window

The canvas rendering engine samples 150 discrete time points across a 30-hour evaluation window:

$$t_{	ext{window}} \in [t_{	ext{now}} - 24	ext{ hours}, \, t_{	ext{now}} + 6	ext{ hours}]$$

* **Past 24 Hours ($t_{	ext{now}} - 24	ext{h}$ to $t_{	ext{now}}$):** Displays historical body load accumulation driven by logged pouches.
* **Future 6 Hours ($t_{	ext{now}}$ to $t_{	ext{now}} + 6	ext{h}$):** Projects exponential decay assuming no further nicotine doses are taken, giving users visual feedback on when their body load will drop below therapeutic thresholds.

### 5.2 Dynamic Daytime Therapeutic Zone (Interquartile Range)

Rather than enforcing arbitrary medical thresholds, the PWA dynamically calculates the user's personal **Daytime Therapeutic Zone**:

1. The engine filters load sample points $L(t)$ recorded during daytime hours ($8:00	ext{ AM}$ to $9:00	ext{ PM}$) where $L(t) > 0.2	ext{ mg}$.
2. If at least 6 daytime samples exist, it sorts the load values and establishes the interquartile range (IQR):
   * **Lower Bound ($	ext{bandLow}$):** 25th percentile of daytime load.
   * **Upper Bound ($	ext{bandHigh}$):** 75th percentile of daytime load.
3. The region between $	ext{bandLow}$ and $	ext{bandHigh}$ is rendered on the chart as a shaded green band, representing the user's habitual steady-state operating range.

---

## 6. Pacing Analytics & Contiguous Awake-Day Session Grouping

Accurate daily pouch counting requires distinguishing true daytime usage intervals from overnight sleep gaps.

### 6.1 Start-to-Start Pacing Timer & Overnight Sleep Exclusion

The **Start-to-Start Pacing Timer** calculates elapsed time since the most recent pouch insertion ($t_{	ext{elapsed}} = t_{	ext{now}} - t_{	ext{start}, 	ext{last}}$).

To compute the user's benchmark daytime pacing average ($	ext{avgGapMs}$):
1. The engine calculates start-to-start intervals between consecutive nicotine entries: $\Delta t_i = t_{	ext{start}, i} - t_{	ext{start}, i-1}$.
2. It excludes any gap that crosses an overnight sleep boundary, identified when:
   * $\Delta t_i > 	ext{sleepCutoffHrs} 	imes 3,600,000	ext{ ms}$ (default 6 hours), OR
   * The entry is explicitly flagged with the `isSleepWake` (night/morning restart) tag.
3. The average of the most recent 30 valid daytime gaps establishes the user's live pacing benchmark:
   $$	ext{benchEl.textContent} = 	ext{formatDuration}(	ext{avgGapMs})$$

### 6.2 Contiguous Awake-Day Grouping (`cycleDate`)

Standard calendar midnight ($12:00	ext{ AM}$) creates artificial split-day counts for night owls or shift workers. The PWA implements a **Contiguous Awake-Day Session Algorithm** (`calculateCycleDate`):

```javascript
function calculateCycleDate(now, isSleepWake, lastEntry) {
  const dateObj = new Date(now);
  const calendarDateStr = formatDateKey(now);

  if (!lastEntry) return calendarDateStr;
  if (isSleepWake) return calendarDateStr;

  const prevDateObj = new Date(lastEntry.startTime);
  const gapMs = now - lastEntry.startTime;

  // 1. Late-night entries (< 4:00 AM) remain grouped with previous awake cycle
  if (dateObj.getHours() < 4) {
    return lastEntry.cycleDate || formatDateKey(prevDateObj);
  }

  // 2. New cycleDate ONLY if gap crosses overnight boundary after a 5+ hour break
  const crossedOvernight = (dateObj.getDate() !== prevDateObj.getDate() || prevDateObj.getHours() < 4) 
                           && gapMs >= (5 * 3600000);

  if (crossedOvernight) {
    return calendarDateStr;
  }

  return lastEntry.cycleDate || calendarDateStr;
}
```

This guarantees that pouches used at $1:30	ext{ AM}$ or $2:45	ext{ AM}$ before sleep are correctly attributed to the preceding awake day's total quota rather than inflating the next morning's count.

---

## 7. Structured Tapering Schedules & 0 mg Intervention Analytics

The PWA integrates behavioral reduction tools directly into its analytical loop.

### 7.1 Structured Taper Plan Engine (`evaluateTaperStatus`)

The application supports structured reduction schedules (e.g., 21-Day Standard 2mg Taper, 14-Day Aggressive, 30-Day Gentle). Based on the plan start date, the engine calculates the current active day number ($D_{\text{day}}$) and maps it to active phase quotas:

$$	ext{dayNumber} = \left\lfloor rac{t_{	ext{today}} - t_{	ext{start}}}{86,400,000	ext{ ms}} 
ight
floor + 1$$

#### 21-Day 2mg Pouch Taper Schedule Matrix

| Phase | Phase Name | Days | Target Daily Pouches | Target Daily Nicotine |
| :---: | :--- | :---: | :---: | :---: |
| **Phase 1** | Initial Stabilization | Days 1–5 | 5 pouches / day | $10.0	ext{ mg/day}$ |
| **Phase 2** | Step-Down 1 | Days 6–10 | 4 pouches / day | $8.0	ext{ mg/day}$ |
| **Phase 3** | Step-Down 2 | Days 11–15 | 3 pouches / day | $6.0	ext{ mg/day}$ |
| **Phase 4** | Consolidation | Days 16–18 | 2 pouches / day | $4.0	ext{ mg/day}$ |
| **Phase 5** | Final Step-Down | Days 19–21 | 1 pouch / day | $2.0	ext{ mg/day}$ |
| **Phase 6** | Target Zero | Day 22+ | 0 pouches / day | $\mathbf{0.0	ext{ mg/day}}$ |

#### Dynamic Visual Status Badges

The centerpiece `#taperCard` updates dynamically based on current awake-day nicotine pouch logs relative to the active phase target:

* 🟢 **`ON TRACK` (`.on-track`):** Today's pouch count is below phase quota.
* 🟡 **`QUOTA REACHED` (`.quota-reached`):** Today's pouch count exactly equals phase quota. Recommends switching to 0 mg ginger substitutes.
* 🔴 **`LIMIT EXCEEDED` (`.limit-exceeded`):** Today's pouch count exceeds phase quota ($+X	ext{ pouches over}$).
* 🟣 **`NICOTINE FREE!` (`.nicotine-free`):** Phase 6 Target Zero active with 0 pouches logged.

### 7.2 0 mg Ginger Craving Intervention Analytics

To encourage harm reduction without polluting nicotine body load statistics, logging `Ginger Hard Candy (0 mg)` or `Ginger Soda (0 mg)` triggers dedicated gap-extension math (`computeGingerGapAnalytics`):

1. **Isolation:** 0 mg ginger entries are strictly filtered out of `getNicotineEntries()`. They do not contribute to $	ext{absorbedMg}$, do not alter $L(t)$, and do not reset the Start-to-Start nicotine pacing timer.
2. **Assisted vs. Unassisted Gap Comparison:**
   * **Assisted Gap ($	ext{avgAssisted}$):** Mean duration of daytime gaps between nicotine doses where at least one 0 mg ginger substitute was logged.
   * **Unassisted Gap ($	ext{avgUnassisted}$):** Mean duration of daytime gaps between nicotine doses with no ginger substitutes.
3. **Net Time Extension Metric:** Calculates the exact extra minutes and percentage extension gained by using 0 mg substitutes:
   $$	ext{diffMin} = 	ext{Math.round}\left(rac{	ext{avgAssisted} - 	ext{avgUnassisted}}{60,000}
ight)$$
   $$	ext{pctExtension} = 	ext{Math.round}\left(rac{	ext{diffMin}}{	ext{avgUnassisted} / 60,000} 	imes 100
ight)$$

---

## 8. Summary of PWA Data Schema & Parameters

For technical reference, the key state parameters and entry schema used in the PWA algorithm engine are summarized below:

### 8.1 Application Settings Object (`state.settings`)

```javascript
settings: {
  defaultDose: "2mg",       // Default quick-log dose selection
  defaultType: "Pouch",     // Default quick-log product type
  dailyLimit: 15,           // Default daily pouch cap (overridden when Taper Plan active)
  tinPrice: 6.95,           // Price per tin ($ USD)
  tinSize: 20,              // Units per tin
  pouchDurationMin: 20,     // Target pouch dwell duration (minutes)
  sleepCutoffHrs: 6,        // Gap threshold for overnight sleep exclusion (hours)
  halfLifeMin: 120,         // Nicotine elimination half-life (minutes)
  bioavailPct: 55           // Buccal transmucosal bioavailability efficiency (%)
}
```

### 8.2 Entry Record Object Schema

```javascript
{
  id: 1797006250910,         // Unique timestamp ID (ms)
  startTime: 1797006250910,  // Insertion timestamp (ms)
  endTime: 1797007450910,    // Removal timestamp (ms) or null if active
  plannedEndTime: 1797007450910, // Target removal timestamp (startTime + 20m)
  activeTimer: false,        // True if 20m dwell countdown currently running
  type: "Pouch",             // Product type ("Pouch", "Ginger Hard Candy (0 mg)", etc.)
  dose: "2mg",               // Nominal strength string
  trigger: "Routine",        // Contextual trigger
  note: "Post-lunch pouch",  // User note string
  isNoteOnly: false,         // True if isolated observation note
  isSleepWake: false,        // True if night/morning wake restart flag
  cycleDate: "2026-12-11",   // Contiguous awake-day session date string
  updatedAt: 1797006250910   // Last-Write-Wins sync update timestamp (ms)
}
```

---

*Document compiled for Nicotine & Pouch Tracker PWA Development.*
