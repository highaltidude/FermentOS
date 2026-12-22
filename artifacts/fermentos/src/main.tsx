import { createRoot } from "react-dom/client";
import { setBaseUrl } from "@workspace/api-client-react";
import App from "./App";
import "./index.css";

// Generated API calls request /api/...; under a non-root base path they need
// the prefix too. "/" clears it, so a root install is unchanged.
setBaseUrl(import.meta.env.BASE_URL);

createRoot(document.getElementById("root")!).render(<App />);
