# Research Note: E-Cigarette Pharmacokinetic Modeling & Vape Algorithm Development
### This is for informational purposes only. For medical advice or diagnosis, consult a professional. 
## 1. Executive Summary & Architectural Motivation

This research note documents the theoretical framework, mathematical algorithms, empirical literature findings, and user-interface design specifications for integrating electronic cigarette (vape) logging and pharmacokinetic (PK) body-load estimation into the Nicotine & Pouch Tracker Progressive Web Application (PWA).

Initial releases of the application focused heavily on oral nicotine pouch tracking, featuring a 20-minute pouch dwell countdown timer and a single-compartment metabolic elimination curve. Re-introducing e-cigarette logging required a distinct operational model: unlike oral pouches, vaping represents an instantaneous session (or series of discreet inhalations) that bypasses oral dwell timers while introducing complex aerosolization dynamics driven by device electrical power, liquid concentration, and chemical formulation (protonated nicotine salts versus freebase nicotine).

The primary objective of this algorithm development is to translate simple, user-accessible inputs—specifically e-liquid concentration ($X\text{ mg/mL}$), puff count ($Y\text{ puffs}$), device power ($Z\text{ Watts}$), and formulation type—into a bioavailable nicotine load ($\text{mg}$) that accurately feeds the application's real-time metabolic load curve and pacing analytics.

---

## 2. Core Pharmacokinetic (PK) Modeling Engine

The application models bioavailable nicotine plasma load over time using a one-compartment pharmacokinetic model with numerical absorption integration and first-order exponential elimination decay.

### 2.1 Model Parameters & Elimination Constant

The metabolic decay rate is governed by user-configurable biological parameters:

* **Bioavailability Efficiency ($\text{bioavailPct}$, Default: $55\%$):** Represents the percentage of nominal nicotine entering systemic circulation.
* **Elimination Half-Life ($\text{halfLifeMin}$, Default: $120\text{ minutes}$):** The rate at which absorbed nicotine is cleared from blood plasma.

The elimination rate constant $k$ is derived as:

$$k = \frac{\ln(2)}{\text{halfLifeMin} \times 60,000\text{ ms}} \approx 5.776 \times 10^{-7}\text{ ms}^{-1}$$

### 2.2 Dwell & Extraction Dynamics

For oral pouches, bioavailable absorption depends on dwell time inside the mouth:

$$\text{extractionRatio} = \min\left(1.0, \frac{\text{dwellMs}}{20\text{ minutes}}\right)$$

$$\text{absorbedMg} = \text{nominalMg} \times \text{bioavailability} \times \text{extractionRatio}$$

For e-cigarette sessions, because aerosol inhalation delivers nicotine directly to respiratory membranes without prolonged oral dwell, the dwell duration is fixed to an instantaneous baseline ($\text{dwellMs} = 1\text{ minute}$), allowing the full calculated session dose to enter the absorption pipeline immediately.

### 2.3 Numerical Absorption Integration

To avoid unphysiological step-function spikes on the elimination graph, the absorption window is discretized into 12 sub-steps over the effective release duration:

* Sub-step width: $\text{dt} = \frac{\text{dwellMs}}{12}$
* Dose per sub-step: $\text{stepDose} = \frac{\text{absorbedMg}}{12}$
* Sub-step release timestamp: $t_{\text{release}} = \text{startTime} + (s + 0.5) \times \text{dt}$ for $s \in \{0, \dots, 11\}$

### 2.4 Cumulative Load Summation & Forecasting

At any given evaluation timestamp $t$, the net active body load $L(t)$ equals the sum of remaining un-eliminated sub-step doses across all historical entries:

$$L(t) = \sum_{e \in \text{entries}} \sum_{s=0}^{11} \left( \text{stepDose}_{e,s} \times e^{-k \times (t - t_{\text{release},e,s})} \right) \quad \text{for } t_{\text{release},e,s} \le t$$

The visualization engine samples 150 points across a 30-hour window ($t_{\text{now}} - 24\text{ hours}$ to $t_{\text{now}} + 6\text{ hours}$) to display historical accumulation alongside a 6-hour forecast of unassisted decay. A personalized daytime therapeutic zone is calculated dynamically from the 25th to 75th percentile of historical daytime load values ($8:00\text{ AM}$ to $9:00\text{ PM}$).

