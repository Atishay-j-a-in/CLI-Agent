import { confirm } from "@inquirer/prompts"


export const promptBeforeToolUse = async (toolName:String, input:unknown) => {
    const preview = JSON.stringify(input, null, 2).slice(0, 300);
    const approved = await confirm({
        message: `Do you want to use the tool "${toolName}" with the following input?\n${preview}\n\nConfirm?`,
        default: false,
    });
    if(approved){
        return { behavior: "allow" , updatedInput: input };
    }
    return { behavior: "deny" , updatedMessage: `User denied the use of tool "${toolName}".` };
}
