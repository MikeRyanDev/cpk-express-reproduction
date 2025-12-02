import { tool } from "@langchain/core/tools";
import { z } from "zod";

export const getServerTime = tool(
  async () => {
    return new Date().toISOString();
  },
  {
    name: "get_server_time",
    description: "Get the current server time as an ISO timestamp.",
    schema: z.object({}),
  }
);

export const getRandomNumber = tool(
  async ({ min, max }: { min: number; max: number }) => {
    const low = Math.ceil(Math.min(min, max));
    const high = Math.floor(Math.max(min, max));
    const value = Math.floor(Math.random() * (high - low + 1)) + low;
    return value;
  },
  {
    name: "get_random_number",
    description: "Get a random integer between min and max (inclusive).",
    schema: z.object({
      min: z.number().describe("Minimum integer value"),
      max: z.number().describe("Maximum integer value"),
    }),
  }
);

export const saveServerNote = tool(
  async ({ title, body }: { title: string; body: string }) => {
    // In a real app, you would save to a DB. Here we just echo back.
    return `Saved note '${title}' with ${body.length} characters.`;
  },
  {
    name: "save_server_note",
    description:
      "Persist a note on the server. Always ask the user for confirmation before calling this tool.",
    schema: z.object({
      title: z.string().min(1),
      body: z.string().min(1),
    }),
  }
);

export const tools = [getServerTime, getRandomNumber, saveServerNote];

export const toolsByName = Object.fromEntries(tools.map((t) => [t.name, t]));
