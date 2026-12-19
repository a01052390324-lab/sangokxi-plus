/* ==========================================================================
   산곡역자이힐스테이트하늘채 홈페이지 스크립트
   · 방문예약: 네이버 예약 폼(https://naver.me/FuNuXZkk)으로 새 창 연결
   · 평면안내 탭 · E모델하우스 · 세대사진 슬라이드 · 확대 보기 · 링크공유
   ========================================================================== */
(function () {
  "use strict";

  var reduceMotion = false;
  try { reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* ---------------------------------------------------------------
     헤더 그림자
  ---------------------------------------------------------------- */
  var topbar = document.getElementById("topbar");
  function onScroll() {
    if (!topbar) return;
    var y = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
    topbar.classList.toggle("on", y > 4);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------------------------------------------------------------
     확대 보기 (사진 · 평면도 · 배치도 공용)
  ---------------------------------------------------------------- */
  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbCap = document.getElementById("lbCap");
  var lbCount = document.getElementById("lbCount");
  var lbPrev = document.getElementById("lbPrev");
  var lbNext = document.getElementById("lbNext");
  var lbItems = [], lbIdx = 0;

  function renderLB() {
    var it = lbItems[lbIdx];
    if (!it) return;
    lbImg.src = it.src;
    lbImg.alt = it.cap || "";
    lbCap.textContent = it.cap || "";
    var multi = lbItems.length > 1;
    lbCount.textContent = multi ? (lbIdx + 1) + " / " + lbItems.length : "";
    lbPrev.hidden = !multi;
    lbNext.hidden = !multi;
  }
  function openLB(items, idx) {
    if (!lb || !items || !items.length) return;
    lbItems = items; lbIdx = idx || 0;
    renderLB();
    lb.hidden = false;
    document.body.classList.add("locked");
  }
  function closeLB() {
    if (!lb || lb.hidden) return;
    lb.hidden = true;
    lbImg.removeAttribute("src");
    document.body.classList.remove("locked");
  }
  function stepLB(dir) {
    if (!lbItems.length) return;
    lbIdx = (lbIdx + dir + lbItems.length) % lbItems.length;
    renderLB();
  }
  if (lb) {
    lb.querySelectorAll("[data-lb-close]").forEach(function (el) { el.addEventListener("click", closeLB); });
    lbPrev.addEventListener("click", function () { stepLB(-1); });
    lbNext.addEventListener("click", function () { stepLB(1); });
  }
  document.addEventListener("keydown", function (e) {
    if (!lb || lb.hidden) return;
    if (e.key === "Escape") closeLB();
    else if (e.key === "ArrowLeft") stepLB(-1);
    else if (e.key === "ArrowRight") stepLB(1);
  });

  /* 평면도·배치도 확대 버튼 */
  $$(".planzoom, .zoomimg").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openLB([{ src: btn.getAttribute("data-src"), cap: btn.getAttribute("data-cap") || "" }], 0);
    });
  });

  /* ---------------------------------------------------------------
     평면안내 탭 (9개 타입)
  ---------------------------------------------------------------- */
  var typeBtns = $$(".sg-types button");
  var planPanels = $$(".planpanel");

  function showPlan(type) {
    if (!type) return;
    typeBtns.forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-type") === type ? "true" : "false");
    });
    planPanels.forEach(function (p) { p.hidden = p.id !== "pp-" + type; });
  }
  typeBtns.forEach(function (b) {
    b.addEventListener("click", function () { showPlan(b.getAttribute("data-type")); });
  });
  showPlan("59A");

  /* ---------------------------------------------------------------
     E모델하우스 (온라인 관람)
  ---------------------------------------------------------------- */
  var vrData = {};
  try { vrData = JSON.parse(document.getElementById("vrData").textContent || "{}"); } catch (e) {}
  var vrType = "59A", vrIdx = 0;
  var vrTypeBtns = $$(".vr-types button");
  var vrTabs = document.getElementById("vrTabs");
  var vrImg = document.getElementById("vrImg");
  var vrTypeEl = document.getElementById("vrType");
  var vrCap = document.getElementById("vrCap");
  var vrCount = document.getElementById("vrCount");
  var vrTotal = document.getElementById("vrTotal");
  var vrPrev = document.getElementById("vrPrev");
  var vrNext = document.getElementById("vrNext");
  var vrPlanBtn = document.getElementById("vrPlanBtn");

  function vrList() { return vrData[vrType] || []; }

  function vrRender() {
    var list = vrList();
    if (!list.length) return;
    if (vrIdx < 0) vrIdx = 0;
    if (vrIdx > list.length - 1) vrIdx = list.length - 1;
    var it = list[vrIdx];
    if (vrTypeEl) vrTypeEl.textContent = vrType;
    if (vrImg) { vrImg.src = it.src; vrImg.alt = "산곡역자이힐스테이트하늘채 " + it.cap; }
    if (vrCap) vrCap.textContent = it.cap;
    if (vrCount) vrCount.textContent = String(vrIdx + 1);
    if (vrTotal) vrTotal.textContent = String(list.length);
    if (vrTabs) {
      $$("button", vrTabs).forEach(function (b, i) { b.setAttribute("aria-selected", i === vrIdx ? "true" : "false"); });
    }
    vrTypeBtns.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-vrtype") === vrType ? "true" : "false"); });
  }

  function vrBuildTabs() {
    if (!vrTabs) return;
    var list = vrList();
    vrTabs.innerHTML = list.map(function (it, i) {
      return '<button type="button" role="tab" aria-selected="' + (i === vrIdx ? "true" : "false") + '" data-i="' + i + '">' + esc(it.tab) + "</button>";
    }).join("");
  }

  function vrSetType(type) {
    if (!vrData[type]) return;
    vrType = type; vrIdx = 0;
    vrBuildTabs();
    vrRender();
  }

  if (vrTabs) {
    vrTabs.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button[data-i]") : null;
      if (!b) return;
      vrIdx = Number(b.getAttribute("data-i")) || 0;
      vrRender();
    });
  }
  vrTypeBtns.forEach(function (b) {
    b.addEventListener("click", function () { vrSetType(b.getAttribute("data-vrtype")); });
  });
  if (vrPrev) vrPrev.addEventListener("click", function () { var n = vrList().length; if (n) { vrIdx = (vrIdx - 1 + n) % n; vrRender(); } });
  if (vrNext) vrNext.addEventListener("click", function () { var n = vrList().length; if (n) { vrIdx = (vrIdx + 1) % n; vrRender(); } });
  if (vrPlanBtn) vrPlanBtn.addEventListener("click", function () {
    showPlan(vrType);
    var el = document.getElementById("plans");
    if (el) el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  });
  if (vrTypeBtns.length) vrSetType("59A");

  /* ---------------------------------------------------------------
     세대사진 슬라이드 (타입별)
  ---------------------------------------------------------------- */
  var galTabs = $$(".gtab");
  var gTracks = $$(".gtrack");
  var gThumbGroups = $$(".gthumbs");
  var gStage = document.getElementById("gstage");
  var gPrev = document.getElementById("gPrev");
  var gNext = document.getElementById("gNext");
  var gCount = document.getElementById("gCount");
  var gCapLine = document.getElementById("gCapLine");
  var gTypes = galTabs.map(function (t) { return t.getAttribute("data-gtype"); });
  var gActive = gTypes[0] || null;
  var gIndex = {};

  function gTrack(type) { return document.querySelector('.gtrack[data-gtype="' + type + '"]'); }
  function gSlides(type) { var tr = gTrack(type); return tr ? $$(".gslide", tr) : []; }

  function gUpdate(type) {
    var tr = gTrack(type);
    var slides = gSlides(type);
    var n = slides.length;
    if (!tr || !n) return;
    var i = Math.max(0, Math.min(gIndex[type] || 0, n - 1));
    gIndex[type] = i;
    tr.style.transform = "translateX(" + (-i * 100) + "%)";
    if (type !== gActive) return;

    if (gCount) gCount.textContent = (i + 1) + " / " + n;
    if (gCapLine) gCapLine.textContent = slides[i].getAttribute("data-cap") || "";
    if (gPrev) gPrev.disabled = (i === 0);
    if (gNext) gNext.disabled = (i === n - 1);

    var box = document.querySelector('.gthumbs[data-gtype="' + type + '"]');
    if (box) {
      var ths = box.children;
      for (var k = 0; k < ths.length; k++) ths[k].setAttribute("aria-current", k === i ? "true" : "false");
      if (ths[i]) {
        try { box.scrollTo({ left: Math.max(0, ths[i].offsetLeft - box.clientWidth / 2 + ths[i].clientWidth / 2), behavior: reduceMotion ? "auto" : "smooth" }); } catch (e) {}
      }
    }
  }

  function selectGType(type) {
    if (!gTrack(type)) return;
    gActive = type;
    if (gIndex[type] == null) gIndex[type] = 0;
    galTabs.forEach(function (t) {
      var on = t.getAttribute("data-gtype") === type;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
    });
    gTracks.forEach(function (tr) { tr.hidden = tr.getAttribute("data-gtype") !== type; });
    gThumbGroups.forEach(function (tg) { tg.hidden = tg.getAttribute("data-gtype") !== type; });
    gUpdate(type);
  }

  galTabs.forEach(function (t) {
    t.addEventListener("click", function () { selectGType(t.getAttribute("data-gtype")); });
  });
  if (gPrev) gPrev.addEventListener("click", function () { if (gActive && (gIndex[gActive] || 0) > 0) { gIndex[gActive]--; gUpdate(gActive); } });
  if (gNext) gNext.addEventListener("click", function () { if (gActive && (gIndex[gActive] || 0) < gSlides(gActive).length - 1) { gIndex[gActive]++; gUpdate(gActive); } });

  gThumbGroups.forEach(function (box) {
    box.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest(".gthumb") : null;
      if (!b) return;
      var type = box.getAttribute("data-gtype");
      gIndex[type] = Number(b.getAttribute("data-idx")) || 0;
      if (type !== gActive) selectGType(type); else gUpdate(type);
    });
  });

  gTracks.forEach(function (tr) {
    var type = tr.getAttribute("data-gtype");
    tr.addEventListener("click", function (e) {
      var openBtn = e.target.closest ? e.target.closest(".gopen") : null;
      if (!openBtn) return;
      var slides = gSlides(type);
      var items = slides.map(function (s) { return { src: s.getAttribute("data-src"), cap: s.getAttribute("data-cap") || "" }; });
      var slide = openBtn.closest(".gslide");
      var idx = slides.indexOf(slide);
      openLB(items, idx < 0 ? 0 : idx);
    });
  });

  if (gStage) {
    var sx = 0, sy = 0, tracking = false;
    gStage.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) return;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; tracking = true;
    }, { passive: true });
    gStage.addEventListener("touchend", function (e) {
      if (!tracking) return;
      tracking = false;
      var t = e.changedTouches[0];
      var dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy) || !gActive) return;
      var n = gSlides(gActive).length, i = gIndex[gActive] || 0;
      if (dx < 0 && i < n - 1) { gIndex[gActive] = i + 1; gUpdate(gActive); }
      else if (dx > 0 && i > 0) { gIndex[gActive] = i - 1; gUpdate(gActive); }
    }, { passive: true });
  }

  if (gActive) selectGType(gActive);

  /* ---------------------------------------------------------------
     링크공유 복사 버튼
  ---------------------------------------------------------------- */
  var shareBtn = document.getElementById("shareBtn");
  var shareTx1 = document.getElementById("shareTx1");
  var shareTx2 = document.getElementById("shareTx2");
  var shareTimer = null;
  function shareCopied() {
    if (!shareBtn) return;
    shareBtn.classList.add("copied");
    if (shareTx1) shareTx1.textContent = "링크 복사 완료!";
    if (shareTx2) shareTx2.textContent = "카톡에 붙여넣기";
    if (shareTimer) window.clearTimeout(shareTimer);
    shareTimer = window.setTimeout(function () {
      shareBtn.classList.remove("copied");
      if (shareTx1) shareTx1.textContent = "링크공유 복사";
      if (shareTx2) shareTx2.textContent = "나중에 다시보기";
    }, 2200);
  }
  if (shareBtn) {
    shareBtn.addEventListener("click", function () {
      var url = location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(shareCopied, function () { fallbackCopy(url); });
      } else { fallbackCopy(url); }
    });
  }
  function fallbackCopy(url) {
    try {
      var ta = document.createElement("textarea");
      ta.value = url; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      shareCopied();
    } catch (e) {}
  }
})();
