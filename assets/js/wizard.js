/* 3rdGen Rescue — Symptom Triage Wizard.
 * Deterministic, safety-first first-pass guidance. No data leaves the browser.
 */
(function () {
  "use strict";

  var card = document.getElementById("wizard-card");
  if (!card) return;
  var progress = document.getElementById("wizard-progress");
  var progressBar = document.getElementById("wizard-progress-bar");
  var stepLabel = document.getElementById("wizard-step-label");
  var stepCount = document.getElementById("wizard-step-count");

  var track = function (name) {
    if (window.TGR && typeof window.TGR.track === "function") window.TGR.track(name);
  };

  var ICONS = {
    heat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 14.76V5a2 2 0 0 0-4 0v9.76a4 4 0 1 0 4 0Z"/><path d="M12 9v7"/></svg>',
    key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="4"/><path d="m11 12 8-8 3 3-2 2 2 2-3 3-2-2-2 2"/></svg>',
    engine: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 10h2l2-3h6v3h3l2 3v5h-4l-2 2H8l-2-2H3v-5l2-1v-2Z"/><path d="M9 7V5h5v2"/></svg>',
    thermometer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13V5a2 2 0 1 1 4 0v8a4 4 0 1 1-4 0Z"/><path d="M12 9v8"/></svg>',
    warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 10 18H2L12 3Z"/><path d="M12 9v5"/><path d="M12 17.5v.01"/></svg>',
    gauge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18a8 8 0 1 1 16 0"/><path d="m12 14 4-5"/><path d="M7 18h10"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m13 2-8 12h6l-1 8 8-12h-6l1-8Z"/></svg>',
    clipboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 10h6M9 14h6M9 18h4"/></svg>',
    question: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-1 .7-1.5 1.3-1.5 2.5"/><path d="M12 17.5v.01"/></svg>'
  };

  var START_CARDS = [
    { id: "overheat", title: "Overheating / running hot", desc: "Gauge climbing, coolant loss, steam or white smoke.", icon: "heat" },
    { id: "nostart", title: "Cranks, but won’t start", desc: "Starter turns the engine, but it won’t fire up.", icon: "key" },
    { id: "stalls", title: "Starts, then cuts out", desc: "Fires briefly or dies shortly after starting.", icon: "engine" },
    { id: "hotstart", title: "Hard to start when hot", desc: "Starts fine cold, struggles after shutdown.", icon: "thermometer" },
    { id: "coldstart", title: "Hard to start when cold", desc: "Long cranking, rough idle or white smoke on cold start.", icon: "thermometer" },
    { id: "codes", title: "Check Engine / warning light", desc: "Solid or flashing light, or you have codes to decode.", icon: "warning" },
    { id: "running", title: "Rough running / power loss / smoke", desc: "Misfire, knock, black smoke or no power.", icon: "gauge" },
    { id: "trans", title: "Transmission / shifting", desc: "Slipping, harsh shifts, limp mode or fluid concerns.", icon: "gear" },
    { id: "electrical", title: "Electrical / 4WD / no power", desc: "Dead electrics, intermittent faults, 4WD light.", icon: "bolt" },
    { id: "buying", title: "Buying one", desc: "Pre-purchase checks before you hand over cash.", icon: "clipboard" },
    { id: "unsure", title: "Not sure where to start", desc: "Something feels off but you can’t pin it down.", icon: "question" }
  ];

  var ENGINES = [
    { value: "1kz", label: "1KZ-TE · 3.0 turbo diesel", desc: "Hilux Surf, Prado 90, HiAce and some 4Runner markets" },
    { value: "5vz", label: "5VZ-FE · 3.4 V6 petrol", desc: "3rd-gen 4Runner (1996–2002, mostly US market)" },
    { value: "3rz", label: "3RZ-FE · 2.7 four petrol", desc: "3rd-gen 4Runner (1996–2002, mostly US market)" },
    { value: "other", label: "Not sure / other engine", desc: "We’ll keep the guidance general and safe" }
  ];
  function engineQuestion() {
    return { id: "engine", title: "Which engine is in your truck?", help: "Engine code is the fastest way to avoid petrol-versus-diesel advice.", options: ENGINES };
  }

  var FLOWS = {
    overheat: [
      engineQuestion(),
      { id: "overheat_when", title: "When does it run hot?", help: "Load and idle point to different parts of the cooling system.", options: [
        { value: "idle", label: "At idle or in slow traffic", desc: "Gauge climbs when there is little airflow" },
        { value: "load", label: "On hills, under load or towing", desc: "Climbs when the engine is working hardest" },
        { value: "highway", label: "At steady highway speed", desc: "Climbs once the engine is working continuously" },
        { value: "unknown", label: "Not sure yet", desc: "It has only happened once or twice" }
      ]},
      { id: "coolant_loss", title: "Is it losing coolant?", help: "Check the radiator and overflow bottle when the engine is cold.", options: [
        { value: "leak", label: "Yes — I can see a leak or drips", desc: "Hoses, radiator, water pump area, heater core" },
        { value: "none_but_low", label: "Level keeps dropping, no visible leak", desc: "It needs topping up again and again" },
        { value: "no", label: "Level looks steady", desc: "No obvious loss so far" },
        { value: "unknown", label: "Haven’t checked properly", desc: "Only look when cold" }
      ]},
      { id: "smoke", title: "Any white smoke or steam?", help: "White smoke from the exhaust is different from steam from the overflow bottle.", options: [
        { value: "white", label: "White smoke from the exhaust", desc: "Especially at idle or after startup" },
        { value: "none", label: "No white smoke", desc: "Exhaust looks normal" },
        { value: "unknown", label: "Not sure", desc: "Haven’t watched it closely" }
      ]},
      { id: "oil", title: "What does the engine oil look like?", help: "Milky or frothy oil can mean coolant is mixing with oil.", options: [
        { value: "milky", label: "Milky / frothy / overfull", desc: "Or mayo under the oil cap" },
        { value: "normal", label: "Looks like normal oil", desc: "Dark or amber, not milky" },
        { value: "unknown", label: "Haven’t checked", desc: "Check on level ground when cold" }
      ]}
    ],
    nostart: [
      engineQuestion(),
      { id: "crank", title: "What happens when you turn the key?", help: "Crank speed splits battery/starter problems from fuel, glow and compression.", options: [
        { value: "strong", label: "Cranks strongly and evenly", desc: "Sounds normal, just won’t fire" },
        { value: "slow", label: "Cranks slowly / dash lights dim", desc: "Battery, cables, earths or starter draw" },
        { value: "click", label: "Single click or nothing", desc: "No crank, or only a relay click" }
      ]},
      { id: "cel", title: "Does the Check Engine light come on with key ON?", help: "Before cranking, the warning lamp should self-test. No lamp can mean the ECU has no power or the bulb is out.", options: [
        { value: "cel_on", label: "Yes, it comes on", desc: "Then may go out or stay on" },
        { value: "cel_off", label: "No, it never lights up", desc: "Nothing in the cluster when key is ON" },
        { value: "codes", label: "It is on and I have codes", desc: "I have read or been given code numbers" },
        { value: "unknown", label: "Not sure", desc: "Haven’t watched the dash closely" }
      ]},
      { id: "primer", title: "Diesel only: what does the hand primer do?", help: "If petrol, choose “Not a diesel / not checked”.", options: [
        { value: "firm", label: "Pumps up firm and stays firm", desc: "Good sign for supply prime" },
        { value: "soft", label: "Stays soft or won’t firm up", desc: "Air, filter restriction or supply problem" },
        { value: "na", label: "Not a diesel / not checked", desc: "Petrol engine or haven’t tried" }
      ]},
      { id: "smoke", title: "Any smoke while cranking?", help: "Smoke type changes the suspect list.", options: [
        { value: "white", label: "White smoke while cranking", desc: "Unburnt fuel or coolant" },
        { value: "black", label: "Black smoke while cranking", desc: "Too much fuel or restricted air" },
        { value: "none", label: "No smoke", desc: "Just cranks" },
        { value: "unknown", label: "Not sure", desc: "Hard to see" }
      ]}
    ],
    stalls: [
      engineQuestion(),
      { id: "stall_pattern", title: "When does it cut out?", help: "Timing is the biggest clue.", options: [
        { value: "immediate", label: "Almost immediately after firing", desc: "Runs for a second or a few seconds, then dies" },
        { value: "warmup", label: "After a few minutes / once warming up", desc: "Runs, then stumbles or dies at idle" },
        { value: "load", label: "Under acceleration or load", desc: "Cuts out when you ask for power" },
        { value: "random", label: "Randomly", desc: "No clear pattern yet" }
      ]},
      { id: "immobiliser", title: "Any immobiliser / key warning light?", help: "A flashing key or security symbol can stop the engine shortly after start.", options: [
        { value: "flashing", label: "Yes, flashing or staying on", desc: "Key/security symbol on the dash" },
        { value: "none", label: "No security light", desc: "Only normal warning lamps" },
        { value: "unknown", label: "Not sure", desc: "Haven’t checked" }
      ]},
      { id: "primer", title: "Diesel only: what does the hand primer do?", help: "If petrol, choose “Not a diesel / not checked”.", options: [
        { value: "firm", label: "Pumps up firm and stays firm", desc: "Supply prime looks okay" },
        { value: "soft", label: "Stays soft", desc: "Air or supply restriction may be the cause" },
        { value: "na", label: "Not a diesel / not checked", desc: "" }
      ]},
      { id: "smoke", title: "What smoke do you see?", help: "Look in a mirror or have someone watch safely.", options: [
        { value: "white", label: "White smoke", desc: "Unburnt fuel or coolant" },
        { value: "black", label: "Black smoke", desc: "Rich or restricted air" },
        { value: "none", label: "No smoke", desc: "It just dies" },
        { value: "unknown", label: "Not sure", desc: "" }
      ]}
    ],
    hotstart: [
      engineQuestion(),
      { id: "hot_timing", title: "How long after shutting it off does it struggle?", help: "Heat soak is the trigger, so the exact window matters.", options: [
        { value: "immediate", label: "Within 1–2 minutes of shutdown", desc: "Restarts almost straight away but fights you" },
        { value: "minutes", label: "After 5–30 minutes", desc: "Typical heat-soak window" },
        { value: "long", label: "After an hour or more / only in hot weather", desc: "Still warm, not fully cold" }
      ]},
      { id: "primer", title: "Diesel only: what does the primer do when it is hot?", help: "Test before cranking, engine off. If petrol choose the last option.", options: [
        { value: "firm", label: "Stays firm", desc: "Supply side looks okay" },
        { value: "soft", label: "Feels soft / needs several pumps", desc: "Air or supply problem, especially when hot" },
        { value: "na", label: "Not a diesel / not checked", desc: "" }
      ]},
      { id: "smoke", title: "What comes out while it struggles?", help: "Colour helps separate fuel from coolant.", options: [
        { value: "white", label: "White smoke", desc: "Could be unburnt fuel or coolant" },
        { value: "black", label: "Black smoke", desc: "Rich or air-restricted" },
        { value: "none", label: "No smoke", desc: "Just slow to catch" },
        { value: "unknown", label: "Not sure", desc: "" }
      ]},
      { id: "code_status", title: "Any warning light or codes?", help: "A stored code can change the order completely.", options: [
        { value: "yes", label: "Yes — light on or codes stored", desc: "I can get the code numbers" },
        { value: "no", label: "No warning lights", desc: "Dash looks normal" },
        { value: "unknown", label: "Not sure", desc: "" }
      ]}
    ],
    coldstart: [
      engineQuestion(),
      { id: "glow_light", title: "Diesel only: what does the glow light do?", help: "If petrol choose “Not a diesel / not checked”.", options: [
        { value: "normal", label: "Stays on for several seconds then goes out", desc: "Looks like a normal wait cycle" },
        { value: "brief", label: "Flashes briefly or goes out almost immediately", desc: "Glow cycle may be too short or interrupted" },
        { value: "none", label: "Never comes on", desc: "Bulb, ECU or glow controller" },
        { value: "na", label: "Not a diesel / not checked", desc: "" }
      ]},
      { id: "temp", title: "How cold is it when this happens?", help: "Ambient temperature is part of the evidence.", options: [
        { value: "freezing", label: "Around freezing or below", desc: "0°C / 32°F or colder" },
        { value: "cold", label: "Cold morning / cold engine", desc: "Typical overnight cold start" },
        { value: "mild", label: "Mild weather too", desc: "Not only in winter" }
      ]},
      { id: "smoke", title: "What smoke do you see on cold start?", help: "Grey/white haze for a few seconds can be normal on a diesel; thick smoke that hangs is not.", options: [
        { value: "heavy_white", label: "Thick white smoke that hangs around", desc: "Especially after it fires" },
        { value: "light", label: "Brief light grey/white haze", desc: "Clears within seconds" },
        { value: "black", label: "Black smoke", desc: "Rich or air-restricted" },
        { value: "none", label: "None", desc: "No smoke" }
      ]},
      { id: "primer", title: "Diesel only: what does the primer do?", help: "If petrol choose the last option.", options: [
        { value: "firm", label: "Stays firm", desc: "" },
        { value: "soft", label: "Soft / needs pumping", desc: "Air or supply issue" },
        { value: "na", label: "Not a diesel / not checked", desc: "" }
      ]}
    ],
    codes: [
      engineQuestion(),
      { id: "cel_state", title: "What is the warning light doing?", help: "Solid and flashing lights mean different things.", options: [
        { value: "solid", label: "Check Engine light stays on solid", desc: "With engine running" },
        { value: "flashing", label: "Check Engine light is flashing", desc: "Especially while driving — flashing can mean stop" },
        { value: "warning", label: "A different warning light (4WD, AT, glow, etc.)", desc: "Tell us which one when you send results" },
        { value: "stored", label: "No light now, but codes are stored", desc: "Read previously or pending" }
      ]},
      { id: "drivability", title: "How does it run?", help: "A code on a healthy engine is lower priority than a code on a stalling engine.", options: [
        { value: "fine", label: "Runs and drives normally", desc: "No obvious symptom" },
        { value: "poor", label: "Runs rough / lacks power / poor cold start", desc: "Noticeable driveability issue" },
        { value: "nostart", label: "Won’t start or cuts out", desc: "Currently off the road" }
      ]},
      { id: "code_numbers", title: "Do you have the code number(s)?", help: "If no, the first step in the report is how to read them.", options: [
        { value: "have", label: "Yes — I have the code numbers", desc: "I’ll include them in a review or read the guide" },
        { value: "no", label: "No — not yet", desc: "I need to learn how to read them" }
      ]}
    ],
    running: [
      engineQuestion(),
      { id: "run_symptom", title: "What is the main symptom?", help: "Pick the one that worries you most.", options: [
        { value: "misfire", label: "Misfire / shaking / uneven idle", desc: "Pulsing, stumbling or shaking" },
        { value: "power", label: "Loss of power / won’t rev cleanly", desc: "Feels held back, especially uphill" },
        { value: "smoke_black", label: "Black smoke", desc: "Especially under acceleration" },
        { value: "smoke_white", label: "White smoke while running", desc: "Especially once warm" },
        { value: "knock", label: "Knocking or ticking noise", desc: "New or getting worse" }
      ]},
      { id: "run_when", title: "When does it happen?", help: "", options: [
        { value: "idle", label: "At idle", desc: "" },
        { value: "load", label: "Under acceleration or load", desc: "" },
        { value: "cold", label: "Only when cold", desc: "" },
        { value: "always", label: "All the time / getting worse", desc: "" }
      ]},
      { id: "cel", title: "Any warning light or codes?", help: "", options: [
        { value: "yes", label: "Yes", desc: "Light on or codes stored" },
        { value: "no", label: "No", desc: "" },
        { value: "unknown", label: "Not sure", desc: "" }
      ]},
      { id: "fluids", title: "Any fluid clues?", help: "Check oil and coolant when cold.", options: [
        { value: "coolant_loss", label: "Coolant dropping / overheating", desc: "" },
        { value: "milky", label: "Milky oil or oil in coolant", desc: "" },
        { value: "low_oil", label: "Oil level low", desc: "" },
        { value: "none", label: "Fluids look normal", desc: "" }
      ]}
    ],
    trans: [
      { id: "trans_unit", title: "Which transmission / model?", help: "Automatic transmissions vary by engine and market.", options: [
        { value: "1kz_a343f", label: "1KZ-TE Surf / Prado 90 · A343F automatic", desc: "4-speed automatic" },
        { value: "4runner_auto", label: "3rd-gen 4Runner automatic", desc: "5VZ-FE or 3RZ-FE" },
        { value: "manual", label: "Manual gearbox", desc: "Clutch or gearbox concern" },
        { value: "other", label: "Not sure / other", desc: "" }
      ]},
      { id: "trans_issue", title: "What is it doing?", help: "", options: [
        { value: "slipping", label: "Slipping / revs flare between shifts", desc: "Engine revs rise without matching acceleration" },
        { value: "harsh", label: "Harsh or delayed shifts", desc: "Clunks or hangs before engaging" },
        { value: "limp", label: "Stuck in one gear / limp mode", desc: "Won’t shift or feels stuck in third" },
        { value: "leak", label: "Leak or unusual fluid level", desc: "Drips or low dipstick" },
        { value: "light", label: "AT / OD light flashing", desc: "Warning light on the dash" }
      ]},
      { id: "fluid", title: "What does the automatic transmission fluid look like?", help: "Check level on level ground per the manual. Red is usually healthy; brown smells burnt; milky/pink is serious.", options: [
        { value: "red", label: "Red / pinkish and clean", desc: "" },
        { value: "brown", label: "Brown / dark / smells burnt", desc: "" },
        { value: "milky", label: "Milky / strawberry milkshake", desc: "Coolant and ATF may be mixing" },
        { value: "unknown", label: "Not checked / not sure", desc: "" }
      ]},
      { id: "od_light", title: "Is the OD / AT warning light flashing?", help: "", options: [
        { value: "yes", label: "Yes", desc: "Flashing or on" },
        { value: "no", label: "No", desc: "" },
        { value: "unknown", label: "Not sure", desc: "" }
      ]}
    ],
    electrical: [
      engineQuestion(),
      { id: "elec_issue", title: "What is the electrical symptom?", help: "", options: [
        { value: "no_power", label: "No power / dead electrics / slow crank", desc: "Lights dim, no start or weak starter" },
        { value: "4wd", label: "4WD light flashing or won’t engage", desc: "Transfer case / 4WD selection issue" },
        { value: "intermittent", label: "Intermittent dead dash / lights / starting", desc: "Comes and goes" },
        { value: "other", label: "Windows, locks, gauges or other", desc: "Body electrical fault" }
      ]},
      { id: "battery_age", title: "How old is the battery?", help: "", options: [
        { value: "new", label: "Under 2 years old", desc: "" },
        { value: "old", label: "3+ years or unknown", desc: "" },
        { value: "unknown", label: "Not sure", desc: "" }
      ]},
      { id: "recent_work", title: "Any recent work, jump-start, wash or flat battery?", help: "", options: [
        { value: "yes", label: "Yes", desc: "Recent battery change, jump start, wash, alternator or welding" },
        { value: "no", label: "No", desc: "Nothing obvious changed" }
      ]}
    ],
    buying: [
      { id: "buy_model", title: "Which truck are you looking at?", help: "", options: [
        { value: "surf", label: "Hilux Surf (KZN185 / KZN130)", desc: "JDM / NZ / UK diesel" },
        { value: "prado", label: "Land Cruiser Prado 90 / Colorado", desc: "1KZ-TE diesel" },
        { value: "4runner", label: "3rd-gen 4Runner (1996–2002)", desc: "US / petrol, sometimes imported diesel" },
        { value: "unsure", label: "Not sure yet", desc: "" }
      ]},
      { id: "buy_rust", title: "What have you seen underneath and around the body?", help: "Look at the frame, rear wheel arches, sills, tailgate and windscreen surround.", options: [
        { value: "clean", label: "Looks clean so far", desc: "No obvious rust" },
        { value: "surface", label: "Surface rust only", desc: "Cosmetic, no flaking or holes" },
        { value: "serious", label: "Flaking, holes or heavily crusted", desc: "Frame, arches, sills or body mounts" },
        { value: "unknown", label: "Haven’t inspected it yet", desc: "" }
      ]},
      { id: "buy_cooling", title: "Any cooling or head warning signs?", help: "", options: [
        { value: "none", label: "None so far", desc: "Coolant looks clean, no smoke, gauge normal" },
        { value: "white_smoke", label: "White smoke at idle", desc: "" },
        { value: "coolant_loss", label: "Coolant loss / overheating history", desc: "Seller mentions top-ups or overheating" },
        { value: "unknown", label: "Not checked yet", desc: "" }
      ]},
      { id: "buy_trans", title: "Any transmission or 4WD concerns?", help: "", options: [
        { value: "none", label: "None so far", desc: "Shifts and selects 4WD normally" },
        { value: "concern", label: "Yes — fluid, shifting or 4WD issue", desc: "" },
        { value: "unknown", label: "Haven’t tested it yet", desc: "" }
      ]}
    ],
    unsure: [
      engineQuestion(),
      { id: "unsure_area", title: "Which area feels most likely?", help: "A rough direction is enough.", options: [
        { value: "heat", label: "Temperature / coolant", desc: "" },
        { value: "start", label: "Starting or battery", desc: "" },
        { value: "drive", label: "Running, power or smoke", desc: "" },
        { value: "electrical", label: "Electrical / warning lights", desc: "" },
        { value: "noise", label: "Noise, vibration or leak", desc: "" }
      ]},
      { id: "unsure_start", title: "Has it left you stranded or is it getting worse?", help: "", options: [
        { value: "stranded", label: "Yes — it won’t start or isn’t safe to drive", desc: "" },
        { value: "worse", label: "Getting worse", desc: "" },
        { value: "stable", label: "Stable for now", desc: "" }
      ]}
    ]
  };

  var state = { symptom: null, qIndex: 0, answers: {}, started: false, completed: false };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function flow() { return FLOWS[state.symptom] || FLOWS.unsure; }
  function currentQuestion() { return flow()[state.qIndex]; }
  function a(id) { return state.answers[id]; }
  function isDiesel() { return a("engine") === "1kz"; }
  function isPetrol() { return a("engine") === "5vz" || a("engine") === "3rz"; }
  function engineName() {
    return { "1kz": "1KZ-TE", "5vz": "5VZ-FE", "3rz": "3RZ-FE" }[a("engine")] || "your engine";
  }

  function setProgress(visible) {
    if (!progress) return;
    progress.hidden = !visible;
    if (visible) {
      var pct = Math.round(((state.qIndex) / flow().length) * 100);
      if (progressBar) progressBar.style.width = Math.max(6, pct) + "%";
      if (stepLabel) stepLabel.textContent = "Question " + (state.qIndex + 1);
      if (stepCount) stepCount.textContent = (state.qIndex + 1) + " / " + flow().length;
    }
  }

  function focusCard() {
    card.setAttribute("tabindex", "-1");
    try { card.focus({ preventScroll: true }); } catch (e) { card.focus(); }
    var top = card.getBoundingClientRect().top + window.pageYOffset - 100;
    if (window.pageYOffset > top || window.pageYOffset < top - window.innerHeight) {
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }
  }

  function trackStartOnce() {
    if (!state.started) {
      state.started = true;
      track("evt-wizard-start");
    }
  }

  function renderStart() {
    if (progress) progress.hidden = true;
    card.innerHTML =
      '<h2>Pick the closest symptom.</h2>' +
      '<p class="lead">You can go back at any time. Nothing is sent to us and no email is needed.</p>' +
      '<div class="wizard-start-grid">' +
      START_CARDS.map(function (c) {
        return '<button type="button" class="wizard-start-card" data-symptom="' + c.id + '">' +
          '<span class="wizard-start-card__icon" aria-hidden="true">' + ICONS[c.icon] + '</span>' +
          '<strong>' + esc(c.title) + '</strong><span>' + esc(c.desc) + '</span></button>';
      }).join("") +
      '</div>';
    card.querySelectorAll("[data-symptom]").forEach(function (btn) {
      btn.addEventListener("click", function () { startSymptom(btn.getAttribute("data-symptom")); });
    });
  }

  function startSymptom(id) {
    if (!FLOWS[id]) id = "unsure";
    state.symptom = id;
    state.qIndex = 0;
    state.answers = {};
    state.completed = false;
    trackStartOnce();
    track("evt-wizard-" + id + "-start");
    renderQuestion();
  }

  function renderQuestion() {
    var q = currentQuestion();
    setProgress(true);
    var selected = state.answers[q.id];
    card.innerHTML =
      '<h2 id="wizard-question-title" tabindex="-1">' + esc(q.title) + '</h2>' +
      (q.help ? '<p class="lead">' + esc(q.help) + '</p>' : '') +
      '<div class="wizard-options" role="radiogroup" aria-labelledby="wizard-question-title">' +
      q.options.map(function (o, idx) {
        var id = "opt-" + q.id + "-" + idx;
        return '<label class="wizard-option" for="' + id + '">' +
          '<input type="radio" id="' + id + '" name="' + q.id + '" value="' + o.value + '"' + (selected === o.value ? " checked" : "") + '>' +
          '<span class="wizard-option__radio" aria-hidden="true"></span>' +
          '<span class="wizard-option__text"><strong>' + esc(o.label) + '</strong>' +
          (o.desc ? '<small>' + esc(o.desc) + '</small>' : '') + '</span></label>';
      }).join("") +
      '</div>' +
      '<div class="wizard-actions">' +
      '<button type="button" class="btn btn--ghost btn--sm" id="wizard-back">' + (state.qIndex === 0 ? "← Start over" : "← Back") + '</button>' +
      '<button type="button" class="btn btn--primary" id="wizard-next">' + (state.qIndex === flow().length - 1 ? "See my first-pass plan" : "Next question") + ' <span class="arrow" aria-hidden="true">→</span></button>' +
      '</div>';

    card.querySelectorAll('input[type="radio"]').forEach(function (input) {
      input.addEventListener("change", function () {
        state.answers[q.id] = input.value;
      });
    });
    var nextBtn = document.getElementById("wizard-next");
    nextBtn.addEventListener("click", function () {
      if (!state.answers[q.id]) {
        if (window.TGR && window.TGR.toast) window.TGR.toast("Pick the closest option to continue.");
        var first = card.querySelector('input[type="radio"]');
        if (first) first.focus();
        return;
      }
      if (state.qIndex >= flow().length - 1) {
        renderResult();
      } else {
        state.qIndex += 1;
        renderQuestion();
        focusCard();
      }
    });
    document.getElementById("wizard-back").addEventListener("click", function () {
      if (state.qIndex === 0) {
        state.symptom = null; state.answers = {}; state.qIndex = 0;
        renderStart(); focusCard();
      } else {
        state.qIndex -= 1; renderQuestion(); focusCard();
      }
    });
    // Enter key advances when a radio is focused
    card.querySelectorAll('input[type="radio"]').forEach(function (input) {
      input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { e.preventDefault(); nextBtn.click(); }
      });
    });
  }

  function list(items, cls) {
    if (!items || !items.length) return "";
    return '<ul class="result-list ' + (cls || "") + '">' + items.map(function (item) {
      if (typeof item === "string") return '<li>' + esc(item) + '</li>';
      return '<li><span><strong>' + esc(item.title) + '</strong>' + (item.detail ? " — " + esc(item.detail) : "") + '</span></li>';
    }).join("") + '</ul>';
  }

  function evaluate() {
    var x = state.answers;
    var problem = state.symptom;

    // ---------------- OVERHEATING ----------------
    if (problem === "overheat") {
      var combustion = x.coolant_loss === "none_but_low" || x.smoke === "white" || x.oil === "milky";
      if (combustion) {
        return {
          urgency: "urgent",
          badge: "Stop driving until tested",
          title: "Treat this as a possible combustion leak until a test says otherwise.",
          summary: "Coolant that disappears with no visible leak, white smoke or milky oil can mean exhaust gas is pressurising the cooling system — a head gasket or a cracked head. On a 1KZ-TE that risk deserves respect, but it still needs a proper test before anyone pulls the head.",
          redFlags: [
            "Temperature gauge climbing into the red, steam or boiling coolant: pull over safely and shut it down.",
            "Never open the radiator cap while the engine is hot, and never pour cold water on a hot engine.",
            "Milky oil, oil in the coolant, or white smoke that hangs around: do not drive it to \"see if it clears\"."
          ],
          checks: [
            { title: "Stop driving and let it cool", detail: "Arrange a tow or park it until you can test properly. An overheated 1KZ-TE can warp or crack a head quickly." },
            { title: "Pressure-test the cooling system", detail: "A workshop or competent DIY kit can pressurise the system and reveal external leaks versus internal loss. Record what happens and how fast pressure drops." },
            { title: "Test for combustion gas in the coolant", detail: "A chemical block tester at the radiator neck is a common first check. Bubbles or a hose that goes rock-hard are clues, not proof on their own." },
            { title: "Check oil and coolant condition", detail: "Milky oil or mayonnaise under the cap raises urgency. A clean dipstick does not rule out a small combustion leak." },
            { title: "Only then authorise head work", detail: "If tests point to combustion leakage, get a written quote for leak-down / head inspection. Ask exactly what is being replaced and why." }
          ],
          avoid: [
            "Do not approve a head gasket or cylinder head replacement before a pressure test and combustion-gas test.",
            "Do not add stop-leak products or \"upgrade\" the radiator to mask an undiagnosed leak.",
            "Do not keep driving with the temperature gauge climbing, even if it drops again downhill."
          ],
          followUp: "Send us the pressure-test result, block-test result, coolant-loss rate and whether the fan hub and radiator cap have been checked. Those four facts decide the next move."
        };
      }
      return {
        urgency: "soon",
        badge: "Stop if it climbs · Test the basics first",
        title: "Start with the cooling system — not the head gasket.",
        summary: "No white smoke or milky oil is a good sign, but the cooling system still needs a logical check. On a 1KZ-TE, a lazy viscous fan hub, a tired radiator cap, a blocked radiator or a sticking thermostat can all push the gauge up — especially in traffic or under load.",
        redFlags: [
          "Gauge in the red, steam, boiling coolant or a heater that suddenly blows cold: pull over safely and shut it down.",
          "Never open the radiator cap while hot, and never put your hands near a spinning fan.",
          "If it overheats again on the test drive, stop — do not \"nurse it home\"."
        ],
        checks: [
          { title: "Verify the symptom", detail: "Is the gauge really climbing, or is the sender/gauge lying? An infrared thermometer at the thermostat housing or live coolant-temperature data (where available) tells you whether the engine is actually hot." },
          { title: "Check the viscous fan hub", detail: "With the engine off, inspect the fan for play and oil/grime around the hub. From cold, a healthy viscous fan usually roars briefly then quietens; when properly hot it should engage more strongly. Follow the manual's fan-clutch inspection. Keep hands clear whenever the engine is running." },
          { title: "Pressure-test the system and cap", detail: "A weak radiator cap or a pinhole leak can cause overheating without leaving a puddle. Test the cap and system before replacing parts." },
          { title: "Check coolant condition and flow", detail: "Look for sludge, rust or stop-leak residue. A partly blocked radiator or failing thermostat can pass enough coolant at idle and fail under load." },
          { title: "Only if basics pass, test for combustion gas", detail: "If the fan, cap, thermostat, radiator and water pump test okay and it still overheats, test for exhaust gas in the coolant before assuming the head is fine." }
        ],
        avoid: [
          "Do not buy a cylinder head, head gasket set, alloy radiator or performance fan before the basics are tested.",
          "Do not replace the coolant-temperature sensor just because the gauge moves.",
          "Do not remove the thermostat to \"fix\" overheating; it can mask the real fault."
        ],
        followUp: "Send the highest temperature you measured (and where), when it climbs, coolant loss, fan-hub behaviour and pressure-test result. If the basics check out, we will help you decide whether combustion testing is the next spend."
      };
    }

    // ---------------- CRANKS, NO START ----------------
    if (problem === "nostart") {
      if (x.crank === "click" || x.crank === "slow") {
        return {
          urgency: "soon",
          badge: "Electrical / starter path first",
          title: "Slow crank or single click: start with battery, cables and earths.",
          summary: "If the engine barely turns or you only hear a click, glow, fuel and compression are not your first problem. A 25-year-old 4WD can have a healthy-looking battery with dirty terminals, a worn earth strap or a starter drawing too much current.",
          redFlags: [
            "Battery terminals hot, smoking or smelling of rotten eggs: disconnect safely and stop.",
            "Repeated slow cranking can overheat the starter and flatten the battery — give it a rest between attempts.",
            "If the vehicle has been jump-started repeatedly, have the charging system checked before trusting it."
          ],
          checks: [
            { title: "Battery load test", detail: "Measure battery voltage at rest and while cranking. A battery can show 12.6 V at rest and still collapse under load. Most auto parts stores will load-test it." },
            { title: "Terminals and earths", detail: "Clean and tighten both battery terminals, then check the engine-to-body and body-to-chassis earth straps. Measure voltage drop while cranking rather than just looking at them." },
            { title: "Starter circuit", detail: "Check battery cables, the starter relay/fuse and the signal wire at the starter. A single click can be low battery, a bad connection or worn starter contacts." },
            { title: "Once it cranks normally, move to the no-fire checks", detail: "If it cranks strongly but still will not fire, work through codes, glow (diesel), fuel prime and air, then compression/pump." }
          ],
          avoid: [
            "Do not start replacing the starter, alternator or ECU before load-testing the battery and checking connections.",
            "Do not keep cranking for long bursts — let the starter cool between attempts.",
            "Do not use starting fluid/ether on a diesel to force it to run."
          ],
          followUp: "Send battery voltage at rest and while cranking, voltage-drop readings, and whether the engine turns over normally with a known-good battery/booster."
        };
      }
      // strong crank
      var soft = x.primer === "soft";
      var celOff = x.cel === "cel_off";
      var checks = [];
      var avoid = [];
      var title = "Cranks strongly but won’t fire: prove spark/glow, fuel and codes before the pump.";
      var summary = "A strong crank is useful information: the battery and starter are doing their job. Now find out whether the engine is getting the right signal, enough heat (diesel), fuel without air, and enough compression — in that order.";
      if (soft) {
        title = "Soft primer points to air or a weak fuel supply — test that first.";
        summary = "On a diesel, a primer that will not stay firm means the supply side needs attention before anyone condemns the injection pump. Check for air leaks, a clogged filter, a failing primer or low-pressure supply issue.";
      } else if (celOff) {
        title = "No Check Engine light with key ON: check ECU power and earths early.";
        summary = "If the warning lamp never illuminates during the self-test, the engine ECU may not be powering up (or the bulb is out). That changes the order: power, earths and fuses come before fuel or pump theories.";
      } else if (isDiesel() && x.smoke === "white") {
        title = "White smoke while cranking: glow, compression or fuel timing — test in that order.";
        summary = "White smoke while cranking means fuel may be present but not burning cleanly. On a 1KZ-TE, start with battery voltage during cranking and the glow system, then check for air in the fuel and codes before assuming compression or pump failure.";
      }
      checks.push({ title: "Record battery voltage while cranking", detail: "Even a strong-sounding crank can be slower than the ECU wants. Note the lowest voltage and whether the dash lights dim sharply." });
      checks.push({ title: "Confirm the Check Engine light self-tests", detail: celOff ? "No lamp with key ON: check ECU fuses/relays (ECD/EFI), engine earths, ECU connectors and the bulb. If the ECU is not awake, codes and fuel control are guesses." : "With key ON and engine off, the Check Engine lamp should illuminate. Note whether it stays on or goes out as expected." });
      checks.push({ title: isPetrol() ? "Read OBD-II codes" : "Read flash codes (no scan tool needed on 1KZ-TE)", detail: isPetrol() ? "Connect a scan tool to the under-dash DLC3 and write down all current and pending codes before clearing anything. No-start faults on 5VZ-FE/3RZ-FE often store a useful code." : "On 1996–2002 1KZ-TE models with DLC3, bridge TC and CG with a jumper (ignition ON, engine off) and count Check Engine lamp flashes. Write codes down before clearing. Earlier connectors may use TE1 and E1 — check your manual." });
      checks.push({ title: "Check the glow system (diesel)", detail: isDiesel() ? "Watch how long the glow lamp stays on, then check the glow relay/fuse supply and glow-plug circuit. A lamp that flickers off instantly does not prove the plugs are heating." : "Petrol engine: move to fuel and spark checks." });
      checks.push({ title: x.primer === "soft" ? "Find the air or supply restriction" : "Check fuel prime, filter and air", detail: isPetrol() ? "Check fuel pressure and injector pulse/spark before replacing parts." : "Prime the filter; if it will not hold firm, inspect the filter, primer, hose clamps and lines for air ingress. Fix the supply side before testing the injection pump." });
      checks.push({ title: "Check immobiliser / key and intake", detail: "Does the security light behave normally? Try the spare key if you have one. Check the air filter and intake for blockage or a rag left in the inlet." });
      checks.push({ title: "Only if still unresolved: compression and pump/ECU tests", detail: isDiesel() ? "A compression or cylinder leak-down test, then a diesel specialist's pump/ECU diagnosis, comes after the cheaper checks. Record results." : "A compression test, spark and injector checks come next; timing belt condition matters on 5VZ-FE (interference engine)." });
      avoid.push(isDiesel() ? "Do not replace the injection pump or ECU until power, codes, glow and air-free fuel supply have been tested." : "Do not replace coils, injectors or the ECU until codes, battery and fuel/spark tests point there.");
      avoid.push("Do not jump 12 V directly to injection-pump components or use starting fluid on a diesel.");
      avoid.push("Do not clear codes before writing them down.");
      if (x.smoke === "white") avoid.push("Do not assume a head gasket from white smoke alone; glow and compression tests come first.");
      return {
        urgency: "soon",
        badge: "Test in order · Don’t buy a pump yet",
        title: title,
        summary: summary,
        redFlags: [
          "Fuel smell or visible leak: stop, ventilate and do not crank or hot-wire anything.",
          "White smoke plus coolant loss or milky oil: stop cranking and treat as a possible combustion leak.",
          "If the engine suddenly cranks unevenly or locks: stop and call a workshop."
        ],
        checks: checks,
        avoid: avoid,
        followUp: "Send battery voltage while cranking, Check Engine light behaviour, codes (or “none”), glow-light duration, primer behaviour and smoke colour. We can turn those into a ranked plan."
      };
    }

    // ---------------- STARTS THEN CUTS OUT ----------------
    if (problem === "stalls") {
      var immediate = x.stall_pattern === "immediate";
      var warm = x.stall_pattern === "warmup";
      var underLoad = x.stall_pattern === "load";
      var immob = x.immobiliser === "flashing";
      var title2 = immediate ? "Fires, then dies: check immobiliser, fuel prime and ECU power first." :
        warm ? "Dies once warming up: check fuel supply, codes and temperature-related electrics." :
        underLoad ? "Cuts under load: check fuel supply, boost/intake and codes before the pump." :
        "Intermittent stalling: capture the conditions and codes before swapping parts.";
      var summary2 = immediate ? "An engine that catches and stops almost immediately is often losing fuel supply, air, or the ECU’s permission to run. An immobiliser fault can allow a brief fire then cut fuel — check the security light early." :
        warm ? "A stall that arrives with temperature can come from fuel supply (air, filter, pump) or a sensor/ECU issue. Read codes before assuming the pump." :
        underLoad ? "If it only cuts when you ask for power, look for a fuel volume/air problem, a boost hose blowing off, or a failing sensor. Have someone watch for smoke and listen for a hiss." :
        "Random stalls are frustrating; the answer is evidence. Record temperature, fuel level, road load, warning lights and whether it restarts immediately.";
      return {
        urgency: "soon",
        badge: "Don’t drive it until diagnosed",
        title: title2,
        summary: summary2,
        redFlags: [
          "Cutting out in traffic or on a hill is a safety risk — do not keep driving it while it stalls.",
          "Fuel smell or leak: stop and fix the leak before any further testing.",
          "White smoke with coolant loss or milky oil: stop and test for a combustion leak."
        ],
        checks: [
          { title: "Watch the security / immobiliser light", detail: immob ? "A flashing or persistent key/security symbol points to the immobiliser/key/transponder circuit. Try the spare key and check battery voltage; do not bypass or hot-wire it." : "Note whether the key/security light behaves differently when it stalls. Try the spare key if you have one." },
          { title: "Read codes", detail: isDiesel() ? "Bridge TC–CG at DLC3 (or TE1–E1 on earlier connectors) with ignition ON and count Check Engine flashes. Stored codes can survive a stall." : "With a scan tool, record current, pending and freeze-frame data before clearing anything." },
          { title: "Test fuel prime and air (diesel) / fuel pressure (petrol)", detail: x.primer === "soft" ? "The soft primer is a strong lead: check the filter, primer and hose connections for air before touching the pump." : "Check primer firmness, filter condition, hose clamps and fuel quality. Petrol: check fuel pressure and injector pulse when it stalls." },
          { title: "Check intake and boost hoses", detail: "A split boost/intake hose can cause a stall or cut under load. Inspect clamps and rubber hoses; check for a blockage or a rag left in the inlet." },
          { title: "Check battery voltage and earths", detail: "Low voltage can cause an ECU or sensor to drop out without a clear code. Load-test the battery and check earths." },
          { title: "Only then move to pump / ECU / sensors", detail: "If power, codes, air-free fuel and intake all test good, a diesel specialist or auto electrician can test the pump/ECU. Bring your code and primer evidence." }
        ],
        avoid: [
          "Do not replace the injection pump, ECU or fuel pump before reading codes and testing prime/pressure and air.",
          "Do not use starting fluid to keep it running.",
          "Do not clear codes first — they are evidence."
        ],
        followUp: "Send the conditions at stall (cold/hot, load, time after start), security-light behaviour, codes, primer result and whether it restarts immediately. That pattern usually narrows the next test quickly."
      };
    }

    // ---------------- HOT HARD START ----------------
    if (problem === "hotstart") {
      var hotSoft = x.primer === "soft";
      return {
        urgency: "planned",
        badge: "Plan the tests · Don’t guess the pump",
        title: hotSoft ? "Soft primer when hot: fix the air/supply problem before blaming the pump." : "Hot-only hard starting: prove fuel prime, battery and codes before the pump.",
        summary: "Starting fine cold and struggling hot is a classic heat-soak pattern. On a 1KZ-TE the injection pump is a known high-pressure wear item, but “hard hot start” alone does not convict it. First prove the primer stays firm when hot, there is no air, battery/starter draw is normal hot, and codes are clean." + (isPetrol() ? " On a petrol 5VZ-FE/3RZ-FE, fuel pressure leak-down, coolant-temperature signal and heat-soaked starter/battery are common checks." : ""),
        redFlags: [
          "If it will not restart at all and is blocking traffic, get to a safe place before continuing to crank.",
          "Fuel smell: stop and check for leaks before testing.",
          "White smoke plus coolant loss: test for a combustion leak before more driving."
        ],
        checks: [
          { title: "Record the exact hot-start timing", detail: "How long after shutdown? Does it help to wait, hold the key longer, or cycle the glow plugs? Is the primer firm or soft when hot?" },
          { title: "Test hot fuel prime and air (diesel)", detail: "Check primer firmness immediately after shutdown and again when it struggles. A primer that goes soft when hot points to air/supply; inspect the filter, primer and hose seals." },
          { title: "Battery, starter draw and earths when hot", detail: "A starter or battery that works cold can drag when heat-soaked. Measure cranking voltage hot and cold; inspect earth straps and cable condition." },
          { title: "Read codes and relevant live data", detail: isDiesel() ? "Check for flash codes. If a suitable scan tool can read live data, compare coolant and fuel temperature readings with actual conditions." : "Scan for codes and check coolant-temperature (ECT) live data against actual temperature; a skewed ECT can make hot starts too lean or too rich." },
          { title: "Check fuel pressure leak-down (petrol) / pump diagnostics (diesel)", detail: isPetrol() ? "A fuel-pressure gauge can show whether pressure bleeds down after shutdown. Check injectors and spark plugs too." : "If prime, battery, codes and air are proven good, ask a diesel specialist to assess the injection pump. Bring your test evidence." },
          { title: "Check for an ECU heat issue only with evidence", detail: "ECU capacitor/heat faults are a real possibility on older Toyotas, but they should be tested by a specialist, not assumed." }
        ],
        avoid: [
          "Do not order a new injection pump or ECU from a hot-start symptom alone.",
          "Do not pour cold water on a hot injection pump or use starting fluid as a shortcut.",
          "Do not clear codes before recording them."
        ],
        followUp: "Send the hot-restart window, hot primer result, hot and cold cranking voltages, codes and any live coolant/fuel temperatures. That tells us whether the next step is a fuel-supply test or a specialist pump check."
      };
    }

    // ---------------- COLD HARD START ----------------
    if (problem === "coldstart") {
      var glowIssue = x.glow_light === "brief" || x.glow_light === "none";
      return {
        urgency: "planned",
        badge: "Glow, battery, air · In that order",
        title: glowIssue ? "Glow light flashes brief or never comes on: test the glow circuit first." : "Cold-only hard starting: start with glow, battery and air.",
        summary: "A diesel that starts fine warm but struggles cold is usually missing heat, cranking speed or clean fuel. On a 1KZ-TE, test the glow system and battery first — they are cheaper and more likely than a failing injection pump." + (isPetrol() ? " On petrol 5VZ-FE/3RZ-FE, check battery, coolant-temperature signal, fuel pressure and spark." : ""),
        redFlags: [
          "If it will not start and you smell raw fuel, stop cranking and let it air out.",
          "Do not use ether/starting fluid on a glow-plug diesel — it can cause a dangerous ignition event.",
          "White smoke with coolant loss or milky oil is not a normal cold-start quirk; test for combustion leakage."
        ],
        checks: [
          { title: "Battery load test and connections", detail: "Cold cranking is the hardest job the battery does. A battery that seems fine in summer can fail below 5°C. Load-test it and check terminals/earths." },
          { title: "Glow system (diesel)", detail: "Compare glow-light duration to normal. Check the glow relay/fuse, supply voltage and glow-plug circuit. Individual plugs can fail without a code on many years." },
          { title: "Fuel prime and air", detail: x.primer === "soft" ? "The soft primer is your lead: air is getting in or the filter/primer is restricting supply. Fix that before pump tests." : "Check the primer, filter, hose clamps and fuel quality. A cold engine needs good cranking speed and clean fuel." },
          { title: "Read codes", detail: isDiesel() ? "Read flash codes before clearing anything. A coolant-temperature or glow-related code changes the order." : "Scan OBD-II codes and check coolant-temperature live data against ambient temperature." },
          { title: "Compression / injectors if still unresolved", detail: "If battery, glow and air are good, a compression test (and injector check on diesel) is the next evidence. Avoid pouring parts at it." }
        ],
        avoid: [
          "Do not replace the injection pump or ECU before testing glow, battery and air.",
          "Do not use starting fluid/ether on a diesel with glow plugs.",
          "Do not ignore a thick white smoke cloud that hangs around — get it tested."
        ],
        followUp: "Send ambient temperature, glow-light duration, battery voltage while cranking, primer result, smoke colour and codes. That separates a glow/battery job from a bigger problem."
      };
    }

    // ---------------- CODES / WARNING LIGHT ----------------
    if (problem === "codes") {
      var serious = x.drivability === "poor" || x.drivability === "nostart" || x.cel_state === "flashing";
      return {
        urgency: serious ? "soon" : "planned",
        badge: serious ? "Read codes before driving further" : "Read first · Parts later",
        title: serious ? "Read and record the codes before driving further or clearing anything." : "A code names a circuit — not necessarily the part.",
        summary: serious ? "A flashing Check Engine light or a code with poor running/off-road symptoms deserves prompt attention. Record codes and freeze-frame data first; clearing them destroys evidence." : "A stored code points to a circuit or system the ECU is unhappy with. It does not prove the sensor, pump or ECU itself is faulty. Test the circuit before buying parts.",
        redFlags: [
          "Flashing Check Engine light: reduce load, pull over safely and read codes as soon as possible. It can indicate a catalyst-damaging misfire.",
          "Smoke, knocking, fuel smell or overheating with a warning light: stop and investigate physically.",
          "Do not drive if the engine is in limp mode and unsafe to keep up with traffic."
        ],
        checks: [
          { title: "Write down every code and freeze-frame", detail: "Record current and pending codes, plus freeze-frame data if available (rpm, load, temperature, speed). Do this before clearing anything." },
          { title: isDiesel() ? "Read 1KZ-TE flash codes without a scan tool" : "Connect an OBD-II scan tool", detail: isDiesel() ? "On 1996–2002 1KZ-TE with DLC3, bridge TC and CG (ignition ON, engine off) and count Check Engine flashes: 0.5 s between pulses, 1.5 s between digits, 4.5 s between codes. Earlier connectors may use TE1–E1. Confirm the pinout for your model." : "Use the under-dash OBD-II port (16-pin DLC3). Record codes and freeze-frame data on a phone before clearing." },
          { title: "Inspect the simple physical causes", detail: "Check connectors at the sensor, vacuum/boost hoses (especially for turbo-pressure codes), engine earths, battery voltage and recent work. A loose plug or split hose is cheaper than a sensor." },
          { title: "Look up the code's test procedure", detail: "Use the factory manual procedure for that code. Measure the circuit (supply, ground, signal, resistance) before condemning the sensor or ECU." },
          { title: "Only clear codes after recording and/or repairing", detail: "After a repair, clear codes and run the correct drive cycle. If the code returns, you have evidence — not a guess." }
        ],
        avoid: [
          "Do not replace a sensor, injection pump or ECU just because a code mentions it.",
          "Do not clear codes before writing them down.",
          "Do not disconnect the battery to \"reset\" a fault without recording it first."
        ],
        followUp: "Send the exact code number(s), freeze-frame data if you have it, and how the truck behaves. We can map the likely circuit tests and what not to buy yet." + (isDiesel() ? " The 1KZ-TE RM790E code reference in our guide covers codes 12 through 99." : "")
      };
    }

    // ---------------- RUNNING / POWER / SMOKE ----------------
    if (problem === "running") {
      var knock = x.run_symptom === "knock";
      var whiteSmoke = x.run_symptom === "smoke_white" || x.fluids === "coolant_loss" || x.fluids === "milky";
      if (knock || x.fluids === "low_oil") {
        return {
          urgency: "urgent",
          badge: "Stop driving · Check oil and noise",
          title: knock ? "New knocking or ticking: stop driving and check oil level first." : "Low oil with a running fault: stop and investigate before the next start.",
          summary: "A new lower-engine knock can escalate to catastrophic damage quickly. Check the oil level on level ground when the engine is off. If it is low, do not simply top it up and drive — find out where it went and whether pressure was lost.",
          redFlags: [
            "Knocking from the bottom of the engine, oil-pressure light, or metal debris in the oil: stop and tow it.",
            "Do not rev the engine to \"see if it clears\".",
            "Low oil with white/blue smoke or a leaking rear main/filter: park it safely."
          ],
          checks: [
            { title: "Stop the engine and check oil level", detail: "Level ground, engine off for a few minutes. Note level and condition. Do not run it low to see what happens." },
            { title: "Locate the noise safely", detail: "Do not put hands or tools near a running engine. Use a mechanic's stethoscope or a longue piece of hose only if you know how to stay clear of belts, fan and exhaust." },
            { title: "Check for leaks and recent work", detail: "Sump plug, oil filter, valve cover, rear main. If a recent oil change was done, check the filter and drain plug." },
            { title: "Arrange a pressure test / inspection", detail: "Low oil pressure or a bottom-end knock needs a workshop. A compression test and oil-pressure measurement are the next evidence." }
          ],
          avoid: [
            "Do not add thick oil additives or \"stop-knock\" products to mask it.",
            "Do not drive to a workshop if oil pressure is low or the knock is loud — tow it.",
            "Do not assume it is just a tappet without checking oil level and pressure."
          ],
          followUp: "Send oil level, oil condition, whether the noise changes with rpm/temperature, and any oil-pressure or compression readings. We will help you decide whether it is safe to diagnose further."
        };
      }
      return {
        urgency: "soon",
        badge: "Find the pattern · Read codes",
        title: whiteSmoke ? "White smoke while running: rule out coolant before blaming fuel." : x.run_symptom === "smoke_black" ? "Black smoke: check air and boost before injectors or pump." : "Rough running or power loss: check codes, air, fuel and ignition before parts.",
        summary: "Driveability symptoms are rarely solved by one sensor. Start with codes and the basics: air intake, boost hoses, battery/earths, fuel condition and ignition (petrol). " + (isDiesel() ? "On a 1KZ-TE, injector wear and pump timing are real possibilities, but they come after cheaper checks." : "On a 5VZ-FE/3RZ-FE, plugs, coils and fuel pressure are common places to start."),
        redFlags: [
          "White smoke that smells sweet, coolant loss or milky oil: stop and test for a combustion leak.",
          "Heavy black smoke with high exhaust temperature or loss of power: avoid sustained load until diagnosed.",
          "Any knocking, oil-pressure light or overheating: stop driving."
        ],
        checks: [
          { title: "Read and record codes", detail: isDiesel() ? "Bridge TC–CG at DLC3 with ignition ON and count flashes; write down all codes before clearing." : "Scan OBD-II codes and freeze-frame data before clearing." },
          { title: "Check battery, earths and charging", detail: "Low voltage can cause misfires and sensor glitches with no obvious clue. Load-test battery and check earths." },
          { title: "Inspect air intake and boost hoses", detail: "Check the air filter, intake tract, turbo/boost hoses and clamps for splits, softness or oil residue. " + (isDiesel() ? "A boost leak can cause black smoke and low power." : "") },
          { title: isDiesel() ? "Check fuel prime, filter and air" : "Check spark plugs, coils and fuel pressure", detail: isDiesel() ? "A restricted filter or air in the fuel causes rough running and smoke. Check primer and filter first; injectors/pump come after." : "Look for misfire codes, swap-test coils/plugs only if the code points there, and check fuel pressure." },
          { title: "Record when it happens", detail: "Cold, hot, idle, under load, fuel level, outside temperature. This pattern is often more useful than a single code." }
        ],
        avoid: [
          "Do not throw injectors, coils, a turbo or a pump at it before reading codes and checking air/fuel basics.",
          "Do not use fuel additives as a substitute for a fault test.",
          "Do not clear codes before recording them."
        ],
        followUp: "Send codes, when the symptom happens, smoke colour (if any), fluid condition and any recent work. That gives us enough to separate air, fuel, spark and compression paths."
      };
    }

    // ---------------- TRANSMISSION ----------------
    if (problem === "trans") {
      if (x.fluid === "milky") {
        return {
          urgency: "urgent",
          badge: "Stop driving · Fluids may be mixing",
          title: "Milky or strawberry-milkshake ATF: stop driving.",
          summary: "Milky or pink ATF usually means coolant and automatic transmission fluid are mixing, commonly through a failed cooler in the radiator (the “pink milkshake” on automatic 4Runners/Surfs). It can destroy the transmission quickly if ignored.",
          redFlags: [
            "Milky/pink fluid, rising coolant level, or transmission slipping with a mixed-fluid appearance: do not drive.",
            "Overheating or coolant loss alongside transmission symptoms: stop in a safe place.",
            "A transmission that will not engage or is slipping badly: do not tow a load."
          ],
          checks: [
            { title: "Stop driving and arrange a tow", detail: "Every kilometre with mixed fluid risks more clutch/friction damage. Check ATF and coolant when cold on level ground." },
            { title: "Identify the cooler path", detail: "On many automatics the radiator contains a transmission-fluid heat exchanger. A failure there can cross-contaminate coolant and ATF. A workshop can pressure-test and bypass/separate the cooler." },
            { title: "Flush/replace fluid correctly", detail: "Contaminated transmissions need the right fluid exchange and often repeated changes; follow the workshop's advice for the A343F / your transmission." },
            { title: "Check for other damage", detail: "If the transmission slipped or overheated after contamination, it may need more than a flush. Get a quote with evidence before authorising a rebuild." }
          ],
          avoid: [
            "Do not drive it hoping it will \"settle\".",
            "Do not add stop-slip or transmission-in-a-bottle products.",
            "Do not tow heavy loads until the cooler and fluid are sorted."
          ],
          followUp: "Send ATF appearance, coolant appearance, whether the transmission still engages and any overheating history. We will help you brief the workshop."
        };
      }
      return {
        urgency: "soon",
        badge: "Check fluid & codes first",
        title: x.od_light === "yes" || x.trans_issue === "light" ? "Flashing OD/AT light: read transmission codes before a rebuild." : "Shifting fault: start with fluid level, condition and codes.",
        summary: "Automatic transmission symptoms often get an expensive rebuild quote before basic checks. On an A343F or 4Runner automatic, fluid level/condition, battery voltage, throttle position/speed sensor signals and stored codes can all cause poor shifting.",
        redFlags: [
          "Slipping badly, refusing to engage or overheating: stop and tow it.",
          "Milky or burnt-smelling fluid: do not keep driving; see the fluid/overheating warning.",
          "Flashing OD/AT light: read codes before continuing to drive hard."
        ],
        checks: [
          { title: "Check ATF level and condition correctly", detail: "Follow the manual's procedure (engine running/warm in the correct selector position, level ground). Low or burnt fluid matters. Do not overfill." },
          { title: "Read transmission and engine codes", detail: "A flashing OD/AT light stores codes. Use the manual's procedure or a suitable scan tool; record engine and transmission codes." },
          { title: "Check battery, earths and charging", detail: "Low voltage can make solenoids shift harshly or put the transmission in limp mode. Load-test the battery and check earths." },
          { title: "Check connectors and wiring", detail: "Look for oil contamination or loose plugs at the transmission, throttle position sensor and speed sensors. Do not unplug things randomly with the ignition on." },
          { title: "Get a specialist diagnosis before a rebuild", detail: "Line-pressure and solenoid tests are cheaper than a rebuild. Ask for the fault codes and test results in writing." }
        ],
        avoid: [
          "Do not authorise a rebuild from a road-test complaint alone.",
          "Do not add stop-slip additives or do a power flush on a neglected transmission without advice.",
          "Do not tow or drive hard while it is slipping."
        ],
        followUp: "Send transmission type, fluid level/colour, when it slips or flares, OD/AT light behaviour and codes. That tells us whether the next step is electrical or hydraulic."
      };
    }

    // ---------------- ELECTRICAL / 4WD ----------------
    if (problem === "electrical") {
      var four = x.elec_issue === "4wd";
      return {
        urgency: x.elec_issue === "no_power" ? "soon" : "planned",
        badge: four ? "Power & connectors before actuators" : "Measure, don’t guess",
        title: four ? "4WD light flashing or won’t engage: check battery, fuses and connectors first." : "Electrical gremlins: measure voltage drop and earths instead of swapping parts.",
        summary: four ? "4WD selection relies on battery voltage, fuses, switches/actuators and the transfer/4WD control system. On a 25-year-old Surf/4Runner, dirty connectors, low voltage or a weak battery can cause flashing lights or no engagement." : "Intermittent or dead electrics on a 25-year-old Toyota are usually a connection, earth or battery/charging problem before they are an ECU problem. A multimeter and a method beat guesswork.",
        redFlags: [
          "Burning smell, hot cables or smoke: disconnect the battery safely and stop.",
          "Battery boiling, hissing or smelling of rotten eggs: stop and ventilate; do not jump-start.",
          "If the alternator is overcharging or undercharging, do not keep driving — sort it first."
        ],
        checks: [
          { title: "Battery load test and charging check", detail: "Measure battery voltage at rest, while cranking and while running. A healthy charging system should be charging, not just \"not dead\"." },
          { title: "Terminals, earths and voltage drop", detail: "Clean and tighten terminals; check engine, body and chassis earth straps. Measure voltage drop on the starter and earth paths rather than eyeballing them." },
          { title: "Fuses, relays and connectors", detail: four ? "Check the 4WD/transfer fuses, relays and the connectors at the transfer case actuator and control unit. Look for water, green corrosion or a loose plug." : "Check the fuse box for the affected circuit, then inspect the connectors and earth points behind the kick panels or under the bonnet." },
          { title: "Scan / read codes where supported", detail: four ? "If the 4WD ECU stores codes, read them before replacing the actuator or control unit." : "Read engine/body codes if the vehicle supports them; note whether the fault is voltage-dependent or moisture-related." },
          { title: four ? "Test the actuator only with the manual procedure" : "Recreate the fault while measuring", detail: four ? "Actuator motors and position switches can fail, but testing them requires the right procedure and safe access. Do not force the transfer lever or actuator." : "Wiggle test harnesses while watching a meter; record when lights dim, click or reset. Intermittent faults need a captured condition." }
        ],
        avoid: [
          "Do not replace the alternator, starter, actuator or ECU before checking battery, earths, fuses and connectors.",
          "Do not bypass fuses or use a higher-rated fuse.",
          "Do not pressure-wash electrical connectors or the engine bay to \"fix\" a gremlin."
        ],
        followUp: "Send voltage at rest/cranking/running, what electrical items are affected, when it happens (wet, hot, bumps, after sitting) and any codes. That gets us to the right circuit quickly."
      };
    }

    // ---------------- BUYING ONE ----------------
    if (problem === "buying") {
      var rustBad = x.buy_rust === "serious";
      var coolingBad = x.buy_cooling === "white_smoke" || x.buy_cooling === "coolant_loss";
      var transBad = x.buy_trans === "concern";
      return {
        urgency: "planned",
        badge: rustBad ? "Serious rust = walk away" : "Inspect before you buy",
        title: rustBad ? "Serious rust is a structural problem — walk away unless you have priced the repair." : "Inspect the known killers before you negotiate: rust, heat, transmission and 4WD.",
        summary: "A 1990s Surf, Prado 90 or 3rd-gen 4Runner can be a brilliant 4WD, but the expensive problems hide in predictable places. This is a pre-purchase checklist, not a guarantee: take a torch, a magnet and a competent inspector, and never buy a truck you have not seen cold-started." + (coolingBad ? " White smoke or a coolant-loss history raises the risk of a 1KZ-TE head/gasket problem — price it or walk away." : ""),
        redFlags: [
          "Flaking, holed or heavily crusted rust in the frame, body mounts, sills or rear arches: walk away unless you have a specialist quote.",
          "White smoke at idle, coolant loss without an external leak, milky oil or overheating on the test drive: walk away or price a head job into the offer.",
          "Milky/pink ATF, slipping or no 4WD engagement on the test drive: get a quote before negotiating."
        ],
        checks: [
          { title: "Rust and structure", detail: "Inspect the frame rails, rear diff area, body mounts, sills, wheel arches, tailgate and windscreen surround. Use a torch and a magnet; probe gently with a screwdriver only where the seller allows. Surface rust is negotiable; flaking, holes or fresh underseal hiding rot are not." },
          { title: "Cold-start and cooling evidence", detail: "Ask the seller not to warm it before you arrive. Watch the cold start for smoke, listen for knock and observe the glow-light behaviour on a diesel. Check coolant level/condition, oil, and look for oily residue or stop-leak. On 1KZ-TE, white smoke, coolant loss, milky oil or a history of overheating are major red flags." },
          { title: "Transmission and 4WD test", detail: "Check ATF level and colour. Drive enough to test all gears, overdrive and torque-converter lock-up. Test 4WD selection (and centre diff if fitted) on a safe loose surface, not on dry tarmac. A flashing 4WD or OD light needs diagnosis, not a discount." },
          { title: "Service and repair history", detail: "Look for timing belt records (1KZ-TE and 5VZ-FE use belts; intervals matter), oil changes, coolant maintenance, transmission service and head/gasket work. A thick folder is better than a verbal promise." },
          { title: "Electrical and paperwork", detail: "Test every window, lock, light, A/C, dashboard warning self-test, wipers and stereo. Check VIN/engine number, rego/WOF or equivalent, finance owing and stolen register before paying." }
        ],
        avoid: [
          "Do not buy a truck you have not cold-started yourself.",
          "Do not accept \"it just needs a thermostat\" or \"they all do that\" for white smoke, coolant loss, milky oil or a flashing 4WD light.",
          "Do not let fresh underseal or a can of engine-stop-leak convince you rust or leaks are fixed."
        ],
        followUp: "Buying isn't diagnosis — but if you have a specific fault on a truck you are considering, run the relevant symptom check and bring the evidence to the negotiation." +
          (rustBad || coolingBad || transBad ? " Based on your answers, do not put a deposit down until a specialist has inspected the serious item." : " If the truck checks out, keep the free checklist in the glovebox and the Rescue Kit nearby.")
      };
    }

    // ---------------- UNSURE ----------------
    return {
      urgency: x.unsure_start === "stranded" ? "urgent" : "planned",
      badge: x.unsure_start === "stranded" ? "Don’t drive if unsafe" : "Start with the basics",
      title: "When you’re not sure where it hurts, start with the safety basics.",
      summary: "A structured baseline beats guessing. Check for anything that makes the truck unsafe to drive, then gather the simple evidence — battery, fluids, leaks, noises, warning lights and when it happens — before deciding which system to test.",
      redFlags: [
        "Smoke, fire smell, fuel smell, knocking, overheating, brake or steering symptoms: stop and get a qualified inspection.",
        "Do not drive a vehicle that will not restart reliably, overheats, or feels unsafe.",
        "Never work under a vehicle supported only by a jack."
      ],
      checks: [
        { title: "Check the safety items first", detail: "Engine oil level, coolant level (engine cold), brake fluid, tyre condition, fuel leaks, loose belts and anything visibly broken. Look under the vehicle for fresh drips." },
        { title: "Battery and charging quick check", detail: "Battery voltage at rest (engine off), while cranking and while running. Clean, tight terminals and earths." },
        { title: "Capture the symptoms", detail: "Write down when it happens, what you hear/smell/see, outside temperature, fuel level, recent work and any warning lights. Phone photos and a short video (\(no face or voice needed\) are fine." },
        { title: "Run the relevant symptom wizard", detail: "Once you know the main symptom, use the specific path: overheating, no-start, hard start, codes, running, transmission, electrical or buying." }
      ],
      avoid: [
        "Do not add random parts or additives before you know which system is responsible.",
        "Do not clear codes or disconnect the battery as a first step — you may erase useful evidence.",
        "Do not keep driving if any red flag is present."
      ],
      followUp: "If you are still stuck after the basics, send your symptom notes and photos through a Remote Diagnostic Review. We will help choose the test order and tell you what not to buy."
    };
  }

  function renderResult() {
    state.completed = true;
    track("evt-wizard-complete");
    track("evt-wizard-" + (state.symptom || "unsure") + "-complete");
    if (progress) progress.hidden = true;
    var r = evaluate();
    var articleLink = "";
    var linkMap = {
      overheat: ["/articles/1kz-te-overheating-what-to-check.html", "Read the full 1KZ-TE overheating guide"],
      nostart: ["/articles/1kz-te-crank-no-start-diagnostic.html", "Read the full crank / no-start guide"],
      stalls: ["/articles/1kz-te-crank-no-start-diagnostic.html", "Read the 1KZ-TE no-start guide"],
      hotstart: ["/articles/1kz-te-hard-start-hot-vs-cold.html", "Read the hot vs cold hard-start guide"],
      coldstart: ["/articles/1kz-te-hard-start-hot-vs-cold.html", "Read the hot vs cold hard-start guide"],
      codes: ["/articles/1kz-te-diagnostic-codes-m-obd.html", "Read the 1KZ-TE diagnostic code guide"],
      running: ["/articles/1kz-te-hard-start-hot-vs-cold.html", "Read the 1KZ-TE symptom guides"],
      trans: ["/articles/hilux-surf-prado-90-buyers-checklist.html", "Read the buyer's / ownership guide"],
      electrical: ["/articles/1kz-te-diagnostic-codes-m-obd.html", "Read the electrical / code guide"],
      buying: ["/articles/hilux-surf-prado-90-buyers-checklist.html", "Read the full buyer's checklist guide"],
      unsure: ["/articles/index.html", "Browse all field guides"]
    };
    if (linkMap[state.symptom]) {
      articleLink = '<a class="btn btn--ghost" href="' + linkMap[state.symptom][0] + '">' + linkMap[state.symptom][1] + ' <span class="arrow" aria-hidden="true">→</span></a>';
    }
    var secondary = state.symptom === "buying"
      ? '<a class="btn btn--primary" href="#" data-checkout="kit">Get the Rescue Kit · $59 <span class="arrow" aria-hidden="true">→</span></a>'
      : '<a class="btn btn--accent" href="#" data-checkout="review">Get a personalised Review · $119 <span class="arrow" aria-hidden="true">→</span></a><a class="btn btn--primary" href="#" data-checkout="kit">Or get the Rescue Kit · $59</a>';
    card.innerHTML =
      '<div class="wizard-result" id="wizard-result">' +
      '<div class="result-banner result-banner--' + r.urgency + '">' +
      '<span class="result-banner__label">' + esc(r.badge) + '</span>' +
      '<h2>' + esc(r.title) + '</h2>' +
      '<p>' + esc(r.summary) + '</p>' +
      '</div>' +
      '<div class="result-grid">' +
      (r.redFlags && r.redFlags.length ? '<div class="result-block result-block--wide" style="border-left:5px solid var(--red);"><h3>Stop / red flags</h3>' + list(r.redFlags, "result-list--warning") + '</div>' : '') +
      '<div class="result-block result-block--wide"><h3>Do this first</h3>' + list(r.checks) + '</div>' +
      '<div class="result-block"><h3>Do not buy yet</h3>' + list(r.avoid, "result-list--plain") + '</div>' +
      '<div class="result-block"><h3>What to send back</h3><p>' + esc(r.followUp) + '</p><div class="callout callout--info" style="margin:14px 0 0;"><span class="callout__label">Want a human-checked plan?</span><p style="margin:0;font-size:0.9rem;">The Remote Diagnostic Review turns these checks into a report for your exact truck, with expected results, manual references and a follow-up after you run the tests.</p></div></div>' +
      '</div>' +
      '<div class="result-actions">' + secondary + articleLink +
      '<button type="button" class="btn btn--ghost no-print" id="wizard-print">Print / save this plan</button>' +
      '<button type="button" class="btn btn--ghost no-print" id="wizard-restart">Start over</button>' +
      '</div>' +
      '<p class="result-disclaimer">This is general educational guidance from a deterministic checklist, not a physical inspection, repair instruction or guarantee. Always confirm procedures and specifications in the factory service manual for your exact model. If you are unsure or the vehicle is unsafe, stop and use a qualified mechanic.</p>' +
      '</div>';
    var printBtn = document.getElementById("wizard-print");
    if (printBtn) printBtn.addEventListener("click", function () { window.print(); });
    var restart = document.getElementById("wizard-restart");
    if (restart) restart.addEventListener("click", function () {
      state = { symptom: null, qIndex: 0, answers: {}, started: false, completed: false };
      renderStart(); focusCard();
    });
    focusCard();
  }

  // Boot
  renderStart();
  var params = new URLSearchParams(window.location.search);
  var start = params.get("start") || params.get("s");
  if (start && FLOWS[start]) startSymptom(start);
})();
