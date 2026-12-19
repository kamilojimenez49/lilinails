export const prices:Record<string,number>={"Builder gel":50000,"Semipermanente":35000,"Press-on":55000,"Poli gel":70000,"Recubrimiento de poli gel":50000,"Poli gel más tip":60000}
export const extras:Record<string,number>={"Retiro":10000,"Retiro cliente frecuente":5000,"Excedentes en diseño":1500,"Excedentes de pedrería":2000}
export const money=(v:number)=>"$"+v.toLocaleString("es-CO")
export function total(service:string,items:string[]){
return (prices[service]||0)+items.reduce((s,k)=>s+extras[k],0)
}
