import { useEffect, useRef } from "react";
import { CopilotChat } from "@copilotkit/react-ui";
import * as CopilotCore from "@copilotkit/react-core";
import { ToolEvent } from "./types";

type Props = {
  onToolEvent: (event: ToolEvent) => void;
};

export default function ChatPanel({ onToolEvent }: Props) {
  const useCopilotContext = (CopilotCore as any).useCopilotContext;
  const context = useCopilotContext ? useCopilotContext() : undefined;
  const messages = (context as any)?.messages ?? [];
  const seen = useRef<Set<string>>(new Set());

  useEffect(() => {
    messages?.forEach((msg, idx) => {
      const role = (msg as any)?.role;
      const content = (msg as any)?.content;
      const toolCalls = (msg as any)?.tool_calls;
      const id = (msg as any)?.id ?? `msg-${idx}`;

      if (role === "assistant" && Array.isArray(toolCalls)) {
        toolCalls.forEach((call: any) => {
          const callId = call?.id ?? `${id}-call-${call?.name ?? "tool"}`;
          if (seen.current.has(callId)) return;
          seen.current.add(callId);
          onToolEvent({
            id: callId,
            name: call?.name ?? "tool_call",
            args: call?.args,
            timestamp: new Date().toISOString(),
          });
        });
      }

      if (role === "tool") {
        const toolId =
          (msg as any)?.tool_call_id ?? (msg as any)?.name ?? id ?? "tool";
        if (seen.current.has(toolId)) return;
        seen.current.add(toolId);
        onToolEvent({
          id: toolId,
          name: (msg as any)?.name ?? "tool_result",
          args: (msg as any)?.args,
          result: content,
          timestamp: new Date().toISOString(),
        });
      }
    });
  }, [messages, onToolEvent]);

  return (
    <div
      style={{
        height: "100%",
        borderRadius: "12px",
        overflow: "hidden",
        boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
        border: "1px solid #e4e7ec",
      }}
    >
      <CopilotChat
        instructions={`
        You are a helpful assistant backed by a LangGraph agent using OpenAI's gpt-5.1 model.

        You can:
        - Use FRONTEND tools like addTodo, toggleTodo, and clearCompletedTodos to help with the todo list.
        - Use BACKEND tools get_server_time, get_random_number, and save_server_note for server-side operations.

        IMPORTANT:
        - Before calling save_server_note on the backend, explicitly ask the user for confirmation and only call it if they clearly approve (this is our human-in-the-loop requirement).
      `}
        labels={{
          title: "LangGraph Copilot",
          initial: "Hi! Ask me to manage your todos or call backend tools.",
          placeholder: "Ask me something...",
        }}
        className="h-full"
      />
    </div>
  );
}
