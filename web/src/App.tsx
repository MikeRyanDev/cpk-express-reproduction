import { useState } from "react";
import ChatPanel from "./components/ChatPanel";
import BackendToolActivity from "./components/BackendToolActivity";
import TodoPanel from "./components/TodoPanel";
import { ToolEvent } from "./components/types";

export default function App() {
  const [toolEvents, setToolEvents] = useState<ToolEvent[]>([]);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 2fr",
        height: "100vh",
        gap: "1rem",
        padding: "1rem",
        background:
          "radial-gradient(circle at 10% 20%, #f6f7fb, #eef1f7 45%, #e4e9f2 90%)",
      }}
    >
      <TodoPanel />
      <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
        <div style={{ flex: 1, minHeight: 0 }}>
          <ChatPanel
            onToolEvent={(event) =>
              setToolEvents((prev) => [event, ...prev].slice(0, 10))
            }
          />
        </div>
        <BackendToolActivity events={toolEvents} />
      </div>
    </div>
  );
}
