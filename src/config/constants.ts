import type { ClientHttp2Session } from "node:http2";
import type { CliMode } from "../agent/modes.js";
import { Command } from "commander";

export const CLI_MODES: CliMode[] = ["agent", "ask", "plan"];

export const MODE_DESCRIPTIONS: Record<CliMode, string> = {
    agent: "Agent mode: Full access to tools and can perform edits.",
    ask: "Ask mode: Read-only access to tools, cannot perform edits.",
    plan: "Plan mode: Read-only access to tools, cannot perform edits, focused on planning.",
};

export const SLASH_COMMANDS = [
    { command:"/mode agent|ask|plan", description: "Switches the agent's mode. Use 'agent' for full access, 'ask' for read-only, and 'plan' for planning." },
    { command:"/help", description: "Displays help information about available commands." },
    { command:"/exit", description: "Exits the current session." },
    { command:"/context", description: "Displays the current context usage." },
]