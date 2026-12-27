import { Command } from "commander";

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
  
  program.action(()=>{
    program.help();
  })

  return program
}