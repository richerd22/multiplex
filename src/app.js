(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); };
  var norm = function (s) { return (s || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase(); };
  function readJSON(id) { try { return JSON.parse($(id).textContent); } catch (e) { return null; } }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* theme: system by default, remembered per viewer */
  var tb = $("theme-btn"), root = document.documentElement;
  function isDark() { var t = root.dataset.theme; return t ? t === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches; }
  function label() { if (tb) tb.textContent = isDark() ? "House lights" : "Lights down"; }
  if (tb) { label(); tb.addEventListener("click", function () { var n = isDark() ? "light" : "dark"; root.dataset.theme = n; store("multiplex-theme", n); label(); }); }

  /* reading progress */
  var pr = $("progress");
  if (pr) window.addEventListener("scroll", function () {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    pr.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  }, { passive: true });

  /* footnotes: hover or focus shows the source title */
  all("sup.fn a").forEach(function (a) {
    var li = $("src-" + a.dataset.n); if (li) a.title = li.textContent.trim();
  });

  /* chip groups + search filter helper */
  function filter(input, chipsSel, items, attrS, attrK) {
    var q = $(input), k = "", chips = all(chipsSel);
    function go() {
      var t = norm(q ? q.value.trim() : ""), n = 0;
      items.forEach(function (el) {
        var m = (!t || norm(el.dataset[attrS] || el.textContent).indexOf(t) > -1) && (!k || el.dataset[attrK] === k);
        el.classList.toggle("hide", !m); if (m) n++;
      });
      return n;
    }
    chips.forEach(function (b) { b.addEventListener("click", function () { k = b.dataset[attrK]; chips.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); after(go()); }); });
    var cnt = null, after = function (n) { if (cnt) cnt.textContent = n + " of " + items.length; };
    if (q) q.addEventListener("input", function () { after(go()); });
    return function (c) { cnt = c; after(go()); };
  }
  [["fo", "#formats"], ["ve", "#versions"], ["nu", "#numbers"]].forEach(function (t) {
    var rows = all("#" + t[0] + "-list tr");
    if (rows.length) filter(t[0] + "-q", t[1] + " .chips button", rows, "s", "k")($(t[0] + "-cnt"));
  });
  var gl = all("#gl-list li");
  if (gl.length) filter("gl-q", "#glossary .chips button", gl, "s", "x")(null);
  var tl = all("#tl-list li");
  if (tl.length) filter(null, "#timeline .chips button", tl, "s", "era")(null);

  /* the booth: a six-reel feature on two projectors. Cue marks at 8 s and 1 s before the end of each reel, as on a real print. */
  (function () {
    var c = document.getElementById("mv-c"); if (!c) return;
    var g = c.getContext("2d"), b = document.getElementById("mv-b"), o = document.getElementById("mv-o"), lamps = document.querySelectorAll("#mv-l i"), rn = document.getElementById("mv-r");
    var W = 640, H = 346, REEL = 12, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var SKY = [["#1b1147", "#5b2a86", "#f4a259"], ["#0b1030", "#1d2f6f", "#e8e3c8"], ["#07142b", "#0f3b57", "#bfe8e0"], ["#2a0f2e", "#8d2b5a", "#ffd07a"], ["#3b2a6b", "#ef7d57", "#fff0b8"], ["#4aa3c7", "#bfe6e0", "#fffbe6"]];
    var st = "idle", reel = 0, t0 = 0, motor = 0, clean = 0, white = 0, raf = 0, seen = true;
    c.width = W; c.height = H;
    function say(s) { o.textContent = s; }
    function hill(y, amp, k, x, col) { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (var i = 0; i <= W; i += 16) g.lineTo(i, y + Math.sin((i + x) * k) * amp + Math.sin((i + x) * k * 2.3) * amp * .4); g.lineTo(W, H); g.fill(); }
    function train(x) {
      for (var i = 0; i < 6; i++) { var a = x - i * 78; g.fillStyle = "#0b0716"; g.fillRect(a, 246, 72, 26); g.fillStyle = "#ffcf5a"; for (var j = 0; j < 4; j++) if ((i * 3 + j) % 5) g.fillRect(a + 7 + j * 16, 252, 10, 8); }
      g.fillStyle = "#0b0716"; g.beginPath(); g.moveTo(x + 72, 246); g.lineTo(x + 104, 260); g.lineTo(x + 104, 272); g.lineTo(x + 72, 272); g.fill();
      g.fillStyle = "rgba(255,230,150,.28)"; g.beginPath(); g.moveTo(x + 104, 262); g.lineTo(x + 330, 236); g.lineTo(x + 330, 284); g.fill();
    }
    function frame(t, r) {
      var s = SKY[r], a = r * REEL + t, z = g.createLinearGradient(0, 0, 0, 260); z.addColorStop(0, s[0]); z.addColorStop(1, s[1]);
      g.save(); if (!calm) g.translate(Math.sin(a * 71) * .8, Math.sin(a * 53) * 1.1);
      g.fillStyle = z; g.fillRect(-4, -4, W + 8, H + 8);
      g.fillStyle = s[2]; g.beginPath(); g.arc(470 - r * 22, r < 3 ? 80 + r * 26 : 210 - (r - 3) * 58 - t * 1.6, 34, 0, 7); g.fill();
      hill(190, 26, .008, a * 14, "rgba(20,10,50,.45)"); hill(224, 16, .013, a * 34, "rgba(12,6,34,.75)");
      g.fillStyle = "#0b0716"; g.fillRect(-4, 272, W + 8, 4); train(150 + Math.sin(a * .4) * 40 + r * 14); g.fillStyle = "#0b0716";
      for (var i = 0; i < 5; i++) { var p = W - ((a * 230 + i * 160) % (W + 160)) + 60; g.fillRect(p, 150, 5, 196); g.fillRect(p - 16, 162, 37, 4); }
      hill(306, 9, .021, a * 210, "#0b0716");
      if (!calm) { g.fillStyle = "rgba(255,255,255,.5)"; for (i = 0; i < 3; i++) if (Math.sin(a * 37 + i * 9) > .93) g.fillRect((Math.sin(a * 91 + i) * .5 + .5) * W, (Math.sin(a * 67 + i * 4) * .5 + .5) * H, 2, 7); }
      g.restore();
      var left = REEL - t;
      if (r < 5 && ((left <= 8 && left > 8 - 1 / 6) || (left <= 1 && left > 1 - 1 / 6))) { g.fillStyle = "#130a00"; g.beginPath(); g.ellipse(W - 40, 34, 13, 11, 0, 0, 7); g.fill(); g.strokeStyle = "#ffb52e"; g.lineWidth = 3; g.stroke(); }
    }
    function card(a, d) { g.fillStyle = "#0d0820"; g.fillRect(0, 0, W, H); g.textAlign = "center"; g.fillStyle = "#fff3cf"; g.font = "64px Shrikhand, serif"; g.fillText(a, W / 2, H / 2 + 6); g.font = "600 20px 'IBM Plex Mono', monospace"; g.fillStyle = "#ffcb3d"; g.fillText(d, W / 2, H / 2 + 50); }
    function hud() {
      var on = st === "idle" || st === "end" ? -1 : reel % 2; lamps[0].className = on === 0 ? "on" : motor && on === 1 ? "spin" : ""; lamps[1].className = on === 1 ? "on" : motor && on === 0 ? "spin" : "";
      rn.textContent = st === "idle" ? "Six reels" : st === "end" ? clean + " of 5 clean" : "Reel " + (reel + 1) + " of 6";
      b.textContent = st === "idle" ? "Start the show" : st === "end" ? "Run it again" : reel === 5 ? "Last reel" : motor ? "Change over" : "Start projector " + (reel % 2 ? 1 : 2);
      b.disabled = st === "run" && reel === 5;
    }
    function next(n) { reel++; t0 = n; motor = 0; white = 0; hud(); }
    function press() {
      var n = performance.now() / 1000;
      if (st !== "run") { st = "run"; reel = 0; clean = 0; motor = 0; white = 0; t0 = n; say("Watch the top right corner. First dot, start the other projector. Second dot, change over."); hud(); if (!raf) raf = requestAnimationFrame(loop); return; }
      if (reel === 5) return;
      if (!motor) { motor = n; if (!white) say("Projector " + (reel % 2 ? 1 : 2) + " is rolling. Now wait for the second dot."); hud(); return; }
      if (n - motor < .8) { say("It isn't up to speed yet."); return; }
      var left = REEL - (n - t0);
      if (white) say("White screen for " + (-left).toFixed(1) + " seconds. Somebody shouted at the booth.");
      else if (left <= 1.6) { clean++; say(left <= 1.02 ? "Clean. Nobody noticed, which is the job." : "A hair early. Nobody noticed."); }
      else say("You cut " + left.toFixed(1) + " seconds off the reel.");
      next(n);
    }
    function loop(ms) {
      raf = 0; if (st !== "run") return; var n = ms / 1000, t = n - t0; if (t < 0) t = 0;
      if (t >= REEL) {
        if (reel === 5) { st = "end"; card("The End", clean === 5 ? "Five clean changeovers" : clean + " of 5 changeovers clean"); say(clean === 5 ? "Perfect show. You will never be thanked." : "The credits are up and they're still sitting there. Good enough."); hud(); return; }
        if (!white) { white = 1; say("The reel ran out. " + (motor ? "Change over!" : "Start the other projector!")); }
        g.fillStyle = calm || Math.floor(n * 24) % 2 ? "#fffdf2" : "#f6f0da"; g.fillRect(0, 0, W, H);
      } else frame(t, reel);
      if (seen) raf = requestAnimationFrame(loop); else { st = "idle"; hud(); poster(); }
    }
    function poster() { frame(3, 0); g.fillStyle = "rgba(13,8,32,.35)"; g.fillRect(0, 0, W, H); }
    b.addEventListener("click", press); c.addEventListener("click", press);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(c);
    poster(); hud(); window.__booth = { press: press, state: function () { return { st: st, reel: reel, motor: !!motor, clean: clean, left: REEL - (performance.now() / 1000 - t0) }; } };
  })();

  /* quiz */
  var qd = readJSON("quiz-data"), qz = $("quiz");
  if (qd && qz) {
    var score = 0, done = 0;
    qd.forEach(function (q, i) {
      var d = document.createElement("div"); d.className = "q";
      d.innerHTML = "<p><b>" + (i + 1) + ".</b> " + q.q.replace(/</g, "&lt;") + "</p>";
      q.options.forEach(function (o, j) {
        var b = document.createElement("button"); b.type = "button"; b.textContent = o;
        b.addEventListener("click", function () {
          if (d.dataset.done) return; d.dataset.done = 1; done++;
          if (j === q.answer) { score++; b.classList.add("right"); } else { b.classList.add("wrong"); d.querySelectorAll("button")[q.answer].classList.add("right"); }
          var w = document.createElement("p"); w.className = "why";
          w.innerHTML = q.why.replace(/</g, "&lt;") + (q.section ? ' <a href="/' + q.section + '/">Read more</a>' : "") + (done === qd.length ? " <b>Score: " + score + " of " + qd.length + ".</b>" : "");
          d.appendChild(w);
        });
        d.appendChild(b);
      });
      qz.appendChild(d);
    });
  }

  /* search: built for people who can't name the thing. Loads its text on first use. */
  (function () {
    var q = $("fq"), out = $("fo"), wall = $("fn"), say = $("fs"), rnd = $("fr"), data = null, wait = null;
    if (!q) return;
    var STOP = {}; "a an the of in on at to is it its was were are be do does did and or that this there thing things what why how when who where which my i you they he she so with for from movie movies film films theater theaters cinema screen some something one have has had like about because can".split(" ").forEach(function (w) { STOP[w] = 1; });
    function stem(w) { return w.replace(/'s$/, "").replace(/(ing|ed|es|s)$/, function (m) { return w.length - m.length > 2 ? "" : m; }); }
    function words(s) { return norm(s).replace(/[^a-z0-9']+/g, " ").trim().split(" ").filter(Boolean); }
    function load() {
      if (!wait) wait = fetch("/finds.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
        d.forEach(function (x) { x.h = words(x.heading).map(stem); x.a = words(x.also).map(stem); x.t = words(x.text).map(stem); }); data = d; return d;
      }).catch(function (e) { wait = null; throw e; });
      return wait;
    }
    function hit(list, w) { var n = 0; for (var i = 0; i < list.length; i++) if (list[i] === w || (w.length > 3 && list[i].indexOf(w) === 0)) n++; return n; }
    function find(text) {
      var raw = words(text), ws = raw.filter(function (w) { return !STOP[w]; }); if (!ws.length) ws = raw; ws = ws.map(stem);
      if (!ws.length) return [];
      var df = ws.map(function (w) { return data.filter(function (x) { return hit(x.h, w) || hit(x.a, w) || hit(x.t, w); }).length; });
      return data.map(function (x) {
        var s = 0, got = 0;
        ws.forEach(function (w, i) { var v = 9 * Math.min(1, hit(x.h, w)) + 8 * Math.min(1, hit(x.a, w)) + Math.min(3, hit(x.t, w)); if (v) { got++; s += v * Math.log(1 + data.length / df[i]); } });
        return { x: x, s: s * Math.pow(got / ws.length, 1.5), ws: ws };
      }).filter(function (r) { return r.s > 0; }).sort(function (a, b) { return b.s - a.s; }).filter(function (r, i, l) { return i < 2 || r.s > l[0].s * 0.3; }).slice(0, 6);
    }
    window.multiplexFind = function (t) { return load().then(function () { return find(t).map(function (r) { return { heading: r.x.heading, url: r.x.url }; }); }); };
    function snip(r) {
      var ss = r.x.text.match(/[^.?!]+[.?!]*/g) || [r.x.text], best = 0, top = -1;
      ss.forEach(function (t, i) { var ts = words(t).map(stem), n = r.ws.filter(function (w) { return hit(ts, w); }).length; if (n > top) { top = n; best = i; } });
      var t = ss.slice(best, best + 2).join("").trim(); return t.length > 190 ? t.slice(0, 187).replace(/\s\S*$/, "") + "..." : t;
    }
    function put(el, text, ws) { text.split(/(\s+)/).forEach(function (p) { var w = words(p).map(stem)[0]; if (w && ws.some(function (k) { return hit([w], k); })) { var m = document.createElement("mark"); m.textContent = p; el.appendChild(m); } else el.appendChild(document.createTextNode(p)); }); }
    function show() {
      var t = q.value.trim();
      if (!t) { out.hidden = true; wall.hidden = false; say.textContent = ""; return; }
      load().then(function () {
        if (q.value.trim() !== t) return;
        var rs = find(t); out.textContent = "";
        rs.forEach(function (r) { var li = document.createElement("li"), a = document.createElement("a"), b = document.createElement("b"), s = document.createElement("span"); a.href = r.x.url; b.textContent = r.x.heading; put(s, snip(r), r.ws); a.appendChild(b); a.appendChild(s); li.appendChild(a); out.appendChild(li); });
        if (!rs.length) { var li = document.createElement("li"); li.textContent = "Nothing matches that. Try one plain word for what you saw or heard."; li.style.padding = "1rem 0"; out.appendChild(li); }
        var l2 = document.createElement("li"), a2 = document.createElement("a"); a2.href = "https://deepdive.cold.fyi/#q-" + encodeURIComponent(t); a2.textContent = "Search every guide"; l2.appendChild(a2); out.appendChild(l2);
        out.hidden = false; wall.hidden = rs.length > 0; say.textContent = rs.length + " results";
      }).catch(function () { out.textContent = ""; var li = document.createElement("li"); li.textContent = "Search didn't load. Check your connection and type again."; li.style.padding = "1rem 0"; out.appendChild(li); out.hidden = false; });
    }
    q.addEventListener("input", show); q.addEventListener("focus", function () { load().catch(function () {}); });
    q.addEventListener("keydown", function (e) { if (e.key === "Enter") { var a = out.querySelector("a"); if (a && !out.hidden) location.href = a.href; } });
    rnd.addEventListener("click", function () { load().then(function (d) { location.href = d[Math.floor(Math.random() * d.length)].url; }).catch(function () { location.href = "/odd/"; }); });
    function jump() { if (location.hash === "#find") setTimeout(function () { q.focus(); }, 60); } jump(); window.addEventListener("hashchange", jump);
    if (q.value) show();
  })();
})();
