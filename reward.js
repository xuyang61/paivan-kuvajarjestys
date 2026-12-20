// Reward: when a child gets an answer right, their own character pops up,
// gives a thumbs-up and says "Hyvä minä!". The character is drawn (SVG) and
// each child can choose skin, hair and shirt. Saved only on this device.
(function () {
  const KEY_AVATAR = "pkj.avatar";
  const SKIN = ["#f9dcc4", "#f1c27d", "#d8a26b", "#a86b3c", "#6b3f1f"];
  const HAIR = ["#2b1b10", "#6b3e1d", "#c68b3f", "#f0d27a", "#c0442b", "#7b7b7b"];
  const SHIRT = ["#1f4fa0", "#d9452b", "#1b7f3b", "#f2b705", "#8e44ad", "#ff7aa8"];
  const STYLES = [
    { id: "short", fi: "Lyhyet", en: "Short" },
    { id: "long", fi: "Pitkät", en: "Long" },
    { id: "curly", fi: "Kiharat", en: "Curly" },
  ];
  const DEFAULT = { skin: 1, hair: 1, style: "short", shirt: 0 };

  function loadAvatar() {
    try { return Object.assign({}, DEFAULT, JSON.parse(localStorage.getItem(KEY_AVATAR) || "{}")); }
    catch (e) { return Object.assign({}, DEFAULT); }
  }
  function saveAvatar(a) {
    try { localStorage.setItem(KEY_AVATAR, JSON.stringify(a)); } catch (e) { /* ignore */ }
  }

  function hairSvg(style, c) {
    if (style === "long") {
      return `<path d="M42 70 Q40 28 80 26 Q120 28 118 70 L122 120 Q110 112 106 92 L104 60 Q80 48 56 60 L54 92 Q50 112 38 120 Z" fill="${c}"/>`;
    }
    if (style === "curly") {
      let s = "";
      [[52, 50], [64, 38], [80, 33], [96, 38], [108, 50], [114, 64], [46, 64]].forEach(([x, y]) => {
        s += `<circle cx="${x}" cy="${y}" r="13" fill="${c}"/>`;
      });
      return s;
    }
    return `<path d="M44 66 Q44 28 80 28 Q116 28 116 66 Q104 50 80 52 Q56 50 44 66 Z" fill="${c}"/>`;
  }

  // Returns an SVG string of the child character with a thumbs-up arm.
  function avatarSvg(a) {
    const skin = SKIN[a.skin] || SKIN[1];
    const hair = HAIR[a.hair] || HAIR[1];
    const shirt = SHIRT[a.shirt] || SHIRT[0];
    return `<svg viewBox="0 0 160 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Oma hahmo">
      <path d="M38 200 Q40 132 80 128 Q120 132 122 200 Z" fill="${shirt}"/>
      <rect x="70" y="112" width="20" height="20" rx="6" fill="${skin}"/>
      <circle cx="80" cy="76" r="38" fill="${skin}"/>
      ${hairSvg(a.style, hair)}
      <circle cx="66" cy="78" r="5" fill="#222"/>
      <circle cx="94" cy="78" r="5" fill="#222"/>
      <circle cx="58" cy="92" r="6" fill="#ff8a8a" opacity="0.45"/>
      <circle cx="102" cy="92" r="6" fill="#ff8a8a" opacity="0.45"/>
      <path d="M66 96 Q80 110 94 96" stroke="#222" stroke-width="4" fill="none" stroke-linecap="round"/>
      <g class="thumb-arm">
        <path d="M116 150 Q136 140 138 118" stroke="${shirt}" stroke-width="16" fill="none" stroke-linecap="round"/>
        <rect x="128" y="100" width="22" height="20" rx="7" fill="${skin}"/>
        <rect x="134" y="84" width="9" height="22" rx="4.5" fill="${skin}"/>
      </g>
    </svg>`;
  }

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
      u.pitch = 1.3;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  }

  // ---------- the pop-up ----------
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
      '<div class="cheer-bubble"><span class="fi">Hyvä minä!</span> <span class="en">Well done me!</span> 👍</div>' +
      '<div class="cheer-avatar">' + avatarSvg(loadAvatar()) + "</div>";
    box.className = "";
    void box.offsetWidth; // restart the animation
    box.className = "show";
    speak("Hyvä minä!");
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => { box.className = "hide"; }, 2600);
  }

  // ---------- character editor ----------
  function swatches(container, colours, key, a, refresh) {
    container.innerHTML = "";
    colours.forEach((c, i) => {
      const b = document.createElement("button");
      b.className = "swatch";
      b.style.background = c;
      b.setAttribute("aria-label", key + " " + (i + 1));
      b.setAttribute("aria-pressed", String(a[key] === i));
      b.addEventListener("click", () => { a[key] = i; saveAvatar(a); refresh(); });
      container.appendChild(b);
    });
  }

  function renderEditor() {
    const root = document.getElementById("avatar-editor");
    if (!root) return;
    const a = loadAvatar();
    const refresh = () => renderEditor();
    root.querySelector(".avatar-preview").innerHTML = avatarSvg(a);
    swatches(root.querySelector('[data-pick="skin"]'), SKIN, "skin", a, refresh);
    swatches(root.querySelector('[data-pick="hair"]'), HAIR, "hair", a, refresh);
    swatches(root.querySelector('[data-pick="shirt"]'), SHIRT, "shirt", a, refresh);
    const st = root.querySelector('[data-pick="style"]');
    st.innerHTML = "";
    STYLES.forEach((s) => {
      const b = document.createElement("button");
      b.className = "style-btn";
      b.innerHTML = '<span class="fi">' + s.fi + '</span> <span class="en">' + s.en + "</span>";
      b.setAttribute("aria-label", "Hiukset: " + s.fi);
      b.setAttribute("aria-pressed", String(a.style === s.id));
      b.addEventListener("click", () => { a.style = s.id; saveAvatar(a); refresh(); });
      st.appendChild(b);
    });
    const test = root.querySelector("#btn-try-cheer");
    if (test) test.onclick = cheer;
  }

  window.PKJReward = { cheer, avatarSvg, renderEditor };
  document.addEventListener("DOMContentLoaded", renderEditor);
  // some browsers load voices late
  try { if ("speechSynthesis" in window) speechSynthesis.getVoices(); } catch (e) { /* ignore */ }
})();
