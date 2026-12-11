const DEFAULT_TRIGGERS = [
  "First of the Day","Food/Coffee", "Driving",
  "Work Break/ Job done", "Social", "Stress", "Hard Craving",
  "End of Workday", "Evening at Home", "Watching TV", "Last for the Day", "Routine"
];

let state = {
  settings: {
    defaultDose: "2mg",
    defaultType: "Pouch",
    dailyLimit: 15,
    tinPrice: 6.95,
    tinSize: 20,
    pouchDurationMin: 20,
    sleepCutoffHrs: 6,
    halfLifeMin: 120,
    bioavailPct: 55,
    vapeWattage: 10,
    vapeStrength: 20,
    vapeFormulation: "salt",
    vapeDefaultPuffs: 5
  },
  currentVapePuffs: 5,
  selectedTrigger: "",
  entries: [],
  taperPlan: {
    enabled: true,
    planName: "21-Day 2mg Pouch Taper",
    startDate: "2026-12-09",
    pouchStrengthMg: 2.0,
    presetKey: "21day_2mg",
    phases: [
      { phase: 1, name: "Phase 1: 5x 2mg (10 mg/day)", startDay: 1, endDay: 5, targetPouches: 5, targetMg: 10 },
      { phase: 2, name: "Phase 2: 4x 2mg (8 mg/day)", startDay: 6, endDay: 10, targetPouches: 4, targetMg: 8 },
      { phase: 3, name: "Phase 3: 3x 2mg (6 mg/day)", startDay: 11, endDay: 15, targetPouches: 3, targetMg: 6 },
      { phase: 4, name: "Phase 4: 2x 2mg (4 mg/day)", startDay: 16, endDay: 18, targetPouches: 2, targetMg: 4 },
      { phase: 5, name: "Phase 5: 1x 2mg (2 mg/day)", startDay: 19, endDay: 21, targetPouches: 1, targetMg: 2 },
      { phase: 6, name: "Target Zero (0 mg/day)", startDay: 22, endDay: 999, targetPouches: 0, targetMg: 0 }
    ]
  },
  gistConfig: {
    gistId: "",
    pin: "",
    autoPush: false,
    lastSyncTime: null
  }
};

const DEFAULT_TAPER_PRESETS = {
  "21day_2mg": {
    planName: "21-Day 2mg Pouch Taper",
    pouchStrengthMg: 2.0,
    phases: [
      { phase: 1, name: "Phase 1: 5x 2mg (10 mg/day)", startDay: 1, endDay: 5, targetPouches: 5, targetMg: 10 },
      { phase: 2, name: "Phase 2: 4x 2mg (8 mg/day)", startDay: 6, endDay: 10, targetPouches: 4, targetMg: 8 },
      { phase: 3, name: "Phase 3: 3x 2mg (6 mg/day)", startDay: 11, endDay: 15, targetPouches: 3, targetMg: 6 },
      { phase: 4, name: "Phase 4: 2x 2mg (4 mg/day)", startDay: 16, endDay: 18, targetPouches: 2, targetMg: 4 },
      { phase: 5, name: "Phase 5: 1x 2mg (2 mg/day)", startDay: 19, endDay: 21, targetPouches: 1, targetMg: 2 },
      { phase: 6, name: "Target Zero (0 mg/day)", startDay: 22, endDay: 999, targetPouches: 0, targetMg: 0 }
    ]
  },
  "14day_aggressive": {
    planName: "Aggressive 14-Day Taper",
    pouchStrengthMg: 2.0,
    phases: [
      { phase: 1, name: "Phase 1: 4x 2mg (8 mg/day)", startDay: 1, endDay: 3, targetPouches: 4, targetMg: 8 },
      { phase: 2, name: "Phase 2: 3x 2mg (6 mg/day)", startDay: 4, endDay: 7, targetPouches: 3, targetMg: 6 },
      { phase: 3, name: "Phase 3: 2x 2mg (4 mg/day)", startDay: 8, endDay: 10, targetPouches: 2, targetMg: 4 },
      { phase: 4, name: "Phase 4: 1x 2mg (2 mg/day)", startDay: 11, endDay: 14, targetPouches: 1, targetMg: 2 },
      { phase: 5, name: "Target Zero (0 mg/day)", startDay: 15, endDay: 999, targetPouches: 0, targetMg: 0 }
    ]
  },
  "30day_gentle": {
    planName: "Gentle 30-Day Taper",
    pouchStrengthMg: 2.0,
    phases: [
      { phase: 1, name: "Phase 1: 6x 2mg (12 mg/day)", startDay: 1, endDay: 5, targetPouches: 6, targetMg: 12 },
      { phase: 2, name: "Phase 2: 5x 2mg (10 mg/day)", startDay: 6, endDay: 10, targetPouches: 5, targetMg: 10 },
      { phase: 3, name: "Phase 3: 4x 2mg (8 mg/day)", startDay: 11, endDay: 15, targetPouches: 4, targetMg: 8 },
      { phase: 4, name: "Phase 4: 3x 2mg (6 mg/day)", startDay: 16, endDay: 20, targetPouches: 3, targetMg: 6 },
      { phase: 5, name: "Phase 5: 2x 2mg (4 mg/day)", startDay: 21, endDay: 25, targetPouches: 2, targetMg: 4 },
      { phase: 6, name: "Phase 6: 1x 2mg (2 mg/day)", startDay: 26, endDay: 30, targetPouches: 1, targetMg: 2 },
      { phase: 7, name: "Target Zero (0 mg/day)", startDay: 31, endDay: 999, targetPouches: 0, targetMg: 0 }
    ]
  }
};

