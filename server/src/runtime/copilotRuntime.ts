import {
  CopilotRuntime,
  LangChainAdapter,
  copilotRuntimeNodeExpressEndpoint,
  copilotKitEndpoint,
} from "@copilotkit/runtime";
import { AIMessage } from "@langchain/core/messages";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { runLangGraphAgent } from "../agent/langgraphAgent.js";
import { env } from "../env.js";

const serviceAdapter = new LangChainAdapter({
  chainFn: async ({ messages, tools }) => {
    try {
      const frontendTools =
        tools?.map((action) =>
          tool(
            async (args) => {
              // Frontend tool stub; actual execution happens client-side.
              return `frontend tool ${action.name} called with ${JSON.stringify(args)}`;
            },
            {
              name: action.name,
              description: action.description ?? "Frontend action",
              schema: z.object({}).passthrough(),
            }
          )
        ) ?? [];

      const result = await runLangGraphAgent(messages, frontendTools);
      const finalMessage = result.messages[result.messages.length - 1];
      if (finalMessage instanceof AIMessage) {
        return finalMessage;
      }
      const content =
        typeof finalMessage?.content === "string"
          ? finalMessage.content
          : "Action completed.";
      return new AIMessage({
        content,
      });
    } catch (err) {
      console.error("LangGraph chain error:", err);
      return new AIMessage({
        content: "Sorry, something went wrong running the LangGraph agent.",
      });
    }
  },
});

class LocalCopilotRuntime extends CopilotRuntime {
  // Provide a local in-process agent so the /availableAgents query returns something useful.
  async discoverAgentsFromEndpoints() {
    const localEndpoint = copilotKitEndpoint({
      url: `http://localhost:${env.PORT}/api/copilotkit`,
    });
    return [
      {
        name: "langgraph-agent",
        id: "langgraph-agent",
        description: "Local LangGraph copilot",
        endpoint: localEndpoint,
      },
    ];
  }
}

export const copilotRuntime = new LocalCopilotRuntime();

export const copilotServiceAdapter = serviceAdapter;

export function createCopilotExpressHandler() {
  return copilotRuntimeNodeExpressEndpoint({
    endpoint: "/api/copilotkit",
    runtime: copilotRuntime,
    serviceAdapter: copilotServiceAdapter,
  });
}
