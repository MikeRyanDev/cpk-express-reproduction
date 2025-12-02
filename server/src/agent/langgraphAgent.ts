import { StateGraph, START, END, Annotation } from "@langchain/langgraph";
import { ChatOpenAI } from "@langchain/openai";
import {
  AIMessage,
  BaseMessage,
  SystemMessage,
  ToolMessage,
} from "@langchain/core/messages";
import { env } from "../env.js";
import { tools, toolsByName } from "./tools.js";

const MessagesState = Annotation.Root({
  messages: Annotation<BaseMessage[]>({
    reducer: (state, update) => state.concat(update),
    default: () => [],
  }),
  llmCalls: Annotation<number>({
    reducer: (state, update) => (state ?? 0) + update,
    default: () => 0,
  }),
});

const systemPrompt = `
You are a helpful assistant backed by a LangGraph agent. You can call the following tools:
- get_server_time: returns the current server time.
- get_random_number: returns a random number in a range.
- save_server_note: saves a note on the server. ALWAYS ask the user for confirmation before calling this tool.
`;

function hasOnlyBackendToolCalls(message: AIMessage) {
  return (message.tool_calls ?? []).every((call) => call.name in toolsByName);
}

function buildAgent(extraTools: any[] = []) {
  const model = new ChatOpenAI({
    model: "gpt-5.1",
    temperature: 0.2,
    openAIApiKey: env.OPENAI_API_KEY,
  });

  const modelWithTools = model.bindTools([...tools, ...extraTools]);

  async function llmCall(state: typeof MessagesState.State) {
    const history = state.messages ?? [];
    const response = await modelWithTools.invoke([
      new SystemMessage(systemPrompt),
      ...history,
    ]);

    return {
      messages: [response],
      llmCalls: 1,
    };
  }

  async function toolNode(state: typeof MessagesState.State) {
    const lastMessage = state.messages[state.messages.length - 1];
    if (!(lastMessage instanceof AIMessage) || !lastMessage.tool_calls?.length) {
      return { messages: [] as BaseMessage[] };
    }

    const toolMessages = await Promise.all(
      lastMessage.tool_calls.map(async (toolCall) => {
        const tool = toolsByName[toolCall.name];
        if (!tool) {
          return new ToolMessage({
            tool_call_id: toolCall.id ?? "tool-call",
            content: `Tool ${toolCall.name} not found.`,
          });
        }
        const rawResult = await (tool as any).invoke(toolCall.args as any);
        const content =
          typeof rawResult === "string"
            ? rawResult
            : JSON.stringify(rawResult, null, 2);
        return new ToolMessage({
          tool_call_id: toolCall.id ?? "tool-call",
          content: content ?? "",
        });
      })
    );

    return {
      messages: toolMessages,
    };
  }

  function shouldContinue(state: typeof MessagesState.State) {
    const last = state.messages[state.messages.length - 1];
    if (
      last instanceof AIMessage &&
      (last.tool_calls?.length ?? 0) > 0 &&
      hasOnlyBackendToolCalls(last)
    ) {
      return "toolNode";
    }
    return END;
  }

  return new StateGraph(MessagesState)
    .addNode("llmCall", llmCall)
    .addNode("toolNode", toolNode)
    .addEdge(START, "llmCall")
    .addConditionalEdges("llmCall", shouldContinue, ["toolNode", END])
    .addEdge("toolNode", "llmCall")
    .compile();
}

export async function runLangGraphAgent(
  messages: BaseMessage[],
  extraTools: any[] = []
) {
  const agent = buildAgent(extraTools);
  return agent.invoke({ messages });
}
