/**
 * VOID WALKER // Roguelike State Store
 * Drives Ship Status, Sector Progression, Weighted Event Deck Draws, and Probabilistic Resolution.
 */

(function () {
  const EVENTS_PER_SECTOR = 5;

  const INITIAL_STATE = {
    ship: { fuel: 72, hull: 88, crew: 67 },
    sector: 1,
    eventsInSector: 0,
    eventsPerSector: EVENTS_PER_SECTOR,
    totalEncounters: 0,
    location: { name: "R-17 Nebula", coords: "(-312.6, 728.4, 19.7)" },
    currentEventId: "mining_station_01",
    scannedThisEvent: false,
    scanBonus: 0,
    scanIntel: null,
    lastOutcome: null,
    logs: []
  };

  function cloneInitialState() {
    return {
      ship: { ...INITIAL_STATE.ship },
      sector: INITIAL_STATE.sector,
      eventsInSector: INITIAL_STATE.eventsInSector,
      eventsPerSector: INITIAL_STATE.eventsPerSector,
      totalEncounters: INITIAL_STATE.totalEncounters,
      location: { ...INITIAL_STATE.location },
      currentEventId: INITIAL_STATE.currentEventId,
      scannedThisEvent: false,
      scanBonus: 0,
      scanIntel: null,
      lastOutcome: null,
      logs: []
    };
  }

  function clampStat(value) {
    return Math.max(0, Math.min(100, Math.round(value)));
  }

  function randomInt(min, max) {
    const low = Math.min(min, max);
    const high = Math.max(min, max);
    return Math.floor(Math.random() * (high - low + 1)) + low;
  }

  function getDifficultyMultiplier(sector) {
    return Number((1 + (sector - 1) * 0.2).toFixed(2));
  }

  function getSectorMeta(sectorNum) {
    const preset = window.VOID_SECTORS.find((s) => s.sector === sectorNum);
    if (preset) return preset;

    const prefixes = ["Abyssal", "Kronos", "Cygnus", "Tartarus", "Hyperion", "Nyx"];
    const name = `${prefixes[(sectorNum - 1) % prefixes.length]}-${sectorNum * 11} Void`;
    const x = ((sectorNum * 217.3) % 999 - 500).toFixed(1);
    const y = ((sectorNum * -381.7) % 999 + 400).toFixed(1);
    const z = ((sectorNum * 94.6) % 500 - 150).toFixed(1);
    return {
      sector: sectorNum,
      name,
      coords: `(${x}, ${y}, ${z})`,
      threat: "EXTREME"
    };
  }

  function scaleNegativeValue(val, sector) {
    if (val >= 0) return val;
    const mult = getDifficultyMultiplier(sector);
    return -Math.max(1, Math.round(Math.abs(val) * mult));
  }

  function getScaledActionCost(cost, sector) {
    if (!cost) return {};
    const scaled = {};
    ["fuel", "hull", "crew"].forEach((key) => {
      if (typeof cost[key] === "number" && cost[key] !== 0) {
        scaled[key] = scaleNegativeValue(cost[key], sector);
      }
    });
    return scaled;
  }

  function getScaledOutcomeRange(outcome, sector) {
    if (!outcome) return null;
    if (outcome.min < 0 && outcome.max <= 0) {
      return {
        ...outcome,
        min: scaleNegativeValue(outcome.min, sector),
        max: scaleNegativeValue(outcome.max, sector)
      };
    }
    return { ...outcome };
  }

  /**
   * Weighted random draw from eventDeck tiers based on current Sector.
   */
  function drawWeightedEventId(sector, excludeId) {
    const deck = window.VOID_EVENT_DECK;
    let pool = [];

    const roll = Math.random();
    if (sector <= 1) {
      pool = roll < 0.85 ? deck.tier1 : deck.tier2;
    } else if (sector === 2) {
      pool = roll < 0.45 ? deck.tier1 : deck.tier2;
    } else if (sector === 3) {
      pool = roll < 0.6 ? deck.tier2 : deck.tier3;
    } else {
      pool = roll < 0.3 ? deck.tier2 : deck.tier3;
    }

    const candidates = pool.filter((item) => item.id !== excludeId && window.VOID_EVENTS[item.id]);
    const activePool = candidates.length > 0 ? candidates : pool;
    const totalWeight = activePool.reduce((sum, item) => sum + (item.weight || 1), 0);

    let cursor = Math.random() * totalWeight;
    for (const item of activePool) {
      cursor -= item.weight || 1;
      if (cursor <= 0) {
        return item.id;
      }
    }
    return activePool[activePool.length - 1].id;
  }

  const gameState = cloneInitialState();
  const listeners = new Set();

  function notify(meta) {
    listeners.forEach((fn) => fn(gameState, meta));
  }

  function getGameOverCause() {
    if (gameState.ship.fuel <= 0) return "fuel";
    if (gameState.ship.hull <= 0) return "hull";
    if (gameState.ship.crew <= 0) return "crew";
    return null;
  }

  function getEventImage(eventObj) {
    if (!eventObj) return "./assets/mining_station.jpg";
    if (eventObj.image) return eventObj.image;
    const byType = window.VOID_IMAGE_BY_TYPE && window.VOID_IMAGE_BY_TYPE[eventObj.type];
    return byType || "./assets/mining_station.jpg";
  }

  function getCurrentEvent() {
    const cause = getGameOverCause();
    if (cause) {
      const goEvent = window.VOID_GAME_OVER[cause];
      return {
        ...goEvent,
        image: getEventImage(goEvent),
        isGameOver: true,
        gameOverCause: cause,
        actions: [
          {
            label: "REBOOT PROTOCOL",
            sublabel: "Initialize New Run",
            icon: "warp",
            variant: "primary",
            cost: {},
            isReset: true
          }
        ]
      };
    }

    const base = window.VOID_EVENTS[gameState.currentEventId] || window.VOID_EVENTS.mining_station_01;
    return {
      ...base,
      image: getEventImage(base),
      isGameOver: false
    };
  }

  function getEffectiveSuccessRate(action) {
    if (!action || !action.resolution) return 1;
    const base = action.resolution.successRate ?? 1;
    if (base >= 1) return 1;
    return Math.min(0.95, Number((base + gameState.scanBonus).toFixed(2)));
  }

  function applyAction(action) {
    if (!action) return;

    if (action.isReset) {
      resetGame();
      return;
    }

    const currentEvent = getCurrentEvent();
    const prevShip = { ...gameState.ship };
    const scaledCost = getScaledActionCost(action.cost, gameState.sector);

    // Apply fixed action cost
    ["fuel", "hull", "crew"].forEach((key) => {
      if (scaledCost[key]) {
        gameState.ship[key] = clampStat(gameState.ship[key] + scaledCost[key]);
      }
    });

    // Handle in-place tactical SCAN action
    if (action.isScan) {
      if (!gameState.scannedThisEvent) {
        gameState.scannedThisEvent = true;
        gameState.scanBonus = action.scanBonus || 0.15;
        gameState.scanIntel = action.scanIntel || "Sensor sweep complete. Tactical odds improved.";
      }

      const actualDeltas = {
        fuel: gameState.ship.fuel - prevShip.fuel,
        hull: gameState.ship.hull - prevShip.hull,
        crew: gameState.ship.crew - prevShip.crew
      };

      const scanOutcome = {
        success: true,
        isScan: true,
        sectorJumped: false,
        text: gameState.scanIntel,
        deltas: actualDeltas
      };
      gameState.lastOutcome = scanOutcome;

      gameState.logs.push({
        step: gameState.logs.length + 1,
        sector: gameState.sector,
        eventTitle: currentEvent.title,
        actionLabel: action.label,
        outcomeStatus: "SCAN",
        outcomeText: gameState.scanIntel,
        deltas: actualDeltas,
        shipAfter: { ...gameState.ship },
        location: { ...gameState.location },
        timestamp: new Date().toLocaleTimeString("en-GB", { hour12: false })
      });

      notify({ type: "SCAN", deltas: actualDeltas, outcome: scanOutcome });
      return;
    }

    // Standard Roguelike probabilistic resolution
    let isSuccess = true;
    let outcomeText = "Maneuver executed.";

    if (action.resolution && !getGameOverCause()) {
      const rate = getEffectiveSuccessRate(action);
      isSuccess = Math.random() < rate;
      const rawBranch = isSuccess ? action.resolution.onSuccess : action.resolution.onFail;
      const branch = getScaledOutcomeRange(rawBranch, gameState.sector);

      if (branch) {
        outcomeText = branch.text;
        if (branch.resource === "all") {
          const delta = randomInt(branch.min ?? 100, branch.max ?? 100);
          ["fuel", "hull", "crew"].forEach((k) => {
            gameState.ship[k] = clampStat(gameState.ship[k] + delta);
          });
        } else if (
          branch.resource &&
          branch.resource !== "none" &&
          typeof branch.min === "number" &&
          typeof branch.max === "number"
        ) {
          const rolledDelta = randomInt(branch.min, branch.max);
          gameState.ship[branch.resource] = clampStat(gameState.ship[branch.resource] + rolledDelta);
        }
      }
    }

    const actualDeltas = {
      fuel: gameState.ship.fuel - prevShip.fuel,
      hull: gameState.ship.hull - prevShip.hull,
      crew: gameState.ship.crew - prevShip.crew
    };

    // Advance Sector Progression & Draw Next Weighted Encounter
    gameState.totalEncounters += 1;
    let sectorJumped = false;

    if (!getGameOverCause()) {
      gameState.eventsInSector += 1;
      if (gameState.eventsInSector >= gameState.eventsPerSector) {
        gameState.sector += 1;
        gameState.eventsInSector = 0;
        sectorJumped = true;
        const nextSectorMeta = getSectorMeta(gameState.sector);
        gameState.location = {
          name: nextSectorMeta.name,
          coords: nextSectorMeta.coords
        };
      }

      gameState.currentEventId = drawWeightedEventId(gameState.sector, currentEvent.id);
      gameState.scannedThisEvent = false;
      gameState.scanBonus = 0;
      gameState.scanIntel = null;
    }

    const outcomeRecord = {
      success: isSuccess,
      isScan: false,
      sectorJumped,
      newSector: gameState.sector,
      text: outcomeText,
      deltas: actualDeltas
    };
    gameState.lastOutcome = outcomeRecord;

    gameState.logs.push({
      step: gameState.logs.length + 1,
      sector: gameState.sector,
      eventTitle: currentEvent.title,
      actionLabel: action.label,
      outcomeStatus: isSuccess ? "SUCCESS" : "FAILED",
      outcomeText,
      deltas: actualDeltas,
      shipAfter: { ...gameState.ship },
      location: { ...gameState.location },
      timestamp: new Date().toLocaleTimeString("en-GB", { hour12: false })
    });

    notify({ type: "ACTION", deltas: actualDeltas, outcome: outcomeRecord });
  }

  function resetGame() {
    const fresh = cloneInitialState();
    Object.assign(gameState, fresh);
    notify({ type: "RESET", deltas: { fuel: 0, hull: 0, crew: 0 }, outcome: null });
  }

  function setState(patch) {
    if (!patch || typeof patch !== "object") return;
    if (patch.ship) {
      gameState.ship = {
        fuel: clampStat(patch.ship.fuel ?? gameState.ship.fuel),
        hull: clampStat(patch.ship.hull ?? gameState.ship.hull),
        crew: clampStat(patch.ship.crew ?? gameState.ship.crew)
      };
    }
    if (typeof patch.sector === "number") {
      gameState.sector = Math.max(1, Math.round(patch.sector));
      if (!patch.location) {
        const meta = getSectorMeta(gameState.sector);
        gameState.location = { name: meta.name, coords: meta.coords };
      }
    }
    if (typeof patch.eventsInSector === "number") {
      gameState.eventsInSector = Math.max(0, Math.min(gameState.eventsPerSector, Math.round(patch.eventsInSector)));
    }
    if (patch.location) {
      gameState.location = { ...patch.location };
    }
    if (typeof patch.currentEventId === "string") {
      gameState.currentEventId = patch.currentEventId;
      gameState.scannedThisEvent = false;
      gameState.scanBonus = 0;
      gameState.scanIntel = null;
    }
    if ("lastOutcome" in patch) {
      gameState.lastOutcome = patch.lastOutcome;
    }
    notify({ type: "SET_STATE", deltas: { fuel: 0, hull: 0, crew: 0 }, outcome: gameState.lastOutcome });
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  window.VoidStore = {
    state: gameState,
    subscribe,
    applyAction,
    resetGame,
    setState,
    getCurrentEvent,
    getGameOverCause,
    getDifficultyMultiplier,
    getSectorMeta,
    getScaledActionCost,
    getScaledOutcomeRange,
    getEffectiveSuccessRate
  };
})();