// Date & Cycle helpers
function formatDateKey(d) {
  const date = new Date(d);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function calculateCycleDate(now, isSleepWake, lastEntry) {
  const dateObj = new Date(now);
  const calendarDateStr = formatDateKey(now);

  if (!lastEntry) return calendarDateStr;

  if (isSleepWake) {
    return calendarDateStr;
  }

  const prevDateObj = new Date(lastEntry.startTime);
  const gapMs = now - lastEntry.startTime;

  if (dateObj.getHours() < 4) {
    return lastEntry.cycleDate || formatDateKey(prevDateObj);
  }

  const crossedOvernight = (dateObj.getDate() !== prevDateObj.getDate() || prevDateObj.getHours() < 4) && gapMs >= (5 * 3600000);

  if (crossedOvernight) {
    return calendarDateStr;
  }

  return lastEntry.cycleDate || calendarDateStr;
}

function backfillCycleDates() {
  const sorted = state.entries.filter(e => !e.deleted).sort((a, b) => a.startTime - b.startTime);
  for (let i = 0; i < sorted.length; i++) {
    const curr = sorted[i];
    if (!curr.cycleDate) {
      const prev = i > 0 ? sorted[i - 1] : null;
      curr.cycleDate = calculateCycleDate(curr.startTime, curr.isSleepWake, prev);
    }
  }
}

function ensureDoseOption(dose) {
  if (!dose || dose === "N/A" || dose === "Note" || dose === "Custom") return;
  ["qlDose", "defDose"].forEach(selectId => {
    const select = document.getElementById(selectId);
    if (!select) return;
    const exists = Array.from(select.options).some(opt => opt.value === dose);
    if (!exists) {
      const opt = document.createElement("option");
      opt.value = dose;
      opt.textContent = dose;
      const customOpt = Array.from(select.options).find(o => o.value === "Custom");
      if (customOpt) {
        select.insertBefore(opt, customOpt);
      } else {
        select.appendChild(opt);
      }
    }
  });
}

// VAPE DOSE CONVERSION & AEROSOL INTEGRATION ENGINE
function calculateVapeDose(puffs, wattage, strengthMgMl, formulation) {
  const p = Math.max(1, parseInt(puffs, 10) || 5);
  const w = Math.max(1, parseFloat(wattage) || 10);
  const s = Math.max(0, parseFloat(strengthMgMl) || 20);
  const isSalt = (formulation === "salt");

  // 3s puff liquid aerosolization coefficient: 0.00018 mL per Watt-sec
  const liquidVolPerPuff = w * 3.0 * 0.00018;
  const totalLiquidConsumed = p * liquidVolPerPuff;
  const nominalMg = totalLiquidConsumed * s;
  const bioavailRatio = isSalt ? 0.75 : 0.55;
  const absorbedMg = nominalMg * bioavailRatio;

  return {
    puffs: p,
    wattage: w,
    strengthMgMl: s,
    formulation: isSalt ? "salt" : "freebase",
    liquidVolPerPuff,
    totalLiquidConsumed,
    nominalMg,
    bioavailRatio,
    absorbedMg
  };
}

function updateVapeCalcNote() {
  const noteEl = document.getElementById("vapeCalcNote");
  const puffDisp = document.getElementById("vapePuffDisplay");
  if (!noteEl || !puffDisp) return;

  const puffs = state.currentVapePuffs || state.settings.vapeDefaultPuffs || 5;
  puffDisp.textContent = puffs;

  let strengthVal = document.getElementById("vapeStrengthSelect") ? document.getElementById("vapeStrengthSelect").value : (state.settings.vapeStrength || 20);
  if (strengthVal === "Custom") {
    const customIn = document.getElementById("vapeCustomStrengthInput");
    if (customIn && customIn.value.trim()) {
      strengthVal = parseFloat(customIn.value) || state.settings.vapeStrength || 20;
    } else {
      strengthVal = state.settings.vapeStrength || 20;
    }
  } else {
    strengthVal = parseFloat(strengthVal) || 20;
  }

  const wattage = parseFloat(document.getElementById("vapeWattageInput")?.value) || state.settings.vapeWattage || 10;
  const formulation = document.getElementById("vapeFormulationSelect")?.value || state.settings.vapeFormulation || "salt";

  const calc = calculateVapeDose(puffs, wattage, strengthVal, formulation);
  const formLabel = calc.formulation === "salt" ? "Salt" : "Freebase";
  noteEl.textContent = `${calc.puffs} puff${calc.puffs > 1 ? 's' : ''} @ ${calc.strengthMgMl}mg/mL (${calc.wattage}W ${formLabel}) ≈ ${calc.absorbedMg.toFixed(2)} mg absorbed load`;
}

function loadState() {
  const saved = localStorage.getItem("nicotineTrackerV1");
  if (saved) {
    const parsed = JSON.parse(saved);
    state.settings = Object.assign(state.settings, parsed.settings || {});
    state.entries = parsed.entries || [];
    state.taperPlan = parsed.taperPlan || null;
    if (parsed.gistConfig) {
      state.gistConfig = Object.assign(state.gistConfig, parsed.gistConfig);
    }
  }

  if (!state.taperPlan) {
    state.taperPlan = Object.assign({
      enabled: true,
      startDate: "2026-12-09",
      presetKey: "21day_2mg"
    }, DEFAULT_TAPER_PRESETS["21day_2mg"]);
  }
  
  state.currentVapePuffs = state.settings.vapeDefaultPuffs || 5;

  const now = Date.now();
  const nicotineEntries = state.entries
    .filter(e => !e.deleted && !e.isNoteOnly && !e.type.includes("Ginger") && (e.type === "Vape" || (parseFloat(e.dose) || 0) > 0))
    .sort((a, b) => b.startTime - a.startTime);

  nicotineEntries.forEach((entry, idx) => {
    if (entry.activeTimer) {
      if (idx > 0 || (now - entry.startTime > 30 * 60000)) {
        entry.activeTimer = false;
        if (!entry.endTime) {
          entry.endTime = entry.plannedEndTime || (entry.startTime + 20 * 60000);
        }
      }
    }
  });

  backfillCycleDates();

  if (state.settings.defaultDose) {
    ensureDoseOption(state.settings.defaultDose);
  }
  state.entries.forEach(e => {
    if (!e.deleted && e.dose && e.dose !== "N/A" && e.dose !== "Note") {
      ensureDoseOption(e.dose);
    }
  });

  applySettingsToUI();
  renderTriggers();
  renderAll();
}

function saveState() {
  localStorage.setItem("nicotineTrackerV1", JSON.stringify(state));
}

function getPrivateGistToken() {
  return localStorage.getItem("nicotineTracker_gistToken") || "";
}

function setPrivateGistToken(tok) {
  if (tok) {
    localStorage.setItem("nicotineTracker_gistToken", tok.trim());
  } else {
    localStorage.removeItem("nicotineTracker_gistToken");
  }
}

function applySettingsToUI() {
  const defDose = state.settings.defaultDose || "2mg";
  ensureDoseOption(defDose);

  const qlDoseSelect = document.getElementById("qlDose");
  const defDoseSelect = document.getElementById("defDose");
  if (qlDoseSelect) qlDoseSelect.value = defDose;
  if (defDoseSelect) defDoseSelect.value = defDose;

  document.getElementById("qlType").value = state.settings.defaultType || "Pouch";
  document.getElementById("defType").value = state.settings.defaultType || "Pouch";
  document.getElementById("dailyLimitInput").value = state.settings.dailyLimit;
  document.getElementById("tinPriceInput").value = state.settings.tinPrice;
  document.getElementById("tinSizeInput").value = state.settings.tinSize;
  document.getElementById("sleepCutoffInput").value = state.settings.sleepCutoffHrs;
  document.getElementById("halfLifeInput").value = state.settings.halfLifeMin;
  document.getElementById("bioavailInput").value = state.settings.bioavailPct;

  // Vape Settings Inputs
  const wattageIn = document.getElementById("vapeWattageInput");
  const strengthSel = document.getElementById("vapeStrengthSelect");
  const formSel = document.getElementById("vapeFormulationSelect");
  const defaultPuffsIn = document.getElementById("vapeDefaultPuffsInput");

  if (wattageIn) wattageIn.value = state.settings.vapeWattage || 10;
  if (strengthSel) strengthSel.value = state.settings.vapeStrength || 20;
  if (formSel) formSel.value = state.settings.vapeFormulation || "salt";
  if (defaultPuffsIn) defaultPuffsIn.value = state.settings.vapeDefaultPuffs || 5;

  state.currentVapePuffs = state.settings.vapeDefaultPuffs || 5;

  if (state.taperPlan) {
    const toggle = document.getElementById("taperEnableToggle");
    const dateInput = document.getElementById("taperStartDateInput");
    const presetSelect = document.getElementById("taperPresetSelect");

    if (toggle) toggle.value = String(state.taperPlan.enabled !== false);
    if (dateInput) dateInput.value = state.taperPlan.startDate || "2026-12-09";
    if (presetSelect) presetSelect.value = state.taperPlan.presetKey || "21day_2mg";
  }

  // Populate Gist settings
  const gistIdInput = document.getElementById("gistIdInput");
  const gistTokenInput = document.getElementById("gistTokenInput");
  const gistPinInput = document.getElementById("gistPinInput");
  const autoPushToggle = document.getElementById("gistAutoPushToggle");

  if (gistIdInput) gistIdInput.value = state.gistConfig.gistId || "";
  if (gistTokenInput) gistTokenInput.value = getPrivateGistToken();
  if (gistPinInput) gistPinInput.value = state.gistConfig.pin || "";
  if (autoPushToggle) autoPushToggle.checked = !!state.gistConfig.autoPush;

  updateGistStatusBadge();
  updateVapeCalcNote();
}

function updateGistStatusBadge() {
  const badge = document.getElementById("gistStatusBadge");
  const statusEl = document.getElementById("gistSyncStatus");
  if (!badge) return;

  const hasId = !!(state.gistConfig.gistId);
  const hasTok = !!getPrivateGistToken();
  const hasPin = !!(state.gistConfig.pin);

  if (hasId && hasTok) {
    badge.className = "status-badge connected" + (hasPin ? " pin-set" : "");
    badge.textContent = hasPin ? "Connected (PIN Protected)" : "Connected";
  } else {
    badge.className = "status-badge";
    badge.textContent = "Disconnected";
  }

  if (statusEl && state.gistConfig.lastSyncTime) {
    const syncTimeStr = new Date(state.gistConfig.lastSyncTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    statusEl.textContent = `Last Gist Sync: Today at ${syncTimeStr}`;
  }
}

// 🔒 SECURITY PIN MODAL HELPER
function promptPinGuard(actionCallback) {
  const configuredPin = (state.gistConfig && state.gistConfig.pin) ? state.gistConfig.pin.trim() : "";
  
  if (!configuredPin) {
    actionCallback();
    return;
  }

  const modal = document.getElementById("pinModal");
  const pinInput = document.getElementById("modalPinInput");
  const errorEl = document.getElementById("modalPinError");
  const confirmBtn = document.getElementById("modalConfirmBtn");
  const cancelBtn = document.getElementById("modalCancelBtn");

  pinInput.value = "";
  errorEl.style.display = "none";
  modal.classList.remove("hidden");
  pinInput.focus();

  const closeModal = () => {
    modal.classList.add("hidden");
    confirmBtn.onclick = null;
    cancelBtn.onclick = null;
    pinInput.onkeyup = null;
  };

  cancelBtn.onclick = () => {
    closeModal();
    const statusEl = document.getElementById("gistSyncStatus");
    if (statusEl) statusEl.textContent = "Operation cancelled cleanly.";
  };

  const handleConfirm = () => {
    const typed = pinInput.value.trim();
    if (typed === configuredPin) {
      closeModal();
      actionCallback();
    } else {
      errorEl.style.display = "block";
      pinInput.value = "";
      pinInput.focus();
    }
  };

  confirmBtn.onclick = handleConfirm;
  pinInput.onkeyup = (e) => {
    if (e.key === "Enter") handleConfirm();
    if (e.key === "Escape") {
      closeModal();
      const statusEl = document.getElementById("gistSyncStatus");
      if (statusEl) statusEl.textContent = "Operation cancelled cleanly.";
    }
  };
}

// GIST PUSH & PULL IMPLEMENTATION WITH TOKEN SANITIZATION & LWW DELTA MERGING
async function executePushToGist() {
  const gistId = (state.gistConfig.gistId || "").trim();
  const token = getPrivateGistToken();

  if (!gistId || !token) {
    alert("Please enter both a valid Gist ID and GitHub Access Token in settings.");
    return;
  }

  const statusEl = document.getElementById("gistSyncStatus");
  if (statusEl) statusEl.textContent = "Pushing data to GitHub Gist...";

  const cleanState = JSON.parse(JSON.stringify(state));
  if (cleanState.settings) {
    delete cleanState.settings.gistToken;
    delete cleanState.settings.token;
  }
  delete cleanState.gistToken;
  delete cleanState.token;

  const payload = {
    description: "Nicotine & Pouch Tracker PWA Backup",
    files: {
      "nicotine-tracker-backup.json": {
        content: JSON.stringify(cleanState, null, 2)
      }
    }
  };

  try {
    const res = await fetch(`https://api.github.com/gists/${gistId}`, {
      method: "PATCH",
      headers: {
        "Authorization": `token ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      state.gistConfig.lastSyncTime = Date.now();
      saveState();
      updateGistStatusBadge();
      alert("Successfully pushed backup to GitHub Gist!");
    } else {
      const errText = await res.text();
      if (res.status === 401) {
        alert("Could not fetch Gist (401 Unauthorized). Check your Token and Gist ID.");
      } else {
        alert(`Gist push failed (${res.status}): ${errText}`);
      }
    }
  } catch (err) {
    alert(`Network error pushing to Gist: ${err.message}`);
  }
}

async function executePullFromGist() {
  const gistId = (state.gistConfig.gistId || "").trim();
  const token = getPrivateGistToken();

  if (!gistId || !token) {
    alert("Please enter both a valid Gist ID and GitHub Access Token in settings.");
    return;
  }

  const statusEl = document.getElementById("gistSyncStatus");
  if (statusEl) statusEl.textContent = "Pulling data from GitHub Gist...";

  try {
    const res = await fetch(`https://api.github.com/gists/${gistId}`, {
      method: "GET",
      headers: {
        "Authorization": `token ${token}`
      }
    });

    if (res.ok) {
      const gistData = await res.json();
      const backupFile = gistData.files && (gistData.files["nicotine-tracker-backup.json"] || gistData.files["nicetine-tracker-TEST.json"]);
      
      if (!backupFile || !backupFile.content) {
        alert("No backup JSON file found inside this Gist!");
        return;
      }

      const remoteState = JSON.parse(backupFile.content);
      const mergedCount = mergeGistData(remoteState);

      state.gistConfig.lastSyncTime = Date.now();
      saveState();
      renderAll();
      updateGistStatusBadge();

      alert(`Successfully pulled from Gist! Merged ${mergedCount} new/updated entries.`);
    } else {
      if (res.status === 401) {
        alert("Could not fetch Gist (401 Unauthorized). Check your Token and Gist ID.");
      } else {
        alert(`Gist pull failed (${res.status})`);
      }
    }
  } catch (err) {
    alert(`Network error pulling from Gist: ${err.message}`);
  }
}

function mergeGistData(remoteState) {
  let updatedCount = 0;
  if (!remoteState || !Array.isArray(remoteState.entries)) return 0;

  remoteState.entries.forEach(remoteEntry => {
    const ts = remoteEntry.startTime || remoteEntry.id || remoteEntry.timestamp;
    if (!ts) return;

    const existingIdx = state.entries.findIndex(e => (e.id === ts || e.startTime === ts));

    if (existingIdx === -1) {
      state.entries.push(remoteEntry);
      updatedCount++;
    } else {
      const localEntry = state.entries[existingIdx];
      const remoteUpdated = remoteEntry.updatedAt || remoteEntry.startTime || 0;
      const localUpdated = localEntry.updatedAt || localEntry.startTime || 0;

      if (remoteUpdated > localUpdated) {
        state.entries[existingIdx] = Object.assign({}, localEntry, remoteEntry);
        updatedCount++;
      }
    }
  });

  if (remoteState.settings) {
    state.settings = Object.assign({}, remoteState.settings, state.settings);
  }

  if (remoteState.taperPlan && !state.taperPlan) {
    state.taperPlan = remoteState.taperPlan;
  }

  backfillCycleDates();
  state.entries.sort((a, b) => b.startTime - a.startTime);
  return updatedCount;
}

// Gist UI Listeners
document.getElementById("saveGistConfigBtn").addEventListener("click", () => {
  const gistId = document.getElementById("gistIdInput").value.trim();
  const token = document.getElementById("gistTokenInput").value.trim();
  const pin = document.getElementById("gistPinInput").value.trim();
  const autoPush = document.getElementById("gistAutoPushToggle").checked;

  state.gistConfig.gistId = gistId;
  state.gistConfig.pin = pin;
  state.gistConfig.autoPush = autoPush;

  if (token) {
    setPrivateGistToken(token);
  }

  saveState();
  updateGistStatusBadge();
  alert("Gist configuration saved!");
});

document.getElementById("pushGistBtn").addEventListener("click", () => {
  promptPinGuard(executePushToGist);
});

document.getElementById("pullGistBtn").addEventListener("click", () => {
  promptPinGuard(executePullFromGist);
});

function renderTriggers() {
  const container = document.getElementById("triggerChips");
  if (!container) return;
  container.innerHTML = "";
  DEFAULT_TRIGGERS.forEach(trig => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip" + (state.selectedTrigger === trig ? " active" : "");
    btn.textContent = trig;
    btn.onclick = () => {
      state.selectedTrigger = (state.selectedTrigger === trig) ? "" : trig;
      if (state.selectedTrigger === "First of the Day") {
        const sleepCheck = document.getElementById("qlSleepWake");
        if (sleepCheck) sleepCheck.checked = true;
      }
      renderTriggers();
    };
    container.appendChild(btn);
  });
}

// Quick Log Listeners
document.getElementById("qlDose").addEventListener("change", (e) => {
  const customInput = document.getElementById("qlCustomDoseInput");
  if (e.target.value === "Custom") {
    customInput.classList.remove("hidden");
    customInput.focus();
  } else {
    customInput.classList.add("hidden");
  }
});

document.getElementById("defDose").addEventListener("change", (e) => {
  const customInput = document.getElementById("defCustomDoseInput");
  if (e.target.value === "Custom") {
    customInput.classList.remove("hidden");
    customInput.focus();
  } else {
    customInput.classList.add("hidden");
  }
});

document.getElementById("vapeStrengthSelect").addEventListener("change", (e) => {
  const customInput = document.getElementById("vapeCustomStrengthInput");
  if (e.target.value === "Custom") {
    customInput.classList.remove("hidden");
    customInput.focus();
  } else {
    customInput.classList.add("hidden");
  }
  updateVapeCalcNote();
});

if (document.getElementById("vapeCustomStrengthInput")) {
  document.getElementById("vapeCustomStrengthInput").addEventListener("input", updateVapeCalcNote);
}
if (document.getElementById("vapeWattageInput")) {
  document.getElementById("vapeWattageInput").addEventListener("input", updateVapeCalcNote);
}
if (document.getElementById("vapeFormulationSelect")) {
  document.getElementById("vapeFormulationSelect").addEventListener("change", updateVapeCalcNote);
}

document.getElementById("qlType").addEventListener("change", (e) => {
  const selectedType = e.target.value;
  const doseSelect = document.getElementById("qlDose");
  const customInput = document.getElementById("qlCustomDoseInput");
  const vapeContainer = document.getElementById("vapeLogContainer");
  const timerCheck = document.getElementById("qlUseTimer");
  const isGinger = selectedType.includes("Ginger");
  const isVape = (selectedType === "Vape");

  if (vapeContainer) {
    if (isVape) {
      vapeContainer.classList.remove("hidden");
      if (timerCheck) {
        timerCheck.checked = false;
        timerCheck.disabled = true;
      }
      updateVapeCalcNote();
    } else {
      vapeContainer.classList.add("hidden");
      if (timerCheck) timerCheck.disabled = false;
    }
  }

  if (isGinger) {
    doseSelect.value = "N/A";
    doseSelect.disabled = true;
    customInput.classList.add("hidden");
    if (selectedType === "Ginger Soda" && timerCheck) {
      timerCheck.checked = false;
    }
  } else if (!isVape) {
    doseSelect.disabled = false;
    if (doseSelect.value === "N/A") {
      doseSelect.value = state.settings.defaultDose;
    }
  }
});

const vapeMinusBtn = document.getElementById("vapePuffMinusBtn");
const vapePlusBtn = document.getElementById("vapePuffPlusBtn");

if (vapeMinusBtn) {
  vapeMinusBtn.addEventListener("click", () => {
    state.currentVapePuffs = Math.max(1, (state.currentVapePuffs || state.settings.vapeDefaultPuffs || 5) - 1);
    updateVapeCalcNote();
  });
}

if (vapePlusBtn) {
  vapePlusBtn.addEventListener("click", () => {
    state.currentVapePuffs = Math.min(100, (state.currentVapePuffs || state.settings.vapeDefaultPuffs || 5) + 1);
    updateVapeCalcNote();
  });
}

document.getElementById("qlNoteOnly").addEventListener("change", (e) => {
  const isNoteOnly = e.target.checked;
  document.getElementById("doseTypeRow").classList.toggle("disabled-area", isNoteOnly);
  document.getElementById("timerOptionRow").classList.toggle("disabled-area", isNoteOnly);
  document.getElementById("sleepWakeRow").classList.toggle("disabled-area", isNoteOnly);
});

document.getElementById("saveQuickLogBtn").addEventListener("click", () => {
  const now = Date.now();
  const isNoteOnly = document.getElementById("qlNoteOnly").checked;
  let isSleepWake = document.getElementById("qlSleepWake").checked && !isNoteOnly;
  const doseSelect = document.getElementById("qlDose");
  const type = isNoteOnly ? "Note Only" : document.getElementById("qlType").value;
  const isVape = (type === "Vape");

  let dose = "2mg";
  let vapeMeta = null;

  if (isNoteOnly) {
    dose = "Note";
  } else if (isVape) {
    const puffs = state.currentVapePuffs || state.settings.vapeDefaultPuffs || 5;
    const wattage = parseFloat(document.getElementById("vapeWattageInput")?.value) || state.settings.vapeWattage || 10;
    let strengthVal = document.getElementById("vapeStrengthSelect") ? document.getElementById("vapeStrengthSelect").value : 20;
    if (strengthVal === "Custom") {
      const customIn = document.getElementById("vapeCustomStrengthInput");
      strengthVal = (customIn && customIn.value.trim()) ? (parseFloat(customIn.value) || 20) : 20;
    } else {
      strengthVal = parseFloat(strengthVal) || 20;
    }
    const formulation = document.getElementById("vapeFormulationSelect")?.value || state.settings.vapeFormulation || "salt";
    
    vapeMeta = calculateVapeDose(puffs, wattage, strengthVal, formulation);
    dose = `${vapeMeta.puffs}p (${vapeMeta.nominalMg.toFixed(2)}mg)`;
  } else {
    dose = doseSelect.value;
    if (dose === "Custom") {
      const rawVal = document.getElementById("qlCustomDoseInput").value.trim();
      if (rawVal) {
        dose = rawVal.toLowerCase().endsWith("mg") ? rawVal : `${rawVal}mg`;
        ensureDoseOption(dose);
      } else {
        dose = state.settings.defaultDose || "2mg";
      }
    }
  }

  const note = document.getElementById("qlNote").value.trim();
  const isGinger = type.includes("Ginger");
  const isNicotine = !isNoteOnly && !isGinger && (isVape || parseFloat(dose) > 0 || (dose !== "N/A" && dose !== "Note"));

  const trigger = state.selectedTrigger || (isNoteOnly ? "Observation" : (isGinger ? "Craving Substitute" : "Routine"));
  if (trigger === "First of the Day") {
    isSleepWake = true;
  }

  const lastDoseEntry = state.entries.find(e => !e.deleted && !e.isNoteOnly);
  const cycleDate = calculateCycleDate(now, isSleepWake, lastDoseEntry);

  if (isNicotine) {
    state.entries.forEach(item => {
      if (!item.deleted && !item.isNoteOnly && !item.type.includes("Ginger") && item.activeTimer) {
        item.activeTimer = false;
        if (!item.endTime) {
          const capEnd = item.plannedEndTime || (item.startTime + 20 * 60000);
          item.endTime = Math.min(now, capEnd);
        }
      }
    });
  }

  const useTimer = isVape ? false : (document.getElementById("qlUseTimer").checked && !isNoteOnly);

  const newEntry = {
    id: now,
    startTime: now,
    endTime: isNoteOnly ? now : (isVape ? now : (useTimer ? null : now + (state.settings.pouchDurationMin * 60000))),
    plannedEndTime: (useTimer && !isVape) ? now + (state.settings.pouchDurationMin * 60000) : null,
    activeTimer: useTimer && !isVape,
    type: type,
    dose: dose,
    trigger: trigger,
    note: note,
    isNoteOnly: isNoteOnly,
    isSleepWake: isSleepWake,
    cycleDate: cycleDate,
    updatedAt: now,
    vapeMeta: vapeMeta
  };

  state.entries.unshift(newEntry);
  state.entries.sort((a, b) => b.startTime - a.startTime);

  document.getElementById("qlNote").value = "";
  document.getElementById("qlNoteOnly").checked = false;
  document.getElementById("qlSleepWake").checked = false;
  document.getElementById("qlCustomDoseInput").value = "";
  document.getElementById("qlCustomDoseInput").classList.add("hidden");
  doseSelect.disabled = false;
  if (doseSelect.value === "N/A" || doseSelect.value === "Custom") {
    doseSelect.value = state.settings.defaultDose;
  }
  document.getElementById("qlType").value = state.settings.defaultType;
  
  if (state.settings.defaultType === "Vape") {
    document.getElementById("vapeLogContainer").classList.remove("hidden");
    document.getElementById("qlUseTimer").disabled = true;
    document.getElementById("qlUseTimer").checked = false;
  } else {
    document.getElementById("vapeLogContainer").classList.add("hidden");
    document.getElementById("qlUseTimer").disabled = false;
    document.getElementById("qlUseTimer").checked = true;
  }

  document.getElementById("doseTypeRow").classList.remove("disabled-area");
  document.getElementById("timerOptionRow").classList.remove("disabled-area");
  document.getElementById("sleepWakeRow").classList.remove("disabled-area");
  state.selectedTrigger = "";

  saveState();
  renderTriggers();
  renderAll();

  if (state.gistConfig && state.gistConfig.autoPush) {
    executePushToGist().catch(() => {});
  }
});

document.getElementById("endPouchBtn").addEventListener("click", () => {
  const doseEntries = getNicotineEntries();
  const lastNicotine = doseEntries.length > 0 ? doseEntries[doseEntries.length - 1] : null;
  const active = (lastNicotine && lastNicotine.activeTimer) ? lastNicotine : null;
  if (active) {
    const maxEnd = active.plannedEndTime || (active.startTime + 25 * 60000);
    active.endTime = Math.min(Date.now(), maxEnd);
    active.activeTimer = false;
    active.updatedAt = Date.now();
    saveState();
    renderAll();
    if (state.gistConfig && state.gistConfig.autoPush) executePushToGist().catch(() => {});
  }
});

const taperToggle = document.getElementById("taperEnableToggle");
if (taperToggle) {
  taperToggle.addEventListener("change", (e) => {
    if (!state.taperPlan) state.taperPlan = {};
    state.taperPlan.enabled = (e.target.value === "true");
    saveState();
    renderAll();
  });
}

const taperPresetSelect = document.getElementById("taperPresetSelect");
if (taperPresetSelect) {
  taperPresetSelect.addEventListener("change", (e) => {
    const presetKey = e.target.value;
    if (DEFAULT_TAPER_PRESETS[presetKey]) {
      const startDate = (state.taperPlan && state.taperPlan.startDate) ? state.taperPlan.startDate : formatDateKey(new Date());
      state.taperPlan = Object.assign({
        enabled: true,
        startDate: startDate,
        presetKey: presetKey
      }, DEFAULT_TAPER_PRESETS[presetKey]);
      saveState();
      renderAll();
    }
  });
}

const taperDateInput = document.getElementById("taperStartDateInput");
if (taperDateInput) {
  taperDateInput.addEventListener("change", (e) => {
    if (!state.taperPlan) state.taperPlan = {};
    state.taperPlan.startDate = e.target.value;
    saveState();
    renderAll();
  });
}

const restartTaperBtn = document.getElementById("restartTaperTodayBtn");
if (restartTaperBtn) {
  restartTaperBtn.addEventListener("click", () => {
    const todayStr = formatDateKey(new Date());
    if (!state.taperPlan) {
      state.taperPlan = Object.assign({
        enabled: true,
        startDate: todayStr,
        presetKey: "21day_2mg"
      }, DEFAULT_TAPER_PRESETS["21day_2mg"]);
    } else {
      state.taperPlan.startDate = todayStr;
    }
    document.getElementById("taperStartDateInput").value = todayStr;
    saveState();
    renderAll();
    alert("Taper Plan restarted today (Day 1)!");
  });
}

document.getElementById("saveSettingsBtn").addEventListener("click", () => {
  let defDoseVal = document.getElementById("defDose").value;
  if (defDoseVal === "Custom") {
    const rawVal = document.getElementById("defCustomDoseInput").value.trim();
    if (rawVal) {
      defDoseVal = rawVal.toLowerCase().endsWith("mg") ? rawVal : `${rawVal}mg`;
      ensureDoseOption(defDoseVal);
    } else {
      defDoseVal = "2mg";
    }
  }
  state.settings.defaultDose = defDoseVal;
  state.settings.defaultType = document.getElementById("defType").value;
  state.settings.dailyLimit = parseInt(document.getElementById("dailyLimitInput").value, 10) || 15;
  state.settings.tinPrice = parseFloat(document.getElementById("tinPriceInput").value) || 6.95;
  state.settings.tinSize = parseInt(document.getElementById("tinSizeInput").value, 10) || 20;
  state.settings.sleepCutoffHrs = parseFloat(document.getElementById("sleepCutoffInput").value) || 6;
  state.settings.halfLifeMin = parseInt(document.getElementById("halfLifeInput").value, 10) || 120;
  state.settings.bioavailPct = parseInt(document.getElementById("bioavailInput").value, 10) || 55;

  // Vape settings
  state.settings.vapeWattage = parseFloat(document.getElementById("vapeWattageInput").value) || 10;
  let strengthVal = document.getElementById("vapeStrengthSelect").value;
  if (strengthVal === "Custom") {
    const customVal = document.getElementById("vapeCustomStrengthInput").value.trim();
    strengthVal = customVal ? (parseFloat(customVal) || 20) : 20;
  } else {
    strengthVal = parseFloat(strengthVal) || 20;
  }
  state.settings.vapeStrength = strengthVal;
  state.settings.vapeFormulation = document.getElementById("vapeFormulationSelect").value || "salt";
  state.settings.vapeDefaultPuffs = parseInt(document.getElementById("vapeDefaultPuffsInput").value, 10) || 5;

  if (state.taperPlan) {
    state.taperPlan.enabled = (document.getElementById("taperEnableToggle").value === "true");
    state.taperPlan.startDate = document.getElementById("taperStartDateInput").value || formatDateKey(new Date());
  }

  saveState();
  applySettingsToUI();
  renderAll();
  alert("Defaults, Vape hardware & PK settings saved!");
});

document.getElementById("importJsonInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const data = JSON.parse(event.target.result);
      let importedCount = 0;
      if (Array.isArray(data.entries)) {
        data.entries.forEach(item => {
          const ts = item.startTime || item.timestamp;
          if (ts && !state.entries.some(existing => existing.startTime === ts)) {
            if (item.startTime !== undefined) {
              state.entries.push(item);
            } else {
              state.entries.push({
                id: ts,
                startTime: ts,
                endTime: ts + (20 * 60000),
                plannedEndTime: null,
                activeTimer: false,
                type: item.isResisted ? "Note Only" : "Pouch",
                dose: item.isResisted ? "Resisted" : "3mg",
                trigger: item.trigger || "Routine",
                note: item.isResisted ? "Resisted craving (Imported)" : "Imported log",
                isNoteOnly: !!item.isResisted,
                isSleepWake: false,
                updatedAt: Date.now()
              });
            }
            if (item.dose) ensureDoseOption(item.dose);
            importedCount++;
          }
        });
        backfillCycleDates();
        state.entries.sort((a, b) => b.startTime - a.startTime);
        saveState();
        renderAll();
        alert(`Imported ${importedCount} entries!`);
      }
    } catch (err) {
      alert("Could not parse JSON file.");
    }
  };
  reader.readAsText(file);
});

