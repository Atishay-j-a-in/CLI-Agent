import chalk from "chalk";
import boxen from "boxen";
import figlet from "figlet";

export function displayBanner() {
    const title = chalk.hex("#FF6542").bold(figlet.textSync("CLI AGENT", {
        font: "Standard",
        horizontalLayout: "default",
        verticalLayout: "default"
    }));
    const panel = boxen(
        `${chalk.hex("#FFB454").bold("A TOOL-USING AGENT")}\n${chalk.gray("Plan  /  inspect  /  build")}`,
        {
            padding: { top: 1, bottom: 1, left: 2, right: 2 },
            borderColor: "#FF6542",
            borderStyle: "round",
        },
    );
    console.log(title);
    console.log(panel);
}