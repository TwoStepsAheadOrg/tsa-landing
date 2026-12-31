// 새해 창을 띄울지 화면이 그려지기 전에 정한다. 빌드할 때 index.html의 <head> 안에 그대로 들어간다(scripts/vite-prerender.mjs)
// 띄우기로 하면 첫 화면부터 뒤를 어둡게 깔아 두고(html.ny-wait), NewYearModal이 창을 열면서 걷는다
(function () {
  var UNTIL = Date.parse("2027-02-01T00:00:00+09:00");
  var DAY_KEY = "tsa_newyear_hide_on";
  var VISIT_KEY = "tsa_newyear_seen";
  var root = document.documentElement;
  var today = function () {
    return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
  };
  var gate = (window.__tsaNewYear = {
    season: Date.now() < UNTIL,
    open: false,
    markSeen: function () {
      try { sessionStorage.setItem(VISIT_KEY, "1"); } catch (e) { /* 저장을 막아 둔 브라우저에서는 들어올 때만 뜬다 */ }
    },
    hideToday: function () {
      try { localStorage.setItem(DAY_KEY, today()); } catch (e) { /* 저장을 막아 둔 브라우저에서는 다음에 다시 뜬다 */ }
    },
  });
  if (!gate.season) return;
  // 우리 사이트의 다른 쪽에서 넘어왔거나 뒤로 가기로 돌아온 경우. 새로 고침과 주소 입력은 새로 들어온 것으로 본다
  var nav = (performance.getEntriesByType("navigation")[0] || {}).type;
  var within = nav !== "reload" && (nav === "back_forward" || document.referrer.indexOf(location.origin + "/") === 0);
  // 다른 쪽에서 문의 칸처럼 정해진 자리로 온 사람은 막지 않는다
  if (within && location.hash) return;
  try {
    if (localStorage.getItem(DAY_KEY) === today()) return;
    if (within && sessionStorage.getItem(VISIT_KEY)) return;
  } catch (e) {
    if (within) return;
  }
  gate.open = true;
  root.classList.add("ny-wait");
  // 스크립트를 못 받아 창이 안 열려도 화면이 어두운 채로 남지 않게 한다
  setTimeout(function () { root.classList.remove("ny-wait"); }, 6000);
})();
