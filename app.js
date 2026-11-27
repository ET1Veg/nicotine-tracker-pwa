const DEFAULT_TRIGGERS = [
  "First of the Day","Food/Coffee", "Driving",
  "Work Break/ Job done", "Social", "Stress", "Hard Craving",
  "End of Workday", "Evening at Home", "Watching TV", "Last for the Day", "Routine"
];

let state = {
  settings: {
    defaultDose: "3mg",
    defaultType: "Pouch",
    dailyLimit: 15,
    tinPrice: 6.95,
    tinSize: 20,
    pouchDurationMin: 20,
    sleepCutoffHrs: 6,
    halfLifeMin: 120,
    bioavailPct: 55
  },
  selectedTrigger: "",
  entries: []
};

function loadState() {
  const saved = localStorage.getItem("nicotineTrackerV1");
  if (saved) {
    const parsed = JSON.parse(saved);
    state.settings = Object.assign(state.settings, parsed.settings || {});
    state.entries = parsed.entries || [];
  }
  applySettingsToUI();
  renderTriggers();
  renderAll();
}

function saveState() {
  localStorage.setItem("nicotineTrackerV1", JSON.stringify(state));
}

function applySettingsToUI() {
  document.getElementById("qlDose").value = state.settings.defaultDose;
  document.getElementById("qlType").value = state.settings.defaultType;
  document.getElementById("defDose").value = state.settings.defaultDose;
  document.getElementById("defType").value = state.settings.defaultType;
  document.getElementById("dailyLimitInput").value = state.settings.dailyLimit;
  document.getElementById("tinPriceInput").value = state.settings.tinPrice;
  document.getElementById("tinSizeInput").value = state.settings.tinSize;
  document.getElementById("sleepCutoffInput").value = state.settings.sleepCutoffHrs;
  document.getElementById("halfLifeInput").value = state.settings.halfLifeMin;
  document.getElementById("bioavailInput").value = state.settings.bioavailPct;
}

function renderTriggers() {
  const container = document.getElementById("triggerChips");
  container.innerHTML = "";
  DEFAULT_TRIGGERS.forEach(trig => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip" + (state.selectedTrigger === trig ? " active" : "");
    btn.textContent = trig;
    btn.onclick = () => {
      state.selectedTrigger = (state.selectedTrigger === trig) ? "" : trig;
      renderTriggers();
    };
    container.appendChild(btn);
  });
}

document.getElementById("qlNoteOnly").addEventListener("change", (e) => {
  const isNoteOnly = e.target.checked;
  document.getElementById("doseTypeRow").classList.toggle("disabled-area", isNoteOnly);
  document.getElementById("timerOptionRow").classList.toggle("disabled-area", isNoteOnly);
  document.getElementById("sleepWakeRow").classList.toggle("disabled-area", isNoteOnly);
});

// Log New Entry (Note Only strictly isolated from timers)
document.getElementById("saveQuickLogBtn").addEventListener("click", () => {
  const now = Date.now();
  const isNoteOnly = document.getElementById("qlNoteOnly").checked;
  const useTimer = document.getElementById("qlUseTimer").checked && !isNoteOnly;
  const isSleepWake = document.getElementById("qlSleepWake").checked && !isNoteOnly;
  const dose = isNoteOnly ? "Note" : document.getElementById("qlDose").value;
  const type = isNoteOnly ? "Note Only" : document.getElementById("qlType").value;
  const note = document.getElementById("qlNote").value.trim();

  // Only close prior active pouch timer if this is an actual nicotine dose
  if (!isNoteOnly) {
    state.entries.forEach(item => {
      if (!item.isNoteOnly && item.activeTimer && !item.endTime) {
        item.endTime = now;
        item.activeTimer = false;
      }
    });
  }

  const newEntry = {
    id: now,
    startTime: now,
    endTime: isNoteOnly ? now : (useTimer ? null : now + (state.settings.pouchDurationMin * 60000)),
    plannedEndTime: useTimer ? now + (state.settings.pouchDurationMin * 60000) : null,
    activeTimer: useTimer,
    type: type,
    dose: dose,
    trigger: state.selectedTrigger || (isNoteOnly ? "Observation" : "Routine"),
    note: note,
    isNoteOnly: isNoteOnly,
    isSleepWake: isSleepWake
  };

  state.entries.unshift(newEntry);
  state.entries.sort((a, b) => b.startTime - a.startTime);

  // Reset form
  document.getElementById("qlNote").value = "";
  document.getElementById("qlNoteOnly").checked = false;
  document.getElementById("qlSleepWake").checked = false;
  document.getElementById("doseTypeRow").classList.remove("disabled-area");
  document.getElementById("timerOptionRow").classList.remove("disabled-area");
  document.getElementById("sleepWakeRow").classList.remove("disabled-area");
  state.selectedTrigger = "";

  saveState();
  renderTriggers();
  renderAll();
});

