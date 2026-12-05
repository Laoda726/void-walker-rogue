/**
 * VOID WALKER // Roguelike Event Deck, Weighted Pool & Sector Definitions
 * All UI and narrative copy is strictly localized in English.
 */

window.VOID_IMAGE_BY_TYPE = {
  exploration: "./assets/derelict_hull.jpg",
  derelict: "./assets/derelict_hull.jpg",
  resource: "./assets/mining_station.jpg",
  hazard: "./assets/nebula_anomaly.jpg",
  anomaly: "./assets/nebula_anomaly.jpg"
};

window.VOID_SECTORS = [
  { sector: 1, name: "R-17 Nebula", coords: "(-312.6, 728.4, 19.7)", threat: "LOW" },
  { sector: 2, name: "K-42 Ion Veil", coords: "(148.2, -509.1, 84.3)", threat: "MODERATE" },
  { sector: 3, name: "Vega-9 Fracture", coords: "(195.8, -542.0, 91.6)", threat: "ELEVATED" },
  { sector: 4, name: "Obsidian Reach", coords: "(-684.1, 112.9, -203.4)", threat: "HIGH" },
  { sector: 5, name: "Erebus Singularity", coords: "(912.5, -844.2, 407.0)", threat: "EXTREME" }
];

/**
 * Weighted Event Deck organized by Sector difficulty tiers.
 */
window.VOID_EVENT_DECK = {
  tier1: [
    { id: "mining_station_01", weight: 35, type: "resource" },
    { id: "derelict_courier_01", weight: 35, type: "exploration" },
    { id: "solar_relay_01", weight: 20, type: "resource" },
    { id: "ion_pocket_01", weight: 10, type: "hazard" }
  ],
  tier2: [
    { id: "nebula_anomaly_01", weight: 30, type: "hazard" },
    { id: "breached_refinery_01", weight: 25, type: "resource" },
    { id: "ghost_frigate_01", weight: 25, type: "exploration" },
    { id: "cryo_wreck_01", weight: 20, type: "exploration" }
  ],
  tier3: [
    { id: "event_void_leviathan", weight: 20, type: "hazard" },
    { id: "event_rogue_ai_core", weight: 15, type: "derelict" },
    { id: "event_temporal_rift", weight: 10, type: "anomaly" },
    { id: "antimatter_rift_01", weight: 18, type: "hazard" },
    { id: "citadel_reactor_01", weight: 15, type: "resource" },
    { id: "leviathan_hulk_01", weight: 12, type: "exploration" },
    { id: "void_maelstrom_01", weight: 10, type: "hazard" }
  ]
};

