// Calendar panel for the morning circle: today's date, weekdays (yesterday / today /
// tomorrow / the day after tomorrow) and weather. Teaches time concepts.
(function () {
  const WEEKDAYS = ["sunnuntai", "maanantai", "tiistai", "keskiviikko", "torstai", "perjantai", "lauantai"];
  const SHORT = { maanantai: "ma", tiistai: "ti", keskiviikko: "ke", torstai: "to", perjantai: "pe", lauantai: "la", sunnuntai: "su" };
  const ORDER = ["maanantai", "tiistai", "keskiviikko", "torstai", "perjantai", "lauantai", "sunnuntai"];
  const MONTHS = ["tammikuuta", "helmikuuta", "maaliskuuta", "huhtikuuta", "toukokuuta", "kesäkuuta",
                  "heinäkuuta", "elokuuta", "syyskuuta", "lokakuuta", "marraskuuta", "joulukuuta"];
  const QUESTIONS = [
    { offset: -1, label: "Eilen oli",       en: "Yesterday was" },
    { offset: 0,  label: "Tänään on",       en: "Today is" },
    { offset: 1,  label: "Huomenna on",     en: "Tomorrow is" },
    { offset: 2,  label: "Ylihuomenna on",  en: "The day after tomorrow is" },
  ];
  const WEATHER = [
    { id: "aurinko", fi: "Aurinkoista", emoji: "☀️" },
    { id: "pilvi",   fi: "Pilvistä",    emoji: "☁️" },
    { id: "sade",    fi: "Sataa vettä", emoji: "🌧️" },
    { id: "lumi",    fi: "Sataa lunta", emoji: "🌨️" },
    { id: "tuuli",   fi: "Tuulista",    emoji: "💨" },
    { id: "sumu",    fi: "Sumuista",    emoji: "🌫️" },
  ];
  const KEY_WEATHER = "pkj.weather";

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
    text.textContent = name.charAt(0).toUpperCase() + name.slice(1) + " " +
      d.getDate() + ". " + MONTHS[d.getMonth()] + " " + d.getFullYear();
    const btn = document.getElementById("btn-show-date");
    btn.onclick = () => {
      text.hidden = !text.hidden;
      btn.textContent = text.hidden ? "Näytä päivämäärä" : "Piilota päivämäärä";
    };
  }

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
      lab.innerHTML = "<strong></strong> <span class='en'></span> <span class='day-answer' aria-live='polite'></span>";
      lab.querySelector("strong").textContent = q.label;
      lab.querySelector(".en").textContent = q.en;
      row.appendChild(lab);
      const btns = document.createElement("div");
      btns.className = "day-buttons";
      ORDER.forEach((wd) => {
        const b = document.createElement("button");
        b.className = "day-btn";
        b.textContent = SHORT[wd];
        b.setAttribute("aria-label", q.label + " " + wd);
        b.addEventListener("click", () => {
          if (wd === answer) {
            btns.querySelectorAll(".day-btn").forEach((x) => x.classList.remove("wrong"));
            b.classList.add("right");
            row.classList.add("solved");
            lab.querySelector(".day-answer").textContent = "✓ " + wd;
          } else {
            b.classList.remove("wrong");
            void b.offsetWidth; // restart the gentle shake
            b.classList.add("wrong");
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
      b.innerHTML = "<span class='w-emoji' aria-hidden='true'></span><span class='w-label'></span>";
      b.querySelector(".w-emoji").textContent = w.emoji;
      b.querySelector(".w-label").textContent = w.fi;
      b.addEventListener("click", () => {
        try { localStorage.setItem(KEY_WEATHER, JSON.stringify({ date: todayKey(), id: w.id })); } catch (e) { /* ignore */ }
        renderWeather();
      });
      box.appendChild(b);
    });
  }

  window.PKJCalendar = {
    render() { renderDate(); renderQuestions(); renderWeather(); },
  };
  document.addEventListener("DOMContentLoaded", () => window.PKJCalendar.render());
})();
