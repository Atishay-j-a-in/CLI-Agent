import { Command } from "commander";
import { displayBanner } from "./ui/banner.js";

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
  
  program.action(()=>{
    program.help();
  })

  return program
}