import { query } from "@anthropic-ai/claude-agent-sdk";
import { handleMessage, type MessageHandlerOptions } from "./message-handler.js";

export async function runQuery(prompt: string , options:MessageHandlerOptions={}) {
    try{
        const { verbose=false } = options;
        for await( const message of query({
            prompt,
            options: {
                model: "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
                maxTurns: 5,
                allowedTools: ["Read","Glob","Grep"],
                permissionMode:"acceptEdits"
            }
        })){
            handleMessage(message, { verbose });  
        }
    }
    catch(err){
        console.error("Error running query:", err);
        throw err;
    }
}