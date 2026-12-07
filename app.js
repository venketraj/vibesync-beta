(() => {
  const cfg = window.VIBESYNC || {};
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clipSrc = (name) => ({ src: `media/${name}.mp4`, poster: `media/${name}.jpg` });

  // ---- Config-driven links -------------------------------------------------
  document.querySelectorAll("[data-cfg]").forEach((el) => {
    const v = cfg[el.dataset.cfg];
    if (v) el.textContent = v;
  });
  const apkBtn = document.getElementById("apkBtn");
  if (cfg.apkUrl) {
    apkBtn.href = cfg.apkUrl;
    apkBtn.setAttribute("download", "");
    if (cfg.apkSizeMb) document.getElementById("apkSize").textContent = ` · ${cfg.apkSizeMb} MB`;
  } else {
    apkBtn.classList.add("disabled");
    apkBtn.textContent = "Beta download coming soon";
    apkBtn.setAttribute("aria-disabled", "true");
  }
  const fbBtn = document.getElementById("feedbackBtn");
  if (cfg.feedbackUrl) {
    fbBtn.href = cfg.feedbackUrl.replace("APP_VERSION", encodeURIComponent(`web ${cfg.version || ""}`.trim())).replace("INSTALL_ID", ""); // site visitors have no install ID
  } else {
    fbBtn.classList.add("disabled");
    fbBtn.textContent = "Feedback form coming soon";
    fbBtn.setAttribute("aria-disabled", "true");
  }

  // ---- Helpers ---------------------------------------------------------------
  const play = (v) => { if (!reduced) v.play().catch(() => {}); };
  // One retry for a video that failed mid-download (flaky mobile data, simple local servers).
  document.addEventListener("error", (e) => {
    const v = e.target;
    if (v.tagName !== "VIDEO" || v.dataset.retried || !v.currentSrc) return;
    v.dataset.retried = "1";
    const src = v.currentSrc;
    setTimeout(() => { v.src = src; v.load(); if (v.autoplay || !v.controls) play(v); }, 800);
  }, true);
  const whenVisible = (el, onIn, onOut, margin = "0px") =>
    new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? onIn(e) : onOut && onOut(e))), { rootMargin: margin })
      .observe(el);

  // ---- Hero: tilt follows the pointer, video only plays on screen ----------
  const heroPhone = document.getElementById("heroPhone");
  const heroVideo = heroPhone.querySelector("video");
  if (reduced) { heroVideo.removeAttribute("autoplay"); heroVideo.pause(); heroVideo.controls = true; }
  whenVisible(heroPhone, () => play(heroVideo), () => heroVideo.pause());
  if (!reduced && matchMedia("(pointer: fine)").matches) {
    addEventListener("pointermove", (e) => {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      heroPhone.style.setProperty("--rz", `${-5 + x * 6}deg`);
      heroPhone.style.setProperty("--tx", `${x * 14}px`);
      heroPhone.style.setProperty("--ty", `${y * 14}px`);
    });
  }

  // ---- Scrolly tour (desktop): sticky phone swaps clips per step ------------
  const steps = [...document.querySelectorAll(".step")];
  const dots = document.getElementById("tourDots");
  steps.forEach(() => dots.appendChild(document.createElement("li")));
  const layers = [...document.querySelectorAll("#tourPhone .layer")];
  let current = "setup";
  let swapToken = 0; // fast scrolling past several steps: only the latest clip wins

  function showClip(name) {
    if (name === current) return;
    current = name;
    const my = ++swapToken;
    const on = layers.find((l) => l.classList.contains("on"));
    const next = layers.find((l) => l !== on);
    const { src, poster } = clipSrc(name);
    next.poster = poster;
    next.preload = "auto"; // "none" would never fire loadeddata
    next.src = src;
    next.load();
    next.addEventListener("loadeddata", () => {
      if (my !== swapToken) return;
      next.classList.add("on");
      on.classList.remove("on");
      play(next);
      setTimeout(() => { if (!on.classList.contains("on")) on.pause(); }, 500);
    }, { once: true });
  }

  function activate(step) {
    steps.forEach((s, i) => {
      const isOn = s === step;
      s.classList.toggle("active", isOn);
      dots.children[i].classList.toggle("on", isOn);
    });
    showClip(step.dataset.clip);
  }

  const desktop = matchMedia("(min-width: 961px)");
  const stepObserver = new IntersectionObserver(
    (es) => es.forEach((e) => e.isIntersecting && desktop.matches && activate(e.target)),
    { rootMargin: "-45% 0px -45% 0px" },
  );
  steps.forEach((s) => stepObserver.observe(s));
  activate(steps[0]);
  const tourPhone = document.getElementById("tourPhone");
  whenVisible(tourPhone, () => play(layers.find((l) => l.classList.contains("on"))),
    () => layers.forEach((l) => l.pause()));

  // ---- Mobile: a phone inside each step, loaded only when scrolled to -------
  steps.forEach((step) => {
    const holder = step.querySelector(".inline-phone");
    const { src, poster } = clipSrc(step.dataset.clip);
    holder.innerHTML = `<div class="phone"><div class="screen"><video muted loop playsinline preload="none" poster="${poster}"></video></div></div>`;
    const v = holder.querySelector("video");
    if (reduced) v.controls = true;
    whenVisible(holder, () => {
      if (desktop.matches) return;
      if (!v.src) v.src = src;
      play(v);
    }, () => v.pause(), "100px");
  });

  // ---- Walkthrough chapters ----------------------------------------------------
  const walk = document.getElementById("walkVideo");
  const chapters = [...document.querySelectorAll("#chapters li")];
  chapters.forEach((li) => li.querySelector("button").addEventListener("click", () => {
    walk.currentTime = parseFloat(li.dataset.t);
    walk.play().catch(() => {});
  }));
  walk.addEventListener("timeupdate", () => {
    const t = walk.currentTime;
    let idx = 0;
    chapters.forEach((li, i) => { if (t >= parseFloat(li.dataset.t)) idx = i; });
    chapters.forEach((li, i) => li.classList.toggle("on", i === idx));
  });
})();

// ---- Theme switch (choice is remembered on this browser only) ----------------
(() => {
  const btn = document.getElementById("themeToggle");
  if (!btn) return;
  const label = () => { btn.setAttribute("aria-label", document.documentElement.dataset.theme === "light" ? "Switch to dark theme" : "Switch to light theme"); };
  label();
  btn.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
    label();
  });
})();