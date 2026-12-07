/* /admin: tiny post editor. Talks to the GitHub Contents API with your own token.
   No server, no dependencies. Auth is enforced by GitHub, not by this page. */
(function () {
  "use strict";
  var API = "https://api.github.com";

  /* ---------- pure helpers (also used by the tests) ---------- */
  function slug(s) {
    return String(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "post";
  }
  function parseTags(s) {
    var out = [];
    String(s).split(",").forEach(function (t) {
      t = t.trim().toLowerCase().replace(/[^a-z0-9_\- ]/g, "").replace(/\s+/g, "-");
      if (t && out.indexOf(t) < 0) out.push(t);
    });
    return out;
  }
  function unquote(v) {
    v = v.trim();
    if (v.charAt(0) === '"') { try { return JSON.parse(v); } catch (e) {} }
    if (v.charAt(0) === "'" && v.charAt(v.length - 1) === "'") return v.slice(1, -1).replace(/''/g, "'");
    return v;
  }
  function parseFM(text) {
    text = text.replace(/\r\n/g, "\n");
    var m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!m) return { title: "", tags: [], extra: [], body: text };
    var lines = m[1].split("\n"), title = "", tags = [], extra = [];
    for (var i = 0; i < lines.length; i++) {
      var k = lines[i].match(/^(\w[\w-]*):\s*(.*)$/);
      if (k && k[1] === "title") { title = unquote(k[2]); }
      else if (k && k[1] === "tags") {
        var v = k[2].trim();
        if (v === "") {
          var list = [];
          while (i + 1 < lines.length && /^\s*-\s+/.test(lines[i + 1])) { list.push(lines[++i].replace(/^\s*-\s+/, "")); }
          v = list.join(",");
        } else if (v.charAt(0) === "[") { v = v.replace(/^\[|\]$/g, ""); }
        tags = parseTags(v.replace(/["']/g, ""));
      } else { extra.push(lines[i]); }
    }
    return { title: title, tags: tags, extra: extra, body: m[2] };
  }
  function buildFM(o) {
    var l = ["---", "title: " + JSON.stringify(o.title)];
    if (o.tags.length) l.push("tags: " + JSON.stringify(o.tags));
    (o.extra || []).forEach(function (x) { if (x.trim()) l.push(x); });
    l.push("---", "");
    return l.join("\n") + o.body.replace(/^\n+/, "").replace(/\s+$/, "") + "\n";
  }
  function b64enc(str) {
    var bytes = new TextEncoder().encode(str), bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function b64dec(b64) {
    var bin = atob(b64.replace(/\n/g, "")), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function encPath(p) { return p.split("/").map(encodeURIComponent).join("/"); }
  function today() { return new Date().toISOString().slice(0, 10); } // UTC, so a post is never "in the future"

  var TEMPLATE = [
    "One or two lines: what the bug is and why it matters.",
    "",
    "| Field    | Value                         |",
    "|----------|-------------------------------|",
    "| CVE      | CVE-XXXX-XXXXX                |",
    "| Product  | Name and affected versions    |",
    "| Type     | e.g. Unauthenticated RCE      |",
    "| Status   | Reported / Patched / Public   |",
    "",
    "## Summary",
    "",
    "## Root cause",
    "",
    "## Reproduce",
    "",
    "```bash",
    "# commands here",
    "```",
    "",
    "## Impact",
    "",
    "## Fix",
    "",
    "## Timeline",
    "",
    "- YYYY-MM-DD: found",
    "- YYYY-MM-DD: reported",
    "- YYYY-MM-DD: patched",
    ""
  ].join("\n");

  if (typeof document === "undefined") {
    if (typeof module !== "undefined") module.exports = { slug: slug, parseTags: parseTags, parseFM: parseFM, buildFM: buildFM, b64enc: b64enc, b64dec: b64dec, encPath: encPath };
    return;
  }

  /* ---------- state ---------- */
  var B = document.body;
  var OWNER = B.dataset.owner, REPO = B.dataset.repo, BASE = B.dataset.base || "";
  var TOKEN_KEY = "k3_admin_token", DRAFT_KEY = "k3_admin_draft";
  var token = "", branch = "main", editing = null, dirty = false, busy = false;

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function msg(id, text, kind) {
    var n = $(id);
    n.className = "adm-msg" + (kind ? " " + kind : "");
    n.textContent = text || "";
    return n;
  }
  function setBusy(on) {
    busy = on;
    ["publish", "login-btn", "delete", "new-post"].forEach(function (id) { var n = $(id); if (n) n.disabled = on; });
  }
  function repoPath(p) { return "/repos/" + OWNER + "/" + REPO + "/contents/" + encPath(p); }

  function gh(method, path, body) {
    var headers = { Accept: "application/vnd.github+json", Authorization: "Bearer " + token, "X-GitHub-Api-Version": "2022-11-28" };
    if (body) headers["Content-Type"] = "application/json";
    return fetch(API + path, { method: method, headers: headers, body: body ? JSON.stringify(body) : undefined })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (d) {
          if (!res.ok) {
            var e = new Error(res.status === 401 ? "Token rejected. It may be wrong or expired." : (d.message || "GitHub error " + res.status));
            e.status = res.status; throw e;
          }
          return d;
        });
      });
  }

  /* ---------- login ---------- */
  function saveToken(remember) {
    try { sessionStorage.setItem(TOKEN_KEY, token); localStorage.removeItem(TOKEN_KEY); } catch (e) {}
    if (remember) { try { localStorage.setItem(TOKEN_KEY, token); } catch (e) {} }
  }
  function clearToken() {
    token = "";
    try { sessionStorage.removeItem(TOKEN_KEY); localStorage.removeItem(TOKEN_KEY); } catch (e) {}
  }
  function login(tok, remember) {
    token = (tok || "").trim();
    if (!token) { msg("login-msg", "Paste your token first.", "err"); return Promise.resolve(); }
    msg("login-msg", "checking…");
    setBusy(true);
    return Promise.all([gh("GET", "/user"), gh("GET", "/repos/" + OWNER + "/" + REPO)]).then(function (r) {
      var u = r[0], repo = r[1];
      if (u.login.toLowerCase() !== OWNER.toLowerCase()) throw new Error("This token belongs to " + u.login + ", not " + OWNER + ". Access denied.");
      if (!repo.permissions || !repo.permissions.push) throw new Error("This token can't write to " + REPO + ". Give it Contents: Read and write.");
      branch = repo.default_branch || "main";
      saveToken(remember);
      $("token").value = "";
      msg("login-msg", "");
      $("who").textContent = u.login + "@" + REPO;
      $("logout").hidden = false;
      $("login").hidden = true;
      $("app").hidden = false;
      showList();
    }).catch(function (e) {
      clearToken();
      msg("login-msg", e.message, "err");
    }).then(function () { setBusy(false); });
  }
  function logout() {
    clearToken();
    editing = null; dirty = false;
    $("app").hidden = true; $("login").hidden = false;
    $("logout").hidden = true; $("who").textContent = "";
    msg("login-msg", "");
  }

  /* ---------- views ---------- */
  function showList() {
    $("view-edit").hidden = true; $("view-list").hidden = false;
    loadList();
  }
  function showEdit() {
    $("view-list").hidden = true; $("view-edit").hidden = false;
    setTab("write");
    msg("edit-msg", "");
    window.scrollTo(0, 0);
  }
  function loadList() {
    msg("list-msg", "loading posts…");
    $("post-table").hidden = true;
    gh("GET", repoPath("_posts") + "?ref=" + encodeURIComponent(branch)).catch(function (e) {
      if (e.status === 404) return [];
      throw e;
    }).then(function (items) {
      var posts = items.filter(function (i) { return i.type === "file" && /\.md$/.test(i.name); })
        .sort(function (a, b) { return a.name < b.name ? 1 : -1; });
      var tbody = $("post-rows");
      tbody.textContent = "";
      posts.forEach(function (p) {
        var tr = el("tr");
        tr.appendChild(el("td", "", p.name.slice(0, 10)));
        tr.appendChild(el("td", "", p.name.slice(11).replace(/\.md$/, "").replace(/-/g, " ")));
        var td = el("td"), act = el("div", "row-actions");
        var edit = el("button", "chip", "edit");
        edit.type = "button";
        edit.addEventListener("click", function () { openPost(p.path); });
        act.appendChild(edit); td.appendChild(act); tr.appendChild(td);
        tbody.appendChild(tr);
      });
      $("post-table").hidden = posts.length === 0;
      msg("list-msg", posts.length ? posts.length + " post" + (posts.length === 1 ? "" : "s") : "no posts yet. hit “new post”.");
    }).catch(function (e) { msg("list-msg", e.message, "err"); });
  }

  function fill(o) {
    $("f-title").value = o.title || "";
    $("f-date").value = o.date || today();
    $("f-tags").value = (o.tags || []).join(", ");
    $("f-body").value = o.body || "";
    $("f-date").disabled = !!o.lockDate;
    dirty = false;
  }
  function newPost() {
    editing = null;
    $("edit-heading").textContent = "New post";
    $("delete").hidden = true;
    var d = null;
    try { d = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null"); } catch (e) {}
    fill(d || {});
    if (d) { dirty = true; msg("edit-msg", "restored your unsaved draft from this browser."); }
    showEdit();
    if (d) msg("edit-msg", "restored your unsaved draft from this browser.");
  }
  function openPost(path) {
    msg("list-msg", "opening…");
    gh("GET", repoPath(path) + "?ref=" + encodeURIComponent(branch)).then(function (f) {
      var fm = parseFM(b64dec(f.content));
      editing = { path: path, sha: f.sha, extra: fm.extra };
      $("edit-heading").textContent = "Edit post";
      $("delete").hidden = false;
      fill({ title: fm.title, tags: fm.tags, body: fm.body, date: path.split("/").pop().slice(0, 10), lockDate: true });
      showEdit();
    }).catch(function (e) { msg("list-msg", e.message, "err"); });
  }

  /* ---------- editor ---------- */
  function setTab(which) {
    var write = which === "write";
    $("f-body").hidden = !write; $("preview").hidden = write;
    $("tab-write").classList.toggle("on", write);
    $("tab-preview").classList.toggle("on", !write);
  }
  function renderPreview() {
    setTab("preview");
    var box = $("preview");
    box.textContent = "rendering…";
    fetch(API + "/markdown", {
      method: "POST",
      headers: { Accept: "text/html", Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ text: $("f-body").value, mode: "gfm", context: OWNER + "/" + REPO })
    }).then(function (res) {
      if (!res.ok) throw new Error("Preview failed (" + res.status + ").");
      return res.text();
    }).then(function (html) {
      box.innerHTML = html; // HTML comes back already sanitized by GitHub's renderer, and the page CSP blocks scripts anyway
    }).catch(function (e) { box.textContent = e.message; });
  }
  function insertAtCursor(text) {
    var t = $("f-body"), s = t.selectionStart, e = t.selectionEnd;
    t.value = t.value.slice(0, s) + text + t.value.slice(e);
    t.selectionStart = t.selectionEnd = s + text.length;
    t.focus(); markDirty();
  }
  function markDirty() {
    dirty = true;
    if (!editing) {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({
          title: $("f-title").value, date: $("f-date").value, tags: parseTags($("f-tags").value), body: $("f-body").value
        }));
      } catch (e) {}
    }
  }

  function uploadImage(file) {
    if (!file) return;
    var m = file.name.toLowerCase().match(/\.(png|jpe?g|gif|webp)$/);
    if (!m) { msg("edit-msg", "Only png, jpg, gif or webp images.", "err"); return; }
    if (file.size > 5 * 1024 * 1024) { msg("edit-msg", "Image is over 5 MB. Shrink it first.", "err"); return; }
    msg("edit-msg", "uploading image…");
    var reader = new FileReader();
    reader.onload = function () {
      var bytes = new Uint8Array(reader.result), bin = "";
      for (var i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
      var base = slug(file.name.replace(/\.[^.]+$/, ""));
      var name = base + "-" + Math.random().toString(36).slice(2, 6) + "." + m[1].replace("jpeg", "jpg");
      var path = "assets/img/" + name;
      gh("PUT", repoPath(path), { message: "Add image " + name, content: btoa(bin), branch: branch }).then(function () {
        insertAtCursor("\n![" + base.replace(/-/g, " ") + "](" + BASE + "/" + path + ")\n");
        msg("edit-msg", "image uploaded and inserted.", "ok");
      }).catch(function (e) { msg("edit-msg", e.message, "err"); });
    };
    reader.readAsArrayBuffer(file);
  }

  function publish() {
    if (busy) return;
    var title = $("f-title").value.trim(), body = $("f-body").value, date = $("f-date").value;
    if (!title) { msg("edit-msg", "Add a title.", "err"); return; }
    if (!body.trim()) { msg("edit-msg", "The post is empty.", "err"); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { msg("edit-msg", "Pick a valid date.", "err"); return; }
    var path = editing ? editing.path : "_posts/" + date + "-" + slug(title) + ".md";
    var content = buildFM({ title: title, tags: parseTags($("f-tags").value), extra: editing ? editing.extra : [], body: body });
    var payload = { message: (editing ? "Update post: " : "New post: ") + title, content: b64enc(content), branch: branch };
    if (editing) payload.sha = editing.sha;
    msg("edit-msg", "publishing…");
    setBusy(true);
    gh("PUT", repoPath(path), payload).then(function (res) {
      editing = { path: path, sha: res.content.sha, extra: editing ? editing.extra : [] };
      dirty = false;
      try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
      $("edit-heading").textContent = "Edit post";
      $("f-date").disabled = true;
      $("delete").hidden = false;
      var n = path.split("/").pop().replace(/\.md$/, "").match(/^(\d{4})-(\d{2})-(\d{2})-(.+)$/);
      var out = msg("edit-msg", "published. The site rebuilds in about a minute. ", "ok");
      if (n) {
        var a = el("a", "", "view post →");
        a.href = BASE + "/blog/" + n[1] + "/" + n[2] + "/" + n[3] + "/" + n[4] + "/";
        a.target = "_blank"; a.rel = "noopener";
        out.appendChild(a);
      }
    }).catch(function (e) {
      msg("edit-msg", /sha/i.test(e.message) && !editing ? "A post with that date and title already exists. Change the title or date." : e.message, "err");
    }).then(function () { setBusy(false); });
  }
  function del() {
    if (busy || !editing) return;
    if (!window.confirm("Delete this post from the live site? This commits a deletion to your repo.")) return;
    setBusy(true);
    gh("DELETE", repoPath(editing.path), { message: "Delete post: " + editing.path.split("/").pop(), sha: editing.sha, branch: branch })
      .then(function () { editing = null; dirty = false; showList(); })
      .catch(function (e) { msg("edit-msg", e.message, "err"); })
      .then(function () { setBusy(false); });
  }

  /* ---------- wire up ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    $("login-btn").addEventListener("click", function () { login($("token").value, $("remember").checked); });
    $("token").addEventListener("keydown", function (e) { if (e.key === "Enter") login($("token").value, $("remember").checked); });
    $("logout").addEventListener("click", logout);
    $("new-post").addEventListener("click", newPost);
    $("back").addEventListener("click", function () {
      if (dirty && !window.confirm("Leave without publishing? " + (editing ? "Your edits will be lost." : "Your draft stays saved in this browser."))) return;
      editing = null; showList();
    });
    $("tab-write").addEventListener("click", function () { setTab("write"); });
    $("tab-preview").addEventListener("click", renderPreview);
    $("insert-template").addEventListener("click", function () {
      if ($("f-body").value.trim() && !window.confirm("Replace what you've written with the template?")) return;
      $("f-body").value = TEMPLATE; setTab("write"); markDirty();
    });
    $("f-image").addEventListener("change", function (e) { uploadImage(e.target.files[0]); e.target.value = ""; });
    $("publish").addEventListener("click", publish);
    $("delete").addEventListener("click", del);
    ["f-title", "f-date", "f-tags", "f-body"].forEach(function (id) { $(id).addEventListener("input", markDirty); });
    $("f-body").addEventListener("keydown", function (e) {
      if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); insertAtCursor("  "); }
    });
    window.addEventListener("beforeunload", function (e) { if (dirty) { e.preventDefault(); e.returnValue = ""; } });

    var saved = "";
    try { saved = sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY) || ""; } catch (e) {}
    if (saved) login(saved, !!(function () { try { return localStorage.getItem(TOKEN_KEY); } catch (e) { return ""; } })());
  });
})();
