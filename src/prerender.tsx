import { renderToString } from "react-dom/server";
import { HomePage } from "./app/HomePage";
import { CareersPage } from "./app/careers/CareersPage";
import { OwnnextPage } from "./ownnext/OwnnextPage";

/** 빌드할 때 각 쪽의 본문을 미리 그린다. 스크립트를 실행하지 않는 검색엔진과 AI 수집기도 화면과 같은 글을 읽는다 */
export const PAGES: Record<string, () => string> = {
  "/index.html": () => renderToString(<HomePage />),
  "/careers/index.html": () => renderToString(<CareersPage />),
  "/ownnext/index.html": () => renderToString(<OwnnextPage />),
};