document.getElementById("exportCsvBtn").addEventListener("click", () => {
  const gapMap = computeStartToStartGaps();
  const headers = ["StartTime", "CycleDate", "EndTime", "DwellMinutes", "StartToStartGapMinutes", "SleepWakeExcluded", "Type", "Dose", "Trigger", "Note"];
  const rows = state.entries.filter(e => !e.deleted).map(e => {
    const dwell = e.isNoteOnly ? "" : (e.type === "Vape" ? "Session" : (e.endTime ? Math.round((e.endTime - e.startTime) / 60000) : "Active"));
    const gap = gapMap.has(e.id) ? Math.round(gapMap.get(e.id) / 60000) : "";
    return [
      new Date(e.startTime).toISOString(),
      e.cycleDate || formatDateKey(e.startTime),
      e.endTime ? new Date(e.endTime).toISOString() : "Active",
      dwell,
      gap,
      e.isSleepWake ? "Yes" : "No",
      e.type,
      e.dose,
      `"${e.trigger}"`,
      `"${(e.note || "").replace(/"/g, '""')}"`
    ];
  });
  const csv = [headers.join(","), ...rows.map(r => r.join("\n"))].join("\n");
  downloadFile(csv, "tracker-logs.csv", "text/csv");
});

document.getElementById("exportJsonBtn").addEventListener("click", () => {
  const cleanExport = JSON.parse(JSON.stringify(state));
  if (cleanExport.settings) {
    delete cleanExport.settings.gistToken;
    delete cleanExport.settings.token;
  }
  delete cleanExport.gistToken;
  delete cleanExport.token;
  downloadFile(JSON.stringify(cleanExport, null, 2), "tracker-backup.json", "application/json");
});

