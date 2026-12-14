// Hansea Grow: Vorher/Nachher slider and Kapitalrechner.
(function () {
  // Vorher/Nachher
  document.querySelectorAll(".ba").forEach(function (ba) {
    var range = ba.querySelector(".ba__range");
    function set() { ba.style.setProperty("--pos", range.value + "%"); }
    range.addEventListener("input", set);
    // Pointer drag anywhere on the image; the range input stays for keyboard use.
    var dragging = false;
    function fromPointer(e) {
      var r = ba.getBoundingClientRect();
      range.value = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
      set();
    }
    function touched() { ba.classList.add("is-touched"); }
    range.addEventListener("keydown", touched);
    // Short sweep once the slider scrolls into view, so visitors see it moves.
    if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        io.disconnect();
        var t0 = null, keys = [50, 22, 78, 50];
        function step(t) {
          if (ba.classList.contains("is-touched")) return;
          if (!t0) t0 = t;
          var p = Math.min(1, (t - t0) / 2600), seg = Math.min(2, Math.floor(p * 3)), f = p * 3 - seg;
          f = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
          range.value = keys[seg] + (keys[seg + 1] - keys[seg]) * f; set();
          if (p < 1) requestAnimationFrame(step);
        }
        setTimeout(function () { requestAnimationFrame(step); }, 500);
      }, { threshold: 0.6 });
      io.observe(ba);
    }
    ba.addEventListener("pointerdown", function (e) {
      touched();
      dragging = true;
      ba.setPointerCapture(e.pointerId);
      fromPointer(e);
      e.preventDefault();
      range.focus({ preventScroll: true });
    });
    ba.addEventListener("pointermove", function (e) { if (dragging) fromPointer(e); });
    ba.addEventListener("pointerup", function () { dragging = false; });
    ba.addEventListener("pointercancel", function () { dragging = false; });
    set();
  });

  // Kapitalrechner. Model: deposit at the start of each month, monthly compounding
  // from the annual rate: (1 + r)^(1/12) - 1. Start 5.000 €, 100 €/month, 5 years -> 14.173 €.
  var calc = document.querySelector(".calc");
  if (!calc) return;
  var annual = parseFloat(calc.dataset.rate) || 0.07;
  var monthly = Math.pow(1 + annual, 1 / 12) - 1;
  var startEl = document.getElementById("calc-start");
  var rateEl = document.getElementById("calc-rate");
  var rateOut = document.getElementById("calc-rate-out");
  var svg = calc.querySelector(".calc__chart");
  var NS = "http://www.w3.org/2000/svg";
  var eur = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 });
  var pct = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  var out = {};
  calc.querySelectorAll("[data-out]").forEach(function (el) { out[el.dataset.out] = el; });

  function series(start, rate, years) {
    var bal = start, paid = start, pts = [{ paid: paid, total: bal }];
    for (var m = 1; m <= years * 12; m++) {
      bal = (bal + rate) * (1 + monthly);
      paid += rate;
      if (m % 12 === 0) pts.push({ paid: paid, total: bal });
    }
    return pts;
  }

  function years() {
    var c = calc.querySelector('input[name="calc-years"]:checked');
    return c ? parseInt(c.value, 10) : 5;
  }

  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  function niceMax(v) {
    var p = Math.pow(10, Math.floor(Math.log10(v)));
    var steps = [1, 2, 2.5, 5, 10];
    for (var i = 0; i < steps.length; i++) if (steps[i] * p >= v) return steps[i] * p;
    return 10 * p;
  }

  function draw(pts, sel) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var narrow = svg.getBoundingClientRect().width < 460;
    var W = narrow ? 360 : 600, H = narrow ? 230 : 260, L = narrow ? 62 : 70, R = 12, T = 14, B = 34;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var max = niceMax(pts[pts.length - 1].total * 1.05);
    var x = function (i) { return L + (i / (pts.length - 1)) * (W - L - R); };
    var y = function (v) { return T + (1 - v / max) * (H - T - B); };
    for (var g = 0; g <= 4; g++) {
      var v = (max / 4) * g;
      el("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), class: "grid" }, svg);
      el("text", { x: L - 10, y: y(v) + 4, "text-anchor": "end" }, svg).textContent = eur.format(v) + " €";
    }
    var top = pts.map(function (p, i) { return x(i) + "," + y(p.total); }).join(" ");
    var mid = pts.map(function (p, i) { return x(i) + "," + y(p.paid); }).join(" ");
    var midRev = pts.map(function (p, i) { return x(i) + "," + y(p.paid); }).reverse().join(" ");
    el("polygon", { points: top + " " + midRev, fill: "rgba(208,142,2,0.55)" }, svg);
    el("polygon", { points: mid + " " + x(pts.length - 1) + "," + y(0) + " " + x(0) + "," + y(0), fill: "rgba(154,163,214,0.45)" }, svg);
    el("polyline", { points: top, fill: "none", stroke: "#d08e02", "stroke-width": 2.5 }, svg);
    el("polyline", { points: mid, fill: "none", stroke: "#9aa3d6", "stroke-width": 2 }, svg);
    pts.forEach(function (p, i) {
      el("text", { x: x(i), y: H - 10, "text-anchor": "middle" }, svg).textContent = i === 0 ? "Start" : "J" + i;
      if (i === 0) return;
      var gEl = el("g", { class: "pt", tabindex: "0", role: "button", "aria-label": "Jahr " + i + " auswählen: " + eur.format(Math.round(p.total)) + " €" }, svg);
      el("circle", { cx: x(i), cy: y(p.total), r: 16, fill: "transparent", class: "hit" }, gEl);
      el("circle", { cx: x(i), cy: y(p.total), r: i === sel ? 7 : 4.5, fill: i === sel ? "#fff" : "#d08e02", stroke: "#d08e02", "stroke-width": 2 }, gEl);
      if (i === sel) el("line", { x1: x(i), x2: x(i), y1: y(p.total) + 8, y2: y(0), stroke: "rgba(255,255,255,0.45)", "stroke-dasharray": "4 4" }, svg);
      var pick = function () { var r = calc.querySelector('input[name="calc-years"][value="' + i + '"]'); r.checked = true; update(); };
      gEl.addEventListener("click", pick);
      gEl.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
    });
  }

  function update() {
    var start = Math.max(0, Math.min(1000000, parseFloat(startEl.value) || 0));
    var rate = parseInt(rateEl.value, 10);
    var sel = years();
    rateOut.textContent = eur.format(rate) + " €";
    calc.querySelector('[data-step="-100"]').disabled = rate <= 100;
    calc.querySelector('[data-step="100"]').disabled = rate >= 1000;
    var all = series(start, rate, 5);
    var p = all[sel];
    var gain = p.total - p.paid;
    var label = sel === 1 ? "1 Jahr" : sel + " Jahren";
    out.years.textContent = label;
    out.total.textContent = eur.format(Math.round(p.total)) + " €";
    out.paid.textContent = eur.format(Math.round(p.paid)) + " €";
    out.gain.textContent = eur.format(Math.round(gain)) + " €";
    out.pct.textContent = p.paid > 0 ? pct.format((gain / p.paid) * 100) + " %" : "–";
    draw(all, sel);
  }

  calc.querySelectorAll("[data-step]").forEach(function (b) {
    b.addEventListener("click", function () {
      rateEl.value = Math.max(100, Math.min(1000, parseInt(rateEl.value, 10) + parseInt(b.dataset.step, 10)));
      update();
    });
  });
  [startEl, rateEl].forEach(function (e) { e.addEventListener("input", update); });
  var lastNarrow = null;
  window.addEventListener("resize", function () {
    var n = svg.getBoundingClientRect().width < 460;
    if (n !== lastNarrow) { lastNarrow = n; update(); }
  });
  calc.querySelectorAll('input[name="calc-years"]').forEach(function (r) { r.addEventListener("change", update); });
  update();
})();
