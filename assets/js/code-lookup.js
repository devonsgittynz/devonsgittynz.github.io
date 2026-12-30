/* 3rdGen Rescue — interactive 1KZ-TE RM790E code lookup. No data leaves the browser. */
(function () {
  "use strict";
  var app = document.getElementById("code-lookup-app");
  if (!app) return;

  var CODES = [
    {
      code: "12", title: "Engine speed sensor (TDC / G1 circuit)", area: "Crankshaft position sensor circuit; crankshaft position sensor; engine ECU.",
      what: "The ECU is not seeing the expected engine-speed signal from the crankshaft position sensor (TDC/G1) circuit. This can cause a no-start or stalling because the ECU cannot time injection or ignition correctly.",
      not: "It does not prove the sensor is dead. An open/shorted harness, corroded connector, poor earth or low battery voltage can cause the same code.",
      checks: ["Inspect the crankshaft position sensor connector and wiring for corrosion, oil, heat damage or chafing.", "Check battery voltage/earths and that the ECU has good power and ground.", "Test the sensor circuit and signal per RM790E for code 12 (sensor, wiring, ECU).", "Only replace the sensor if the circuit test points to it."]
    },
    {
      code: "13", title: "Engine speed sensor (NE circuit)", area: "Engine speed sensor circuit; engine speed sensor; engine ECU.",
      what: "The ECU is not receiving the expected engine-speed signal on the NE circuit. Like code 12, this can prevent starting because the ECU cannot determine engine speed/position.",
      not: "It does not automatically mean the ECU or sensor is faulty; a broken wire, loose pin or connector corrosion is common.",
      checks: ["Inspect the sensor connector and harness; check for oil/heat damage near the pump/bellhousing area as applicable.", "Check battery/earths and confirm the Check Engine self-test works.", "Follow the RM790E code 13 circuit test for the engine speed sensor wiring and ECU.", "Check for stored codes 12/13 together — they can share a connector/earth issue."]
    },
    {
      code: "14", title: "Timing control system", area: "Timing control valve circuit; clogged fuel filter; fuel freezing/air in fuel; injection pump internal pressure and timing control valve; engine ECU.",
      what: "The ECU has detected a fault in the injection timing control system. RM790E lists both electrical causes (timing control valve circuit, pump internal pressure, ECU) and simple fuel causes (clogged filter, frozen fuel, air).",
      not: "Do not jump straight to the injection pump or ECU. Clogged filters and air in the fuel are on the same list and are far cheaper to check.",
      checks: ["Check fuel quality, fuel filter restriction and air in the fuel (hand primer, filter seals, hose clamps).", "Clear/repair any fuel supply issue, then retest.", "Inspect the timing control valve connector and wiring at the injection pump.", "If fuel supply and wiring are good, a diesel specialist should test the pump/timing control system; only then consider ECU."]
    },
    {
      code: "15", title: "Throttle control motor circuit", area: "Throttle control motor; throttle valve; throttle body; engine ECU.",
      what: "The ECU has detected a fault in the throttle control motor circuit (the 1KZ-TE uses an electronically controlled throttle for emissions/EGR control on this generation).",
      not: "Does not prove the throttle body or ECU is bad; check connector/wiring and battery voltage first.",
      checks: ["Inspect throttle body connector and wiring for corrosion, oil or loose pins.", "Check battery voltage and ECU power/earths.", "Follow RM790E code 15 circuit tests for the throttle control motor.", "Do not force the throttle valve or clean it aggressively without following the manual."]
    },
    {
      code: "17", title: "Interior IC malfunction (ECU)", area: "Engine ECU internal IC.",
      what: "RM790E lists code 17 as an engine ECU internal IC malfunction. This is one of the few codes that points directly at the ECU itself.",
      not: "Still confirm power, earths, battery voltage and that codes are not caused by a wiring/voltage problem before repairing or replacing the ECU.",
      checks: ["Confirm battery/charging voltage and ECU power/earth fuses and relays.", "Record all codes and check for damaged wiring or water in the ECU connectors.", "Have an auto electrician/ECU specialist confirm the ECU fault and repair/replace as appropriate.", "If replacing, confirm part number compatibility; some ECUs may need coding."]
    },
    {
      code: "18", title: "Spill control valve circuit", area: "Spill control valve circuit; spill control valve; engine ECU.",
      what: "The ECU has detected a fault in the spill control valve circuit. The spill control valve is part of the electronically controlled injection pump and is central to fuel quantity control; a fault can cause a no-start, rough running or limp behaviour.",
      not: "Do not jump 12 V to the valve or order a pump on the code alone. RM790E lists the circuit, valve and ECU — the wiring/connector should be tested first.",
      checks: ["With ignition OFF, inspect the injection-pump connector and wiring for corrosion, oil, chafing or loose pins.", "Check battery/earths and ECU fuses; record all codes before clearing.", "Follow RM790E code 18 circuit tests (do not bypass or apply voltage directly to the valve).", "If wiring tests good, have a diesel specialist test the spill control valve/pump before replacing parts."]
    },
    {
      code: "19", title: "Accelerator pedal position sensor / closed-position switch circuit", area: "Accelerator pedal position sensor circuit; sensor; accelerator pedal closed-position switch; engine ECU.",
      what: "The ECU has detected an implausible signal from the accelerator pedal position (APP) sensor or closed-position switch circuit (variants 19-1 to 19-4 cover open/short, idle switch/range, and switch short conditions).",
      not: "Does not automatically mean the pedal sensor is faulty; connector/wiring, adjustment or ECU can be involved.",
      checks: ["Inspect the accelerator pedal sensor connector, wiring and linkage for interference or damage.", "Check battery/earth and any recent work around the pedal/ECU.", "Follow RM790E code 19(1)–19(4) test procedures for the specific variant stored.", "Do not adjust the pedal/sensor blindly; check live data/voltages per manual if you have suitable tools."]
    },
    {
      code: "22", title: "Water (coolant) temperature sensor circuit", area: "Water temperature sensor circuit; sensor; engine ECU.",
      what: "The ECU is not seeing a valid coolant-temperature signal. The 1KZ-TE uses this input for fuelling, timing, cold-start/glow strategy and temperature protection; a fault can cause poor cold/hot running and poor cold starting.",
      not: "A code 22 does not prove the sensor is bad. Connector corrosion, a broken wire, low voltage or an ECU issue can set it too — and the engine may still run with a default value.",
      checks: ["Inspect the coolant-temperature sensor connector and wiring at the thermostat housing for corrosion/looseness.", "Check battery/earths; record freeze-frame/live temperature if a suitable tool is available.", "Measure sensor resistance at specified temperatures per RM790E and compare with the manual (engine cool for cold reading).", "Replace only if out of spec or wiring tests fail."]
    },
    {
      code: "24", title: "Intake air temperature sensor circuit", area: "Intake air temperature sensor circuit; sensor; engine ECU.",
      what: "The ECU is not seeing a valid intake-air-temperature signal. This input trims fuelling (and may affect smoke/economy); the engine may run with a default value.",
      not: "Does not prove the sensor itself is faulty; check the connector/wiring first.",
      checks: ["Inspect the intake-air temperature sensor connector (often at/near the air cleaner or intake) and wiring.", "Compare live intake-air temperature with ambient after a cold soak if you have a tool.", "Test circuit/resistance per RM790E code 24.", "Check that the sensor is clean and correctly seated."]
    },
    {
      code: "32", title: "Injection pump correction system", area: "Injection pump correction unit circuit; correction unit; vacuum hose disconnected/clogged; engine ECU.",
      what: "The ECU has detected a fault in the injection-pump correction system. The correction unit adjusts injection timing/quantity; RM790E lists wiring, the correction unit, a disconnected/clogged vacuum hose and the ECU.",
      not: "Do not assume the pump is bad before checking the vacuum hose and connector. A split/blocked hose is a cheap fix.",
      checks: ["Trace and inspect the vacuum hose(s) to the correction unit: disconnected, split, blocked or oily?", "Inspect the injection-pump correction unit connector and wiring for corrosion/damage.", "Check battery/earths and all codes; follow RM790E code 32 circuit tests.", "If the hose/wiring are good, a diesel specialist should test the correction unit/pump."]
    },
    {
      code: "35", title: "Turbo pressure sensor circuit", area: "Turbo pressure sensor circuit; sensor; engine ECU.",
      what: "The ECU is not seeing a valid boost/turbo pressure signal. This can affect fuel limiting, power, smoke and limp behaviour.",
      not: "Does not automatically mean the sensor is faulty. Split/blocked sensor hose, loose connector and wiring are common, and the sensor may be fine.",
      checks: ["Inspect the small boost-pressure hose from the intake manifold to the sensor for splits, blockage, oil or disconnection.", "Inspect the sensor connector/wiring; check battery/earths.", "Compare boost pressure/live data with expected values if you have a scan tool; follow RM790E code 35 tests.", "Do not fit a boost controller to ‘fix’ a code 35 — diagnose the sensor circuit first."]
    },
    {
      code: "39", title: "Fuel temperature sensor circuit", area: "Fuel temperature sensor circuit; sensor; engine ECU.",
      what: "The ECU is not seeing a valid fuel-temperature signal (the sensor is associated with the injection pump on this system). It affects fuel/timing corrections.",
      not: "Does not prove the pump or sensor is faulty; connector/wiring faults are possible and pump-mounted sensors can be awkward to access.",
      checks: ["Inspect the connector/wiring at the injection pump for corrosion, oil or damage.", "Check battery/earths and other codes.", "Follow RM790E code 39 circuit tests; if the sensor is pump-mounted and access is difficult, use a diesel specialist.", "Record live fuel temperature if a suitable tool is available."]
    },
    {
      code: "42", title: "Vehicle speed sensor signal circuit", area: "Combination meter; vehicle speed sensor circuit; sensor; engine ECU.",
      what: "The ECU is not receiving a valid vehicle-speed signal. This can affect idle/fuel control and may be linked to speedometer issues.",
      not: "Does not automatically mean the speed sensor is dead; the combination meter, wiring, connectors and fuses can be involved.",
      checks: ["Check whether the speedometer works and whether the fault is intermittent.", "Inspect speed sensor connector/wiring at the transmission and behind the combination meter.", "Check fuses/earths and any recently installed stereo/alarm/electronics.", "Follow RM790E code 42 circuit tests."]
    },
    {
      code: "96", title: "EGR valve lift sensor circuit", area: "EGR valve lift sensor circuit; EGR valve lift sensor; engine ECU.",
      what: "The ECU is not seeing a valid EGR valve lift signal. On models with EGR, this can affect emissions control and may cause rough running or a fault light.",
      not: "Does not prove the EGR valve is stuck; wiring/connector and carbon buildup are possibilities.",
      checks: ["Inspect the EGR valve/sensor connector and wiring for corrosion, oil or damage.", "Check for other codes and battery/earths.", "Follow RM790E code 96 tests; clean/inspect EGR only per local emissions rules and manual.", "Do not delete/disable emissions equipment on a road vehicle."]
    },
    {
      code: "99", title: "Engine immobiliser system (where fitted)", area: "Transponder key amplifier; transponder key computer; transponder key coil; engine ECU.",
      what: "The engine immobiliser system has set a fault. Depending on the fault, the engine may crank but not start or fire briefly and die. This code is market/equipment dependent.",
      not: "Does not mean the ECU is bad; key/transponder, amplifier, coil or wiring are also listed.",
      checks: ["Try the spare key and watch the security/key lamp behaviour; check key battery if applicable.", "Inspect immobiliser/key reader connectors and wiring; avoid bypassing the system.", "Follow the immobiliser section for your model; a qualified auto locksmith/electrician may be needed.", "If the engine fires then dies, treat immobiliser as a strong suspect."]
    }
  ];

  var byCode = {};
  CODES.forEach(function (c) { byCode[c.code] = c; });

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function renderPicker(selected) {
    var buttons = CODES.map(function (c) {
      var active = selected === c.code ? " is-active" : "";
      return '<button type="button" class="code-chip' + active + '" data-code="' + c.code + '" aria-pressed="' + (selected === c.code ? "true" : "false") + '">' + c.code + '</button>';
    }).join("");
    return '<p class="eyebrow">Pick a code</p>' +
      '<h2>What is the Check Engine lamp flashing?</h2>' +
      '<p class="lead">Select a code number, or type it below. Codes not listed here may belong to a different 1KZ-TE variant — check your manual.</p>' +
      '<div class="code-chip-grid" role="group" aria-label="1KZ-TE diagnostic codes">' + buttons + '</div>' +
      '<div class="code-search-row"><label class="field" style="margin:0;"><span>Or type a code number</span><input id="code-input" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" placeholder="e.g. 22" value="' + (selected ? esc(selected) : "") + '"></label><button type="button" class="btn btn--primary" id="code-go">Look up</button></div>' +
      '<p class="wizard-note" style="margin-top:14px;">Common 1996–2002 RM790E codes: 12, 13, 14, 15, 17, 18, 19, 22, 24, 32, 35, 39, 42, 96, 99. Steady 0.25 s flash = no code stored.</p>';
  }

  function renderResult(c) {
    var checks = c.checks.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("");
    return '<div class="code-result" id="code-result">' +
      '<p class="eyebrow">Code ' + esc(c.code) + ' · 1KZ-TE · RM790E summary</p>' +
      '<h2>' + esc(c.title) + '</h2>' +
      '<p class="lead">' + esc(c.what) + '</p>' +
      '<div class="result-grid">' +
      '<div class="result-block"><h3>What RM790E lists</h3><p>' + esc(c.area) + '</p></div>' +
      '<div class="result-block"><h3>What it does NOT prove</h3><p>' + esc(c.not) + '</p></div>' +
      '<div class="result-block result-block--wide"><h3>First checks</h3><ol>' + checks + '</ol></div>' +
      '</div>' +
      '<div class="result-actions">' +
      '<a class="btn btn--primary" href="/articles/1kz-te-diagnostic-codes-m-obd.html">Full code guide <span class="arrow" aria-hidden="true">→</span></a>' +
      '<a class="btn btn--ghost" href="/wizard.html?start=codes">Symptom wizard</a>' +
      '<a class="btn btn--ghost" href="#" data-checkout="review">Get a personalised review · $119</a>' +
      '<button type="button" class="btn btn--ghost" id="code-back">← Pick another code</button>' +
      '</div>' +
      '<p class="result-disclaimer">This is a summary of the RM790E code list for general guidance, not a substitute for the factory manual’s circuit-specific test procedure. Connector pinouts, tests and code lists vary by year and market. If you are unsure, stop and consult a qualified technician. <a href="/disclaimer.html">Full disclaimer</a>.</p>' +
      '</div>';
  }

  function bindPicker() {
    app.querySelectorAll(".code-chip").forEach(function (btn) {
      btn.addEventListener("click", function () { show(btn.getAttribute("data-code")); });
    });
    var input = document.getElementById("code-input");
    var go = document.getElementById("code-go");
    function submit() {
      var val = (input.value || "").replace(/\D/g, "");
      if (byCode[val]) { show(val); }
      else if (window.TGR && window.TGR.toast) { window.TGR.toast("That code is not in the 1996–2002 RM790E summary. Try a listed code or check your manual."); }
    }
    if (go) go.addEventListener("click", submit);
    if (input) input.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); submit(); } });
  }

  function show(code) {
    var c = byCode[code];
    if (!c) { renderPicker(null); bindPicker(); return; }
    if (window.TGR && typeof window.TGR.track === "function") window.TGR.track("evt-code-lookup");
    app.innerHTML = renderResult(c);
    if (window.TGR && typeof window.TGR.hydrateCheckout === "function") window.TGR.hydrateCheckout(app);
    var back = document.getElementById("code-back");
    if (back) back.addEventListener("click", function () {
      app.innerHTML = renderPicker(null); bindPicker();
      app.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    app.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Boot
  var params = new URLSearchParams(window.location.search);
  var initial = params.get("code");
  if (initial && byCode[initial]) {
    app.innerHTML = renderResult(byCode[initial]);
    if (window.TGR && typeof window.TGR.hydrateCheckout === "function") window.TGR.hydrateCheckout(app);
    var back0 = document.getElementById("code-back");
    if (back0) back0.addEventListener("click", function () { app.innerHTML = renderPicker(null); bindPicker(); });
  } else {
    app.innerHTML = renderPicker(null);
    bindPicker();
  }
})();
