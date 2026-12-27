import { select } from "@inquirer/prompts";
import boxen from "boxen";
import { startChat } from "./chat.js";
import { CLI_MODES, MODE_DESCRIPTIONS } from "../config/constants.js";
import { displayBanner } from "../ui/banner.js";
import { fmt } from "../ui/format.js";
import type { CliMode } from "../agent/modes.js";

function printModePanels(){
    for(const mode of CLI_MODES){
        const panel = boxen(
            `${fmt.label(mode.toUpperCase())}\n${fmt.dim(MODE_DESCRIPTIONS[mode])}`,
            { padding: 1, borderStyle: "round", borderColor: "#FF6542" },
        );
        console.log(panel);
    }

}

export async function wakeup(){
    displayBanner();
    console.log()

    printModePanels();

    const mode = await select({
        message: fmt.label("Choose a mode to start:"),
        choices: CLI_MODES.map(mode => ({ name: fmt.mode(mode), value: mode })),
        default: "agent"
    }) as CliMode;

    console.log()
    await startChat({ mode });

}