function downloadFile(content, filename, type) {
  const blob = new Blob([content], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}

window.deleteEntry = function(id) {
  if (confirm("Delete this log entry?")) {
    const entry = state.entries.find(e => e.id === id);
    if (entry) {
      entry.deleted = true;
      entry.updatedAt = Date.now();
    } else {
      state.entries = state.entries.filter(e => e.id !== id);
    }
    saveState();
    renderAll();
    if (state.gistConfig && state.gistConfig.autoPush) executePushToGist().catch(() => {});
  }
};

window.toggleSleepWake = function(id) {
  const entry = state.entries.find(e => e.id === id);
  if (!entry || entry.isNoteOnly) return;
  entry.isSleepWake = !entry.isSleepWake;
  entry.updatedAt = Date.now();
  saveState();
  renderAll();
  if (state.gistConfig && state.gistConfig.autoPush) executePushToGist().catch(() => {});
};

window.editEntryNote = function(id) {
  const entry = state.entries.find(e => e.id === id);
  if (!entry) return;
  const newDose = prompt("Edit Dose / Puffs:", entry.dose);
  if (newDose !== null) {
    entry.dose = newDose;
    ensureDoseOption(newDose);
  }
  const newNote = prompt("Edit Note:", entry.note || "");
  if (newNote !== null) entry.note = newNote;
  entry.updatedAt = Date.now();
  saveState();
  renderAll();
  if (state.gistConfig && state.gistConfig.autoPush) executePushToGist().catch(() => {});
};

document.getElementById("clearAllBtn").addEventListener("click", () => {
  if (confirm("Erase all saved logs on this browser?")) {
    state.entries = [];
    saveState();
    renderAll();
  }
});

document.getElementById("toggleModeBtn").addEventListener("click", (e) => {
  const dash = document.getElementById("fullDashboard");
  const hidden = dash.classList.toggle("hidden");
  e.target.textContent = hidden ? "Show Full Dashboard" : "Switch to Quick-Log";
});

function getNicotineEntries() {
  return [...state.entries]
    .filter(e => !e.deleted && !e.isNoteOnly && !e.type.includes("Ginger") && (e.type === "Vape" || (parseFloat(e.dose) || 0) > 0))
    .sort((a, b) => a.startTime - b.startTime);
}

function computeStartToStartGaps() {
  const doseEntries = getNicotineEntries();
  const gapMap = new Map();
  for (let i = 1; i < doseEntries.length; i++) {
    gapMap.set(doseEntries[i].id, doseEntries[i].startTime - doseEntries[i - 1].startTime);
  }
  return gapMap;
}

function getAverageDaytimeGapMs() {
  const cutoffMs = (state.settings.sleepCutoffHrs || 6) * 3600000;
  const doseEntries = getNicotineEntries();

  const validGaps = [];
  for (let i = 1; i < doseEntries.length; i++) {
    if (doseEntries[i].isSleepWake) continue;
    const gap = doseEntries[i].startTime - doseEntries[i - 1].startTime;
    if (gap > 0 && gap <= cutoffMs) {
      validGaps.push(gap);
    }
  }
  if (validGaps.length === 0) return null;
  const recent = validGaps.slice(-30);
  return recent.reduce((a, b) => a + b, 0) / recent.length;
}

function computeGingerGapAnalytics() {
  const cutoffMs = (state.settings.sleepCutoffHrs || 6) * 3600000;
  const nicotineEntries = getNicotineEntries();

  const assistedGaps = [];
  const unassistedGaps = [];

  for (let i = 1; i < nicotineEntries.length; i++) {
    const prevDose = nicotineEntries[i - 1];
    const currDose = nicotineEntries[i];

    if (currDose.isSleepWake) continue;
    const gapMs = currDose.startTime - prevDose.startTime;
    if (gapMs <= 0 || gapMs > cutoffMs) continue;

    const gingerLogsInGap = state.entries.filter(e =>
      !e.deleted &&
      e.type.includes("Ginger") &&
      e.startTime > prevDose.startTime &&
      e.startTime < currDose.startTime
    ).length;

    if (gingerLogsInGap > 0) {
      assistedGaps.push(gapMs);
    } else {
      unassistedGaps.push(gapMs);
    }
  }

  const avgAssisted = assistedGaps.length > 0 ? assistedGaps.reduce((a, b) => a + b, 0) / assistedGaps.length : null;
  const avgUnassisted = unassistedGaps.length > 0 ? unassistedGaps.reduce((a, b) => a + b, 0) / unassistedGaps.length : null;

  return { avgAssisted, avgUnassisted, assistedCount: assistedGaps.length, unassistedCount: unassistedGaps.length };
}

function formatDuration(ms, includeSeconds = false) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (includeSeconds) {
    return hrs > 0 ? `${hrs}h ${mins}m ${secs.toString().padStart(2, "0")}s` : `${mins}m ${secs.toString().padStart(2, "0")}s`;
  }
  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
}

