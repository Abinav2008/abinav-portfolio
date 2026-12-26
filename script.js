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

/* Interactive glow for real portrait */
const portrait = document.querySelector(".portrait");

if (portrait) {
  portrait.addEventListener("pointermove", function (event) {
    const rect = portrait.getBoundingClientRect();

    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    portrait.style.setProperty("--mouse-x", x + "%");
    portrait.style.setProperty("--mouse-y", y + "%");
    portrait.classList.add("glowing");
  });

  portrait.addEventListener("pointerleave", function () {
    portrait.classList.remove("glowing");
    portrait.style.setProperty("--mouse-x", "50%");
    portrait.style.setProperty("--mouse-y", "50%");
  });
}

