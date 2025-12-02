import express from "express";
import cors from "cors";
import { createCopilotExpressHandler } from "./runtime/copilotRuntime.js";
import { env } from "./env.js";

const app = express();

app.use(cors());

app.use(express.json());

const copilotHandler = createCopilotExpressHandler();

// app.use(express.json());
// Express strips the mount path from req.url; restore it so CopilotKit's internal
// router (registered at /api/copilotkit) still sees the full path.
app.use("/api/copilotkit", (req, res, next) => {
  req.url = req.originalUrl;
  return copilotHandler(req, res, next);
});

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.listen(env.PORT, () => {
  console.log(`Server listening on http://localhost:${env.PORT}`);
  console.log(
    `CopilotKit runtime at http://localhost:${env.PORT}/api/copilotkit`
  );
});
