import { query } from "@anthropic-ai/claude-agent-sdk";
import { requireNvidiaProxyConfig } from "../config/env.js";
import { handleMessage, type MessageHandlerOptions } from "./message-handler.js";
import { buildModeOptions, type CliMode } from "./modes.js";


export type RunQueryOptions = {
    mode?: CliMode;
    verbose?: boolean;
};
export async function runQuery(prompt: string , options:RunQueryOptions={}) {
    try{
        const { verbose=false , mode="agent" } = options;
        const { proxyApiKey } = requireNvidiaProxyConfig();
        const sdkEnv = { ...process.env };
        delete sdkEnv.NVIDIA_API_KEY;

        for await( const message of query({
            prompt,
            options: {
                ...buildModeOptions(mode),
                env: {
                    ...sdkEnv,
                    ANTHROPIC_API_KEY: proxyApiKey,
                    ANTHROPIC_BASE_URL: "http://127.0.0.1:4000",
                },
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