---

## 3. Empirical Literature Review: Determinants of Vape Nicotine Yield

Scientific research published in journals such as *Psychopharmacology*, *Addiction*, *Tobacco Control*, and *Pharmaceuticals* demonstrates that liquid nicotine concentration ($X\text{ mg/mL}$) alone is a poor predictor of peak blood plasma concentration ($C_{\text{max}}$), showing a weak correlation ($r = 0.15$). Instead, systemic nicotine uptake is heavily mediated by device power output and aerosol mass yield per puff.

### Key Literature Findings

* **Device Power Output (Wattage):** Higher electrical wattage increases coil temperature and vaporizes a larger volume of e-liquid per second. Consequently, a low-concentration liquid ($3\text{--}6\text{ mg/mL}$) used in a high-power device ($30\text{--}60\text{ Watts}$) can yield a higher systemic $C_{\text{max}}$ than a high-concentration nicotine salt ($20\text{--}50\text{ mg/mL}$) in a low-power pod system ($10\text{--}15\text{ Watts}$).
* **Linear Aerosol Mass Predictive Modeling:** Meta-analyses of chemical aerosol measurements demonstrate that aerosolized nicotine mass per puff ($\text{mg/puff}$) strongly predicts human blood $C_{\text{max}}$ ($R^2 = 0.71\text{--}0.77$). This linear relationship allows robust dose estimation without requiring invasive clinical blood sampling.
* **Deposition Physiology & Formulations:** Positron Emission Tomography (PET) imaging utilizing Carbon-11 labeled nicotine ($[^{11}\text{C}]\text{nicotine}$) reveals that protonated nicotine salts deposit $31\text{--}36\%$ of inhaled aerosol directly into deep alveolar lung tissue within 15 to 35 seconds. Conversely, unprotonated freebase nicotine exhibits significant upper respiratory and oral cavity trapping.

---

## 4. Mathematical Dose Conversion Algorithm for Vaping

To enable accurate PWA logging without burdening users with complex lab measurements, the application converts user-entered puff counts and device settings into nominal and bioavailable absorbed nicotine milligrams.

### 4.1 Liquid Volume Aerosolized Per Puff

Device wattage ($Z$) determines liquid consumption rate per puff. Assuming a standardized 3-second puff duration, empirical aerosol transport studies indicate a liquid vaporization coefficient of approximately $0.00018\text{ mL}$ per Watt-second:

$$\text{Liquid Volume per Puff (mL)} \approx \frac{Z\text{ (Watts)} \times 3\text{ seconds} \times 0.00018\text{ mL/W}\cdot\text{s}}{1.0}$$

For a standard 10W pod device, this equals $\sim 0.0054\text{ mL/puff}$; for a 40W sub-ohm device, it equals $\sim 0.0216\text{ mL/puff}$.

### 4.2 Nominal Session Yield Calculation

Multiplying liquid volume per puff by e-liquid concentration ($X\text{ mg/mL}$) and puff count ($Y\text{ puffs}$) calculates total aerosolized nominal nicotine:

$$\text{Nominal Yield (mg)} = Y\text{ (puffs)} \times \left( \text{Liquid Volume per Puff (mL)} \times X\text{ (mg/mL)} \right)$$

### 4.3 Bioavailable Absorbed Load Calculation

Applying formulation-specific bioavailability factors ($\text{bioavail}_{\text{form}}$) converts nominal yield into systemic absorbed dose ($\text{absorbedMg}$):

$$\text{absorbedMg} = \text{Nominal Yield (mg)} \times \text{bioavail}_{\text{form}}$$

### 4.4 Worked Comparative Examples

The analytical table below illustrates how the dose conversion algorithm processes two distinct vaping setups:

