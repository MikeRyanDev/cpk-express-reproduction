# CopilotKit + LangGraph Sample

This is a minimal end-to-end sample that wires a LangGraph-powered agent into CopilotKit with an Express backend and a Vite + React frontend.

## Prerequisites
- Node.js >= 20
- pnpm >= 10
- Two terminals

## Environment
Create a `.env` file in `server/`:

```
OPENAI_API_KEY=YOUR_OPENAI_KEY_HERE
PORT=4000
```

## Install

From the repo root:

```bash
pnpm install
```

## Run

```bash
# Terminal 1 (backend)
pnpm --filter cpk-express-reproduction-server dev

# Terminal 2 (frontend)
pnpm --filter cpk-express-reproduction-web dev
```

Then open http://localhost:5173.

## Usage
- Chat with the “LangGraph Copilot”.
- Ask it to:
  - “Add a todo for ‘write LangGraph docs’.”
  - “Toggle the last todo as done.”
  - “What time is it on the server?” (calls `get_server_time`)
  - “Save an important note about this session.” (it should ask for confirmation, then call `save_server_note`)
