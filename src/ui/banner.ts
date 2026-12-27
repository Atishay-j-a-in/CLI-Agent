import chalk from "chalk";
import boxen from "boxen";
import figlet from "figlet";

export function displayBanner() {
    const title = figlet.textSync("CLI Agent", {
        font: "Standard",
        horizontalLayout: "default",
        verticalLayout: "default"
    });
    const panel = boxen(chalk.cyan("A CLI tool for interacting with the AI agent."), {
        padding: 1, borderColor: "cyan", borderStyle: "round"
    });
    console.log(title);
    console.log(panel);
}