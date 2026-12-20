// Reward: when a child gets an answer right, a big thumbs-up pops up
// and says "Hyvä minä!" (Well done me!).
(function () {
  // ---------- speech: "Hyvä minä!" in a Finnish voice, if the device has one ----------
  function speak(text) {
    try {
      if (localStorage.getItem("pkj.sound") === "off") return;
      if (!("speechSynthesis" in window)) return;
      const voices = speechSynthesis.getVoices();
      const fi = voices.find((v) => /^fi/i.test(v.lang));
      if (voices.length && !fi) return; // no Finnish voice: the chime and bubble are enough
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "fi-FI";
      if (fi) u.voice = fi;
      u.rate = 0.9;
      u.pitch = 1.2;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  }

  let hideTimer = null;
  function cheer() {
    window.__pkjLastCheer = Date.now(); // used by tests
    let box = document.getElementById("cheer");
    if (!box) {
      box = document.createElement("div");
      box.id = "cheer";
      box.setAttribute("role", "status");
      box.setAttribute("aria-live", "polite");
      document.body.appendChild(box);
    }
    box.innerHTML =
      '<div class="cheer-thumb" aria-hidden="true">👍</div>' +
      '<div class="cheer-bubble"><span class="fi">Hyvä minä!</span> <span class="en">Well done me!</span></div>';
    box.className = "";
    void box.offsetWidth; // restart the animation
    box.className = "show";
    speak("Hyvä minä!");
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => { box.className = "hide"; }, 2400);
  }

  window.PKJReward = { cheer };
  try { if ("speechSynthesis" in window) speechSynthesis.getVoices(); } catch (e) { /* ignore */ }
})();
