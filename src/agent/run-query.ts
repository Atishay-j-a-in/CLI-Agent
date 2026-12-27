import { query } from "@anthropic-ai/claude-agent-sdk";

export async function runQuery(prompt: string) {
    try{
        for await( const message of query({
            prompt,
            options: {
                model: "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
                maxTurns: 5,
                allowedTools: ["Read","Glob","Grep"],
                permissionMode:"acceptEdits"
            }
        })){
            if(message.type === "result" && message.subtype === "success"){
                console.log(message.result);
            }
        }
    }
    catch(err){
        console.error("Error running query:", err);
        throw err;
    }
}