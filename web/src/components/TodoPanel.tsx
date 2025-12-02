import { FormEvent, useMemo, useState } from "react";
import { useCopilotAction, useCopilotReadable } from "@copilotkit/react-core";

type Todo = { id: string; text: string; done: boolean };

export default function TodoPanel() {
  const [todos, setTodos] = useState<Todo[]>([
    { id: "1", text: "Explore the LangGraph agent", done: false },
    { id: "2", text: "Ask CopilotKit to add a todo", done: false },
  ]);
  const [draft, setDraft] = useState("");

  useCopilotReadable({
    description: "The user's todo list (todos with id, text, done).",
    value: todos,
  });

  useCopilotAction({
    name: "addTodo",
    description: "Add a todo item to the user's list.",
    parameters: [
      {
        name: "text",
        type: "string",
        description: "The todo text to add.",
        required: true,
      },
    ],
    handler: async ({ text }: { text: string }) => {
      setTodos((prev) => [
        ...prev,
        { id: crypto.randomUUID(), text, done: false },
      ]);
    },
  });

  useCopilotAction({
    name: "toggleTodo",
    description: "Toggle completion for a todo item by id.",
    parameters: [
      {
        name: "id",
        type: "string",
        description: "The todo id to toggle.",
        required: true,
      },
    ],
    handler: async ({ id }: { id: string }) => {
      setTodos((prev) =>
        prev.map((todo) =>
          todo.id === id ? { ...todo, done: !todo.done } : todo
        )
      );
    },
  });

  useCopilotAction({
    name: "clearCompletedTodos",
    description:
      "Clear all completed todos, but ask the user for confirmation before calling.",
    parameters: [],
    handler: async () => {
      setTodos((prev) => prev.filter((todo) => !todo.done));
    },
  });

  const doneCount = useMemo(
    () => todos.filter((t) => t.done).length,
    [todos]
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setTodos((prev) => [...prev, { id: crypto.randomUUID(), text, done: false }]);
    setDraft("");
  };

  return (
    <div
      style={{
        background: "white",
        borderRadius: "12px",
        padding: "1rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.75rem",
        boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
        border: "1px solid #e4e7ec",
      }}
    >
      <div>
        <h2 style={{ margin: 0, fontSize: "1.2rem" }}>Todos</h2>
        <p style={{ margin: 0, color: "#475467" }}>
          {doneCount} done / {todos.length} total
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", gap: "0.5rem" }}>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add a todo..."
          style={{
            flex: 1,
            padding: "0.6rem 0.75rem",
            borderRadius: "8px",
            border: "1px solid #d0d5dd",
          }}
        />
        <button
          type="submit"
          style={{
            padding: "0.6rem 1rem",
            borderRadius: "8px",
            border: "none",
            background: "#2b5cff",
            color: "white",
            cursor: "pointer",
          }}
        >
          Add
        </button>
      </form>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
        {todos.map((todo) => (
          <label
            key={todo.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              padding: "0.5rem 0.75rem",
              background: "#f8f9fb",
              borderRadius: "8px",
              border: "1px solid #e4e7ec",
            }}
          >
            <input
              type="checkbox"
              checked={todo.done}
              onChange={() =>
                setTodos((prev) =>
                  prev.map((t) =>
                    t.id === todo.id ? { ...t, done: !t.done } : t
                  )
                )
              }
            />
            <span
              style={{
                textDecoration: todo.done ? "line-through" : "none",
                color: todo.done ? "#98a2b3" : "#1f2937",
              }}
            >
              {todo.text}
            </span>
          </label>
        ))}
      </div>
      <p style={{ margin: 0, color: "#475467", fontSize: "0.9rem" }}>
        The assistant can read these todos and use the frontend tools to update
        them. Ask it to manage this list!
      </p>
    </div>
  );
}
