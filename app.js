// Päivän kuvajärjestys – steps 1–3: modes, picture library, today's schedule,
// morning-circle ordering and Now/Next view.
// Everything is stored only in this browser (localStorage). No pupil data, no network.

(function () {
  const KEY_MODE = "pkj.mode";
  const KEY_TODAY = "pkj.today";
  const KEY_CUSTOM = "pkj.customCards";
  const KEY_STEP = "pkj.step";

  // ---------- storage helpers ----------
  function load(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }

  // ---------- state ----------
  let customCards = load(KEY_CUSTOM, []);
  let today = load(KEY_TODAY, []); // array of card ids, in order

  function allCards() { return window.STARTER_CARDS.concat(customCards); }
  function findCard(id) { return allCards().find((c) => c.id === id); }

  // ---------- rendering ----------
  function pictureEl(card) {
    if (card.image) {
      const img = document.createElement("img");
      img.src = card.image;
      img.alt = "";
      img.className = "pic";
      return img;
    }
    const span = document.createElement("span");
    span.className = "pic emoji";
    span.setAttribute("aria-hidden", "true");
    span.textContent = card.emoji;
    return span;
  }

  function cardFace(card) {
    const frag = document.createDocumentFragment();
    frag.appendChild(pictureEl(card));
    const fi = document.createElement("span");
    fi.className = "label-fi fi" + (card.en ? "" : " keep");
    fi.textContent = card.fi;
    frag.appendChild(fi);
    if (card.en) {
      const en = document.createElement("span");
      en.className = "label-en en";
      en.textContent = card.en;
      frag.appendChild(en);
    }
    if (card.credit) {
      const cr = document.createElement("span");
      cr.className = "credit";
      cr.textContent = card.credit;
      frag.appendChild(cr);
    }
    return frag;
  }

  function renderLibrary() {
    const lib = document.getElementById("library");
    lib.innerHTML = "";
    allCards().forEach((card) => {
      const b = document.createElement("button");
      b.className = "card";
      b.dataset.id = card.id;
      b.setAttribute("aria-label", "Lisää päivään: " + card.fi);
      b.appendChild(cardFace(card));
      b.addEventListener("click", () => { today.push(card.id); commit(); });
      lib.appendChild(b);
    });
  }

  function smallButton(text, label, onClick, disabled) {
    const b = document.createElement("button");
    b.className = "icon-btn";
    b.textContent = text;
    b.setAttribute("aria-label", label);
    b.disabled = !!disabled;
    b.addEventListener("click", onClick);
    return b;
  }

  function renderToday() {
    const list = document.getElementById("today-list");
    list.innerHTML = "";
    today.forEach((id, i) => {
      const card = findCard(id);
      if (!card) return;
      const li = document.createElement("li");
      li.className = "today-item";
      const face = document.createElement("div");
      face.className = "card small";
      face.appendChild(cardFace(card));
      li.appendChild(face);
      const tools = document.createElement("div");
      tools.className = "tools";
      tools.appendChild(smallButton("▲", "Siirrä ylös: " + card.fi, () => move(i, -1), i === 0));
      tools.appendChild(smallButton("▼", "Siirrä alas: " + card.fi, () => move(i, 1), i === today.length - 1));
      tools.appendChild(smallButton("✕", "Poista: " + card.fi, () => { today.splice(i, 1); commit(); }));
      li.appendChild(tools);
      list.appendChild(li);
    });
    document.getElementById("today-empty").hidden = today.length > 0;
  }

  // ---------- student: morning circle ----------
  let pool = [];   // indexes into today, not yet placed
  let slots = [];  // indexes into today (or null), in the order the child chose

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    // avoid handing out the answer: if still in order, rotate by one
    if (a.length > 1 && a.every((v, i) => v === i)) a.push(a.shift());
    return a;
  }

  function startCircle() {
    pool = shuffle(today.map((_, i) => i));
    slots = today.map(() => null);
    setFeedback("");
    renderCircle();
  }

  function setFeedback(html, kind) {
    const f = document.getElementById("feedback");
    f.innerHTML = html; // only our own fixed texts
    f.className = "feedback" + (kind ? " " + kind : "");
  }

  // ---------- finger drag & drop (pointer events: touch, pen and mouse) ----------
  // A short tap still works as a backup: tap a picture to put it in the next free place.
  function dropInto(info, pos) {
    const occupant = slots[pos];
    if (info.from === "pool") {
      pool = pool.filter((x) => x !== info.ti);
      if (occupant !== null) pool.push(occupant);   // the picture that was there goes back
      slots[pos] = info.ti;
    } else if (info.pos !== pos) {
      slots[info.pos] = occupant;                    // swap two places
      slots[pos] = info.ti;
    }
  }

  function autoScroll(y) {
    const edge = 70;
    if (y < edge) window.scrollBy(0, -14);
    else if (y > window.innerHeight - edge) window.scrollBy(0, 14);
  }

  function makeDraggable(el, info, onTap) {
    el.addEventListener("pointerdown", (e) => {
      if (e.button > 0) return;
      e.preventDefault();
      const sx = e.clientX, sy = e.clientY;
      let ghost = null, over = null, ox = 0, oy = 0;
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }

      const move = (ev) => {
        if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 8) return;
        if (!ghost) {
          const r = el.getBoundingClientRect();
          ox = sx - r.left; oy = sy - r.top;
          ghost = el.cloneNode(true);
          ghost.classList.add("ghost");
          ghost.style.width = r.width + "px";
          ghost.style.height = r.height + "px";
          document.body.appendChild(ghost);
          el.classList.add("dragging");
          document.body.classList.add("is-dragging");
        }
        ghost.style.left = ev.clientX - ox + "px";
        ghost.style.top = ev.clientY - oy + "px";
        const target = document.elementFromPoint(ev.clientX, ev.clientY);
        const slot = target && target.closest("#slots .slot");
        if (over !== slot) {
          if (over) over.classList.remove("drop-target");
          over = slot;
          if (over) over.classList.add("drop-target");
        }
        autoScroll(ev.clientY);
      };

      const end = (ev) => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerup", end);
        el.removeEventListener("pointercancel", end);
        if (!ghost) { if (ev.type === "pointerup") onTap(); return; }
        ghost.remove();
        document.body.classList.remove("is-dragging");
        if (ev.type === "pointerup") {
          if (over) dropInto(info, Number(over.dataset.pos));
          else if (info.from === "slot") { slots[info.pos] = null; pool.push(info.ti); } // dragged off the line
        }
        setFeedback("");
        renderCircle();
      };

      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", end);
      el.addEventListener("pointercancel", end);
    });
    // keyboard (Enter / Space) gives a click with detail 0
    el.addEventListener("click", (e) => { if (e.detail === 0) onTap(); });
  }

  function renderCircle() {
    const slotList = document.getElementById("slots");
    slotList.innerHTML = "";
    slots.forEach((ti, pos) => {
      const li = document.createElement("li");
      li.className = "slot";
      li.dataset.pos = String(pos);
      if (ti === null) {
        li.classList.add("empty");
        li.textContent = String(pos + 1);
        li.setAttribute("aria-label", "Tyhjä paikka " + (pos + 1));
      } else {
        const card = findCard(today[ti]);
        const b = document.createElement("button");
        b.className = "card";
        b.setAttribute("aria-label", "Ota pois: " + card.fi);
        b.appendChild(cardFace(card));
        makeDraggable(b, { from: "slot", pos, ti }, () => {
          slots[pos] = null; pool.push(ti); setFeedback(""); renderCircle();
        });
        li.appendChild(b);
      }
      slotList.appendChild(li);
    });

    const poolEl = document.getElementById("pool");
    poolEl.innerHTML = "";
    pool.forEach((ti) => {
      const card = findCard(today[ti]);
      const b = document.createElement("button");
      b.className = "card";
      b.setAttribute("aria-label", "Laita järjestykseen: " + card.fi);
      b.appendChild(cardFace(card));
      makeDraggable(b, { from: "pool", ti }, () => {
        const free = slots.indexOf(null);
        if (free < 0) return;
        slots[free] = ti;
        pool = pool.filter((x) => x !== ti);
        renderCircle();
      });
      poolEl.appendChild(b);
    });

    const full = slots.length > 0 && slots.every((x) => x !== null);
    document.getElementById("btn-check").hidden = !full;
  }

  function checkCircle() {
    // compare by card id, so two identical cards (e.g. two breaks) are interchangeable
    let wrong = 0;
    slots.forEach((ti, pos) => {
      if (today[ti] !== today[pos]) {
        wrong++;
        pool.push(ti);
        slots[pos] = null;
      }
    });
    renderCircle();
    if (wrong === 0) {
      setFeedback('<span class="fi">Hienoa! Päivä on oikeassa järjestyksessä.</span> <span class="en">Great! The day is in the right order.</span> 🎉', "ok");
      document.querySelectorAll("#slots .slot").forEach((s) => s.classList.add("correct"));
      if (window.PKJReward) window.PKJReward.cheer();
    } else {
      setFeedback('<span class="fi">Melkein! Kokeile vielä näitä kuvia.</span> <span class="en">Almost! Try these pictures again.</span> 💪', "try");
    }
  }

  // ---------- student: now / next ----------
  function renderNowNext() {
    let step = load(KEY_STEP, 0);
    if (step > today.length) step = today.length;
    const now = document.getElementById("nn-now");
    const next = document.getElementById("nn-next");
    now.innerHTML = ""; next.innerHTML = "";

    function put(el, id) {
      const card = findCard(id);
      if (!card) return;
      const c = document.createElement("div");
      c.className = "card big";
      c.appendChild(cardFace(card));
      el.appendChild(c);
    }

    if (step < today.length) put(now, today[step]);
    else if (today.length) now.innerHTML = '<div class="card big done-card"><span class="pic emoji">🏁</span><span class="label-fi fi">Päivä on valmis!</span><span class="label-en en">All done!</span></div>';
    if (step + 1 < today.length) put(next, today[step + 1]);

    document.getElementById("btn-done").disabled = step >= today.length;
    document.getElementById("btn-back").disabled = step === 0;

    const prog = document.getElementById("progress");
    prog.innerHTML = "";
    today.forEach((id, i) => {
      const card = findCard(id);
      if (!card) return;
      const li = document.createElement("li");
      li.className = "prog-item" + (i < step ? " done" : i === step ? " current" : "");
      li.appendChild(pictureEl(card));
      li.setAttribute("aria-label", card.fi + (i < step ? " – tehty" : i === step ? " – nyt" : ""));
      prog.appendChild(li);
    });
  }

  function setStep(delta) {
    const step = Math.max(0, Math.min(today.length, load(KEY_STEP, 0) + delta));
    save(KEY_STEP, step);
    renderNowNext();
  }

  function renderStudent() {
    document.getElementById("student-empty").hidden = today.length > 0;
    startCircle();
    renderNowNext();
  }

  // student sub-views
  const subButtons = document.querySelectorAll(".sub-switch button");
  function setSub(sub) {
    document.getElementById("sub-circle").hidden = sub !== "circle";
    document.getElementById("sub-nownext").hidden = sub !== "nownext";
    subButtons.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.sub === sub)));
  }
  subButtons.forEach((b) => b.addEventListener("click", () => setSub(b.dataset.sub)));
  document.getElementById("btn-check").addEventListener("click", checkCircle);
  document.getElementById("btn-restart").addEventListener("click", () => { startCircle(); if (window.PKJCalendar) window.PKJCalendar.render(); });
  document.getElementById("btn-done").addEventListener("click", () => setStep(1));
  document.getElementById("btn-back").addEventListener("click", () => setStep(-1));

  function move(i, dir) {
    const j = i + dir;
    if (j < 0 || j >= today.length) return;
    [today[i], today[j]] = [today[j], today[i]];
    commit();
  }

  function commit(keepStep) {
    save(KEY_TODAY, today);
    if (!keepStep) save(KEY_STEP, 0);
    renderToday();
    renderStudent();
  }

  // ---------- add own picture ----------
  function resizeImage(file, maxSize) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.85));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  document.getElementById("add-form").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const file = document.getElementById("f-image").files[0];
    const fi = document.getElementById("f-fi").value.trim();
    if (!file || !fi) return;
    const image = await resizeImage(file, 300);
    const card = {
      id: "own-" + Date.now(),
      fi,
      en: document.getElementById("f-en").value.trim(),
      credit: document.getElementById("f-credit").value.trim(),
      image,
    };
    customCards.push(card);
    if (!save(KEY_CUSTOM, customCards)) {
      customCards.pop();
      alert("Laitteen tallennustila on täynnä. Poista vanhoja kuvia.");
      return;
    }
    ev.target.reset();
    renderLibrary();
  });

  document.getElementById("btn-clear").addEventListener("click", () => { today = []; commit(); });

  // ---------- modes ----------
  const modeButtons = document.querySelectorAll(".mode-switch button");
  const views = {
    teacher: document.getElementById("view-teacher"),
    student: document.getElementById("view-student"),
  };
  function setMode(mode) {
    Object.entries(views).forEach(([name, el]) => { el.hidden = name !== mode; });
    modeButtons.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.mode === mode)));
    try { localStorage.setItem(KEY_MODE, mode); } catch (e) { /* ignore */ }
  }
  modeButtons.forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));

  // ---------- language: FI / FI+EN / EN ----------
  const KEY_LANG = "pkj.lang";
  const langButtons = document.querySelectorAll(".lang-switch button");
  function setLang(lang) {
    document.body.classList.remove("lang-fi", "lang-both", "lang-en");
    document.body.classList.add("lang-" + lang);
    document.documentElement.lang = lang === "en" ? "en" : "fi";
    langButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    try { localStorage.setItem(KEY_LANG, lang); } catch (e) { /* ignore */ }
  }
  langButtons.forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
  let savedLang = "both";
  try { savedLang = localStorage.getItem(KEY_LANG) || "both"; } catch (e) { /* ignore */ }
  setLang(["fi", "both", "en"].includes(savedLang) ? savedLang : "both");

  // ---------- start ----------
  renderLibrary();
  commit(true);
  let savedMode = "teacher";
  try { savedMode = localStorage.getItem(KEY_MODE) === "student" ? "student" : "teacher"; } catch (e) { /* ignore */ }
  setMode(savedMode);
})();