window.VOID_EVENTS = {
  mining_station_01: {
    id: "mining_station_01",
    type: "resource",
    category: "// ENCOUNTER",
    title: "Abandoned Mining Station detected on long-range radar.",
    titleHighlight: "Mining Station",
    description: [
      "The shattered ring structure drifts silently within the outer dust cloud.",
      "Telemetry indicates dormant Helium-3 silos alongside offline defense grids.",
      "Unstable structural integrity poses a hazard to boarding teams."
    ],
    suggestion: "Run a sensor scan to boost salvage odds, or dock directly for fuel.",
    actions: [
      {
        label: "SCAN",
        sublabel: "Sensor Sweep",
        icon: "scan",
        variant: "primary",
        isScan: true,
        cost: { fuel: -2 },
        scanBonus: 0.15,
        scanIntel: "Deep scan complete: safe conduit mapped. Success probability +15%."
      },
      {
        label: "DOCK & SALVAGE",
        sublabel: "Extract Fuel",
        icon: "dock",
        variant: "default",
        cost: { hull: -5 },
        resolution: {
          successRate: 0.7,
          onSuccess: { resource: "fuel", min: 10, max: 20, text: "Salvage successful. Fuel retrieved." },
          onFail: { resource: "crew", min: -15, max: -10, text: "Ambushed by security drones. Crew panicked." }
        }
      },
      {
        label: "SIPHON TANKS",
        sublabel: "Remote Tether",
        icon: "warp",
        variant: "default",
        cost: { crew: -4 },
        resolution: {
          successRate: 0.8,
          onSuccess: { resource: "fuel", min: 7, max: 13, text: "External fuel lines tapped cleanly." },
          onFail: { resource: "hull", min: -12, max: -7, text: "Pressurized line ruptured against the hull." }
        }
      },
      {
        label: "WARP",
        sublabel: "Bypass Sector",
        icon: "ignore",
        variant: "warning",
        cost: { fuel: -8 },
        resolution: {
          successRate: 1.0,
          onSuccess: { resource: "crew", min: 1, max: 4, text: "Clean jump executed. Crew morale steadied." },
          onFail: { resource: "fuel", min: -5, max: -3, text: "Jump turbulence burned extra fuel." }
        }
      }
    ]
  },

  derelict_courier_01: {
    id: "derelict_courier_01",
    type: "exploration",
    category: "// ENCOUNTER",
    title: "Drifting Derelict Courier USSV-09 broadcasting faint SOS.",
    titleHighlight: "Derelict Courier",
    description: [
      "Scorch marks across the starboard plating suggest a sudden micro-meteor strike.",
      "Life-support beacons flicker inside the forward crew compartment.",
      "Intact armor plates could be stripped to reinforce our own hull."
    ],
    suggestion: "Rescue potential survivors to restore Crew sanity, or strip hull plating.",
    actions: [
      {
        label: "SCAN",
        sublabel: "Life-Sign Check",
        icon: "scan",
        variant: "primary",
        isScan: true,
        cost: { fuel: -2 },
        scanBonus: 0.15,
        scanIntel: "Cryo-bay intact. Airlock pressure stabilized (+15% success odds)."
      },
      {
        label: "RESCUE CREW",
        sublabel: "Board Airlock",
        icon: "dock",
        variant: "default",
        cost: { fuel: -5 },
        resolution: {
          successRate: 0.72,
          onSuccess: { resource: "crew", min: 10, max: 18, text: "Survivors evacuated safely. Morale surged." },
          onFail: { resource: "crew", min: -14, max: -8, text: "Found only frozen remains. Crew shaken." }
        }
      },
      {
        label: "STRIP ARMOR",
        sublabel: "EVA Salvage",
        icon: "warp",
        variant: "default",
        cost: { crew: -5 },
        resolution: {
          successRate: 0.75,
          onSuccess: { resource: "hull", min: 10, max: 18, text: "Composite plating welded onto primary hull." },
          onFail: { resource: "hull", min: -12, max: -6, text: "Debris collision tore outer bulkhead." }
        }
      },
      {
        label: "IGNORE",
        sublabel: "Maintain Course",
        icon: "ignore",
        variant: "warning",
        cost: { crew: -3 },
        resolution: {
          successRate: 1.0,
          onSuccess: { resource: "fuel", min: 2, max: 5, text: "Coasted past the wreck on minimal burn." },
          onFail: { resource: "crew", min: -5, max: -2, text: "Silence weighed heavily on the bridge." }
        }
      }
    ]
  },

  solar_relay_01: {
    id: "solar_relay_01",
    type: "resource",
    category: "// ENCOUNTER",
    title: "Automated Outpost Drydock detected in low orbit.",
    titleHighlight: "Outpost Drydock",
    description: [
      "Old navigation transponders still recognize VOID WALKER credentials.",
      "Automated repair arms and reserve fuel cells remain partially charged.",
      "Capacitor arcs flare erratically along the main docking pylon."
    ],
    suggestion: "Use the drydock for urgent Hull repairs or Fuel replenishment.",
    actions: [
      {
        label: "DOCK & REPAIR",
        sublabel: "Automated Welder",
        icon: "dock",
        variant: "primary",
        cost: { fuel: -6 },
        resolution: {
          successRate: 0.8,
          onSuccess: { resource: "hull", min: 14, max: 24, text: "Drydock drones restored hull integrity." },
          onFail: { resource: "hull", min: -10, max: -5, text: "Welder malfunction scorched port thrusters." }
        }
      },
      {
        label: "RECHARGE CELLS",
        sublabel: "Tap Capacitors",
        icon: "scan",
        variant: "default",
        cost: { hull: -4 },
        resolution: {
          successRate: 0.75,
          onSuccess: { resource: "fuel", min: 12, max: 22, text: "Auxiliary fuel cells charged to capacity." },
          onFail: { resource: "hull", min: -14, max: -8, text: "Capacitor overload blasted docking clamps." }
        }
      },
      {
        label: "SHORE REST",
        sublabel: "Hologram Deck",
        icon: "warp",
        variant: "default",
        cost: { fuel: -5 },
        resolution: {
          successRate: 0.85,
          onSuccess: { resource: "crew", min: 12, max: 20, text: "Crew recovered in pressurized habitat pods." },
          onFail: { resource: "crew", min: -8, max: -4, text: "Habitat scrubber fault caused mild hypoxia." }
        }
      },
      {
        label: "WARP",
        sublabel: "Depart Immediately",
        icon: "ignore",
        variant: "warning",
        cost: { fuel: -6 },
        resolution: {
          successRate: 1.0,
          onSuccess: { resource: "hull", min: 2, max: 5, text: "Quick calibration completed before jump." },
          onFail: { resource: "fuel", min: -4, max: -2, text: "Thruster drag consumed extra propellant." }
        }
      }
    ]
  },

  ion_pocket_01: {
    id: "ion_pocket_01",
    type: "hazard",
    category: "// CRITICAL WARNING",
    title: "Charged Ion Storm Front closing around ship trajectory.",
    titleHighlight: "Ion Storm Front",
    description: [
      "Electromagnetic arcs scramble short-range targeting sensors.",
      "High-energy plasma eddies could be harvested with modified collectors.",
      "Staying inside the storm risks cascading shield discharge."
    ],
    suggestion: "Burn fuel to outrun the squall, or gamble on harvesting plasma.",
    actions: [
      {
        label: "EVADE STORM",
        sublabel: "Full Thrusters",
        icon: "warp",
        variant: "primary",
        cost: { fuel: -8 },
        resolution: {
          successRate: 0.85,
          onSuccess: { resource: "hull", min: 0, max: 3, text: "Cleared the ion wall with shields intact." },
          onFail: { resource: "hull", min: -12, max: -7, text: "Trailing lightning clipped aft plating." }
        }
      },
      {
        label: "HARVEST PLASMA",
        sublabel: "Open Collectors",
        icon: "scan",
        variant: "default",
        cost: { hull: -7 },
        resolution: {
          successRate: 0.65,
          onSuccess: { resource: "fuel", min: 14, max: 24, text: "Plasma condensers captured pure energy." },
          onFail: { resource: "hull", min: -16, max: -10, text: "Collector arc fried shield emitters." }
        }
      },
      {
        label: "RIDE THE WAKE",
        sublabel: "Low-Power Drift",
        icon: "ignore",
        variant: "warning",
        cost: { crew: -4 },
        resolution: {
          successRate: 0.6,
          onSuccess: { resource: "fuel", min: 4, max: 9, text: "Solar sails rode the plasma current." },
          onFail: { resource: "crew", min: -12, max: -7, text: "Static discharge induced crew hallucinations." }
        }
      }
    ]
  },

  nebula_anomaly_01: {
    id: "nebula_anomaly_01",
    type: "hazard",
    category: "// CRITICAL WARNING",
    title: "Gravitational Spatial Rift tearing through local nebula.",
    titleHighlight: "Spatial Rift",
    description: [
      "Crystalline debris orbits a pulsing cyan-orange singularity.",
      "Subspace echoes trigger phantom whispers across bridge comms.",
      "Exotic fuel crystals coalesce briefly along the event horizon."
    ],
    suggestion: "Scan the harmonic cycle first before attempting crystal extraction.",
    actions: [
      {
        label: "SCAN",
        sublabel: "Harmonic Probe",
        icon: "scan",
        variant: "primary",
        isScan: true,
        cost: { fuel: -3 },
        scanBonus: 0.18,
        scanIntel: "Harmonic window timed! Extraction accuracy boosted by +18%."
      },
      {
        label: "EXTRACT CRYSTALS",
        sublabel: "Tractor Beam",
        icon: "dock",
        variant: "default",
        cost: { hull: -8 },
        resolution: {
          successRate: 0.62,
          onSuccess: { resource: "fuel", min: 16, max: 28, text: "Exotic fuel crystals secured in containment." },
          onFail: { resource: "hull", min: -18, max: -11, text: "Gravity shear crushed starboard ribs." }
        }
      },
      {
        label: "SYNC NAV-ARRAY",
        sublabel: "Calibrate Sensors",
        icon: "warp",
        variant: "default",
        cost: { fuel: -6 },
        resolution: {
          successRate: 0.72,
          onSuccess: { resource: "crew", min: 10, max: 16, text: "Navigational lock stabilized crew focus." },
          onFail: { resource: "crew", min: -16, max: -10, text: "Temporal echo fractured crew perception." }
        }
      },
      {
        label: "WARP",
        sublabel: "Emergency Break",
        icon: "ignore",
        variant: "warning",
        cost: { fuel: -10 },
        resolution: {
          successRate: 0.9,
          onSuccess: { resource: "crew", min: 2, max: 5, text: "Escaped gravitational well cleanly." },
          onFail: { resource: "hull", min: -10, max: -6, text: "Tidal wake grazed the rear stabilizers." }
        }
      }
    ]
  },

  breached_refinery_01: {
    id: "breached_refinery_01",
    type: "resource",
    category: "// ENCOUNTER",
    title: "Breached Deuterium Refinery leaking volatile plumes.",
    titleHighlight: "Deuterium Refinery",
    description: [
      "Automated flares ignite pockets of escaping gas in vacuum.",
      "Core vaults still hold pressurized fuel canisters and hull patches.",
      "Sentry turrets remain active in thermal-tracking mode."
    ],
    suggestion: "High yield target, but un-scanned docking risks turret fire.",
    actions: [
      {
        label: "SCAN",
        sublabel: "Thermal Sweep",
        icon: "scan",
        variant: "primary",
        isScan: true,
        cost: { fuel: -3 },
        scanBonus: 0.15,
        scanIntel: "Turret blind spots mapped. Boarding success +15%."
      },
      {
        label: "RAID VAULT",
        sublabel: "Armed Boarding",
        icon: "dock",
        variant: "default",
        cost: { crew: -7 },
        resolution: {
          successRate: 0.65,
          onSuccess: { resource: "fuel", min: 18, max: 30, text: "Deuterium drums hauled back to cargo bay." },
          onFail: { resource: "hull", min: -18, max: -12, text: "Sentry flak tore across the docking ring." }
        }
      },
      {
        label: "SALVAGE PLATES",
        sublabel: "Cut Bulkheads",
        icon: "warp",
        variant: "default",
        cost: { fuel: -5 },
        resolution: {
          successRate: 0.72,
          onSuccess: { resource: "hull", min: 12, max: 20, text: "Refinery titanium reinforced ship armor." },
          onFail: { resource: "crew", min: -14, max: -9, text: "Volatile flashburn injured EVA engineers." }
        }
      },
      {
        label: "IGNORE",
        sublabel: "Stay Clear",
        icon: "ignore",
        variant: "warning",
        cost: { fuel: -5 },
        resolution: {
          successRate: 1.0,
          onSuccess: { resource: "crew", min: 1, max: 4, text: "Avoided volatile debris field safely." },
          onFail: { resource: "hull", min: -5, max: -3, text: "Stray shrapnel pinged outer shields." }
        }
      }
    ]
  },

  ghost_frigate_01: {
    id: "ghost_frigate_01",
    type: "exploration",
    category: "// ENCOUNTER",
    title: "Ghost Frigate drifting dark with active cryo-reactors.",
    titleHighlight: "Ghost Frigate",
    description: [
      "Hull markings were wiped clean by decades of cosmic radiation.",
      "Biometric scanners show erratic anomalies deep inside the command deck.",
      "Black-box logs and intact fuel rods may still be recoverable."
    ],
    suggestion: "Proceed cautiously; biological or drone hazards are likely onboard.",
    actions: [
      {
        label: "SCAN",
        sublabel: "Bio-Scan Deck",
        icon: "scan",
        variant: "primary",
        isScan: true,
        cost: { fuel: -3 },
        scanBonus: 0.16,
        scanIntel: "Containment seals verified. Boarding odds increased +16%."
      },
      {
        label: "BOARD BRIDGE",
        sublabel: "Recover Logs",
        icon: "dock",
        variant: "default",
        cost: { hull: -6 },
        resolution: {
          successRate: 0.68,
          onSuccess: { resource: "crew", min: 12, max: 20, text: "Rescued surviving officer from stasis pod." },
          onFail: { resource: "crew", min: -16, max: -10, text: "Corrupted data-spike rattled neural links." }
        }
      },
      {
        label: "PULL FUEL RODS",
        sublabel: "Reactor Bay",
        icon: "warp",
        variant: "default",
        cost: { crew: -6 },
        resolution: {
          successRate: 0.66,
          onSuccess: { resource: "fuel", min: 14, max: 24, text: "Cryo-fuel rods extracted without leak." },
          onFail: { resource: "hull", min: -15, max: -9, text: "Coolant rupture corroded docking clamps." }
        }
      },
      {
        label: "WARP",
        sublabel: "Leave Wreck",
        icon: "ignore",
        variant: "warning",
        cost: { fuel: -7 },
        resolution: {
          successRate: 1.0,
          onSuccess: { resource: "crew", min: 2, max: 5, text: "Left the haunted vessel far astern." },
          onFail: { resource: "crew", min: -4, max: -2, text: "Eerie static lingered in comms." }
        }
      }
    ]
  },

  cryo_wreck_01: {
    id: "cryo_wreck_01",
    type: "exploration",
    category: "// ENCOUNTER",
    title: "Shattered Colony Ark surrounded by drifting cryo-pods.",
    titleHighlight: "Colony Ark",
    description: [
      "Hundreds of stasis capsules float amid fractured promenade glass.",
      "Only a handful of beacons still pulse with viable life signatures.",
      "Uncharted micrometeor streams sweep through the debris field."
    ],
    suggestion: "Time your tractor recovery carefully to avoid hull impacts.",
    actions: [
      {
        label: "RECOVER PODS",
        sublabel: "Tractor Sweep",
        icon: "dock",
        variant: "primary",
        cost: { fuel: -6 },
        resolution: {
          successRate: 0.74,
          onSuccess: { resource: "crew", min: 14, max: 24, text: "Colonists revived; ship complement bolstered." },
          onFail: { resource: "hull", min: -14, max: -8, text: "Debris cluster battered forward shields." }
        }
      },
      {
        label: "PATCH HULL",
        sublabel: "Use Ark Alloys",
        icon: "scan",
        variant: "default",
        cost: { crew: -5 },
        resolution: {
          successRate: 0.72,
          onSuccess: { resource: "hull", min: 14, max: 22, text: "Colony-grade hull alloys fused cleanly." },
          onFail: { resource: "crew", min: -12, max: -7, text: "Tether snap injured rigging crew." }
        }
      },
      {
        label: "IGNORE",
        sublabel: "Coast Through",
        icon: "ignore",
        variant: "warning",
        cost: { crew: -4 },
        resolution: {
          successRate: 1.0,
          onSuccess: { resource: "fuel", min: 3, max: 7, text: "Slipstream drift conserved fuel reserves." },
          onFail: { resource: "crew", min: -6, max: -3, text: "Leaving the pods lowered bridge morale." }
        }
      }
    ]
  },

  antimatter_rift_01: {
    id: "antimatter_rift_01",
    type: "hazard",
    category: "// CRITICAL WARNING",
    title: "Unstable Antimatter Fracture distorting local spacetime.",
    titleHighlight: "Antimatter Fracture",
    description: [
      "Violent radiation spikes hammer forward deflectors every few seconds.",
      "Magnetic scoops can draw immense fuel yield from the corona.",
      "Failure at this energy scale will severely damage ship systems."
    ],
    suggestion: "High-stakes encounter. Scan first or burn fuel to escape intact.",
    actions: [
      {
        label: "SCAN",
        sublabel: "Flux Analysis",
        icon: "scan",
        variant: "primary",
        isScan: true,
        cost: { fuel: -4 },
        scanBonus: 0.2,
        scanIntel: "Pulse interval locked! Magnetic scoop odds +20%."
      },
      {
        label: "MAG-SCOOP",
        sublabel: "Harvest Corona",
        icon: "dock",
        variant: "default",
        cost: { hull: -10 },
        resolution: {
          successRate: 0.58,
          onSuccess: { resource: "fuel", min: 22, max: 35, text: "Antimatter canisters filled to peak!" },
          onFail: { resource: "hull", min: -22, max: -14, text: "Corona flare buckled primary armor!" }
        }
      },
      {
        label: "SHIELD OVERDRIVE",
        sublabel: "Absorb Flux",
        icon: "warp",
        variant: "default",
        cost: { fuel: -8 },
        resolution: {
          successRate: 0.7,
          onSuccess: { resource: "hull", min: 14, max: 22, text: "Deflector matrices absorbed and recharged." },
          onFail: { resource: "crew", min: -16, max: -10, text: "Radiation bleed rattled bridge crew." }
        }
      },
      {
        label: "WARP",
        sublabel: "Emergency Burn",
        icon: "ignore",
        variant: "warning",
        cost: { fuel: -12 },
        resolution: {
          successRate: 0.9,
          onSuccess: { resource: "crew", min: 2, max: 6, text: "Clean vector out of fracture zone." },
          onFail: { resource: "hull", min: -12, max: -8, text: "Rift shockwave clipped port wing." }
        }
      }
    ]
  },

  citadel_reactor_01: {
    id: "citadel_reactor_01",
    type: "resource",
    category: "// ENCOUNTER",
    title: "Fortified Mining Citadel operating on rogue AI protocol.",
    titleHighlight: "Mining Citadel",
    description: [
      "Massive orbital smelters glow beneath armored blast shutters.",
      "AI defense subroutines demand an override or heavy assault.",
      "Deep vaults store military-grade armor kits and fusion cells."
    ],
    suggestion: "Crack the firewall or trade thruster burn to breach safely.",
    actions: [
      {
        label: "SCAN",
        sublabel: "Probe Firewall",
        icon: "scan",
        variant: "primary",
        isScan: true,
        cost: { fuel: -4 },
        scanBonus: 0.18,
        scanIntel: "Handshake exploit injected! Breach chance +18%."
      },
      {
        label: "BREACH VAULT",
        sublabel: "Override AI",
        icon: "dock",
        variant: "default",
        cost: { hull: -9 },
        resolution: {
          successRate: 0.64,
          onSuccess: { resource: "fuel", min: 20, max: 32, text: "Citadel fusion reserves transferred." },
          onFail: { resource: "hull", min: -20, max: -13, text: "Automated railguns scored direct hits!" }
        }
      },
      {
        label: "SALVAGE PLATING",
        sublabel: "Outer Bastion",
        icon: "warp",
        variant: "default",
        cost: { crew: -7 },
        resolution: {
          successRate: 0.68,
          onSuccess: { resource: "hull", min: 16, max: 26, text: "Bastion armor bolted onto chassis." },
          onFail: { resource: "crew", min: -15, max: -9, text: "Counter-boarding drones ambushed team." }
        }
      },
      {
        label: "WARP",
        sublabel: "Evade Perimeter",
        icon: "ignore",
        variant: "warning",
        cost: { fuel: -10 },
        resolution: {
          successRate: 0.92,
          onSuccess: { resource: "crew", min: 2, max: 5, text: "Slipped past citadel sensor cones." },
          onFail: { resource: "hull", min: -10, max: -6, text: "Warning shot grazed rear shield." }
        }
      }
    ]
  },

  leviathan_hulk_01: {
    id: "leviathan_hulk_01",
    type: "exploration",
    category: "// ENCOUNTER",
    title: "Colossal Dreadnought Hulk wedged inside an asteroid belt.",
    titleHighlight: "Dreadnought Hulk",
    description: [
      "A kilometer-long warship split cleanly by an ancient weapon.",
      "Emergency hangars still contain functional escape pods and armor plating.",
      "Shifting asteroid boulders threaten any docked vessel."
    ],
    suggestion: "High hull repair potential; watch out for shifting rockslides.",
    actions: [
      {
        label: "SEARCH HANGAR",
        sublabel: "Salvage Armor",
        icon: "dock",
        variant: "primary",
        cost: { fuel: -6 },
        resolution: {
          successRate: 0.66,
          onSuccess: { resource: "hull", min: 18, max: 28, text: "Dreadnought armor plates secured!" },
          onFail: { resource: "hull", min: -18, max: -12, text: "Asteroid boulder crushed docking bay." }
        }
      },
      {
        label: "OPEN STASIS BAY",
        sublabel: "Check Pods",
        icon: "scan",
        variant: "default",
        cost: { fuel: -5 },
        resolution: {
          successRate: 0.68,
          onSuccess: { resource: "crew", min: 14, max: 24, text: "Veteran crew awakened from deep cryo." },
          onFail: { resource: "crew", min: -16, max: -10, text: "Psychic residue inside the hulk took a toll." }
        }
      },
      {
        label: "WARP",
        sublabel: "Clear Belt",
        icon: "ignore",
        variant: "warning",
        cost: { fuel: -9 },
        resolution: {
          successRate: 1.0,
          onSuccess: { resource: "crew", min: 2, max: 5, text: "Navigated cleanly out of debris field." },
          onFail: { resource: "hull", min: -8, max: -5, text: "Minor asteroid impact during jump spool." }
        }
      }
    ]
  },

  void_maelstrom_01: {
    id: "void_maelstrom_01",
    type: "hazard",
    category: "// CRITICAL WARNING",
    title: "Subspace Maelstrom collapsing across the jump corridor.",
    titleHighlight: "Subspace Maelstrom",
    description: [
      "Dark lightning tears across dead space ahead of the bow.",
      "All three ship systems face intense stress if forced through the core.",
      "Timing the vortex eye could slingshot the ship with minimal burn."
    ],
    suggestion: "Use tactical judgment—survival takes priority over greed.",
    actions: [
      {
        label: "SLINGSHOT",
        sublabel: "Ride Vortex Eye",
        icon: "warp",
        variant: "primary",
        cost: { hull: -8 },
        resolution: {
          successRate: 0.65,
          onSuccess: { resource: "fuel", min: 16, max: 26, text: "Gravity slingshot saved massive fuel!" },
          onFail: { resource: "hull", min: -20, max: -12, text: "Vortex slammed shields across the bow." }
        }
      },
      {
        label: "BRACE BRIDGE",
        sublabel: "Full Containment",
        icon: "dock",
        variant: "default",
        cost: { fuel: -9 },
        resolution: {
          successRate: 0.78,
          onSuccess: { resource: "crew", min: 8, max: 14, text: "Crew held steady through the storm." },
          onFail: { resource: "crew", min: -16, max: -10, text: "Subspace feedback overwhelmed crew nerves." }
        }
      },
      {
        label: "EMERGENCY WARP",
        sublabel: "Burn Reserves",
        icon: "ignore",
        variant: "warning",
        cost: { fuel: -14 },
        resolution: {
          successRate: 0.95,
          onSuccess: { resource: "hull", min: 2, max: 6, text: "Jumped clear of the collapsing corridor." },
          onFail: { resource: "hull", min: -10, max: -6, text: "Shear wave nicked engine nacelles." }
        }
      }
    ]
  },

  event_void_leviathan: {
    id: "event_void_leviathan",
    type: "hazard",
    category: "// CRITICAL WARNING",
    title: "MASSIVE BIOLOGICAL ANOMALY DETECTED",
    titleHighlight: "BIOLOGICAL ANOMALY",
    description: [
      "Warning: Planetary-scale biological signature detected in the nebula ahead.",
      "A colossal astral leviathan is devouring the surrounding dark matter.",
      "High-purity condensed fuel crystals encrust its hide, though closing in risks tearing the hull apart."
    ],
    suggestion: "Evasion is the primary survival protocol unless fuel reserves are nearly depleted.",
    actions: [
      {
        label: "EVADE",
        sublabel: "Emergency Burn",
        icon: "warp",
        variant: "primary",
        cost: { fuel: -15 },
        resolution: {
          successRate: 1.0,
          onSuccess: {
            resource: "none",
            text: "Successfully altered course. Escaped the entity's gravity well."
          }
        }
      },
      {
        label: "HARPOON",
        sublabel: "Risky Harvest",
        icon: "dock",
        variant: "warning",
        cost: { hull: -10 },
        resolution: {
          successRate: 0.4,
          onSuccess: {
            resource: "fuel",
            min: 40,
            max: 60,
            text: "Incredible haul! Harvested ultra-dense fuel crystals."
          },
          onFail: {
            resource: "hull",
            min: -30,
            max: -45,
            text: "CRITICAL DAMAGE! The entity swiped the ship with a massive tendril."
          }
        }
      }
    ]
  },

  event_rogue_ai_core: {
    id: "event_rogue_ai_core",
    type: "derelict",
    category: "// CRITICAL WARNING",
    title: "ANCIENT DYSON SWARM FRAGMENT",
    titleHighlight: "DYSON SWARM",
    description: [
      "Discovered a drifting fragment of an ancient Dyson sphere with an active core.",
      "Comms channels were forcefully hijacked by a rogue AI calling itself 'Architect' broadcasting a memetic virus.",
      "Crew neural links are rapidly degrading, yet the core may house ultimate shield upgrade protocols."
    ],
    suggestion: "Memetic virus spreading—non-combat personnel must avoid direct terminal contact.",
    actions: [
      {
        label: "INTERFACE",
        sublabel: "Force Uplink",
        icon: "scan",
        variant: "warning",
        cost: { crew: -25 },
        resolution: {
          successRate: 0.5,
          onSuccess: {
            resource: "hull",
            min: 50,
            max: 70,
            text: "AI purged. Advanced shield protocols downloaded successfully."
          },
          onFail: {
            resource: "crew",
            min: -20,
            max: -30,
            text: "Neural breach! Several crew members went violently insane."
          }
        }
      },
      {
        label: "PURGE & FLEE",
        sublabel: "Sever Connection",
        icon: "ignore",
        variant: "primary",
        cost: { crew: -10, fuel: -5 },
        resolution: {
          successRate: 1.0,
          onSuccess: {
            resource: "none",
            text: "Systems isolated. Minimal cognitive damage sustained."
          }
        }
      }
    ]
  },

  event_temporal_rift: {
    id: "event_temporal_rift",
    type: "anomaly",
    category: "// CRITICAL WARNING",
    title: "TEMPORAL FRACTURE HORIZON",
    titleHighlight: "TEMPORAL FRACTURE",
    description: [
      "The physical laws of spacetime have collapsed here, tearing open a temporal fracture.",
      "Hundreds of identical shipwrecks matching our own hull signature appear on radar.",
      "A distress signal echoes from the future—transmitted in your own voice."
    ],
    suggestion: "Crossing the rift may reset everything—or annihilate the vessel entirely.",
    actions: [
      {
        label: "NAVIGATE AROUND",
        sublabel: "Wide Detour",
        icon: "warp",
        variant: "primary",
        cost: { fuel: -20 },
        resolution: {
          successRate: 1.0,
          onSuccess: {
            resource: "none",
            text: "Burned massive fuel to escape the time dilation field."
          }
        }
      },
      {
        label: "DIVE THROUGH",
        sublabel: "Enter Fracture",
        icon: "scan",
        variant: "warning",
        cost: {},
        resolution: {
          successRate: 0.33,
          onSuccess: {
            resource: "all",
            min: 100,
            max: 100,
            text: "MIRACLE: Merged with a successful timeline. All systems fully restored!"
          },
          onFail: {
            resource: "hull",
            min: -50,
            max: -80,
            text: "PARADOX: The ship was torn apart by contradictory physical laws."
          }
        }
      }
    ]
  }
};

