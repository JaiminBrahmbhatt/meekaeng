/* Meeka Engineering — site behaviour */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Theme: follows the device, remembers the visitor's choice ---------- */
  function setTheme(t, save) {
    root.setAttribute("data-theme", t);
    if (save) { try { localStorage.setItem("meeka-theme", t); } catch (e) {} }
    $$(".theme-btn").forEach(function (b) {
      b.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode");
    });
  }
  setTheme(root.getAttribute("data-theme") || "light", false);
  $$(".theme-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      if (document.startViewTransition && !reduce) document.startViewTransition(function () { setTheme(next, true); });
      else setTheme(next, true);
    });
  });
  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    var onSys = function (e) {
      var saved = null; try { saved = localStorage.getItem("meeka-theme"); } catch (err) {}
      if (!saved) setTheme(e.matches ? "dark" : "light", false);
    };
    if (mq.addEventListener) mq.addEventListener("change", onSys);
  }

  /* ---------- Mobile menu ---------- */
  var menuBtn = $(".menu-btn"), nav = $("#site-nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); } });
  }

  /* ---------- Header tuck + reading progress ---------- */
  var header = $(".site-header"), bar = $(".progress span"), last = window.scrollY || 0, ticking = false;
  var scrollFns = [];
  function onScroll() {
    var y = window.scrollY || 0;
    if (header && !reduce) {
      var menuOpen = nav && nav.classList.contains("open");
      if (y <= 120 || y < last - 4 || menuOpen) header.classList.remove("is-hidden");
      else if (y > last + 4) header.classList.add("is-hidden");
    }
    last = y;
    if (bar) {
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      bar.style.width = Math.min(100, (y / max) * 100) + "%";
    }
    scrollFns.forEach(function (f) { f(y); });
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll);

  /* ---------- Helpers ---------- */
  function onView(el, cb, threshold) {
    if (!el) return;
    if (reduce || !("IntersectionObserver" in window)) { cb(); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); cb(); } });
    }, { threshold: threshold || 0.3 });
    io.observe(el);
  }
  function tween(dur, fn) {
    if (reduce) { fn(1); return; }
    var t0 = performance.now();
    (function step(t) {
      var k = Math.min(1, (t - t0) / dur);
      fn(1 - Math.pow(1 - k, 3));
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- Count-ups ([data-count]) ---------- */
  // data-from, data-to, data-suffix, data-prefix, data-group (shared trigger)
  $$("[data-count-group]").forEach(function (group) {
    var nums = $$("[data-count]", group), bars = $$("[data-bar]", group);
    function paint(k) {
      nums.forEach(function (n) {
        var from = parseFloat(n.getAttribute("data-from") || "0"), to = parseFloat(n.getAttribute("data-count"));
        n.textContent = (n.getAttribute("data-prefix") || "") + Math.round(from + (to - from) * k) + (n.getAttribute("data-suffix") || "");
      });
      bars.forEach(function (b) {
        var from = parseFloat(b.getAttribute("data-from")), to = parseFloat(b.getAttribute("data-bar"));
        b.style.width = (from + (to - from) * k) + "%";
      });
    }
    if (!reduce && "IntersectionObserver" in window) paint(0);
    onView(group, function () { tween(1800, paint); });
  });

  /* ---------- Hero parallax + live clock ---------- */
  var par = $(".hero-figure .par");
  if (par && !reduce) scrollFns.push(function (y) { if (y < 900) par.style.transform = "translateY(" + (Math.min(60, y * 0.12) - 60) + "px)"; });
  var clock = $("[data-clock]");
  if (clock) {
    var fmt;
    try { fmt = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", hour: "numeric", minute: "2-digit", timeZoneName: "short" }); } catch (e) { fmt = null; }
    var tick = function () {
      if (!fmt) return;
      var p = fmt.formatToParts(new Date()), g = function (t) { var x = p.filter(function (q) { return q.type === t; })[0]; return x ? x.value : ""; };
      clock.innerHTML = g("hour") + '<span class="blink">:</span>' + g("minute") + " " + g("dayPeriod") + " " + g("timeZoneName");
    };
    tick(); setInterval(tick, 1000);
  }

  /* ---------- Services list: floating photo ---------- */
  $$(".svc-wrap").forEach(function (wrap) {
    var img = $(".float-img", wrap);
    if (!img || !window.matchMedia("(hover: hover)").matches) return;
    $$(".svc", wrap).forEach(function (a) {
      a.addEventListener("mouseenter", function () { img.src = a.getAttribute("data-img"); img.classList.add("on"); });
    });
    wrap.addEventListener("mousemove", function (e) {
      var r = wrap.getBoundingClientRect();
      img.style.left = (e.clientX - r.left) + "px"; img.style.top = (e.clientY - r.top) + "px";
    });
    wrap.addEventListener("mouseleave", function () { img.classList.remove("on"); });
  });

  /* ---------- Self-drawing line ---------- */
  $$(".draw").forEach(function (svg) { onView(svg, function () { svg.classList.add("on"); }, 0.2); });

  /* ---------- Relief diagram ---------- */
  $$(".rdwrap").forEach(function (w) {
    onView(w, function () { w.classList.add("on"); });
    var r = $("[data-replay]", w);
    if (r) r.addEventListener("click", function () { w.classList.remove("on"); void w.offsetWidth; w.classList.add("on"); });
  });

  /* ---------- Scroll-linked fills (phases, timeline) ---------- */
  $$("[data-fill]").forEach(function (el) {
    var fill = $(el.getAttribute("data-fill"), el), vertical = el.hasAttribute("data-vertical");
    if (!fill) return;
    var f = function () {
      var r = el.getBoundingClientRect(), vh = window.innerHeight || 800;
      var k = reduce ? 1 : Math.max(0, Math.min(1, (vh * 0.8 - r.top) / (r.height * 0.9)));
      fill.style[vertical ? "height" : "width"] = (k * 100) + "%";
    };
    scrollFns.push(f); f();
  });

  /* ---------- Projects: filter with smooth re-layout ---------- */
  var grid = $("#project-grid");
  if (grid) {
    var cards = $$(".card", grid);
    $$("[data-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var f = btn.getAttribute("data-filter");
        $$("[data-filter]").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
        var before = cards.map(function (c) { return c.hidden ? null : c.getBoundingClientRect(); });
        cards.forEach(function (c) { c.hidden = !(f === "all" || c.getAttribute("data-cat") === f); });
        if (reduce || !cards[0].animate) return;
        cards.forEach(function (c, i) {
          if (c.hidden) return;
          var a = c.getBoundingClientRect(), b = before[i];
          if (b) {
            var dx = b.left - a.left, dy = b.top - a.top;
            if (dx || dy) c.animate([{ transform: "translate(" + dx + "px," + dy + "px)" }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(.2,.7,.2,1)" });
          } else {
            c.animate([{ opacity: 0, transform: "scale(.94)" }, { opacity: 1, transform: "none" }], { duration: 420, delay: 80, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" });
          }
        });
      });
    });

    /* Case study dialog */
    var dlg = $("#case");
    if (dlg && dlg.showModal) {
      cards.forEach(function (c) {
        var hit = $(".hit", c);
        if (!hit) return;
        hit.addEventListener("click", function () {
          var d = c.dataset;
          $("[data-k=img]", dlg).src = d.img; $("[data-k=img]", dlg).alt = d.alt || "";
          ["tag", "title", "challenge", "approach", "result"].forEach(function (k) { $("[data-k=" + k + "]", dlg).textContent = d[k] || ""; });
          var from = $("img", c).getBoundingClientRect();
          dlg.showModal();
          if (!reduce && dlg.animate) {
            var to = dlg.getBoundingClientRect();
            dlg.animate([{ transform: "translate(" + (from.left - to.left) + "px," + (from.top - to.top) + "px) scale(" + (from.width / to.width) + "," + (from.height / 340) + ")", transformOrigin: "0 0", opacity: 0.6 }, { transform: "none", transformOrigin: "0 0", opacity: 1 }], { duration: 520, easing: "cubic-bezier(.2,.7,.2,1)" });
          }
        });
      });
      $$("[data-close]", dlg).forEach(function (b) { b.addEventListener("click", function () { dlg.close(); }); });
      dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    }
  }

  /* ---------- Before / after slider ---------- */
  var ba = $("#ba");
  if (ba) {
    var sets = JSON.parse(ba.getAttribute("data-sets"));
    var range = $("input[type=range]", ba), cur = 0;
    var paintBa = function () {
      var s = sets[cur], k = range.value / 100, v = s.b + (s.a - s.b) * k;
      $("[data-k=metric]", ba).textContent = s.metric;
      $("[data-k=value]", ba).textContent = Math.round(v) + (s.pct ? "%" : "");
      $("[data-k=unit]", ba).textContent = s.unit;
      $("[data-k=before]", ba).textContent = s.before;
      $("[data-k=after]", ba).textContent = s.after;
      $(".bar span", ba).style.width = (v / s.max * 100) + "%";
      $(".bar i", ba).style.left = (s.b / s.max * 100) + "%";
      range.setAttribute("aria-valuetext", s.metric + ": " + Math.round(v) + " " + s.unit);
    };
    range.addEventListener("input", paintBa);
    $$("[data-set]").forEach(function (b) {
      b.addEventListener("click", function () {
        cur = +b.getAttribute("data-set");
        $$("[data-set]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        range.value = 100; paintBa();
      });
    });
    range.value = 100; paintBa();
    if (!reduce && "IntersectionObserver" in window) { range.value = 0; paintBa(); }
    onView(ba, function () { tween(1600, function (k) { range.value = Math.round(k * 100); paintBa(); }); });
  }

  /* ---------- Contact form: live checks, then opens an email draft ---------- */
  var form = $("#contact-form");
  if (form) {
    var tests = {
      name: function (v) { return v.length > 1; },
      company: function (v) { return v.length > 1; },
      email: function (v) { return /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v); },
      phone: function (v) { return v.replace(/\D/g, "").length >= 10; },
      message: function (v) { return v.length > 9; }
    };
    $$(".field", form).forEach(function (f) {
      var input = $("input, textarea", f); if (!input || !tests[input.name]) return;
      input.addEventListener("input", function () { f.classList.toggle("valid", tests[input.name](input.value.trim())); });
    });
    $$("[data-service]", form).forEach(function (b) {
      b.addEventListener("click", function () { b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true"); });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var send = $(".send", form), label = $(".send-label", form);
      var val = function (n) { var el = form.elements[n]; return el ? el.value.trim() : ""; };
      var picked = $$("[data-service][aria-pressed=true]", form).map(function (b) { return b.textContent.trim(); });
      var body = [
        "Name: " + val("name"), "Company: " + val("company"), "Email: " + val("email"), "Phone: " + val("phone"),
        "Services: " + (picked.join(", ") || "Not specified"), "Project stage: " + val("stage"), "", val("message")
      ].join("\n");
      var subject = "Project brief from " + (val("name") || "website visitor");
      send.classList.add("busy"); label.textContent = "Opening your email app…";
      setTimeout(function () {
        window.location.href = "mailto:Info@MeekaEng.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
        send.classList.remove("busy"); label.textContent = "Email draft opened ✓";
      }, 700);
    });
  }

  onScroll();
})();
