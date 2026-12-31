import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { PLURANK_PROOF as P } from "../global";

/** Plurank 실제 사례 한 칸. 두 기둥은 회사 로고의 계단 두 칸이고, 높이는 하루 평균 노출 수에 맞춘다 */
export function PlurankProof({ children }: { children: ReactNode }) {
  const box = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        io.disconnect();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <article ref={box} className={`gx-proof${seen ? " is-seen" : ""}`} aria-labelledby="gx-proof-title">
      <div className="gx-proof-copy">
        <p className="gx-proof-tag">Plurank 실제 사례</p>
        <h3 id="gx-proof-title">
          {P.title.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h3>
        <p className="gx-proof-line">{P.line}</p>
        {children}
      </div>
      <figure className="gx-proof-chart">
        <p className="gx-proof-times">
          <strong>{P.times}</strong>
          <span>{P.metric}</span>
        </p>
        <div className="gx-proof-steps">
          {P.steps.map((step) => (
            <div key={step.when} style={{ height: `${(step.value / P.steps[P.steps.length - 1].value) * 100}%` }}>
              <b>{step.value}건</b>
              <span>{step.when}</span>
            </div>
          ))}
        </div>
      </figure>
      <p className="gx-proof-basis">{P.basis}</p>
    </article>
  );
}