document.getElementById("endPouchBtn").addEventListener("click", () => {
  const active = state.entries.find(e => !e.isNoteOnly && e.activeTimer);
  if (active) {
    active.endTime = Date.now();
    active.activeTimer = false;
    saveState();
    renderAll();
  }
});

document.getElementById("saveSettingsBtn").addEventListener("click", () => {
  state.settings.defaultDose = document.getElementById("defDose").value;
  state.settings.defaultType = document.getElementById("defType").value;
  state.settings.dailyLimit = parseInt(document.getElementById("dailyLimitInput").value, 10) || 15;
  state.settings.tinPrice = parseFloat(document.getElementById("tinPriceInput").value) || 6.95;
  state.settings.tinSize = parseInt(document.getElementById("tinSizeInput").value, 10) || 20;
  state.settings.sleepCutoffHrs = parseFloat(document.getElementById("sleepCutoffInput").value) || 6;
  state.settings.halfLifeMin = parseInt(document.getElementById("halfLifeInput").value, 10) || 120;
  state.settings.bioavailPct = parseInt(document.getElementById("bioavailInput").value, 10) || 55;
  saveState();
  applySettingsToUI();
  renderAll();
  alert("Defaults & PK settings saved!");
});

// Import Old App JSON or v0.x Backup JSON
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
                isSleepWake: false
              });
            }
            importedCount++;
          }
        });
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

