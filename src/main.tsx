import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./app/App.tsx";
import "./styles/index.css";

const root = document.getElementById("root")!;
// 홈은 빌드할 때 그려 둔 본문을 그대로 이어 쓴다. 채용은 동작 줄이기 설정에 따라 구조가 달라 새로 그린다
if (root.firstElementChild && window.location.pathname === "/") hydrateRoot(root, <App />);
else createRoot(root).render(<App />);