function calculateNicotineLoadAt(t, doseEntries) {
  const halfLifeMs = (state.settings.halfLifeMin || 120) * 60000;
  const bioavail = (state.settings.bioavailPct || 55) / 100;
  const k = Math.LN2 / halfLifeMs;
  let totalLoad = 0;

  for (const e of doseEntries) {
    if (e.startTime > t) continue;
    if (e.deleted) continue;

    let absorbedMg = 0;
    let dwellMs = 60000;

    if (e.type === "Vape" && e.vapeMeta) {
      absorbedMg = e.vapeMeta.absorbedMg || 0;
      dwellMs = 60000; // 1-minute absorption window
    } else {
      const nominalMg = parseFloat(e.dose) || 0;
      if (nominalMg <= 0) continue;
      const rawEnd = e.activeTimer ? Math.max(t, e.startTime) : (e.endTime || (e.startTime + 20 * 60000));
      dwellMs = Math.max(60000, Math.min(rawEnd - e.startTime, 25 * 60000));
      const extractionRatio = Math.min(1.0, dwellMs / (20 * 60000));
      absorbedMg = nominalMg * bioavail * extractionRatio;
    }

    if (absorbedMg <= 0) continue;

    const steps = 12;
    const dt = dwellMs / steps;
    const stepDose = absorbedMg / steps;
    for (let s = 0; s < steps; s++) {
      const releaseTime = e.startTime + (s + 0.5) * dt;
      if (releaseTime <= t) {
        totalLoad += stepDose * Math.exp(-k * (t - releaseTime));
      }
    }
  }
  return totalLoad;
}

