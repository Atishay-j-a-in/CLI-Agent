import ora, {type Ora} from "ora";

let active:Ora | null = null;

export function startSpinner(text:string){
    stopSpinner();
    active = ora({ text, color:"red", spinner:"dots" }).start();
}

export function updateSpinner(text:string){
    if(active){
        active.text = text;
    }
}

export function stopSpinner(){
    if(active){
        active.stop();
        active = null;
    }
}