import type { Options, PermissionMode } from "@anthropic-ai/claude-agent-sdk";
import { buildAgentSdkEnv } from "../config/env.js";

export type CliMode = "agent" | "ask" | "plan"

const READ_TOOLS = ["Read", "Glob" , "Grep" , "WebSearch" , "WebFetch" ] as const;
const AGENT_TOOLS = ["Read", "Edit" , "Grep" , "Write" , "Bash", "Glob"] as const;
const BLOCKED_WRITE_TOOLS = ["Write", "Edit", "Bash"] as const;


const BASE_OPTIONS = {
    model:"claude-sonnet-5",
    maxTurns : 25,
    maxBudgetUsd:100.0,
    effort : "medium" as const,
    settingSources : ["project"] as Options["settingSources"],
}

export function cliModeToPermissionMode(mode:CliMode):PermissionMode{
    switch(mode){
        case "agent":
            return "acceptEdits" satisfies PermissionMode;
        case "ask":
            return "dontAsk" satisfies PermissionMode;
        case "plan":
            return "plan" satisfies PermissionMode;
        default:
            throw new Error(`Unknown mode: ${mode}`);
    }
}

export function buildModeOptions(mode:CliMode):Options{
    const baseOptions = {
        ...BASE_OPTIONS,
        env: buildAgentSdkEnv(),
    };

    switch(mode){
        case "agent":
            return {
                ...baseOptions,
                permissionMode: "acceptEdits" satisfies PermissionMode,
            
                allowedTools:[...AGENT_TOOLS],
            };
        case "ask":
            return {
                ...baseOptions,
                permissionMode: "dontAsk" satisfies PermissionMode,
                allowedTools:[...READ_TOOLS],
                disallowedTools:[...BLOCKED_WRITE_TOOLS],
            };
        case "plan":
            return {
                ...baseOptions,
                permissionMode: "plan" satisfies PermissionMode,
                allowedTools:[...READ_TOOLS],
                disallowedTools:[...BLOCKED_WRITE_TOOLS],
            };
        default:
            throw new Error(`Unknown mode: ${mode}`);
    }
}

export function parseCliMode(value : string):CliMode {
    if(value === "agent" || value === "ask" || value === "plan"){
        return value;
    }
    throw new Error(`Invalid mode: ${value}. Valid modes are: agent, ask, plan.`);
}