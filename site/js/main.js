/* Gartenwelt Moser · kleine Helfer für die Seite.
   Hier muss normalerweise nichts angepasst werden, außer der E-Mail-Adresse.
   1. Menü auf dem Handy
   2. Ankreuzen: gewählte Leistungen im Formular einsammeln
   3. Anfrageformular: Prüfung mit Hinweis unter dem Feld, dann Versand über das E-Mail-Programm
   4. Nur im Entwurf: Kopfzeile klebt unter dem blauen Balken */
(function () {
  "use strict";

  var EMAIL = "andreas@gartenwelt-moser.de";

  /* ---------- 1. Menü ---------- */
  var knopf = document.querySelector(".menue-knopf");
  var navi = document.getElementById("navi");
  if (knopf && navi) {
    var menueY = 0;
    var schliessen = function () { navi.classList.remove("offen"); knopf.setAttribute("aria-expanded", "false"); };
    knopf.addEventListener("click", function () {
      var offen = navi.classList.toggle("offen");
      knopf.setAttribute("aria-expanded", offen ? "true" : "false");
      menueY = window.scrollY;
      // The menu sits before the button in the DOM, so move focus into it
      if (offen) navi.querySelector("a").focus();
    });
    navi.addEventListener("click", function (e) { if (e.target.closest("a")) schliessen(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navi.classList.contains("offen")) { schliessen(); knopf.focus(); }
    });
    // Tap outside the header closes the menu
    document.addEventListener("click", function (e) {
      if (navi.classList.contains("offen") && !e.target.closest(".kopf")) schliessen();
    });
    window.addEventListener("scroll", function () {
      if (navi.classList.contains("offen") && Math.abs(window.scrollY - menueY) > 40) schliessen();
    }, { passive: true });
  }

  /* ---------- 2. Ankreuzen ---------- */
  var kaestchen = Array.prototype.slice.call(document.querySelectorAll("input[data-leistung]"));
  function angekreuzt() {
    return kaestchen.filter(function (k) { return k.checked; }).map(function (k) { return k.dataset.leistung; });
  }

  /* ---------- 3. Formular ---------- */
  var form = document.getElementById("formular");
  var meldung = document.getElementById("meldung");
  if (form) {
    var d = form.elements;
    // The form only exists with JavaScript, so the hero link points to #kontakt until here
    var zumFormular = document.querySelector('.hero a[href="#kontakt"]');
    if (zumFormular) zumFormular.setAttribute("href", "#formular");

    var pruefungen = [
      { feld: d.name, ok: function (f) { return f.value.trim(); }, text: "Bitte geben Sie Ihren Namen an." },
      { feld: d.email, ok: function (f) { return /^\S+@\S+\.\S+$/.test(f.value.trim()); }, text: "Bitte geben Sie eine gültige E-\u2060Mail-Adresse an." },
      { feld: d.einwilligung, ok: function (f) { return f.checked; }, text: "Bitte stimmen Sie der Speicherung Ihrer Angaben zu." }
    ];
    // Shows or clears the message directly below the field, returns true if the field is fine
    function pruefen(p) {
      var ok = !!p.ok(p.feld);
      if (ok) p.feld.removeAttribute("aria-invalid"); else p.feld.setAttribute("aria-invalid", "true");
      document.getElementById(p.feld.getAttribute("aria-describedby")).textContent = ok ? "" : p.text;
      return ok;
    }
    pruefungen.forEach(function (p) {
      p.feld.addEventListener("input", function () { if (p.feld.hasAttribute("aria-invalid")) pruefen(p); });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      meldung.textContent = "";
      var falsch = pruefungen.filter(function (p) { return !pruefen(p); });
      if (falsch.length) return falsch[0].feld.focus();
      var liste = angekreuzt();
      var text = "Name: " + d.name.value.trim() +
        "\nTelefon: " + (d.telefon.value.trim() || "-") +
        "\nE-Mail: " + d.email.value.trim() +
        "\nOrt: " + (d.ort.value.trim() || "-") +
        "\nWorum geht es: " + (liste.length ? liste.join(", ") : "-") +
        "\n\n" + d.nachricht.value.trim();
      var betreff = "Anfrage über die Website" + (liste.length ? ": " + liste.join(", ") : "");
      window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(betreff) + "&body=" + encodeURIComponent(text);
      meldung.textContent = "Die Anfrage ist vorbereitet. Abgeschickt ist sie erst, wenn Sie die E-Mail selbst senden.";
    });
  }

  /* ---------- 4. Entwurfsbalken: Höhe messen ---------- */
  var balken = document.querySelector(".sw-banner");
  function balkenMessen() {
    var klebt = balken && getComputedStyle(balken).position === "sticky";
    document.documentElement.style.setProperty("--balken", (klebt ? balken.offsetHeight : 0) + "px");
  }
  balkenMessen();
  window.addEventListener("resize", balkenMessen);
  // The banner grows once anmerken.js has added its button
  if (balken && "ResizeObserver" in window) new ResizeObserver(balkenMessen).observe(balken);
})();
