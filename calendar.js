// Calendar panel for the morning circle: today's date, weekdays (yesterday / today /
// tomorrow / the day after tomorrow) and weather. Teaches time concepts.
(function () {
  const WEEKDAYS = ["sunnuntai", "maanantai", "tiistai", "keskiviikko", "torstai", "perjantai", "lauantai"];
  const SHORT = { maanantai: "ma", tiistai: "ti", keskiviikko: "ke", torstai: "to", perjantai: "pe", lauantai: "la", sunnuntai: "su" };
  const ORDER = ["maanantai", "tiistai", "keskiviikko", "torstai", "perjantai", "lauantai", "sunnuntai"];
  const EN_DAYS = { maanantai: "Monday", tiistai: "Tuesday", keskiviikko: "Wednesday", torstai: "Thursday",
                    perjantai: "Friday", lauantai: "Saturday", sunnuntai: "Sunday" };
  const EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August",
                     "September", "October", "November", "December"];
  const MONTHS = ["tammikuuta", "helmikuuta", "maaliskuuta", "huhtikuuta", "toukokuuta", "kesäkuuta",
                  "heinäkuuta", "elokuuta", "syyskuuta", "lokakuuta", "marraskuuta", "joulukuuta"];
  const QUESTIONS = [
    { offset: -1, label: "Eilen oli",       en: "Yesterday was" },
    { offset: 0,  label: "Tänään on",       en: "Today is" },
    { offset: 1,  label: "Huomenna on",     en: "Tomorrow is" },
    { offset: 2,  label: "Ylihuomenna on",  en: "The day after tomorrow is" },
  ];
  const WEATHER = [
    { id: "aurinko", fi: "Aurinkoista", en: "Sunny",  emoji: "☀️" },
    { id: "pilvi",   fi: "Pilvistä",    en: "Cloudy", emoji: "☁️" },
    { id: "sade",    fi: "Sataa vettä", en: "Rainy",  emoji: "🌧️" },
    { id: "lumi",    fi: "Sataa lunta", en: "Snowy",  emoji: "🌨️" },
    { id: "tuuli",   fi: "Tuulista",    en: "Windy",  emoji: "💨" },
    { id: "sumu",    fi: "Sumuista",    en: "Foggy",  emoji: "🌫️" },
  ];
  const KEY_WEATHER = "pkj.weather";

  // Finnish big + English small, both in the same element. Only our own fixed texts go in here.
  function bi(fi, en) {
    return '<span class="fi">' + fi + '</span> <span class="en">' + en + "</span>";
  }

  function cap(w) { return w.charAt(0).toUpperCase() + w.slice(1); }

  function dayName(offset) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return WEEKDAYS[d.getDay()];
  }
  function todayKey() {
    const d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }

  function renderDate() {
    const d = new Date();
    const text = document.getElementById("date-text");
    const name = WEEKDAYS[d.getDay()];
    const fi = name.charAt(0).toUpperCase() + name.slice(1) + " " + d.getDate() + ". " + MONTHS[d.getMonth()] + " " + d.getFullYear();
    const en = EN_DAYS[name] + " " + d.getDate() + " " + EN_MONTHS[d.getMonth()] + " " + d.getFullYear();
    text.innerHTML = bi(fi, en);
    const btn = document.getElementById("btn-show-date");
    const label = () => {
      btn.innerHTML = text.hidden ? bi("Näytä päivämäärä", "Show the date") : bi("Piilota päivämäärä", "Hide the date");
    };
    label();
    btn.onclick = () => { text.hidden = !text.hidden; label(); };
  }

  // ---------- sounds (Web Audio, no files needed) ----------
  const KEY_SOUND = "pkj.sound";
  let audioCtx = null;
  function soundOn() {
    try { return localStorage.getItem(KEY_SOUND) !== "off"; } catch (e) { return true; }
  }
  function beep(freq, start, dur, type, gain) {
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq;
    const t = audioCtx.currentTime + start;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function play(name) {
    window.__pkjLastSound = name; // used by tests
    if (!soundOn()) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (name === "wrong") {            // "dut-dut": two short low tones
        beep(200, 0, 0.13, "square", 0.12);
        beep(170, 0.18, 0.16, "square", 0.12);
      } else {                           // right: soft rising chime
        beep(660, 0, 0.18, "sine", 0.2);
        beep(880, 0.14, 0.3, "sine", 0.2);
      }
    } catch (e) { /* audio not available */ }
  }
  function renderSoundToggle() {
    const b = document.getElementById("btn-sound");
    if (!b) return;
    const on = soundOn();
    b.textContent = on ? "🔊" : "🔇";
    b.setAttribute("aria-label", on ? "Äänet päällä" : "Äänet pois");
    b.setAttribute("aria-pressed", String(on));
    b.onclick = () => {
      try { localStorage.setItem(KEY_SOUND, on ? "off" : "on"); } catch (e) { /* ignore */ }
      renderSoundToggle();
    };
  }

  // ---------- weekday questions ----------
  function renderQuestions() {
    const box = document.getElementById("day-questions");
    box.innerHTML = "";
    QUESTIONS.forEach((q) => {
      const answer = dayName(q.offset);
      const row = document.createElement("div");
      row.className = "day-row" + (q.offset === 0 ? " today" : "");
      row.dataset.offset = String(q.offset);

      const lab = document.createElement("div");
      lab.className = "day-label";
      lab.innerHTML = "<strong class='fi'></strong> <span class='en'></span>";
      lab.querySelector("strong").textContent = q.label;
      lab.querySelector(".en").textContent = q.en;
      row.appendChild(lab);

      // the big chosen answer that pops up
      const big = document.createElement("div");
      big.className = "day-big";
      big.hidden = true;
      big.setAttribute("role", "status");
      big.setAttribute("aria-live", "polite");
      row.appendChild(big);

      const btns = document.createElement("div");
      btns.className = "day-buttons";
      let hideTimer = null;
      ORDER.forEach((wd) => {
        const b = document.createElement("button");
        b.className = "day-btn";
        b.innerHTML = bi(cap(wd), EN_DAYS[wd]);
        b.setAttribute("aria-label", q.label + " " + wd);
        b.addEventListener("click", () => {
          if (row.classList.contains("solved")) return;
          clearTimeout(hideTimer);
          big.hidden = false;
          big.className = "day-big";
          void big.offsetWidth;            // restart the pop-up animation
          if (wd === answer) {
            big.innerHTML = "✓ " + bi(cap(wd), EN_DAYS[wd]);
            big.classList.add("pop", "right");
            row.classList.add("solved");
            btns.classList.add("leaving");
            setTimeout(() => { btns.hidden = true; }, 400);
            play("right");
            if (window.PKJReward) window.PKJReward.cheer();
          } else {
            big.innerHTML = bi(cap(wd), EN_DAYS[wd]);
            big.classList.add("pop", "wrong");
            b.classList.add("tried");
            play("wrong");
            hideTimer = setTimeout(() => { big.hidden = true; }, 1200);
          }
        });
        btns.appendChild(b);
      });
      row.appendChild(btns);
      box.appendChild(row);
    });
  }

  function renderWeather() {
    const box = document.getElementById("weather");
    box.innerHTML = "";
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY_WEATHER) || "null"); } catch (e) { /* ignore */ }
    const chosen = saved && saved.date === todayKey() ? saved.id : null;
    WEATHER.forEach((w) => {
      const b = document.createElement("button");
      b.className = "weather-btn" + (w.id === chosen ? " chosen" : "");
      b.setAttribute("aria-pressed", String(w.id === chosen));
      b.setAttribute("aria-label", "Sää: " + w.fi);
      b.innerHTML = "<span class='w-emoji' aria-hidden='true'>" + w.emoji + "</span>" +
        "<span class='w-label fi'>" + w.fi + "</span><span class='w-label-en en'>" + w.en + "</span>";
      b.addEventListener("click", () => {
        try { localStorage.setItem(KEY_WEATHER, JSON.stringify({ date: todayKey(), id: w.id })); } catch (e) { /* ignore */ }
        renderWeather();
      });
      box.appendChild(b);
    });
  }

  window.PKJCalendar = {
    render() { renderSoundToggle(); renderDate(); renderQuestions(); renderWeather(); },
  };
  document.addEventListener("DOMContentLoaded", () => window.PKJCalendar.render());
})();
