import { Command } from "commander";
import { displayBanner } from "./ui/banner.js";
import { requireNvidiaProxyConfig } from "./config/env.js";
import { fmt } from "./ui/format.js";
import { runQuery } from "./agent/run-query.js";
import { parseCliMode } from "./agent/modes.js";
import { startChat } from "./commands/chat.js";
import { wakeup } from "./commands/wake-up.js";


export function createCLI() {
  const program = new Command()
  .name("cliAgent")
  .description("A CLI tool for interacting with the AI agent.")
  .version("1.0.0");


  program
  .command("hello")
  .description("Prints a hello message.")
  .action(() => {
    console.log(fmt.success("Hello from cliAgent!"));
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
    requireNvidiaProxyConfig();
    console.log(fmt.success("✓ All checks passed."));

  });

  program
  .command("wakeup")
  .description("Wakes up the AI agent.")
  .argument("<prompt>", "The prompt to send to the AI agent.")
  .option("-v, --verbose", "Enable verbose output." , false)
  .option("-m, --mode <mode>", "Specify the mode: agent, ask, or plan.", "agent")
  .action(async (prompt: string, options: { verbose: boolean; mode: string }) => {
    await runQuery(prompt, { verbose: options.verbose, mode: parseCliMode(options.mode)});
  });

  //latest wala version
  program.command("agent")
  .description("Starts an interactive chat session with the AI agent.")
  .action(async () => {
    await wakeup();
  });

  program
  .command("talk")
  .description("Talk to the AI agent.")
  .argument("<prompt>", "The prompt to send to the AI agent.")
  .option("-v, --verbose", "Enable verbose output.")
  .action(async(prompt: string, options: { verbose: boolean }) => {
    await runQuery(prompt, { verbose: options.verbose });
  });

  program
    .command("chat")
    .description("Starts an interactive chat session with the AI agent.")
    .option("-v, --verbose", "Enable verbose output.", false)
    .option("-m, --mode <mode>", "Specify the mode: agent, ask, or plan.", "agent")
    .action(async (options: { verbose: boolean; mode: string }) => {
        await startChat({ verbose: options.verbose, mode: parseCliMode(options.mode) });
    });


  program.action(()=>{
    program.help();
  })

  return program
}