function renderPKChart(now) {
  const canvas = document.getElementById("pkChart");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const doseEntries = getNicotineEntries();
  const startWindow = now - 24 * 3600000;
  const endWindow = now + 6 * 3600000;
  const spanMs = endWindow - startWindow;
  const samples = 150;

  const points = [];
  let maxLoad = 3.0;
  const daytimeLoads = [];

  for (let i = 0; i <= samples; i++) {
    const t = startWindow + (i / samples) * spanMs;
    const load = calculateNicotineLoadAt(t, doseEntries);
    points.push({ t, load });
    if (load > maxLoad) maxLoad = load * 1.15;
    const hr = new Date(t).getHours();
    if (t <= now && hr >= 8 && hr <= 21 && load > 0.2) {
      daytimeLoads.push(load);
    }
  }

  let bandLow = 0, bandHigh = 0;
  if (daytimeLoads.length >= 6) {
    daytimeLoads.sort((a, b) => a - b);
    bandLow = daytimeLoads[Math.floor(daytimeLoads.length * 0.25)];
    bandHigh = daytimeLoads[Math.floor(daytimeLoads.length * 0.75)];
    document.getElementById("pkBandSubtext").textContent = `Daytime zone: ${bandLow.toFixed(1)}–${bandHigh.toFixed(1)} mg`;
  } else {
    document.getElementById("pkBandSubtext").textContent = "Therapeutic band: logging...";
  }

  const padL = 42, padR = 16, padT = 16, padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const xForT = (t) => padL + ((t - startWindow) / spanMs) * plotW;
  const yForL = (l) => padT + plotH - (l / maxLoad) * plotH;

  if (bandHigh > bandLow) {
    ctx.fillStyle = "rgba(46, 160, 67, 0.14)";
    const yTop = yForL(bandHigh);
    const yBot = yForL(bandLow);
    ctx.fillRect(padL, yTop, plotW, yBot - yTop);
    ctx.strokeStyle = "rgba(46, 160, 67, 0.45)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(padL, yTop); ctx.lineTo(padL + plotW, yTop);
    ctx.moveTo(padL, yBot); ctx.lineTo(padL + plotW, yBot);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.strokeStyle = "#2e343d";
  ctx.fillStyle = "#8b949e";
  ctx.font = "11px sans-serif";
  for (let g = 0; g <= 3; g++) {
    const val = (maxLoad * g) / 3;
    const y = yForL(val);
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + plotW, y); ctx.stroke();
    ctx.fillText(val.toFixed(1) + "m", 4, y + 4);
  }

  for (let hOffset = -24; hOffset <= 6; hOffset += 6) {
    const tTick = now + hOffset * 3600000;
    const x = xForT(tTick);
    const lbl = hOffset === 0 ? "NOW" : (hOffset > 0 ? `+${hOffset}h` : `${hOffset}h`);
    ctx.fillText(lbl, x - 12, H - 6);
  }

  ctx.strokeStyle = "#58a6ff";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  points.forEach((p, idx) => {
    const x = xForT(p.t);
    const y = yForL(p.load);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  const nowX = xForT(now);
  ctx.strokeStyle = "#f0883e";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([3, 3]);
  ctx.beginPath(); ctx.moveTo(nowX, padT); ctx.lineTo(nowX, padT + plotH); ctx.stroke();
  ctx.setLineDash([]);

  const currentLoad = calculateNicotineLoadAt(now, doseEntries);
  document.getElementById("pkLoadDisplay").textContent = `${currentLoad.toFixed(2)} mg`;
}

function updateTimers() {
  const now = Date.now();
  document.getElementById("currentClock").textContent = new Date(now).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const doseEntries = getNicotineEntries();
  const lastDose = doseEntries[doseEntries.length - 1];
  const pacingCard = document.getElementById("pacingCard");
  const elapsedEl = document.getElementById("pacingElapsedDisplay");
  const benchEl = document.getElementById("pacingBenchmarkDisplay");
  const badgeEl = document.getElementById("pacingBadge");
  const avgGapMs = getAverageDaytimeGapMs();

  if (lastDose) {
    const elapsedMs = now - lastDose.startTime;
    elapsedEl.textContent = formatDuration(elapsedMs, true);

    if (avgGapMs) {
      const diffMs = avgGapMs - elapsedMs;
      if (diffMs > 0) {
        pacingCard.classList.remove("beat-avg");
        badgeEl.textContent = "PACING";
        benchEl.textContent = `Target / Avg: ${formatDuration(avgGapMs)} — ${formatDuration(diffMs)} to beat your average`;
      } else {
        pacingCard.classList.add("beat-avg");
        badgeEl.textContent = "AVERAGE BEATEN!";
        benchEl.textContent = `Target / Avg: ${formatDuration(avgGapMs)} — +${formatDuration(Math.abs(diffMs))} past your average!`;
      }
    } else {
      pacingCard.classList.remove("beat-avg");
      badgeEl.textContent = "BUILDING BASELINE";
      benchEl.textContent = "Log at least 2 daytime doses to calculate rolling average gap";
    }
  } else {
    elapsedEl.textContent = "--:--";
    benchEl.textContent = "No nicotine doses logged yet";
  }

  const lastNicotine = doseEntries.length > 0 ? doseEntries[doseEntries.length - 1] : null;
  const active = (lastNicotine && lastNicotine.activeTimer) ? lastNicotine : null;
  const timerEl = document.getElementById("activeTimerDisplay");
  const endBtn = document.getElementById("endPouchBtn");

  if (active) {
    endBtn.classList.remove("hidden");
    const dwellMs = now - active.startTime;
    const remainingMs = active.plannedEndTime - now;
    if (remainingMs > 0) {
      timerEl.textContent = `${formatDuration(dwellMs, true)} in (${formatDuration(remainingMs)} to 20m target)`;
    } else {
      const overMins = Math.floor(Math.abs(remainingMs) / 60000);
      timerEl.textContent = `20m Target Reached (+${overMins}m over — remove before 25m)`;
    }
  } else {
    endBtn.classList.add("hidden");
    timerEl.textContent = "No Active Pouch";
  }
}

function evaluateTaperStatus(now = Date.now()) {
  if (!state.taperPlan || state.taperPlan.enabled === false) return null;

  const startDateStr = state.taperPlan.startDate || "2026-12-09";
  const start = new Date(startDateStr + "T00:00:00");
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  const diffTime = today.getTime() - start.getTime();
  let dayNumber = Math.floor(diffTime / (1000 * 3600 * 24)) + 1;
  if (dayNumber < 1) dayNumber = 1;

  const phases = state.taperPlan.phases || [];
  let activePhase = phases.find(p => dayNumber >= p.startDay && dayNumber <= p.endDay);
  if (!activePhase && phases.length > 0) {
    activePhase = phases[phases.length - 1];
  }

  const activeCycleDate = state.entries.length > 0 ? (state.entries[0].cycleDate || formatDateKey(now)) : formatDateKey(now);
  const todayNicotine = state.entries.filter(e =>
    !e.deleted &&
    !e.isNoteOnly &&
    !e.type.includes("Ginger") &&
    (e.type === "Vape" || (parseFloat(e.dose) || 0) > 0) &&
    (e.cycleDate === activeCycleDate || new Date(e.startTime).toDateString() === new Date(now).toDateString())
  );

  const usedPouches = todayNicotine.length;
  const targetPouches = activePhase ? activePhase.targetPouches : 0;
  const targetMg = activePhase ? activePhase.targetMg : 0;
  const strength = state.taperPlan.pouchStrengthMg || 2.0;
  const usedMg = usedPouches * strength;

  let badgeText = "ON TRACK";
  let badgeClass = "on-track";
  let statusMessage = "";

  if (targetPouches === 0) {
    if (usedPouches === 0) {
      badgeText = "NICOTINE FREE!";
      badgeClass = "nicotine-free";
      statusMessage = "Target Zero Achieved! Keep going strong!";
    } else {
      badgeText = "LIMIT EXCEEDED";
      badgeClass = "limit-exceeded";
      statusMessage = `Target Zero Active (${usedPouches} dose logged today)`;
    }
  } else if (usedPouches < targetPouches) {
    badgeText = "ON TRACK";
    badgeClass = "on-track";
    const rem = targetPouches - usedPouches;
    statusMessage = `${rem} dose${rem > 1 ? 's' : ''} remaining under today's phase quota`;
  } else if (usedPouches === targetPouches) {
    badgeText = "QUOTA REACHED";
    badgeClass = "quota-reached";
    statusMessage = "Daily phase quota reached! Use 0 mg ginger for remaining cravings.";
  } else {
    badgeText = "LIMIT EXCEEDED";
    badgeClass = "limit-exceeded";
    const over = usedPouches - targetPouches;
    const overMg = over * strength;
    statusMessage = `+${over} dose over phase target (+${overMg.toFixed(1)} mg over target)`;
  }

  const totalDays = phases.length > 0 ? (phases[phases.length - 2]?.endDay || 21) : 21;
  const targetZeroDate = new Date(start);
  targetZeroDate.setDate(targetZeroDate.getDate() + totalDays);
  const targetZeroStr = targetZeroDate.toLocaleDateString([], { month: "short", day: "numeric" });

  return {
    dayNumber,
    activePhase,
    usedPouches,
    targetPouches,
    usedMg,
    targetMg,
    badgeText,
    badgeClass,
    statusMessage,
    targetZeroStr,
    totalDays
  };
}

function renderTaperCard(now = Date.now()) {
  const taperCard = document.getElementById("taperCard");
  const badgeEl = document.getElementById("taperBadge");
  const mainEl = document.getElementById("taperMainDisplay");
  const subEl = document.getElementById("taperSubtext");
  const fillEl = document.getElementById("taperProgressFill");

  if (!taperCard) return;

  if (!state.taperPlan || state.taperPlan.enabled === false) {
    taperCard.classList.add("hidden");
    return;
  }
  taperCard.classList.remove("hidden");

  const res = evaluateTaperStatus(now);
  if (!res) return;

  taperCard.className = `card taper-card ${res.badgeClass}`;
  badgeEl.className = `taper-badge ${res.badgeClass}`;
  badgeEl.textContent = res.badgeText;

  const phaseName = res.activePhase ? res.activePhase.name : "Active Phase";
  mainEl.textContent = `${res.usedPouches} / ${res.targetPouches} Doses (Day ${res.dayNumber} of ${res.totalDays})`;
  subEl.textContent = `${phaseName} • ${res.statusMessage} • Target Zero: ${res.targetZeroStr}`;

  const pct = res.targetPouches > 0 ? Math.min(100, Math.round((res.usedPouches / res.targetPouches) * 100)) : (res.usedPouches > 0 ? 100 : 0);
  fillEl.style.width = `${pct}%`;
  fillEl.className = `taper-progress-fill ${res.badgeClass}`;
}

function renderAll() {
  const now = Date.now();
  const activeCycleDate = state.entries.filter(e => !e.deleted).length > 0 ? (state.entries.filter(e => !e.deleted)[0].cycleDate || formatDateKey(now)) : formatDateKey(now);
  
  const todayLogs = state.entries.filter(e =>
    !e.deleted &&
    !e.isNoteOnly &&
    !e.type.includes("Ginger") &&
    (e.cycleDate === activeCycleDate || new Date(e.startTime).toDateString() === new Date(now).toDateString())
  );
  
  const totalMg = todayLogs.reduce((sum, e) => {
    if (e.type === "Vape" && e.vapeMeta) return sum + (e.vapeMeta.nominalMg || 0);
    return sum + (parseFloat(e.dose) || 0);
  }, 0);

  const unitCost = state.settings.tinPrice / state.settings.tinSize;
  const totalCost = todayLogs.filter(e => e.type !== "Vape").length * unitCost;

  const taperRes = evaluateTaperStatus(now);
  const targetCap = (taperRes && taperRes.targetPouches !== undefined) ? taperRes.targetPouches : state.settings.dailyLimit;

  document.getElementById("todayCountDisplay").textContent = `${todayLogs.length} / ${targetCap}`;
  document.getElementById("todayMgDisplay").textContent = `${totalMg.toFixed(1)} mg total | $${totalCost.toFixed(2)}`;
  document.getElementById("totalEntriesCount").textContent = state.entries.filter(e => !e.deleted).length;

  renderTaperCard(now);

  const todayGinger = state.entries.filter(e => !e.deleted && e.type.includes("Ginger") && (e.cycleDate === activeCycleDate || new Date(e.startTime).toDateString() === new Date(now).toDateString()));
  const candyCount = todayGinger.filter(e => e.type.includes("Candy")).length;
  const sodaCount = todayGinger.filter(e => e.type.includes("Soda")).length;

  document.getElementById("gingerTodayCountDisplay").textContent = `${todayGinger.length} logs`;
  document.getElementById("gingerBreakdownDisplay").textContent = `${candyCount} Candy | ${sodaCount} Soda`;

  const gapAnalytics = computeGingerGapAnalytics();
  const assistedStr = gapAnalytics.avgAssisted ? formatDuration(gapAnalytics.avgAssisted) : "--";
  const unassistedStr = gapAnalytics.avgUnassisted ? formatDuration(gapAnalytics.avgUnassisted) : "--";

  document.getElementById("gapAssistedDisplay").textContent = `${assistedStr} (Assisted) vs ${unassistedStr} (Unassisted)`;

  if (gapAnalytics.avgAssisted && gapAnalytics.avgUnassisted) {
    const diffMin = Math.round((gapAnalytics.avgAssisted - gapAnalytics.avgUnassisted) / 60000);
    const pct = Math.round((diffMin / (gapAnalytics.avgUnassisted / 60000)) * 100);
    const sign = diffMin >= 0 ? "+" : "";
    document.getElementById("gapExtensionDisplay").textContent = `Net extension: ${sign}${diffMin}m (${sign}${pct}%)`;
  } else {
    document.getElementById("gapExtensionDisplay").textContent = "Log 0 mg ginger during gaps to compare";
  }

  const gapMap = computeStartToStartGaps();
  const tbody = document.getElementById("logTableBody");
  tbody.innerHTML = "";

  state.entries.filter(e => !e.deleted).slice(0, 60).forEach(entry => {
    const tr = document.createElement("tr");
    if (entry.isNoteOnly) tr.className = "note-row";

    const timeStr = new Date(entry.startTime).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
    let durStr = "-";
    let gapStr = "-";

    if (!entry.isNoteOnly && !entry.type.includes("Ginger")) {
      if (entry.type === "Vape") {
        durStr = "Session";
      } else {
        durStr = entry.activeTimer ? "Active..." : `${Math.round((entry.endTime - entry.startTime) / 60000)}m`;
      }
      if (gapMap.has(entry.id)) {
        gapStr = formatDuration(gapMap.get(entry.id));
        if (entry.isSleepWake) gapStr += `<span class="sleep-tag">Sleep</span>`;
      }
    } else if (entry.type.includes("Ginger")) {
      durStr = "0mg Craving";
    }

    tr.innerHTML = `
      <td>${timeStr}</td>
      <td><strong>${entry.dose}</strong> ${entry.type}</td>
      <td>${entry.trigger}</td>
      <td>${durStr}</td>
      <td>${gapStr}</td>
      <td>${entry.note || ""}</td>
      <td>
        ${(!entry.isNoteOnly && !entry.type.includes("Ginger") && entry.type !== "Vape") ? `<button class="secondary-btn ${entry.isSleepWake ? "sleep-active" : ""}" title="Toggle Sleep/Wake Gap Exclusion" onclick="toggleSleepWake(${entry.id})">&#128164;</button>` : ""}
        <button class="secondary-btn" onclick="editEntryNote(${entry.id})">Edit</button>
        <button class="danger-btn" onclick="deleteEntry(${entry.id})">X</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  updateTimers();
  renderPKChart(now);
}

if (new URLSearchParams(window.location.search).get("mode") === "quick") {
  document.getElementById("fullDashboard").classList.add("hidden");
  document.getElementById("toggleModeBtn").textContent = "Show Full Dashboard";
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}

setInterval(updateTimers, 1000);
setInterval(() => renderPKChart(Date.now()), 60000);
loadState();
