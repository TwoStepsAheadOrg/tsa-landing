import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { BrandMark } from "./BrandMark";
import { trackEvent } from "@/lib/gtag";

/** 2026년 성과 창. UNTIL까지는 사이트에 들어올 때마다 창이 먼저 뜨고, 닫으면 우측 하단 단추로 바뀐다(대표 12/31) */
const SITE = "https://tsa-year-2026.vercel.app";
const UNTIL = Date.parse("2027-02-01T00:00:00+09:00");
const DAY_KEY = "tsa_newyear_hide_on";
const VISIT_KEY = "tsa_newyear_seen";

const today = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);

/** 우리 사이트의 다른 쪽에서 넘어왔거나 뒤로 가기로 돌아온 경우. 새로 고침과 주소 입력은 새로 들어온 것으로 본다 */
function movedWithinSite() {
  const [nav] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  if (nav?.type === "reload") return false;
  return nav?.type === "back_forward" || document.referrer.startsWith(`${window.location.origin}/`);
}

function shouldShow() {
  if (Date.now() >= UNTIL) return false;
  const within = movedWithinSite();
  // 다른 쪽에서 문의 칸처럼 정해진 자리로 온 사람은 막지 않는다
  if (within && window.location.hash) return false;
  try {
    if (localStorage.getItem(DAY_KEY) === today()) return false;
    return !(within && sessionStorage.getItem(VISIT_KEY));
  } catch {
    return !within;
  }
}

export function NewYearModal() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<false | "auto" | "button">(() => (shouldShow() ? "auto" : false));
  // 저절로 뜬 창을 닫는 순간에만 단추가 튀어나온다
  const [popped, setPopped] = useState(false);

  // 첫 화면이 그려지기 전에 연다. 단추나 본문이 먼저 보였다가 가려지지 않는다
  useLayoutEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  useEffect(() => {
    const el = dialog.current;
    if (!open || !el) return;
    el.focus();
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    trackEvent("newyear_popup_view", { opened_by: open });
    // 성과 화면 안에서 Esc를 누르면 그쪽에서 알려 준다
    const onMessage = (event: MessageEvent) => {
      if (event.origin === SITE && event.data === "tsa-year:close") el.close();
    };
    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("message", onMessage);
      document.documentElement.style.overflow = overflow;
    };
  }, [open]);

  const onClose = () => {
    try {
      sessionStorage.setItem(VISIT_KEY, "1");
    } catch {
      /* 저장을 막아 둔 브라우저에서는 들어올 때만 뜬다 */
    }
    setPopped(open === "auto");
    setOpen(false);
  };
  const hideToday = () => {
    try {
      localStorage.setItem(DAY_KEY, today());
    } catch {
      /* 저장을 막아 둔 브라우저에서는 다음에 다시 뜬다 */
    }
    trackEvent("newyear_popup_hide_today");
    dialog.current?.close();
  };

  const newYear = Date.now() < UNTIL;

  return (
    <>
      {open !== "auto" && (
        <button
          type="button"
          className={popped ? "yr-open yr-pop" : "yr-open"}
          aria-haspopup="dialog"
          onClick={() => setOpen("button")}
        >
          <BrandMark />
          2026년 성과 보기
        </button>
      )}
      {open && (
        <dialog
          ref={dialog}
          className="ny"
          tabIndex={-1}
          aria-labelledby="ny-title"
          onClose={onClose}
          onClick={(event) => event.target === dialog.current && dialog.current?.close()}
        >
          <div className="ny-in">
            <header className="ny-head">
              <div>
                <h2 id="ny-title">{newYear ? "새해 복 많이 받으세요" : "투스텝스어헤드의 2026년"}</h2>
                <p>투스텝스어헤드가 2026년에 이룬 일을 보여 드립니다.</p>
              </div>
              <button type="button" className="ny-x" aria-label="닫기" onClick={() => dialog.current?.close()}>
                <X size={24} aria-hidden="true" />
              </button>
            </header>
            <iframe
              className="ny-view"
              src={`${SITE}/?embed=1`}
              title="투스텝스어헤드의 2026년 성과"
              allow="fullscreen"
            />
            <footer className="ny-foot">
              {open === "auto" && (
                <button type="button" onClick={hideToday}>
                  오늘 하루 보지 않기
                </button>
              )}
              <a href={`${SITE}/`} target="_blank" rel="noopener" onClick={() => trackEvent("newyear_popup_open_site")}>
                새 창에서 크게 보기
              </a>
            </footer>
          </div>
        </dialog>
      )}
    </>
  );
}
