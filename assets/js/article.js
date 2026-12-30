/* Lightweight article helper: highlights the current section in the sticky TOC. */
(function () {
  "use strict";
  var links = Array.prototype.slice.call(document.querySelectorAll(".toc a[href^='#']"));
  if (!links.length || !("IntersectionObserver" in window)) return;
  var map = {};
  links.forEach(function (a) {
    var id = a.getAttribute("href").slice(1);
    var el = document.getElementById(id);
    if (el) map[id] = a;
  });
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        links.forEach(function (a) { a.style.fontWeight = "400"; a.style.color = ""; });
        var active = map[entry.target.id];
        if (active) { active.style.fontWeight = "700"; active.style.color = "#c74812"; }
      }
    });
  }, { rootMargin: "-100px 0px -70% 0px", threshold: 0 });
  Object.keys(map).forEach(function (id) {
    var el = document.getElementById(id);
    if (el) observer.observe(el);
  });
})();