| Parameter / Metric | Low-Power Pod Mod (Salt) | High-Power Sub-Ohm Mod (Freebase) |
| :--- | :--- | :--- |
| **Device Power ($Z$)** | $10\text{ Watts}$ | $40\text{ Watts}$ |
| **Liquid Concentration ($X$)** | $20\text{ mg/mL}$ | $3\text{ mg/mL}$ |
| **Formulation Type** | Protonated Nicotine Salt | Freebase Nicotine |
| **Puff Count ($Y$)** | $5\text{ puffs}$ | $5\text{ puffs}$ |
| **Vaporized Volume / Puff** | $0.0054\text{ mL}$ | $0.0216\text{ mL}$ |
| **Total Liquid Consumed** | $0.027\text{ mL}$ | $0.108\text{ mL}$ |
| **Nominal Nicotine Yield** | $\mathbf{0.54\text{ mg}}$ | $\mathbf{0.32\text{ mg}}$ |
| **Formulation Bioavailability** | $75\%$ (Deep Pulmonary) | $55\%$ (Mucosal / Upper Airway) |
| **Net Bioavailable Absorbed Load** | $\mathbf{0.41\text{ mg}}$ | $\mathbf{0.18\text{ mg}}$ |

---

## 5. Chemical Formulation Dynamics: Nicotine Salts vs. Freebase

The chemical state of nicotine in e-liquids alters absorption velocity ($T_{\text{max}}$), airway deposition sites, and systemic bioavailability efficiency.

| Physiological Dimension | Protonated Nicotine Salt ($\text{pH } 4.0\text{--}6.0$) | Unprotonated Freebase ($\text{pH } 8.0\text{--}10.0$) |
| :--- | :--- | :--- |
| **Chemical Additive** | Benzoic, Lactic, or Levulinic Acid | Pure Nicotine Base |
| **Primary Deposition Site** | Deep Alveolar Pulmonary Tissue ($31\text{--}36\%$) | Upper Respiratory & Buccal Mucosa |
| **Absorption Velocity ($T_{\text{max}}$)** | **Rapid ($2\text{--}5\text{ minutes}$):** Rapid lung-to-brain arterial transit | **Moderate ($10\text{--}15\text{ minutes}$):** Slower mucosal diffusion |
| **Systemic Bioavailability** | **Higher ($70\text{--}80\%$):** Minimal oral trapping | **Standard ($50\text{--}60\%$):** Higher oral cavity retention |
| **Throat Harshness** | Smooth at high concentrations ($20\text{--}50\text{ mg/mL}$) | Harsh at concentrations $> 6\text{--}12\text{ mg/mL}$ |

---

## 6. PWA Interface & Architecture Design Specifications

To integrate vape logging cleanly into the PWA without complicating the Quick-Log interface, the application architecture separates hardware defaults from session logging.

### 6.1 Settings Panel ("Vape Hardware & Liquid Defaults")

A dedicated configuration section in the Settings card allows users to define their daily setup:

* **Device Power Input (`#vapeWattageInput`):** Number input in Watts (e.g., `10W`, `30W`).
* **Liquid Concentration Dropdown (`#vapeStrengthSelect`):** Select or custom input (e.g., `3mg/mL`, `6mg/mL`, `20mg/mL`, `50mg/mL`).
* **Formulation Select (`#vapeFormulationSelect`):** Toggle between `Nicotine Salt` and `Freebase`.
* **Default Session Puffs (`#vapeDefaultPuffsInput`):** Default puff count per session (e.g., `5 puffs`).

### 6.2 Quick-Log Panel Integration

When the user selects **Vape** as the product type in Quick Log:

1. **Timer Exclusions:** The 20-minute pouch dwell countdown option (`#qlUseTimer`) is automatically disabled and unchecked.
2. **Puff Stepper Control:** Replaces the standard pouch dose dropdown with an interactive stepper (`[ - ] 5 Puffs [ + ]`).
3. **Live Dose Calculation Feedback:** Displays a dynamic calculation note beneath the stepper:
   *`"5 puffs @ 20mg/mL (10W Salt) ≈ 0.41 mg absorbed load"`*
4. **Log Execution:** Tapping **LOG ENTRY NOW** creates an entry with $\text{startTime} = \text{endTime} = \text{Date.now()}$, passes the calculated absorbed dose to `calculateNicotineLoadAt()`, and resets the Start-to-Start pacing timer.

---

*Document compiled for Nicotine & Pouch Tracker PWA Development.*
