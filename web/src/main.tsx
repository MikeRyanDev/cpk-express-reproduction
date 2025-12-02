import React from "react";
import ReactDOM from "react-dom/client";
import { CopilotKit } from "@copilotkit/react-core";
import "@copilotkit/react-ui/styles.css";
import App from "./App";
import { COPILOT_RUNTIME_URL } from "./copilot/config";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <CopilotKit runtimeUrl={COPILOT_RUNTIME_URL}>
      <App />
    </CopilotKit>
  </React.StrictMode>
);
