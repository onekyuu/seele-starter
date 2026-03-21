import React from "react";
import ReactDOM from "react-dom/client";
import { SWRConfig } from "swr";
import { swrConfig } from "@/lib/swr-config";
import App from "./App.tsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <SWRConfig value={swrConfig}>
      <App />
    </SWRConfig>
  </React.StrictMode>,
);
