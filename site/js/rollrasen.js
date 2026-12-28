/* ------------------------------------------------------------
   Rollrasen (nur Optik, aria-hidden)
   Sobald der Streifen zur Hälfte sichtbar ist, rollt sich EINMAL
   ein Rollrasen über die Erde aus, die Rasenwalze folgt und
   hinterlässt Streifen. Danach bleibt alles liegen, keine
   Dauerbewegung. Bei „Bewegung reduzieren“ liegt der Rasen sofort.
   Die Zufallswerte (Krümel, Halme) sind fest, damit das Bild bei
   jedem Aufruf gleich aussieht.
   ------------------------------------------------------------ */
(function () {
  var band = document.querySelector(".rollrasen");
  if (!band) return;
  var svg = band.querySelector("svg");
  var NS = "http://www.w3.org/2000/svg";
  var ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DAUER = 2600;          /* Millisekunden für das Ausrollen */
  var t = {}, m = {}, p = 0;

  /* feste Zufallsfolge */
  var saat = 7;
  function zufall() { saat = (saat * 16807) % 2147483647; return (saat - 1) / 2147483646; }

  function el(name, attr, eltern) {
    var e = document.createElementNS(NS, name);
    for (var k in attr) e.setAttribute(k, attr[k]);
    if (eltern) eltern.appendChild(e);
    return e;
  }

  function zeichnen() {
    saat = 7;
    var b = band.clientWidth, h = svg.getBoundingClientRect().height;
    svg.setAttribute("viewBox", "0 0 " + b + " " + h);
    svg.innerHTML = "";
    var erdeOben = h - 30, rasenOben = erdeOben - 10;
    m = { b: b, erdeOben: erdeOben, rasenOben: rasenOben, R0: Math.min(42, h * 0.34), rMin: 9, R: 19,
          abstand: Math.min(170, b * 0.22) };

    var defs = el("defs", {}, svg);
    var muster = el("pattern", { id: "rr-streifen", width: 64, height: 10, patternUnits: "userSpaceOnUse" }, defs);
    el("rect", { width: 32, height: 10, fill: "#9AB368" }, muster);
    el("rect", { x: 32, width: 32, height: 10, fill: "#6E8A45" }, muster);
    t.clipRasen = el("rect", { x: 0, y: 0, width: 0, height: h }, el("clipPath", { id: "rr-rasen" }, defs));
    t.clipStreifen = el("rect", { x: 0, y: 0, width: 0, height: h }, el("clipPath", { id: "rr-streifen-clip" }, defs));

    /* vorbereitete Erde mit Krümeln */
    el("rect", { x: 0, y: erdeOben, width: b, height: h - erdeOben + 2, fill: "#7A5A3C" }, svg);
    for (var i = 0; i < b / 9; i++) {
      el("circle", { cx: (zufall() * b).toFixed(1), cy: (erdeOben + 4 + zufall() * 22).toFixed(1),
        r: (0.8 + zufall() * 1.6).toFixed(1), fill: zufall() < 0.5 ? "#5E432B" : "#94714D" }, svg);
    }

    /* ausgelegter Rasen, nur so weit, wie die Rolle schon war */
    var rasen = el("g", { "clip-path": "url(#rr-rasen)" }, svg);
    el("rect", { x: 0, y: rasenOben, width: b, height: 10, fill: "#82A04F" }, rasen);
    el("rect", { x: 0, y: rasenOben + 8, width: b, height: 2, fill: "#5E432B", opacity: ".5" }, rasen);
    el("rect", { x: 0, y: rasenOben, width: b, height: 8, fill: "url(#rr-streifen)", "clip-path": "url(#rr-streifen-clip)" }, rasen);
    var halme = el("g", {}, rasen);
    for (var gx = 0; gx < b; gx += 6) {
      var hh = 6 + zufall() * 8, neig = (zufall() - 0.5) * 5;
      el("path", { d: "M" + gx + " " + (rasenOben + 1) + " q" + (neig / 2) + " " + (-hh / 2) + " " + neig + " " + (-hh) + " q1 " + (hh / 2) + " 3.5 " + hh + "z",
        fill: zufall() < 0.5 ? "#A5BE74" : "#7F9C4E" }, halme);
    }

    /* Rasenwalze in Naturstein- und Metalltönen, damit sie auf dem Oliv zu sehen ist, gelber Griff */
    t.walze = el("g", {}, svg);
    el("path", { d: "M0 0 L-58 -62", stroke: "#DDD8CB", "stroke-width": 4, "stroke-linecap": "round" }, t.walze);
    el("path", { d: "M-66 -62 h17", stroke: "#EDB652", "stroke-width": 7, "stroke-linecap": "round" }, t.walze);
    el("circle", { r: m.R, fill: "#B9B5A6", stroke: "#F1EEE6", "stroke-width": 2 }, t.walze);
    t.speichen = el("g", {}, t.walze);
    el("path", { d: "M-13 0H13M0 -13V13", stroke: "#6B6A5E", "stroke-width": 2.5, "stroke-linecap": "round" }, t.speichen);
    el("circle", { r: 4.5, fill: "#EDB652" }, t.walze);

    /* Rasenrolle */
    t.rolle = el("g", {}, svg);
    t.rolleKoerper = el("g", {}, t.rolle);
  }

  function rolleZeichnen(r) {
    var g = t.rolleKoerper;
    g.innerHTML = "";
    el("circle", { r: r, fill: "#6E5034" }, g);
    var d = "", schritt = 6 / (2 * Math.PI);
    for (var w = 0; ; w += 0.25) {
      var rs = 2 + schritt * w;
      if (rs > r - 1.3) break;
      d += (d ? "L" : "M") + (Math.cos(w) * rs).toFixed(1) + " " + (Math.sin(w) * rs).toFixed(1);
    }
    el("path", { d: d, fill: "none", stroke: "#82A04F", "stroke-width": 2.6, "stroke-linecap": "round" }, g);
    el("circle", { r: r - 1.3, fill: "none", stroke: "#A5BE74", "stroke-width": 2.6 }, g);
    el("path", { d: "M0 0L" + (r - 1) + " 0", stroke: "#4E3824", "stroke-width": 1.6 }, g);
  }

  /* p von 0 bis 1: 0 = Rolle links, 1 = Rasen liegt, Walze steht rechts */
  function stellen(p) {
    var weg = m.b + m.R0;
    var x = p * weg;
    var dicke = Math.PI * (m.R0 * m.R0 - m.rMin * m.rMin) / weg;
    var r = Math.sqrt(Math.max(m.rMin * m.rMin, m.R0 * m.R0 - x * dicke / Math.PI));
    t.clipRasen.setAttribute("width", Math.max(0, x).toFixed(1));
    rolleZeichnen(r);
    t.rolle.setAttribute("transform", "translate(" + x.toFixed(1) + " " + (m.erdeOben - r).toFixed(1) + ")");
    t.rolleKoerper.setAttribute("transform", "rotate(" + ((x / r) * 57.3).toFixed(1) + ")");
    t.rolle.style.opacity = x > m.b + r ? 0 : 1;

    /* Walze folgt mit Abstand und bleibt am Ende rechts im Bild stehen */
    var xw = Math.min(x - m.abstand, m.b - m.R - 12);
    t.walze.setAttribute("transform", "translate(" + xw.toFixed(1) + " " + (m.rasenOben - m.R + 1).toFixed(1) + ")");
    t.speichen.setAttribute("transform", "rotate(" + ((xw / m.R) * 57.3).toFixed(1) + ")");
    t.clipStreifen.setAttribute("width", Math.max(0, xw + m.R).toFixed(1));
  }

  function ausrollen() {
    var start = null;
    function schritt(jetzt) {
      if (start === null) start = jetzt;
      var a = Math.min(1, (jetzt - start) / DAUER);
      p = 1 - Math.pow(1 - a, 3);          /* sanft auslaufen */
      stellen(p);
      if (a < 1) requestAnimationFrame(schritt);
    }
    requestAnimationFrame(schritt);
  }

  zeichnen();
  var letzteBreite = band.clientWidth;
  addEventListener("resize", function () {
    if (band.clientWidth === letzteBreite) return;
    letzteBreite = band.clientWidth; zeichnen(); stellen(p);
  });

  if (ruhig || !("IntersectionObserver" in window)) { p = 1; stellen(p); return; }

  stellen(0);
  var beobachter = new IntersectionObserver(function (eintraege) {
    if (eintraege[0].isIntersecting) { beobachter.disconnect(); ausrollen(); }
  }, { threshold: 0.5 });
  beobachter.observe(band);
})();
