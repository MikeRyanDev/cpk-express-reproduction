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
      const buildSchemaFromJsonSchema = (rawSchema: any) => {
        if (!rawSchema) return null;
        const schema =
          typeof rawSchema === "string"
            ? (() => {
                try {
                  return JSON.parse(rawSchema);
                } catch {
                  return null;
                }
              })()
            : rawSchema;

        if (!schema || typeof schema !== "object") return null;
        if (schema.type !== "object" || !schema.properties) return null;

        const required: string[] = Array.isArray(schema.required)
          ? schema.required
          : [];
        const shape: Record<string, z.ZodTypeAny> = {};

        for (const [name, prop] of Object.entries<any>(schema.properties)) {
          const description = prop?.description ?? "";
          let base: z.ZodTypeAny;
          switch (prop?.type) {
            case "number":
            case "integer":
              base = z.number().describe(description);
              break;
            case "boolean":
              base = z.boolean().describe(description);
              break;
            default:
              base = z.string().min(1).describe(description || "text");
          }
          shape[name] = required.includes(name) ? base : base.optional();
        }

        return z.object(shape).passthrough();
      };

      const buildToolSchema = (action: any) => {
        const jsonSchema = buildSchemaFromJsonSchema(action?.jsonSchema);
        if (jsonSchema) return jsonSchema;

        const params = action?.parameters ?? [];
        if (!Array.isArray(params) || params.length === 0) {
          switch (action?.name) {
            case "addTodo":
              return z
                .object({
                  text: z.string().min(1).describe("The todo text to add"),
                })
                .passthrough();
            case "toggleTodo":
              return z
                .object({
                  id: z.string().min(1).describe("The todo id to toggle"),
                })
                .passthrough();
            case "clearCompletedTodos":
              return z.object({}).passthrough();
            default:
              // Fallback empty schema if we can't infer anything.
              return z.object({});
          }
        }

        const shape: Record<string, z.ZodTypeAny> = {};
        for (const param of params) {
          const description = param.description ?? "";
          const base =
            param.type === "number"
              ? z.number().describe(description)
              : param.type === "boolean"
              ? z.boolean().describe(description)
              : z.string().min(1).describe(description || "text");
          shape[param.name] = param.required ? base : base.optional();
        }

        return z.object(shape).passthrough();
      };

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
              schema: buildToolSchema(action),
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

// Note: pass an explicit (empty) config object so CopilotRuntime sets internal
// params; the runtime currently assumes `params` is defined when wiring the
// service adapter, and instantiating with `undefined` crashes on startup.
export const copilotRuntime = new LocalCopilotRuntime({});

export const copilotServiceAdapter = serviceAdapter;

export function createCopilotExpressHandler() {
  return copilotRuntimeNodeExpressEndpoint({
    endpoint: "/api/copilotkit",
    runtime: copilotRuntime,
    serviceAdapter: copilotServiceAdapter,
  });
}
