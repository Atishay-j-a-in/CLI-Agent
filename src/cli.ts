import { Command } from "commander";
import { displayBanner } from "./ui/banner.js";
import { requireApiKey } from "./config/env.js";
import chalk from "chalk";
import { run } from "node:test";
import { runQuery } from "./agent/run-query.js";
import { parseCliMode } from "./agent/modes.js";

export function createCLI() {
  const program = new Command()
  .name("cliAgent")
  .description("A CLI tool for interacting with the AI agent.")
  .version("1.0.0");


  program
  .command("hello")
  .description("Prints a hello message.")
  .action(() => {
    console.log("Hello from cliAgent!");
  });

  program
  .command("banner")
  .description("Displays the cliAgent banner.")
  .action(() => {
    displayBanner();
  });

  program
  .command("doctor")
  .description("Runs a diagnostic check.")
  .action(async() => {
    const { execa } = await import("execa");
    const { stdout } = await execa("node", ["--version"]);
    if(Number(stdout.slice(1)) < 18) {
        throw new Error("Node.js version 18 or higher is required.");
    }
    const apiKey = requireApiKey();
    if(!apiKey) {
        throw new Error("AGENT_API_KEY is not set in the environment variables.");
    }
    console.log(chalk.green("All checks passed!✅"));

  });

  program
  .command("wakeup")
  .description("Wakes up the AI agent.")
  .argument("<prompt>", "The prompt to send to the AI agent.")
  .option("-v, --verbose", "Enable verbose output." , false)
  .option("-m, --mode <mode>", "Specify the mode: agent, ask, or plan.", "agent")
  .action(async (prompt: string, options: { verbose: boolean; mode: string }) => {
    requireApiKey(); // Ensure API key is set
    await runQuery(prompt, { verbose: options.verbose, mode: parseCliMode(options.mode)});
  });

  program
  .command("talk")
  .description("Talk to the AI agent.")
  .argument("<prompt>", "The prompt to send to the AI agent.")
  .option("-v, --verbose", "Enable verbose output.")
  .action(async(prompt: string, options: { verbose: boolean }) => {
    requireApiKey(); // Ensure API key is set
    await runQuery(prompt, { verbose: options.verbose });
  });

  program.action(()=>{
    program.help();
  })

  return program
}