import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { BrandMark } from "./BrandMark";
import { trackEvent } from "@/lib/gtag";

/** 2026년 성과 창. 새해 기간에는 사이트에 들어올 때마다 창이 먼저 뜨고, 닫으면 우측 하단 단추로 바뀐다(대표 12/31).
 *  띄울지 말지와 기간은 src/app/newyear-gate.js가 정한다 */
const SITE = "https://tsa-year-2026.vercel.app";

declare global {
  interface Window {
    __tsaNewYear?: { season: boolean; open: boolean; markSeen: () => void; hideToday: () => void };
  }
}

// 빌드할 때 본문을 미리 그리는 환경에는 화면이 없다
const useScreenEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function NewYearModal() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<false | "auto" | "button">(false);
  // 저절로 뜬 창을 닫는 순간에만 단추가 튀어나온다
  const [popped, setPopped] = useState(false);

  // 화면에 그려지기 전에 끝나므로 단추나 본문이 먼저 보였다가 가려지지 않는다
  useScreenEffect(() => {
    if (window.__tsaNewYear?.open) setOpen("auto");
  }, []);
  useScreenEffect(() => {
    if (!open) return;
    dialog.current?.showModal();
    document.documentElement.classList.remove("ny-wait");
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
    window.__tsaNewYear?.markSeen();
    setPopped(open === "auto");
    setOpen(false);
  };
  const hideToday = () => {
    window.__tsaNewYear?.hideToday();
    trackEvent("newyear_popup_hide_today");
    dialog.current?.close();
  };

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
                <h2 id="ny-title">{window.__tsaNewYear?.season ? "새해 복 많이 받으세요" : "투스텝스어헤드의 2026년"}</h2>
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
