/*!
 * 산곡역 자이 힐스테이트 & 하늘채 — 공식 안내 페이지 (2026-12-14 개편)
 * 화면 동작: 노선도 메뉴 · 평면 탭 · 등장 애니메이션 · 라이트박스(영상·평면도)
 * 방문예약은 네이버 폼(https://naver.me/FuNuXZkk)으로 바로 연결합니다.
 */
(function () {
  "use strict";

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ── 0. 헤더 실제 높이를 --hh 로 반영 (히어로 높이·앵커 오프셋 정확히) ── */
  (function () {
    var hd = $(".hd");
    if (!hd) return;
    function setH() {
      document.documentElement.style.setProperty("--hh", hd.offsetHeight + "px");
    }
    setH();
    window.addEventListener("load", setH);
    window.addEventListener("resize", setH);
    setTimeout(setH, 300);
  })();

  /* ── 1. 모바일 노선도 메뉴 ─────────────────────────────────────────── */
  (function () {
    var btn = $(".hd__btn"), nav = $("#mnav");
    if (!btn || !nav) return;
    function set(open) {
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      nav.hidden = !open;
      nav.classList.toggle("open", open);
      document.body.style.overflow = open ? "hidden" : "";
    }
    btn.addEventListener("click", function () {
      set(btn.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) set(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") set(false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 900) set(false);
    });
  })();

  /* ── 2. 평면 타입 탭 ──────────────────────────────────────────────── */
  (function () {
    var tabs = $$(".utab");
    if (!tabs.length) return;
    function select(id, focus) {
      tabs.forEach(function (t) {
        var on = t.id === "ut-" + id;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
      });
      $$(".upanel").forEach(function (p) {
        p.hidden = p.id !== "up-" + id;
      });
      var cur = $("#ut-" + id);
      if (cur && cur.scrollIntoView && window.innerWidth < 900) {
        cur.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
      }
    }
    tabs.forEach(function (t) {
      t.addEventListener("click", function () { select(t.id.slice(3)); });
      t.addEventListener("keydown", function (e) {
        var i = tabs.indexOf(t), n = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (i + 1) % tabs.length;
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (i - 1 + tabs.length) % tabs.length;
        if (e.key === "Home") n = 0;
        if (e.key === "End") n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); select(tabs[n].id.slice(3), true); }
      });
    });
  })();

  /* ── 3. 스크롤 등장 · 메뉴 현재 위치 ──────────────────────────────── */
  (function () {
    var rv = $$(".rv");
    /* 안전 원칙: 본문을 숨기는 일은 이 스크립트가 살아 있을 때만 일어난다.
       CSS에는 .rv 를 숨기는 규칙이 없으므로 site.js 가 늦게/아예 로드되지 않아도
       모든 섹션이 처음부터 그대로 보인다. 여기서는 화면 아래(아직 안 보이는) 항목에만
       .rv--wait 를 붙여 스크롤 시 부드럽게 나타나게 하고, 4초 뒤에는 무조건 전부 표시한다. */
    var wait = [];
    if (rv.length) {
      if ("IntersectionObserver" in window) {
        var vh = window.innerHeight || document.documentElement.clientHeight || 700;
        wait = rv.filter(function (el) {
          return el.getBoundingClientRect().top >= vh;
        });
        wait.forEach(function (el) { el.classList.add("rv--wait"); });
        var io = new IntersectionObserver(function (es) {
          es.forEach(function (e) {
            if (e.isIntersecting) { e.target.classList.remove("rv--wait"); e.target.classList.add("in"); io.unobserve(e.target); }
          });
        }, { rootMargin: "0px 0px -12% 0px", threshold: 0.06 });
        wait.forEach(function (el) { io.observe(el); });
        setTimeout(function () {
          wait.forEach(function (el) { el.classList.remove("rv--wait"); el.classList.add("in"); });
        }, 4000);
      } else {
        rv.forEach(function (el) { el.classList.add("in"); });
      }
    }

    var links = $$(".hd__nav a, .mnav__list a");
    var targets = links.map(function (a) {
      var id = a.getAttribute("href");
      return id && id.length > 1 ? document.getElementById(id.slice(1)) : null;
    });
    if (!("IntersectionObserver" in window)) return;
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = "#" + e.target.id;
        links.forEach(function (a) {
          if (a.getAttribute("href") === id) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    targets.forEach(function (t) { if (t) spy.observe(t); });
    window.addEventListener("scroll", function () {
      if (window.scrollY < 120) links.forEach(function (a) { a.removeAttribute("aria-current"); });
    }, { passive: true });
  })();

  /* ── 4. 라이트박스 (영상 · 평면도 확대) ───────────────────────────── */
  (function () {
    var lb = $("#lb"), body = $("#lbBody");
    if (!lb || !body) return;
    var lastFocus = null;

    function open(html, label) {
      lastFocus = document.activeElement;
      body.innerHTML = html;
      lb.classList.add("open");
      lb.setAttribute("aria-label", label || "크게 보기");
      document.body.style.overflow = "hidden";
      var x = $(".lb__x", lb);
      if (x) x.focus();
    }
    function close() {
      lb.classList.remove("open");
      body.innerHTML = "";
      document.body.style.overflow = "";
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    document.addEventListener("click", function (e) {
      var film = e.target.closest(".film");
      if (film) {
        var pt = film.querySelector("p");
        var title = pt ? (pt.firstChild ? pt.firstChild.textContent : pt.textContent).trim() : "";
        var yt = film.getAttribute("data-yt");
        var mp4 = film.getAttribute("data-mp4");
        if (yt) {
          open('<iframe src="https://www.youtube-nocookie.com/embed/' + yt +
            '?autoplay=1&rel=0" title="' + title + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>' +
            '<p class="lb__cap">' + title + '</p>', title);
        } else if (mp4) {
          var poster = film.querySelector("img");
          open('<video src="' + mp4 + '" controls playsinline autoplay' +
            (poster ? ' poster="' + poster.getAttribute("src") + '"' : "") +
            ' style="width:100%;max-height:86vh;border-radius:10px;background:#000"></video>' +
            '<p class="lb__cap">' + title + '</p>', title);
        }
        return;
      }
      var zoom = e.target.closest(".zoom");
      if (zoom) {
        var img = zoom.querySelector("img");
        if (img) open('<img src="' + img.src + '" alt="' + (img.alt || "평면도") + '">', img.alt);
        return;
      }
      if (e.target === lb || e.target.closest(".lb__x")) close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && lb.classList.contains("open")) close();
    });
  })();

  /* ── 5. 방문예약 섹션이 보이면 우측 상담 패널 숨김 (버튼 가림 방지) ── */
  (function () {
    var side = document.querySelector(".side"), rsv = document.getElementById("reserve");
    if (!side || !rsv || !("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { side.classList.toggle("side--off", e.isIntersecting); });
    }, { threshold: 0.12 }).observe(rsv);
  })();

  /* ── 6. 모바일 약도: 산곡역이 보이는 위치에서 시작 ────────────────── */
  (function () {
    var m = document.querySelector(".mapscroll");
    if (!m) return;
    function center() {
      if (window.innerWidth >= 900) { m.scrollLeft = 0; return; }
      var max = m.scrollWidth - m.clientWidth;
      m.scrollLeft = max > 0 ? Math.round(max * 0.52) : 0;
    }
    center();
    window.addEventListener("load", center);
    window.addEventListener("resize", center);
  })();

})();
