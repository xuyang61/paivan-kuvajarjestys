// Päivän kuvajärjestys – step 1: page skeleton with Teacher / Student modes.
// No data leaves the device. Only the chosen mode is remembered locally.

(function () {
  const STORAGE_KEY = "pkj.mode";
  const buttons = document.querySelectorAll(".mode-switch button");
  const views = {
    teacher: document.getElementById("view-teacher"),
    student: document.getElementById("view-student"),
  };

  function readMode() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === "student" ? "student" : "teacher";
    } catch (e) {
      return "teacher";
    }
  }

  function setMode(mode) {
    Object.entries(views).forEach(([name, el]) => { el.hidden = name !== mode; });
    buttons.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.mode === mode)));
    try { localStorage.setItem(STORAGE_KEY, mode); } catch (e) { /* storage may be unavailable */ }
  }

  buttons.forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));
  setMode(readMode());
})();
