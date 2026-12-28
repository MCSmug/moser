/* Gartenwelt Moser · Fotos auf arbeiten.html groß ansehen
   Antippen öffnet das Foto, weiter mit Pfeilen, Tasten oder Wischen, zu mit Escape.
   Ohne JavaScript öffnet der Link einfach die Bilddatei. */
(function () {
  "use strict";
  var links = Array.prototype.slice.call(document.querySelectorAll(".reihe a"));
  if (!links.length || !window.HTMLDialogElement) return;

  var d = document.createElement("dialog");
  d.className = "gross";
  d.setAttribute("aria-label", "Foto groß");
  d.innerHTML = '<img alt=""><p aria-live="polite"></p>' +
    '<button type="button" class="gross__zu" aria-label="Schließen">\u00d7</button>' +
    '<button type="button" class="gross__vor" aria-label="Voriges Foto">\u2039</button>' +
    '<button type="button" class="gross__weiter" aria-label="Nächstes Foto">\u203a</button>';
  document.body.appendChild(d);
  var bild = d.querySelector("img"), text = d.querySelector("p"), nr = 0, x = null;

  function zeigen(i) {
    nr = (i + links.length) % links.length;
    bild.src = links[nr].href;
    bild.alt = links[nr].querySelector("img").alt;
    text.textContent = links[nr].parentNode.querySelector("figcaption").textContent + " (" + (nr + 1) + " von " + links.length + ")";
  }
  links.forEach(function (a, i) {
    a.addEventListener("click", function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault(); zeigen(i); d.showModal();
    });
  });
  d.querySelector(".gross__zu").addEventListener("click", function () { d.close(); });
  d.querySelector(".gross__vor").addEventListener("click", function () { zeigen(nr - 1); });
  d.querySelector(".gross__weiter").addEventListener("click", function () { zeigen(nr + 1); });
  d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
  d.addEventListener("close", function () { links[nr].focus(); });
  d.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") zeigen(nr - 1);
    if (e.key === "ArrowRight") zeigen(nr + 1);
  });
  d.addEventListener("touchstart", function (e) { x = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  d.addEventListener("touchend", function (e) {
    if (x === null) return;
    var weg = e.changedTouches[0].clientX - x; x = null;
    if (Math.abs(weg) > 50) zeigen(nr + (weg < 0 ? 1 : -1));
  });
})();
