(function () {
  "use strict";
  var p = new URLSearchParams(window.location.search);
  var intake = p.get("intake") === "1" || p.get("purchase") === "review";
  var waitlist = p.get("waitlist") === "1" || p.get("purchase") === "kit" || p.get("purchase") === "followup";
  var title = document.getElementById("thanks-title");
  var copy = document.getElementById("thanks-copy");
  var intakeEl = document.getElementById("thanks-intake");
  var waitlistEl = document.getElementById("thanks-waitlist");
  var genericEl = document.getElementById("thanks-generic");
  if (intake) {
    if (title) title.textContent = "Intake received.";
    if (copy) copy.textContent = "Thanks — your review is in the queue. If anything is unclear, we will email you one focused question. Otherwise your report is on its way within one business day.";
    if (intakeEl) intakeEl.hidden = false;
    if (waitlistEl) waitlistEl.hidden = true;
    if (genericEl) genericEl.hidden = true;
    if (window.TGR && typeof window.TGR.track === "function") window.TGR.track("evt-intake-submit");
  } else if (waitlist) {
    if (title) title.textContent = "You’re on the list.";
    if (waitlistEl) waitlistEl.hidden = false;
    if (intakeEl) intakeEl.hidden = true;
    if (genericEl) genericEl.hidden = true;
  } else {
    if (intakeEl) intakeEl.hidden = true;
    if (waitlistEl) waitlistEl.hidden = true;
    if (genericEl) genericEl.hidden = false;
  }
})();
