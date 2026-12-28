/* Gartenwelt Moser · kleine Helfer für die Seite.
   Hier muss normalerweise nichts angepasst werden, außer der E-Mail-Adresse.
   1. Menü auf dem Handy
   2. Ankreuzen: gewählte Leistungen im Formular einsammeln
   3. Anfrageformular: Prüfung, dann Versand über das E-Mail-Programm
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
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = form.elements;
      meldung.classList.remove("gut");
      [d.name, d.email, d.einwilligung].forEach(function (f) { f.removeAttribute("aria-invalid"); });
      function fehler(feld, text) { meldung.textContent = text; feld.setAttribute("aria-invalid", "true"); feld.focus(); }
      if (!d.name.value.trim()) return fehler(d.name, "Bitte geben Sie Ihren Namen an.");
      if (!/^\S+@\S+\.\S+$/.test(d.email.value.trim())) return fehler(d.email, "Bitte geben Sie eine gültige E-Mail-Adresse an.");
      if (!d.einwilligung.checked) return fehler(d.einwilligung, "Bitte stimmen Sie der Speicherung Ihrer Angaben zu.");
      var liste = angekreuzt();
      var text = "Name: " + d.name.value.trim() +
        "\nTelefon: " + (d.telefon.value.trim() || "-") +
        "\nE-Mail: " + d.email.value.trim() +
        "\nOrt: " + (d.ort.value.trim() || "-") +
        "\nWorum geht es: " + (liste.length ? liste.join(", ") : "-") +
        "\n\n" + d.nachricht.value.trim();
      var betreff = "Anfrage über die Website" + (liste.length ? ": " + liste.join(", ") : "");
      window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(betreff) + "&body=" + encodeURIComponent(text);
      meldung.classList.add("gut");
      meldung.textContent = "Ihr E-Mail-Programm öffnet sich mit der fertigen Anfrage. Bitte dort nur noch auf Senden tippen.";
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
