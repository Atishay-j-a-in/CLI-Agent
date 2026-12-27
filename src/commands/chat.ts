import { input } from "@inquirer/prompts";
import { createSession } from "../agent/create-sesion.js";
import type { Query } from "@anthropic-ai/claude-agent-sdk";
import { handleMessage } from "../agent/message-handler.js";
import { cliModeToPermissionMode, parseCliMode,type CliMode } from "../agent/modes.js";
import { SLASH_COMMANDS } from "../config/constants.js";
import { fmt } from "../ui/format.js";
import { startSpinner, stopSpinner } from "../ui/spinner.js";


export type ChatOptions = {
    mode:CliMode,
    verbose?:boolean,
}

function printSlashHelp(){
    console.log(fmt.label(`\nSlash commands:`));
    for(const {command, description} of SLASH_COMMANDS){
        console.log(fmt.dim(`  ${command.padEnd(22)} - ${description}`));
    }
    console.log()
}

async function handleSlashCommand(line:string, session:{ query: Query, mode: CliMode }, verbose:boolean):Promise<{handled:boolean, newMode?:CliMode}>{
        const trimmed = line.trim();
        if(trimmed === '/help') {
            printSlashHelp();
            return { handled:true };
        }
        else if(trimmed === '/exit') {
            return { handled: true }
        }
        else if(trimmed === '/context') {
            try{
                const usage = await session.query.getContextUsage();
                console.log(fmt.system(JSON.stringify(usage, null, 2)));
            } catch (error) {
                console.error(fmt.error(`Error occurred while fetching context usage: ${error}`));
            }
        }
        else if(trimmed.startsWith('/mode ')) {
            const parts = trimmed.split(/\s+/);
            const modeArg = parts[1];
            if(!modeArg) {
                console.log(fmt.error(`No mode specified. Usage: /mode agent|ask|plan`));
                return { handled: true };
            }

            const newMode = parseCliMode(modeArg)

            if(!newMode){
                console.log(fmt.error(`Unknown mode:${modeArg}`))
                return { handled:true}
            }

            await session.query.setPermissionMode(cliModeToPermissionMode(newMode));
            session.mode = newMode;
            console.log(fmt.mode(`Switched to mode: ${newMode}`));
            if(verbose){
                console.log(fmt.dim(`Permission mode set to: ${cliModeToPermissionMode(newMode)}`));
            }
            return { handled:true , newMode}
        }
        return { handled:false }
}

export async function startChat(options: ChatOptions) {
    const { mode:initialMode, verbose=false } = options;
    const session = createSession(initialMode);
    console.log(fmt.mode(`\n${initialMode.toUpperCase()} MODE`));
    console.log(fmt.dim("Type a message, or /help for commands."));

    const processing = (async () => {
        try{
            for await (const message of session.query) {
                handleMessage(message, { verbose });
            }
        } catch (error) {
            stopSpinner();
            console.error(fmt.error(`Error occurred while processing messages: ${error}`));
        }
    })();
    let running = true;
    while(running){
        const line = await input({ message: fmt.label("❯ ") });
        const trimmedLine = line.trim();
        if(!trimmedLine){
            continue;
        }

        if( trimmedLine === '/exit'){
            running = false;
            break
        }
        const slash = await handleSlashCommand(trimmedLine, session, verbose);
        if(slash.handled){
            if(slash.newMode){
                session.mode = slash.newMode;
            }
            continue;
        }
        startSpinner("Thinking through your request...");

        session.inputQueue.push(trimmedLine);
    }

    session.inputQueue.close();
    session.query.close();
    await processing;
    stopSpinner();
    console.log(fmt.dim(`Chat session ended.`));
}
