/* K3ysTr0K3R site — tiny, dependency-free */
(function () {
  "use strict";
  var USER = (window.SITE && window.SITE.user) || "k3ystr0k3r";
  var API = "https://api.github.com";

  /* ---------- helpers ---------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text; // textContent only: API data is never parsed as HTML
    return n;
  }
  function ago(iso) {
    var s = (Date.now() - new Date(iso).getTime()) / 1000;
    var u = [["y", 31536000], ["mo", 2592000], ["d", 86400], ["h", 3600], ["m", 60]];
    for (var i = 0; i < u.length; i++) if (s >= u[i][1]) return Math.floor(s / u[i][1]) + u[i][0] + " ago";
    return "just now";
  }
  function getJSON(url, key) {
    try {
      var c = JSON.parse(sessionStorage.getItem(key) || "null");
      if (c && Date.now() - c.t < 600000) return Promise.resolve(c.d);
    } catch (e) {}
    return fetch(url, { headers: { Accept: "application/vnd.github+json" } })
      .then(function (res) {
        if (res.status === 403 || res.status === 429) throw new Error("GitHub API rate limit hit. Try again in a few minutes.");
        if (!res.ok) throw new Error("GitHub API error (" + res.status + ").");
        return res.json();
      })
      .then(function (d) {
        try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {}
        return d;
      });
  }
  function getRepos() { return getJSON(API + "/users/" + encodeURIComponent(USER) + "/repos?per_page=100&type=owner&sort=pushed", "repos:" + USER); }
  function getProfile() { return getJSON(API + "/users/" + encodeURIComponent(USER), "user:" + USER); }

  function repoCard(r) {
    var a = el("a", "card");
    a.href = r.html_url; a.rel = "noopener";
    a.appendChild(el("span", "name", r.name));
    a.appendChild(el("p", "ex", r.description || "No description."));
    if (r.topics && r.topics.length) {
      var t = el("div", "tags");
      r.topics.slice(0, 4).forEach(function (x) { t.appendChild(el("span", "pill", x)); });
      a.appendChild(t);
    }
    var s = el("div", "stats");
    if (r.language) s.appendChild(el("span", "lang", r.language));
    s.appendChild(el("span", "", "★ " + r.stargazers_count));
    s.appendChild(el("span", "", "⑂ " + r.forks_count));
    s.appendChild(el("span", "", "updated " + ago(r.pushed_at)));
    a.appendChild(s);
    return a;
  }
  function ghLink(text) {
    var a = el("a", "", text);
    a.href = "https://github.com/" + USER + "?tab=repositories"; a.rel = "noopener";
    return a;
  }

  /* ---------- blog filter (supports ?tag= deep links) ---------- */
  function initBlog() {
    var list = document.getElementById("postlist");
    if (!list) return;
    var q = document.getElementById("post-q");
    var chips = document.querySelectorAll("[data-tag]");
    var items = Array.prototype.slice.call(list.children);
    var empty = document.getElementById("post-empty");
    var active = "";

    // Read ?tag= from URL on load
    try {
      var params = new URLSearchParams(window.location.search);
      var fromUrl = (params.get("tag") || "").toLowerCase().trim();
      if (fromUrl) active = fromUrl;
    } catch (e) {}

    function apply() {
      var term = (q && q.value || "").toLowerCase().trim(), shown = 0;
      items.forEach(function (li) {
        var okTag = !active || (" " + (li.dataset.tags || "") + " ").indexOf(" " + active + " ") > -1;
        var okQ = !term || (li.dataset.text || "").indexOf(term) > -1;
        li.hidden = !(okTag && okQ);
        if (!li.hidden) shown++;
      });
      if (empty) empty.hidden = shown > 0;
      chips.forEach(function (x) { x.classList.toggle("on", x.dataset.tag === active); });
    }

    function setTag(tag) {
      active = tag || "";
      try {
        var url = new URL(window.location.href);
        if (active) url.searchParams.set("tag", active);
        else url.searchParams.delete("tag");
        window.history.replaceState({}, "", url.pathname + url.search + url.hash);
      } catch (e) {}
      apply();
    }

    if (q) q.addEventListener("input", apply);
    chips.forEach(function (c) {
      c.addEventListener("click", function () {
        setTag(active === c.dataset.tag ? "" : c.dataset.tag);
      });
    });
    apply();
  }

  /* ---------- full repo browser ---------- */
  function initRepos() {
    var grid = document.getElementById("repos");
    if (!grid) return;
    var status = document.getElementById("repo-status");
    var q = document.getElementById("repo-q");
    var sortSel = document.getElementById("repo-sort");
    var langSel = document.getElementById("repo-lang");
    var forks = document.getElementById("repo-forks");
    var repos = [];

    function render() {
      var term = (q.value || "").toLowerCase().trim();
      var lang = langSel.value;
      var list = repos.filter(function (r) {
        if (!forks.checked && r.fork) return false;
        if (lang && r.language !== lang) return false;
        if (!term) return true;
        return (r.name + " " + (r.description || "") + " " + (r.topics || []).join(" ")).toLowerCase().indexOf(term) > -1;
      });
      var key = sortSel.value;
      list.sort(function (a, b) {
        if (key === "stars") return b.stargazers_count - a.stargazers_count;
        if (key === "name") return a.name.localeCompare(b.name);
        return new Date(b.pushed_at) - new Date(a.pushed_at);
      });
      grid.textContent = "";
      list.forEach(function (r) { grid.appendChild(repoCard(r)); });
      status.className = "status";
      status.textContent = list.length + " of " + repos.length + " repositories";
    }

    getRepos().then(function (data) {
      repos = data;
      var langs = {};
      repos.forEach(function (r) { if (r.language) langs[r.language] = 1; });
      Object.keys(langs).sort().forEach(function (l) {
        var o = el("option", "", l); o.value = l; langSel.appendChild(o);
      });
      [q, sortSel, langSel, forks].forEach(function (c) {
        c.addEventListener(c.type === "search" ? "input" : "change", render);
      });
      render();
    }).catch(function (e) {
      status.className = "status err";
      status.textContent = (e.message || "Could not load repositories.") + " ";
      status.appendChild(ghLink("Browse on GitHub →"));
    });
  }

  /* ---------- featured repos on the home page ---------- */
  function initFeatured() {
    var box = document.getElementById("featured");
    if (!box) return;
    var status = document.getElementById("featured-status");
    getRepos().then(function (data) {
      var list = data.filter(function (r) { return !r.fork; })
        .sort(function (a, b) { return (b.stargazers_count - a.stargazers_count) || (new Date(b.pushed_at) - new Date(a.pushed_at)); })
        .slice(0, 6);
      box.textContent = "";
      if (!list.length) { status.textContent = "no public repositories yet."; return; }
      status.remove();
      list.forEach(function (r) { box.appendChild(repoCard(r)); });
    }).catch(function (e) {
      status.className = "status err";
      status.textContent = (e.message || "Could not load repositories.") + " ";
      status.appendChild(ghLink("Browse on GitHub →"));
    });
  }

  /* ---------- profile stats (home panel) ---------- */
  function initStats() {
    var nodes = document.querySelectorAll("[data-stat]");
    if (!nodes.length) return;
    getProfile().then(function (p) {
      nodes.forEach(function (n) {
        var v = p[n.dataset.stat];
        if (v != null) n.textContent = String(v);
      });
    }).catch(function () {});
  }

  /* ---------- typing effect ---------- */
  function initTyping() {
    var nodes = document.querySelectorAll("[data-type]");
    if (!nodes.length) return;
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    nodes.forEach(function (n) {
      var full = n.textContent; n.textContent = "";
      var i = 0, delay = parseInt(n.dataset.delay || "0", 10);
      setTimeout(function tick() {
        n.textContent = full.slice(0, ++i);
        if (i < full.length) setTimeout(tick, 32);
      }, delay);
    });
  }

  /* ---------- reading progress on posts ---------- */
  function initProgress() {
    var bar = document.getElementById("progress");
    if (!bar || !document.querySelector(".post")) return;
    function upd() {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      bar.style.width = (max > 0 ? Math.min(100, (h.scrollTop / max) * 100) : 0) + "%";
    }
    window.addEventListener("scroll", upd, { passive: true });
    upd();
  }

  /* ---------- reveal-on-scroll for cards ---------- */
  function initReveal() {
    var nodes = document.querySelectorAll(".reveal");
    if (!nodes.length) return;
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.forEach(function (n) { n.classList.add("in"); });
      return;
    }
    if (!("IntersectionObserver" in window)) {
      nodes.forEach(function (n) { n.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -40px 0px", threshold: 0.08 });
    nodes.forEach(function (n) { io.observe(n); });
  }

  /* ---------- copy buttons on code blocks ---------- */
  function initCopyCode() {
    var blocks = document.querySelectorAll(".prose pre");
    if (!blocks.length) return;
    blocks.forEach(function (pre) {
      if (pre.parentElement && pre.parentElement.classList.contains("code-wrap")) return;
      var wrap = el("div", "code-wrap");
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);
      var btn = el("button", "copy-btn", "copy");
      btn.type = "button";
      btn.setAttribute("aria-label", "Copy code");
      btn.addEventListener("click", function () {
        var text = pre.innerText || pre.textContent || "";
        function ok() {
          btn.textContent = "copied";
          btn.classList.add("ok");
          setTimeout(function () { btn.textContent = "copy"; btn.classList.remove("ok"); }, 1400);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(ok).catch(function () {
            fallbackCopy(text, ok);
          });
        } else {
          fallbackCopy(text, ok);
        }
      });
      wrap.appendChild(btn);
    });
  }
  function fallbackCopy(text, done) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); done(); } catch (e) {}
    document.body.removeChild(ta);
  }

  /* ---------- left-hand sticky TOC for long posts ---------- */
  function initToc() {
    var prose = document.querySelector(".post .prose");
    var aside = document.getElementById("post-toc");
    if (!prose || !aside) return;
    var heads = prose.querySelectorAll("h2");
    if (heads.length < 3) return;

    aside.textContent = "";
    aside.appendChild(el("div", "post-toc-h", "on this page"));
    var list = el("ol", "post-toc-list");
    var anchors = [];

    heads.forEach(function (h, i) {
      if (!h.id) {
        var id = (h.textContent || "section-" + i).toLowerCase()
          .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
        h.id = id || ("section-" + i);
      }
      var li = el("li");
      var a = el("a", "", h.textContent.replace(/^#+\s*/, ""));
      a.href = "#" + h.id;
      li.appendChild(a);
      list.appendChild(li);
      anchors.push({ a: a, h: h });
    });

    aside.appendChild(list);
    aside.hidden = false;
    document.documentElement.classList.add("has-toc");

    // scroll-spy: highlight the section currently in view
    var current = null;
    function update() {
      var active = anchors[0];
      for (var i = 0; i < anchors.length; i++) {
        if (anchors[i].h.getBoundingClientRect().top <= 120) active = anchors[i];
        else break;
      }
      if (active === current) return;
      if (current) current.a.classList.remove("on");
      active.a.classList.add("on");
      current = active;
    }
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { update(); ticking = false; });
    }, { passive: true });
    update();
  }

  /* ---------- glow intensity toggle ---------- */
  function initThemeToggle() {
    var KEY = "k3_glow";
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    function apply(mode) {
      document.documentElement.setAttribute("data-glow", mode);
      btn.textContent = mode === "low" ? "glow: low" : "glow: full";
      btn.setAttribute("aria-pressed", mode === "low" ? "true" : "false");
      try { localStorage.setItem(KEY, mode); } catch (e) {}
    }
    var saved = "full";
    try { saved = localStorage.getItem(KEY) || "full"; } catch (e) {}
    apply(saved === "low" ? "low" : "full");
    btn.addEventListener("click", function () {
      var cur = document.documentElement.getAttribute("data-glow") || "full";
      apply(cur === "full" ? "low" : "full");
    });
  }

  /* ---------- accent colour cycler ---------- */
  function initThemePicker() {
    var KEY = "k3_theme";
    var THEMES = [
      "green", "purple", "orange", "cyan", "pink", "red",
      "blue", "teal", "yellow", "lime", "magenta", "white"
    ];
    var btn = document.getElementById("theme-picker");
    if (!btn) return;

    function apply(theme) {
      if (THEMES.indexOf(theme) < 0) theme = "green";
      if (theme === "green") document.documentElement.removeAttribute("data-theme");
      else document.documentElement.setAttribute("data-theme", theme);
      btn.textContent = "colour: " + theme;
      btn.setAttribute("aria-label", "Accent colour: " + theme + " (click to cycle)");
      try { localStorage.setItem(KEY, theme); } catch (e) {}
    }

    var saved = "green";
    try { saved = localStorage.getItem(KEY) || "green"; } catch (e) {}
    apply(saved);

    btn.addEventListener("click", function () {
      var cur = document.documentElement.getAttribute("data-theme") || "green";
      var i = THEMES.indexOf(cur);
      apply(THEMES[(i + 1) % THEMES.length]);
    });
  }

  /* ---------- deep-link CVE chips in posts to intel ---------- */
  function initCveLinks() {
    var prose = document.querySelector(".post .prose");
    if (!prose) return;
    var re = /\b(CVE-\d{4}-\d{4,})\b/g;
    var walker = document.createTreeWalker(prose, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      if (!re.test(node.nodeValue || "")) return;
      re.lastIndex = 0;
      var parent = node.parentNode;
      if (!parent || parent.closest("a, code, pre")) return;
      var frag = document.createDocumentFragment();
      var text = node.nodeValue;
      var last = 0, m;
      while ((m = re.exec(text))) {
        if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        var a = el("a", "cve-inline", m[1]);
        a.href = (window.SITE && window.SITE.base || "") + "/intel/exploits/?q=" + encodeURIComponent(m[1]);
        a.title = "Open in exploit bank";
        frag.appendChild(a);
        last = m.index + m[0].length;
      }
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      parent.replaceChild(frag, node);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initBlog(); initRepos(); initFeatured(); initStats(); initTyping();
    initProgress(); initReveal(); initCopyCode(); initToc();
    initThemeToggle(); initThemePicker(); initCveLinks();
  });
})();
