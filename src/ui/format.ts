import chalk from "chalk";

export const fmt = {
    system:(text:string) => chalk.gray(text),
    assistant:(text:string) => chalk.hex("#FF825C")(text),
    tool:(text:string) => chalk.hex("#FFB454").bold(text),
    toolResult:(text:string) => chalk.hex("#C89A78")(text),
    success:(text:string) => chalk.hex("#FFAD66").bold(text),
    error:(text:string) => chalk.hex("#FF4D4F").bold(text),
    dim:(text:string) => chalk.gray(text),
    label:(text:string) => chalk.hex("#FF5A36").bold(text),
    mode:(text:string) => chalk.hex("#FFC078").italic(text),

}

export function truncate(text:string, maxLength:number):string {
    if(text.length <= maxLength){
        return text;
    }
    return `${text.slice(0,maxLength)}...`;
}