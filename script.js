/* Behaviour only. To add content, edit content.js, not this file. */
(function () {
  "use strict";

  const content = typeof portfolioContent === "object" ? portfolioContent : {};
  const header = document.getElementById("header");
  const toggle = document.querySelector(".menu-toggle");
  const navList = document.getElementById("nav-list");

  /* ---------- Small helper: safe element creation ---------- */
  function make(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function makeLink(url, text, className) {
    const link = make("a", text, className);
    link.href = url;
    if (/^https?:/i.test(url)) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    return link;
  }

  /* ---------- Reusable components ---------- */
  function entry(item) {
    const article = make("article", "", "entry");
    article.append(make("h3", item.title));
    if (item.meta) article.append(make("p", item.meta, "muted"));
    if (item.description) article.append(make("p", item.description));
    if (item.link) article.append(makeLink(item.link, item.linkText || "View " + item.title));
    return article;
  }

  function skillGroup(item) {
    const block = make("div", "", "entry");
    const list = make("ul", "", "tags");
    (item.items || []).forEach(function (skill) { list.append(make("li", skill)); });
    if (item.group) block.append(make("h3", item.group));
    block.append(list);
    return block;
  }

  /* ---------- Show only the sections that have data ---------- */
  const contactItem = navList.querySelector('a[href="#contact"]').parentElement;

  document.querySelectorAll("[data-section]").forEach(function (section) {
    const key = section.dataset.section;
    const items = content[key];
    if (!Array.isArray(items) || items.length === 0) return;

    const target = section.querySelector("[data-content]");
    items.forEach(function (item) {
      target.append(key === "skills" ? skillGroup(item) : entry(item));
    });
    section.hidden = false;

    const li = make("li");
    li.append(makeLink("#" + section.id, section.dataset.nav));
    navList.insertBefore(li, contactItem);
  });

  if (content.resume) {
    ["hero-actions", "contact-actions"].forEach(function (id) {
      const link = makeLink(content.resume, "View resume", "button button-line");
      link.target = "_blank";
      link.rel = "noopener";
      document.getElementById(id).append(link);
    });
  }

  if (Array.isArray(content.socials) && content.socials.length) {
    document.querySelectorAll("[data-socials]").forEach(function (list) {
      content.socials.forEach(function (social) {
        const li = make("li");
        li.append(makeLink(social.url, social.label));
        list.append(li);
      });
      list.hidden = false;
    });
  }

  /* ---------- Mobile menu ---------- */
  const outside = [document.getElementById("main"), document.querySelector(".site-footer")];

  function setMenu(open) {
    header.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
    outside.forEach(function (el) { el.inert = open; });
  }

  toggle.addEventListener("click", function () {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });
  header.addEventListener("click", function (event) {
    if (event.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && header.classList.contains("open")) {
      setMenu(false);
      toggle.focus();
    }
  });
  window.matchMedia("(min-width: 1024px)").addEventListener("change", function (e) {
    if (e.matches) setMenu(false);
  });

  /* ---------- Header state and current section ---------- */
  let ticking = false;
  function onScroll() {
    ticking = false;
    header.classList.toggle("scrolled", window.scrollY > 10);

    let current = "home";
    document.querySelectorAll("main > section:not([hidden])").forEach(function (section) {
      if (section.getBoundingClientRect().top <= window.innerHeight * 0.4) current = section.id;
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = "contact";

    navList.querySelectorAll("a").forEach(function (link) {
      if (link.getAttribute("href") === "#" + current) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---------- Copy email ---------- */
  const copyButton = document.getElementById("copy-email");
  const status = document.getElementById("copy-status");
  copyButton.addEventListener("click", function () {
    const email = copyButton.dataset.email;
    const failed = function () { status.textContent = "Could not copy. Please select the address above."; };
    if (!navigator.clipboard) return failed();
    navigator.clipboard.writeText(email).then(function () {
      status.textContent = "Email address copied.";
    }, failed);
  });

  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- Monogram: scattered data points form "AM" ---------- */
  const canvas = document.getElementById("monogram-canvas");
  const ctx = canvas && canvas.getContext && canvas.getContext("2d");
  if (!ctx) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = { x: -9999, y: -9999 };
  let points = [];
  let size = 0;
  let frame = 0;

  function build() {
    const next = Math.round(canvas.clientWidth);
    if (!next || next === size) return;
    size = next;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.height = size * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    /* Draw the initials off screen, then sample their pixels */
    const off = document.createElement("canvas");
    off.width = off.height = size;
    const o = off.getContext("2d", { willReadFrequently: true });
    o.font = size * 0.38 + 'px Marcellus, Georgia, serif';
    o.textAlign = "center";
    o.textBaseline = "middle";
    o.fillText("AM", size / 2, size / 2);
    const data = o.getImageData(0, 0, size, size).data;
    const gap = Math.max(3, Math.round(size / 100));

    points = [];
    for (let y = 0; y < size; y += gap) {
      for (let x = 0; x < size; x += gap) {
        if (data[(y * size + x) * 4 + 3] > 128) {
          const angle = Math.random() * Math.PI * 2;
          const radius = Math.sqrt(Math.random()) * size * 0.46;
          points.push({
            tx: x, ty: y,
            x: reduced.matches ? x : size / 2 + Math.cos(angle) * radius,
            y: reduced.matches ? y : size / 2 + Math.sin(angle) * radius,
            speed: 0.025 + Math.random() * 0.045,
            r: gap * (0.24 + Math.random() * 0.16),
            color: Math.random() > 0.75 ? "#f3dfa2" : "#d4af5f"
          });
        }
      }
    }
    canvas.parentElement.classList.add("ready");
    wake();
  }

  /* The loop stops once the points settle, which saves battery */
  function draw() {
    frame = 0;
    let moving = false;
    ctx.clearRect(0, 0, size, size);
    points.forEach(function (p) {
      let goalX = p.tx;
      let goalY = p.ty;
      const dx = p.tx - pointer.x;
      const dy = p.ty - pointer.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 60 && distance > 0) {
        goalX += (dx / distance) * (60 - distance) * 0.6;
        goalY += (dy / distance) * (60 - distance) * 0.6;
      }
      p.x += (goalX - p.x) * (reduced.matches ? 1 : p.speed);
      p.y += (goalY - p.y) * (reduced.matches ? 1 : p.speed);
      if (Math.abs(goalX - p.x) + Math.abs(goalY - p.y) > 0.2) moving = true;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    if (moving) wake();
  }

  function wake() { if (!frame) frame = requestAnimationFrame(draw); }

  canvas.addEventListener("pointermove", function (event) {
    if (reduced.matches) return;
    const box = canvas.getBoundingClientRect();
    pointer.x = event.clientX - box.left;
    pointer.y = event.clientY - box.top;
    wake();
  });
  ["pointerleave", "pointercancel", "pointerup"].forEach(function (type) {
    canvas.addEventListener(type, function () { pointer.x = pointer.y = -9999; wake(); });
  });

  let resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(build, 200);
  });

  /* Wait briefly for the web font, but never block on it */
  const fontReady = document.fonts ? document.fonts.load("100px Marcellus").catch(function () {}) : Promise.resolve();
  Promise.race([fontReady, new Promise(function (done) { setTimeout(done, 1200); })]).then(build);
})();
// Cursor-following glow effect
const portrait = document.querySelector(".monogram");

if (portrait) {
  portrait.addEventListener("pointermove", (e) => {
    const rect = portrait.getBoundingClientRect();

    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    portrait.style.setProperty("--mouse-x", `${x}%`);
    portrait.style.setProperty("--mouse-y", `${y}%`);
  });

  portrait.addEventListener("pointerleave", () => {
    portrait.style.setProperty("--mouse-x", "50%");
    portrait.style.setProperty("--mouse-y", "50%");
  });
}
// Interactive cursor glow on real portrait
const portrait = document.querySelector(".portrait");

if (portrait) {
  portrait.addEventListener("pointermove", (event) => {
    const rect = portrait.getBoundingClientRect();

    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    portrait.style.setProperty("--mouse-x", `${x}%`);
    portrait.style.setProperty("--mouse-y", `${y}%`);
  });

  portrait.addEventListener("pointerleave", () => {
    portrait.style.setProperty("--mouse-x", "50%");
    portrait.style.setProperty("--mouse-y", "50%");
  });
}
