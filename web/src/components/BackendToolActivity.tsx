import { ToolEvent } from "./types";

type Props = {
  events: ToolEvent[];
};

export default function BackendToolActivity({ events }: Props) {
  return (
    <div
      style={{
        marginTop: "0.75rem",
        background: "white",
        borderRadius: "12px",
        padding: "1rem",
        border: "1px solid #e4e7ec",
        boxShadow: "0 10px 30px rgba(0,0,0,0.05)",
        minHeight: "140px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <div
          style={{
            width: "10px",
            height: "10px",
            borderRadius: "50%",
            background: events.length ? "#22c55e" : "#d0d5dd",
          }}
        />
        <h3 style={{ margin: 0 }}>Backend tool activity</h3>
      </div>
      {events.length === 0 ? (
        <p style={{ marginTop: "0.5rem", color: "#475467" }}>
          Tool calls will appear here when the agent invokes backend tools.
        </p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0, margin: "0.75rem 0 0" }}>
          {events.map((event) => (
            <li
              key={event.id}
              style={{
                padding: "0.5rem 0",
                borderBottom: "1px solid #e4e7ec",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "0.5rem",
                  alignItems: "center",
                }}
              >
                <strong>{event.name}</strong>
                <span style={{ color: "#98a2b3", fontSize: "0.85rem" }}>
                  {new Date(event.timestamp).toLocaleTimeString()}
                </span>
              </div>
              {event.args && (
                <div style={{ color: "#475467", fontSize: "0.9rem" }}>
                  args: {JSON.stringify(event.args)}
                </div>
              )}
              {event.result && (
                <div
                  style={{
                    color: "#111827",
                    marginTop: "0.25rem",
                    fontSize: "0.95rem",
                  }}
                >
                  result:{" "}
                  <span style={{ color: "#0f172a" }}>
                    {typeof event.result === "string"
                      ? event.result
                      : JSON.stringify(event.result)}
                  </span>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
