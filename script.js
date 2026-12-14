(function () {
  "use strict";

  var clock = document.getElementById("clock");
  var dateEl = document.getElementById("date");
  var zoneEl = document.getElementById("zone");
  var readingEl = document.getElementById("reading");
  var progressEl = document.getElementById("progress");
  var meridiemEl = document.getElementById("meridiem");
  var secondsColon = document.querySelector('[data-part="seconds-colon"]');
  var formatButton = document.getElementById("toggle-format");
  var secondsButton = document.getElementById("toggle-seconds");

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  var state = {
    format12: false,
    showSeconds: true
  };

  var STORAGE_KEY = "horloge.prefs";

  function loadPrefs() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      if (typeof saved.format12 === "boolean") state.format12 = saved.format12;
      if (typeof saved.showSeconds === "boolean") state.showSeconds = saved.showSeconds;
    } catch (error) {
      /* pas de préférences enregistrées */
    }
  }

  function savePrefs() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      /* stockage indisponible, on continue sans */
    }
  }

  var DIGIT_MS = 420;

  function makeDigits(count) {
    var cells = [];
    for (var i = 0; i < count; i++) {
      var digit = document.createElement("span");
      digit.className = "digit";

      var current = document.createElement("span");
      current.className = "digit__value";

      var incoming = document.createElement("span");
      incoming.className = "digit__value digit__value--incoming";

      digit.appendChild(current);
      digit.appendChild(incoming);
      cells.push({ el: digit, current: current, incoming: incoming, value: null, token: 0 });
    }
    return cells;
  }

  function mount(part, count) {
    var host = document.querySelector('[data-part="' + part + '"]');
    var cells = makeDigits(count);
    cells.forEach(function (cell) {
      host.appendChild(cell.el);
    });
    return { host: host, cells: cells };
  }

  var hours = mount("hours", 2);
  var minutes = mount("minutes", 2);
  var seconds = mount("seconds", 2);

  function setDigit(cell, value) {
    if (cell.value === value) return;

    var text = String(value);
    cell.token += 1;
    var token = cell.token;

    if (cell.value === null || reduced.matches) {
      cell.current.textContent = text;
      cell.incoming.textContent = "";
      cell.incoming.classList.remove("is-entering");
      cell.current.classList.remove("is-leaving");
      cell.value = value;
      return;
    }

    var outgoing = cell.current;
    var entering = cell.incoming;

    entering.textContent = text;
    entering.classList.remove("is-entering");
    outgoing.classList.remove("is-leaving");
    void entering.offsetWidth;

    outgoing.classList.add("is-leaving");
    entering.classList.add("is-entering");
    cell.value = value;

    window.setTimeout(function () {
      if (cell.token !== token) return;
      outgoing.textContent = text;
      outgoing.classList.remove("is-leaving");
      entering.classList.remove("is-entering");
      entering.textContent = "";
    }, DIGIT_MS + 40);
  }

  function setGroup(group, text) {
    for (var i = 0; i < group.cells.length; i++) {
      setDigit(group.cells[i], Number(text.charAt(i)));
    }
  }

  function pad(number) {
    return number < 10 ? "0" + number : String(number);
  }

  var dateFormatter = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  var readingFormatter = new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });

  var lastDate = "";
  var lastReading = "";
  var lastProgress = -1;

  function capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function render(now) {
    var hours24 = now.getHours();
    var minutesValue = now.getMinutes();
    var secondsValue = now.getSeconds();
    var milliseconds = now.getMilliseconds();

    var displayHours = hours24;
    if (state.format12) {
      displayHours = hours24 % 12;
      if (displayHours === 0) displayHours = 12;
    }

    var hoursText = state.format12 ? String(displayHours) : pad(hours24);
    if (state.format12 && displayHours < 10) {
      hours.host.classList.add("is-compact");
      hoursText = pad(displayHours);
    } else {
      hours.host.classList.remove("is-compact");
    }

    setGroup(hours, hoursText);
    setGroup(minutes, pad(minutesValue));
    setGroup(seconds, pad(secondsValue));

    meridiemEl.hidden = !state.format12;
    if (state.format12) {
      meridiemEl.textContent = hours24 < 12 ? "AM" : "PM";
    }

    var dateText = capitalize(dateFormatter.format(now));
    if (dateText !== lastDate) {
      dateEl.textContent = dateText;
      lastDate = dateText;
    }

    var reading = readingFormatter.format(now) + ", " + dateFormatter.format(now);
    if (reading !== lastReading) {
      readingEl.textContent = reading;
      lastReading = reading;
    }

    var fraction = (secondsValue * 1000 + milliseconds) / 60000;
    if (Math.abs(fraction - lastProgress) > 0.0004) {
      progressEl.style.transform = "scaleX(" + fraction.toFixed(4) + ")";
      lastProgress = fraction;
    }
  }

  function tick() {
    render(new Date());
    window.requestAnimationFrame(tick);
  }

  function syncControls() {
    formatButton.setAttribute("aria-pressed", String(state.format12));
    formatButton.textContent = state.format12 ? "Format 24 h" : "Format 12 h";
    secondsButton.setAttribute("aria-pressed", String(!state.showSeconds));
    secondsButton.textContent = state.showSeconds ? "Masquer les secondes" : "Afficher les secondes";
    seconds.host.hidden = !state.showSeconds;
    secondsColon.hidden = !state.showSeconds;
  }

  function toggleFormat() {
    state.format12 = !state.format12;
    syncControls();
    savePrefs();
    render(new Date());
  }

  function toggleSeconds() {
    state.showSeconds = !state.showSeconds;
    syncControls();
    savePrefs();
    render(new Date());
  }

  formatButton.addEventListener("click", toggleFormat);
  secondsButton.addEventListener("click", toggleSeconds);

  document.addEventListener("keydown", function (event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    var key = event.key.toLowerCase();
    if (key === "f") {
      event.preventDefault();
      toggleFormat();
    } else if (key === "s") {
      event.preventDefault();
      toggleSeconds();
    }
  });

  loadPrefs();

  var zone = "";
  try {
    zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  } catch (error) {
    zone = "";
  }
  zoneEl.textContent = zone ? zone.replace(/_/g, " ") : "heure locale";

  syncControls();
  tick();
})();
