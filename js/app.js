/**
 * VOID WALKER // Roguelike UI Renderer & Interaction Controller
 */

(function () {
  const RING_RADIUS = 32;
  const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

  const BASE_COLORS = {
    fuel: { stroke: "#00F0FF", glowClass: "glow-cyan" },
    hull: { stroke: "#00B8FF", glowClass: "glow-blue" },
    crew: { stroke: "#FF6B1A", glowClass: "glow-orange" }
  };

  const ICONS = {
    scan: `
      <svg class="w-6 h-6 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
        <circle cx="12" cy="12" r="9" opacity="0.65" />
        <circle cx="12" cy="12" r="5" opacity="0.85" />
        <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        <path d="M12 3v3M12 18v3M3 12h3M18 12h3" opacity="0.7" />
      </svg>
    `,
    dock: `
      <svg class="w-6 h-6 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
        <rect x="6" y="4" width="12" height="16" rx="2" opacity="0.8" />
        <circle cx="12" cy="10" r="2.2" />
        <path d="M9 17h6" />
        <path d="M3 12h3M18 12h3" />
      </svg>
    `,
    warp: `
      <svg class="w-6 h-6 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
        <path d="M12 3l8 16-8-4-8 4 8-16z" />
        <path d="M12 3v12" opacity="0.65" />
      </svg>
    `,
    ignore: `
      <svg class="w-6 h-6 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
        <circle cx="12" cy="12" r="8.5" />
        <path d="M6.5 6.5l11 11" />
      </svg>
    `
  };

  const dom = {
    ringFuel: document.getElementById("ring-fuel"),
    ringHull: document.getElementById("ring-hull"),
    ringCrew: document.getElementById("ring-crew"),
    valFuel: document.getElementById("val-fuel"),
    valHull: document.getElementById("val-hull"),
    valCrew: document.getElementById("val-crew"),
    barFuel: document.getElementById("bar-fuel"),
    barHull: document.getElementById("bar-hull"),
    barCrew: document.getElementById("bar-crew"),
    deltaFuel: document.getElementById("delta-fuel"),
    deltaHull: document.getElementById("delta-hull"),
    deltaCrew: document.getElementById("delta-crew"),
    threatBadge: document.getElementById("threat-badge"),
    sectorThreatLabel: document.getElementById("sector-threat-label"),
    sectorProgressText: document.getElementById("sector-progress-text"),
    locationName: document.getElementById("location-name"),
    locationCoords: document.getElementById("location-coords"),
    eventContent: document.getElementById("event-content"),
    eventTagBar: document.getElementById("event-tag-bar"),
    eventCategory: document.getElementById("event-category"),
    jumpCounter: document.getElementById("jump-counter"),
    outcomeBanner: document.getElementById("outcome-banner"),
    outcomeBadge: document.getElementById("outcome-badge"),
    outcomeDeltas: document.getElementById("outcome-deltas"),
    outcomeText: document.getElementById("outcome-text"),
    eventTitle: document.getElementById("event-title"),
    eventDescription: document.getElementById("event-description"),
    eventSuggestion: document.getElementById("event-suggestion"),
    sceneImage: document.getElementById("scene-image"),
    actionButtons: document.getElementById("action-buttons"),
    footerDot: document.getElementById("footer-dot"),
    footerStatus: document.getElementById("footer-status"),
    footerMessage: document.getElementById("footer-message"),
    statusDotTop: document.getElementById("status-dot-top"),
    statusLabelTop: document.getElementById("status-label-top"),
    logsCount: document.getElementById("logs-count"),
    logsModal: document.getElementById("logs-modal"),
    logsList: document.getElementById("logs-list"),
    btnOpenLogs: document.getElementById("btn-open-logs"),
    btnCloseLogs: document.getElementById("btn-close-logs"),
    btnResetHeader: document.getElementById("btn-reset-header"),
    hudClock: document.getElementById("hud-clock")
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function capitalize(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function updateGauge(key, value, delta) {
    const ringEl = dom[`ring${capitalize(key)}`];
    const valEl = dom[`val${capitalize(key)}`];
    const barEl = dom[`bar${capitalize(key)}`];
    const deltaEl = dom[`delta${capitalize(key)}`];
    if (!ringEl || !valEl || !barEl) return;

    const clamped = Math.max(0, Math.min(100, value));
    const offset = RING_CIRCUMFERENCE * (1 - clamped / 100);

    ringEl.style.strokeDasharray = `${RING_CIRCUMFERENCE.toFixed(2)}`;
    ringEl.style.strokeDashoffset = `${offset.toFixed(2)}`;

    const isCritical = clamped <= 25;
    const base = BASE_COLORS[key];
    const activeColor = isCritical ? "#FF4500" : base.stroke;

    ringEl.setAttribute("stroke", activeColor);
    ringEl.classList.remove("glow-cyan", "glow-blue", "glow-orange", "glow-danger");
    ringEl.classList.add(isCritical ? "glow-danger" : base.glowClass);

    valEl.textContent = `${clamped}%`;
    valEl.classList.toggle("text-[#FF6B3D]", clamped === 0);
    valEl.classList.toggle("text-white", clamped > 0);

    barEl.style.width = `${clamped}%`;
    barEl.style.backgroundColor = activeColor;

    if (deltaEl) {
      deltaEl.className = "font-mono-tech text-xs font-semibold";
      if (delta && delta !== 0) {
        const sign = delta > 0 ? "+" : "";
        deltaEl.textContent = `${sign}${delta}%`;
        deltaEl.classList.add(delta > 0 ? "text-[#00F0FF]" : "text-[#FF5A1F]", "delta-badge");
        void deltaEl.offsetWidth;
      } else {
        deltaEl.textContent = "";
      }
    }
  }

  function formatDeltaList(deltas) {
    if (!deltas) return "";
    return ["fuel", "hull", "crew"]
      .map((k) => {
        const v = deltas[k];
        if (!v) return null;
        const color = v > 0 ? "text-[#00F0FF]" : "text-[#FF6B3D]";
        return `<span class="${color}">${v > 0 ? "+" : ""}${v} ${k.toUpperCase()}</span>`;
      })
      .filter(Boolean)
      .join(`<span class="text-slate-600 mx-1">&middot;</span>`);
  }

  function formatActionMeta(action, state) {
    if (action.isReset) {
      return `<span class="text-[#00F0FF]">RESTORE INITIAL TELEMETRY</span>`;
    }

    const scaledCost = window.VoidStore.getScaledActionCost(action.cost, state.sector);
    const costEntries = Object.entries(scaledCost).filter(([, v]) => v !== 0);
    const costHtml = costEntries.length
      ? costEntries
          .map(([k, v]) => {
            const sign = v > 0 ? "+" : "";
            const color = v > 0 ? "text-[#00F0FF]" : "text-[#FF7A45]";
            return `<span class="${color}">${sign}${v} ${k.toUpperCase()}</span>`;
          })
          .join(" ")
      : `<span class="text-slate-400">NO COST</span>`;

    if (action.isScan) {
      return `${costHtml} <span class="text-slate-500">|</span> <span class="text-[#00F0FF]">+${Math.round((action.scanBonus || 0.15) * 100)}% ODDS</span>`;
    }

    if (action.resolution) {
      const ratePct = Math.round(window.VoidStore.getEffectiveSuccessRate(action) * 100);
      const succ = action.resolution.onSuccess;
      let rewardStr = "";
      if (succ) {
        if (succ.resource === "none") {
          rewardStr = "SAFE EXIT";
        } else if (succ.resource === "all") {
          rewardStr = `ALL +${succ.max ?? 100}%`;
        } else if (typeof succ.min === "number" && typeof succ.max === "number") {
          rewardStr = `+${succ.min}..${succ.max} ${succ.resource.toUpperCase()}`;
        }
      }
      return `${costHtml} <span class="text-slate-500">|</span> <span class="text-emerald-300">${ratePct}% ${rewardStr}</span>`;
    }

    return costHtml;
  }

  function renderTitle(title, highlight, isDanger) {
    const safeTitle = escapeHtml(title);
    if (!highlight) return safeTitle;
    const safeHighlight = escapeHtml(highlight);
    const accentClass = isDanger ? "text-[#FF4500]" : "text-[#00F0FF]";
    return safeTitle.replace(
      safeHighlight,
      `<span class="${accentClass}">${safeHighlight}</span>`
    );
  }

  function renderOutcomeBanner(outcome) {
    if (!outcome) {
      dom.outcomeBanner.classList.add("hidden");
      return;
    }

    dom.outcomeBanner.classList.remove("hidden");

    const isWarning = !outcome.success;
    const borderClass = isWarning
      ? "border-[#FF4500]/60 bg-[#220B07]/75"
      : "border-[#00F0FF]/45 bg-[#071922]/75";

    dom.outcomeBanner.className = `mb-4 px-3.5 py-2.5 border backdrop-blur-md rounded-sm font-mono-tech text-xs ${borderClass}`;

    let badgeLabel = outcome.isScan
      ? "// SENSOR TELEMETRY"
      : outcome.success
        ? "// RESOLUTION: SUCCESS"
        : "// CRITICAL WARNING: FAILED";

    if (outcome.sectorJumped) {
      badgeLabel += ` &bull; JUMP GATE CLEARED -> SECTOR ${String(outcome.newSector).padStart(2, "0")}`;
    }

    dom.outcomeBadge.innerHTML = badgeLabel;
    dom.outcomeBadge.className = `font-semibold tracking-wider ${
      isWarning ? "text-[#FF6B3D]" : "text-[#00F0FF]"
    }`;

    const deltaHtml = formatDeltaList(outcome.deltas);
    dom.outcomeDeltas.innerHTML = deltaHtml || `<span class="text-slate-400">NO NET CHANGE</span>`;
    dom.outcomeText.textContent = outcome.text;
  }

  function renderEvent(state, currentEvent) {
    const isGameOver = Boolean(currentEvent.isGameOver);
    const isCritical = isGameOver || (currentEvent.category || "").includes("CRITICAL WARNING");

    dom.eventContent.classList.remove("animate-event-in");
    void dom.eventContent.offsetWidth;
    dom.eventContent.classList.add("animate-event-in");

    dom.eventCategory.textContent = currentEvent.category || "// ENCOUNTER";
    dom.eventCategory.classList.toggle("text-[#FF4500]", isCritical);
    dom.eventCategory.classList.toggle("text-[#FF6B2B]", !isCritical);
    dom.eventTagBar.style.backgroundColor = isCritical ? "#FF4500" : "#FF6B2B";

    const sectorPadded = String(state.sector).padStart(2, "0");
    dom.jumpCounter.textContent = isGameOver
      ? `TERMINATED // SECTOR ${sectorPadded}`
      : `SECTOR ${sectorPadded} • NODE ${state.eventsInSector}/${state.eventsPerSector}`;

    renderOutcomeBanner(state.lastOutcome);

    dom.eventTitle.innerHTML = renderTitle(
      currentEvent.title,
      currentEvent.titleHighlight,
      isCritical
    );

    dom.eventDescription.innerHTML = (currentEvent.description || [])
      .map(
        (line) => `
          <li class="flex items-start gap-2.5">
            <span class="font-mono-tech text-[#00F0FF]/80 select-none mt-0.5">&gt;</span>
            <span>${escapeHtml(line)}</span>
          </li>
        `
      )
      .join("");

    dom.eventSuggestion.textContent = state.scanIntel
      ? `${state.scanIntel}`
      : currentEvent.suggestion || "";

    // Dynamically bind scene artwork by event type/image
    if (currentEvent.image && dom.sceneImage.getAttribute("src") !== currentEvent.image) {
      dom.sceneImage.style.opacity = "0.2";
      setTimeout(() => {
        dom.sceneImage.setAttribute("src", currentEvent.image);
        dom.sceneImage.style.opacity = "0.88";
      }, 130);
    }

    // Render Decision Terminal Buttons
    const actions = currentEvent.actions || [];
    const colClass =
      actions.length === 2
        ? "xl:grid-cols-2"
        : actions.length <= 3
          ? "xl:grid-cols-3"
          : "xl:grid-cols-4";
    dom.actionButtons.className = `grid grid-cols-1 sm:grid-cols-2 ${colClass} gap-3.5`;

    dom.actionButtons.innerHTML = "";
    actions.forEach((action) => {
      const btn = document.createElement("button");
      btn.type = "button";

      const isAlreadyScanned = Boolean(action.isScan && state.scannedThisEvent);
      btn.disabled = isAlreadyScanned;

      let variantClass = "";
      let iconColor = "text-[#8FA8B8]";
      let titleColor = "text-white";

      if (action.variant === "primary") {
        variantClass = "action-btn--primary";
        iconColor = "text-[#00F0FF]";
      } else if (action.variant === "warning") {
        variantClass = "action-btn--warning";
        iconColor = "text-[#FF6B2B]";
        titleColor = "text-[#FFB28C]";
      }

      btn.className = `action-btn ${variantClass} text-left`;

      const iconSvg = ICONS[action.icon] || ICONS.scan;
      const displayLabel = isAlreadyScanned ? "SCANNED" : action.label;
      const displaySub = isAlreadyScanned ? "Intel Locked" : action.sublabel || "";

      btn.innerHTML = `
        <div class="${iconColor}">${iconSvg}</div>
        <div class="min-w-0 flex flex-col">
          <span class="font-display text-xs sm:text-[13.5px] font-bold tracking-[0.12em] ${titleColor} leading-tight">
            ${escapeHtml(displayLabel)}
          </span>
          ${
            displaySub
              ? `<span class="text-[11.5px] text-slate-300/90 mt-0.5">${escapeHtml(displaySub)}</span>`
              : ""
          }
          <span class="font-mono-tech text-[10px] tracking-tight mt-1 opacity-95">
            ${formatActionMeta(action, state)}
          </span>
        </div>
      `;

      btn.addEventListener("click", () => {
        if (!btn.disabled) {
          window.VoidStore.applyAction(action);
        }
      });

      dom.actionButtons.appendChild(btn);
    });
  }

  function renderSectorBar(state) {
    const sectorNum = String(state.sector).padStart(2, "0");
    const mult = window.VoidStore.getDifficultyMultiplier(state.sector).toFixed(1);
    const sectorMeta = window.VoidStore.getSectorMeta(state.sector);

    dom.threatBadge.textContent = `THREAT ${mult}x`;
    dom.sectorThreatLabel.textContent = `${sectorMeta.threat} THREAT`;
    dom.sectorThreatLabel.className =
      state.sector >= 3
        ? "text-[#FF6B3D] font-semibold"
        : state.sector === 2
          ? "text-amber-300"
          : "text-[#00F0FF]";

    const slots = [];
    for (let i = 0; i < state.eventsPerSector; i++) {
      if (i < state.eventsInSector) {
        slots.push(`<span class="text-[#00F0FF]">&#9632;</span>`);
      } else {
        slots.push(`<span class="text-slate-500">&#9633;</span>`);
      }
    }

    dom.sectorProgressText.innerHTML = `SECTOR ${sectorNum}: [ ${slots.join(" ")} ] -&gt; JUMP GATES`;
  }

  function renderTelemetry(state, currentEvent) {
    renderSectorBar(state);

    dom.locationName.textContent = state.location.name;
    dom.locationCoords.textContent = state.location.coords;
    dom.logsCount.textContent = String(state.logs.length);

    const isGameOver = Boolean(currentEvent.isGameOver);

    if (isGameOver) {
      dom.statusDotTop.className = "w-2 h-2 rounded-full bg-[#FF4500] shadow-[0_0_8px_#FF4500]";
      dom.statusLabelTop.textContent = "SIGNAL LOST";
      dom.statusLabelTop.className = "text-[#FF4500] tracking-widest font-semibold";

      dom.footerDot.className = "w-2 h-2 rounded-full bg-[#FF4500] shadow-[0_0_8px_#FF4500]";
      dom.footerStatus.textContent = "CRITICAL WARNING";
      dom.footerStatus.className = "font-mono-tech text-[11px] tracking-[0.2em] text-[#FF4500] uppercase";
      dom.footerMessage.textContent = `MISSION FAILED (${currentEvent.gameOverCause.toUpperCase()} DEPLETED)`;
    } else {
      dom.statusDotTop.className = "w-2 h-2 rounded-full bg-[#00F0FF] shadow-[0_0_8px_#00F0FF] animate-pulse";
      dom.statusLabelTop.textContent = "ONLINE";
      dom.statusLabelTop.className = "text-[#00F0FF] tracking-widest font-semibold";

      dom.footerDot.className = "w-2 h-2 rounded-full bg-[#00F0FF] shadow-[0_0_8px_#00F0FF]";
      dom.footerStatus.textContent = "SYSTEM READY";
      dom.footerStatus.className = "font-mono-tech text-[11px] tracking-[0.2em] text-[#00F0FF] uppercase";

      const lastLog = state.logs[state.logs.length - 1];
      dom.footerMessage.textContent = lastLog
        ? `SECTOR ${String(state.sector).padStart(2, "0")} // ${lastLog.actionLabel}: ${lastLog.outcomeText}`
        : "A NEW JOURNEY AWAITS...";
    }
  }

  function renderLogsModal(state) {
    if (!state.logs.length) {
      dom.logsList.innerHTML = `<p class="text-slate-400 py-4">No mission decisions recorded yet. Select an action to begin.</p>`;
      return;
    }

    dom.logsList.innerHTML = [...state.logs]
      .reverse()
      .map((entry) => {
        const statusColor =
          entry.outcomeStatus === "FAILED"
            ? "text-[#FF6B3D]"
            : entry.outcomeStatus === "SCAN"
              ? "text-emerald-300"
              : "text-[#00F0FF]";

        const deltaStr = ["fuel", "hull", "crew"]
          .map((k) => {
            const v = entry.deltas[k];
            if (!v) return null;
            return `${k.toUpperCase()} ${v > 0 ? "+" : ""}${v}%`;
          })
          .filter(Boolean)
          .join(" | ");

        return `
          <div class="p-3 bg-white/[0.03] border border-white/10 rounded-sm">
            <div class="flex items-center justify-between mb-1">
              <span class="${statusColor}">#LOG-${String(entry.step).padStart(2, "0")} &bull; SECTOR ${String(entry.sector).padStart(2, "0")} &bull; ${escapeHtml(entry.actionLabel)} [${escapeHtml(entry.outcomeStatus)}]</span>
              <span class="text-slate-400">${escapeHtml(entry.timestamp)}</span>
            </div>
            <div class="text-slate-300 text-[11px] mb-1">${escapeHtml(entry.eventTitle)}</div>
            <div class="text-slate-200 text-[11px] mb-1.5">&gt; ${escapeHtml(entry.outcomeText)}</div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-slate-400">
              <span>SECTOR LOC: ${escapeHtml(entry.location.name)}</span>
              <span>${deltaStr || "NO RESOURCE CHANGE"}</span>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function render(state, meta) {
    const deltas = meta && meta.deltas ? meta.deltas : {};
    updateGauge("fuel", state.ship.fuel, deltas.fuel);
    updateGauge("hull", state.ship.hull, deltas.hull);
    updateGauge("crew", state.ship.crew, deltas.crew);

    const currentEvent = window.VoidStore.getCurrentEvent();
    renderEvent(state, currentEvent);
    renderTelemetry(state, currentEvent);
    renderLogsModal(state);
  }

  function openLogsModal() {
    dom.logsModal.classList.remove("hidden");
    dom.logsModal.classList.add("flex");
  }

  function closeLogsModal() {
    dom.logsModal.classList.add("hidden");
    dom.logsModal.classList.remove("flex");
  }

  function startHudClock() {
    let seconds = 14 * 3600 + 37 * 60 + 52;
    const renderClock = () => {
      const h = String(Math.floor(seconds / 3600) % 24).padStart(2, "0");
      const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
      const s = String(seconds % 60).padStart(2, "0");
      dom.hudClock.innerHTML = `Sol 2176.08.14 &nbsp; ${h}:${m}:${s}`;
    };
    renderClock();
    setInterval(() => {
      seconds += 1;
      renderClock();
    }, 1000);
  }

  function init() {
    window.VoidStore.subscribe(render);
    render(window.VoidStore.state, { type: "INIT", deltas: {} });

    dom.btnOpenLogs.addEventListener("click", openLogsModal);
    dom.btnCloseLogs.addEventListener("click", closeLogsModal);
    dom.logsModal.addEventListener("click", (e) => {
      if (e.target === dom.logsModal) closeLogsModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeLogsModal();
    });

    dom.btnResetHeader.addEventListener("click", () => {
      window.VoidStore.resetGame();
    });

    startHudClock();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