window.VOID_GAME_OVER = {
  fuel: {
    id: "gameover_fuel",
    type: "exploration",
    category: "// CRITICAL WARNING // FUEL DEPLETED",
    title: "MISSION FAILED: Fusion fuel exhausted in deep space.",
    titleHighlight: "Fusion fuel exhausted",
    description: [
      "Main reactor output flatlined as the final deuterium reserves ran dry.",
      "Life support heating faded into an endless, silent sub-zero drift.",
      "VOID WALKER remains an unmarked tomb among distant stars."
    ],
    suggestion: "Prioritize Mining Stations and Outposts whenever Fuel drops below 25%."
  },
  hull: {
    id: "gameover_hull",
    type: "hazard",
    category: "// CRITICAL WARNING // HULL BREACHED",
    title: "MISSION FAILED: Primary hull integrity collapsed to zero.",
    titleHighlight: "hull integrity collapsed",
    description: [
      "Shield emitters shattered under catastrophic structural stress.",
      "Decompression alarms echoed for two seconds before vacuum claimed the bridge.",
      "Telemetry black-box transmission terminated mid-pulse."
    ],
    suggestion: "Run SCAN sweeps before high-risk docking and repair Hull at drydocks."
  },
  crew: {
    id: "gameover_crew",
    type: "hazard",
    category: "// CRITICAL WARNING // CREW LOST",
    title: "MISSION FAILED: Crew sanity and vitals lost to the void.",
    titleHighlight: "Crew sanity and vitals lost",
    description: [
      "Relentless deep-space isolation and trauma broke the bridge complement.",
      "Autopilot continues blindly along an empty trajectory into dark space.",
      "Only static whispers remain on internal ship recorders."
    ],
    suggestion: "Rescue cryo-pods and schedule drydock rest before Crew drops critical."
  }
};
