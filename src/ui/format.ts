import { tool } from "@anthropic-ai/claude-agent-sdk";
import chalk from "chalk";
import { error } from "node:console";

export const fmt = {
    system:(text:string) => chalk.dim(text),
    assisstant:(text:string) => chalk.cyan(text),
    tool:(text:string) => chalk.magenta(text),
    toolResult:(text:string) => chalk.blue(text),
    success:(text:string) => chalk.green.bold(text),
    error:(text:string) => chalk.red.bold(text),
    dim:(text:string) => chalk.gray(text),
    lablel:(text:string) => chalk.bold.cyan(text),
    mode:(text:string) => chalk.italic.blue(text),

}

export function truncate(text:string, maxLength:number):string {
    if(text.length <= maxLength){
        return text;
    }
    return `${text.slice(0,maxLength)}...`;
}