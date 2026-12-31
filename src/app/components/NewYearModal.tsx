import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { BrandMark } from "./BrandMark";
import { trackEvent } from "@/lib/gtag";

/** 2026년 성과 창. UNTIL까지는 새해 인사와 함께 저절로 한 번 뜨고, 우측 하단 단추로는 언제든 다시 연다(대표 12/31) */
const SITE = "https://tsa-year-2026.vercel.app";
const UNTIL = Date.parse("2027-02-01T00:00:00+09:00");
const DAY_KEY = "tsa_newyear_hide_day";
const VISIT_KEY = "tsa_newyear_seen";

const today = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);

function shouldShow() {
  if (Date.now() >= UNTIL || window.location.hash) return false;
  try {
    return localStorage.getItem(DAY_KEY) !== today() && !sessionStorage.getItem(VISIT_KEY);
  } catch {
    return true;
  }
}

export function NewYearModal() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<false | "auto" | "button">(false);

  useEffect(() => {
    if (shouldShow()) setOpen("auto");
  }, []);

  useEffect(() => {
    const el = dialog.current;
    if (!open || !el) return;
    el.showModal();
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
      /* 저장을 막아 둔 브라우저에서는 다음에 다시 뜬다 */
    }
    setOpen(false);
  };
  const hideToday = () => {
    try {
      localStorage.setItem(DAY_KEY, today());
    } catch {
      /* 위와 같음 */
    }
    trackEvent("newyear_popup_hide_today");
    dialog.current?.close();
  };

  const newYear = Date.now() < UNTIL;

  return (
    <>
      <button type="button" className="yr-open" aria-haspopup="dialog" onClick={() => setOpen("button")}>
        <BrandMark />
        2026년 성과 보기
      </button>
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
