import type { SDKMessage } from "@anthropic-ai/claude-agent-sdk";
import { fmt , truncate } from "../ui/format.js";
import { stopSpinner, updateSpinner } from "../ui/spinner.js";

export type MessageHandlerOptions = {
    verbose?: boolean;
}

function contentToString(content:unknown):string {
    if(typeof content === "string"){
        return content;
    }
    if(!Array.isArray(content)){
        return String(content ?? "");
    }

    return content.map((block)=>{
        if(typeof block !== "object" || block === null){
            return "";
        }
        const b = block as Record<string,unknown>;
        if(b.type === "text" && typeof b.text === "string"){
            return b.text;
        }
        if(b.type === "tool_use" && typeof b.name === "string"){
            return `[tool:${b.name}]`;
        }
        return "";
    })
    .filter(Boolean)
    .join("\n")
}

function extractToolName(content:unknown):string[] {
    if(!Array.isArray(content)){
        return [];
    }

    return content.flatMap((block) => {
        if(typeof block !== "object" || block === null){
            return [];
        }

        const candidate = block as { type?: unknown; name?: unknown };
        return candidate.type === "tool_use" && typeof candidate.name === "string"
            ? [candidate.name]
            : [];
    });
}

export function handleMessage( message:SDKMessage , options:MessageHandlerOptions={}){
    const { verbose=false } = options;
    if(verbose){
        console.log(fmt.dim(`[${message.type}]`));
    }
    switch(message.type){
        case "system":
            if(message.subtype === "init"){
                updateSpinner("Preparing your session...");
                console.log(fmt.system(`Session · ${message.model} · ${message.session_id.slice(0,8)}`));
            }
            else if(message.subtype === "compact_boundary"){
                console.log(fmt.dim("Context refreshed."));

            }
            break;

        case "assistant":{
            const content = message.message.content
            const tools = extractToolName(content);

            for( const tool of tools){
                updateSpinner(`Using ${tool}...`);
                if(verbose){
                    console.log(fmt.tool(`  ↳ ${tool}`));
                }
            }
            if(tools.length === 0 && contentToString(content).trim()){
                updateSpinner("Writing your response...");
            }

            break;
        }


        case "user":{
            if(message.parent_tool_use_id){
                const result = contentToString(message.message.content);

                if(result.trim()){
                    updateSpinner("Reviewing tool output...");
                    if(verbose){
                        console.log(fmt.dim(`  ${truncate(result.trim(), 120)}`));
                    }
                }
            }
            break;
        }

        case "stream_event":
            if(verbose){
                console.log(fmt.dim("Receiving response stream..."));
            }
            break;

        case "result":
            stopSpinner();

            if( message.subtype === "success"){
                if( message.result?.trim()){
                    console.log(fmt.assistant(message.result.trim()));
                }
            }
            else{
                console.log(fmt.error(`✗ ${message.subtype}`));
            }
            console.log(fmt.dim(`✓ ${message.num_turns} turns · $${message.total_cost_usd.toFixed(4)}`));
            break;

            default:
                break;

    }
}