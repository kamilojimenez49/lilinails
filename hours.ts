export const closeAt=(d:string)=>[16,19,19,19,19,19,16][new Date(d).getUTCDay()]
export const hour=(t:number)=>(Math.floor(t)%12||12)+(t%1?":30":":00")+(t<12?" a. m.":" p. m.")
export const parts=(t:number,n:number)=>Array.from({length:n*2},(_,i)=>t+i/2)
export function valid(d:string,t:number,n:number,now:number){
 return Number.isFinite(t)&&Number.isInteger(t*2)&&t>=9&&t+n<=closeAt(d)&&Date.parse(d+"T00:00:00-05:00")+t*3600000>now
}
export function slots(d:string,n:number,busy:string[],now:number){
 return parts(9,10).filter(t=>valid(d,t,n,now)&&parts(t,n).every(v=>!busy.includes(d+"-"+v)))
}
export const duration=(base:number,items:string[])=>base+(Array.isArray(items)&&items.some(x=>x==="Retiro"||x==="Retiro cliente frecuente")?0.5:0)
export const durationText=(n:number)=>n===0.5?"30 min":Math.floor(n)+" h"+(n%1?" 30 min":"")