// Export CSV & JSON
document.getElementById("exportCsvBtn").addEventListener("click", () => {
  const gapMap = computeStartToStartGaps();
  const headers = ["StartTime", "EndTime", "DwellMinutes", "StartToStartGapMinutes", "SleepWakeExcluded", "Type", "Dose", "Trigger", "Note"];
  const rows = state.entries.map(e => {
    const dwell = e.isNoteOnly ? "" : (e.endTime ? Math.round((e.endTime - e.startTime) / 60000) : "Active");
    const gap = gapMap.has(e.id) ? Math.round(gapMap.get(e.id) / 60000) : "";
    return [
      new Date(e.startTime).toISOString(),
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
  const csv = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
  downloadFile(csv, "nicotine-logs-v03.csv", "text/csv");
});

document.getElementById("exportJsonBtn").addEventListener("click", () => {
  downloadFile(JSON.stringify(state, null, 2), "nicotine-pwa-v03-backup.json", "application/json");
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
    state.entries = state.entries.filter(e => e.id !== id);
    saveState();
    renderAll();
  }
};

window.toggleSleepWake = function(id) {
  const entry = state.entries.find(e => e.id === id);
  if (!entry || entry.isNoteOnly) return;
  entry.isSleepWake = !entry.isSleepWake;
  saveState();
  renderAll();
};

window.editEntryNote = function(id) {
  const entry = state.entries.find(e => e.id === id);
  if (!entry) return;
  const newDose = prompt("Edit Dose (e.g., 3mg, 6mg, Note):", entry.dose);
  if (newDose !== null) entry.dose = newDose;
  const newNote = prompt("Edit Note:", entry.note || "");
  if (newNote !== null) entry.note = newNote;
  saveState();
  renderAll();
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

// Compute Start-to-Start gaps strictly across nicotine entries
function computeStartToStartGaps() {
  const doseEntries = [...state.entries]
    .filter(e => !e.isNoteOnly)
    .sort((a, b) => a.startTime - b.startTime);

  const gapMap = new Map();
  for (let i = 1; i < doseEntries.length; i++) {
    gapMap.set(doseEntries[i].id, doseEntries[i].startTime - doseEntries[i - 1].startTime);
  }
  return gapMap;
}

// Compute rolling average daytime Start-to-Start gap (excluding > cutoff and sleepWake flagged entries)
function getAverageDaytimeGapMs() {
  const cutoffMs = (state.settings.sleepCutoffHrs || 6) * 3600000;
  const doseEntries = [...state.entries]
    .filter(e => !e.isNoteOnly)
    .sort((a, b) => a.startTime - b.startTime);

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

// Pharmacokinetic Body Load Calculation at timestamp t (ms)
function calculateNicotineLoadAt(t, doseEntries) {
  const halfLifeMs = (state.settings.halfLifeMin || 120) * 60000;
  const bioavail = (state.settings.bioavailPct || 55) / 100;
  const k = Math.LN2 / halfLifeMs;
  let totalLoad = 0;

  for (const e of doseEntries) {
    if (e.startTime > t) continue;
    const nominalMg = parseFloat(e.dose) || 0;
    if (nominalMg <= 0) continue;

    // Effective extraction capped at 25 mins max
    const rawEnd = e.activeTimer ? Math.max(t, e.startTime) : (e.endTime || (e.startTime + 20 * 60000));
    const dwellMs = Math.max(60000, Math.min(rawEnd - e.startTime, 25 * 60000));
    const extractionRatio = Math.min(1.0, dwellMs / (20 * 60000));
    const absorbedMg = nominalMg * bioavail * extractionRatio;

    // Gradual absorption over dwell window (20 sub-steps)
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

// Draw 24h History + 6h Future PK Curve
function renderPKChart(now) {
  const canvas = document.getElementById("pkChart");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const doseEntries = state.entries.filter(e => !e.isNoteOnly && (parseFloat(e.dose) || 0) > 0);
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

  // Estimate personal daytime therapeutic band (25th to 75th percentile of daytime load)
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

  // Therapeutic Zone Shading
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

  // Grid & Y-axis labels
  ctx.strokeStyle = "#2e343d";
  ctx.fillStyle = "#8b949e";
  ctx.font = "11px sans-serif";
  for (let g = 0; g <= 3; g++) {
    const val = (maxLoad * g) / 3;
    const y = yForL(val);
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + plotW, y); ctx.stroke();
    ctx.fillText(val.toFixed(1) + "m", 4, y + 4);
  }

  // X-axis hour ticks
  for (let hOffset = -24; hOffset <= 6; hOffset += 6) {
    const tTick = now + hOffset * 3600000;
    const x = xForT(tTick);
    const lbl = hOffset === 0 ? "NOW" : (hOffset > 0 ? `+${hOffset}h` : `${hOffset}h`);
    ctx.fillText(lbl, x - 12, H - 6);
  }

  // PK Curve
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

  // Current Time Marker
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

  // 1. Primary Start-to-Start Pacing Timer (ignores Note Only)
  const lastDose = state.entries.find(e => !e.isNoteOnly);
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

  // 2. Secondary 20-Minute Pouch Dwell Timer
  const active = state.entries.find(e => !e.isNoteOnly && e.activeTimer);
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

function renderAll() {
  const now = Date.now();
  const todayStr = new Date().toDateString();
  const todayLogs = state.entries.filter(e => !e.isNoteOnly && new Date(e.startTime).toDateString() === todayStr);
  const totalMg = todayLogs.reduce((sum, e) => sum + (parseFloat(e.dose) || 0), 0);
  const unitCost = state.settings.tinPrice / state.settings.tinSize;
  const totalCost = todayLogs.length * unitCost;

  document.getElementById("todayCountDisplay").textContent = `${todayLogs.length} / ${state.settings.dailyLimit}`;
  document.getElementById("todayMgDisplay").textContent = `${totalMg} mg total | $${totalCost.toFixed(2)}`;
  document.getElementById("totalEntriesCount").textContent = state.entries.length;

  const gapMap = computeStartToStartGaps();
  const tbody = document.getElementById("logTableBody");
  tbody.innerHTML = "";

  state.entries.slice(0, 60).forEach(entry => {
    const tr = document.createElement("tr");
    if (entry.isNoteOnly) tr.className = "note-row";

    const timeStr = new Date(entry.startTime).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
    let durStr = "-";
    let gapStr = "-";

    if (!entry.isNoteOnly) {
      durStr = entry.activeTimer ? "Active..." : `${Math.round((entry.endTime - entry.startTime) / 60000)}m`;
      if (gapMap.has(entry.id)) {
        gapStr = formatDuration(gapMap.get(entry.id));
        if (entry.isSleepWake) gapStr += `<span class="sleep-tag">Sleep</span>`;
      }
    }

    tr.innerHTML = `
      <td>${timeStr}</td>
      <td><strong>${entry.dose}</strong> ${entry.type}</td>
      <td>${entry.trigger}</td>
      <td>${durStr}</td>
      <td>${gapStr}</td>
      <td>${entry.note || ""}</td>
      <td>
        ${!entry.isNoteOnly ? `<button class="secondary-btn ${entry.isSleepWake ? "sleep-active" : ""}" title="Toggle Sleep/Wake Gap Exclusion" onclick="toggleSleepWake(${entry.id})">&#128164;</button>` : ""}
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

// Register Offline Service Worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}

setInterval(updateTimers, 1000);
setInterval(() => renderPKChart(Date.now()), 60000);
loadState();
