import express from "express";
import cors from "cors";
import { createCopilotExpressHandler } from "./runtime/copilotRuntime.js";
import { env } from "./env.js";

const app = express();

app.use(cors());
app.use(express.json());

const copilotHandler = createCopilotExpressHandler();

app.use("/api/copilotkit", copilotHandler);

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.listen(env.PORT, () => {
  console.log(`Server listening on http://localhost:${env.PORT}`);
  console.log(
    `CopilotKit runtime at http://localhost:${env.PORT}/api/copilotkit`
  );
});
