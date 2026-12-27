import { query } from "@anthropic-ai/claude-agent-sdk";
import { handleMessage, type MessageHandlerOptions } from "./message-handler.js";
import { buildModeOptions, type CliMode } from "./modes.js";
import { fmt } from "../ui/format.js";
import { startSpinner, stopSpinner } from "../ui/spinner.js";


export type RunQueryOptions = {
    mode?: CliMode;
    verbose?: boolean;
};
export async function runQuery(prompt: string , options:RunQueryOptions={}) {
    try{
        const { verbose=false , mode="agent" } = options;
        startSpinner("Connecting to the agent...");
        for await( const message of query({
            prompt,
            options: buildModeOptions(mode),
        })){
            handleMessage(message, { verbose });  
        }
    }
    catch(err){
        stopSpinner();
        console.error(fmt.error("Agent request failed:"), err);
        throw err;
    }
}