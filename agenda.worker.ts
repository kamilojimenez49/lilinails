import {valid,parts,duration} from "./hours"
import {env} from 'cloudflare:workers'
import {extras,total} from "./prices"
import {whatsappLink} from "./whatsapp"
export async function POST(r:Request){
const db=env.DB!,{key,day,h,name,phone,svc,remove,config,items=[]}=await r.json() as any
const digest=async(key:string)=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(key))),x=>x.toString(16).padStart(2,"0")).join("")
const admin=typeof key==="string"&&!!key&&await digest(key)===(env as any).ADMIN_KEY_SHA256
const fail=(error:string)=>Response.json({error})
if(key){
const slot="!login:"+await digest(r.headers.get("cf-connecting-ip")||"shared")
const attempt=await db.prepare("SELECT data FROM agenda WHERE slot=?").bind(slot).first<string>("data")
if(attempt){
const {until,count}=JSON.parse(attempt)
if(until>Date.now()&&count>=6)return fail("Demasiados intentos. Vuelve a intentar en 10 minutos.")
}
if(!admin){
const now=Date.now()
await db.prepare("INSERT INTO agenda(slot,data) VALUES(?,?) ON CONFLICT(slot) DO UPDATE SET data=CASE WHEN json_extract(data,'$.until')<=? THEN excluded.data ELSE json_set(data,'$.count',json_extract(data,'$.count')+1) END").bind(slot,JSON.stringify({until:now+600000,count:1}),now).run()
return fail("Clave incorrecta")
}
if(attempt)await db.prepare("DELETE FROM agenda WHERE slot=?").bind(slot).run()
}
const today=new Date(Date.now()-18000000).toISOString().slice(0,10)
let menu=JSON.parse(await db.prepare("SELECT data FROM agenda WHERE slot='!menu2'").first<string>("data")||'{"Builder gel":2,"Semipermanente":1,"Press-on":2,"Poli gel":2,"Recubrimiento de poli gel":2,"Poli gel más tip":2}')
if(admin&&config){
if(!Object.keys(config).length||Object.entries(config).some(([k,v])=>!k.trim()||![1,2,3,4,5,6].includes(Number(v))))return fail("Revisa los servicios")
await db.prepare("INSERT OR REPLACE INTO agenda VALUES ('!menu2',?)").bind(JSON.stringify(config)).run()
menu=config
}
if(admin&&remove)await db.prepare("DELETE FROM agenda WHERE json_extract(data,'$.id')=?").bind(remove).run()
async function readAgenda(){
const rows=(await db.prepare("SELECT slot,data FROM agenda WHERE slot>=? ORDER BY slot").bind(today).all<any>()).results
const list=Array.from(new Set<string>(rows.map(x=>x.data)),v=>JSON.parse(v)).sort((a,b)=>a.day.localeCompare(b.day)||a.h-b.h)
return {list,busy:list.flatMap(x=>parts(x.h,x.n).map(t=>x.day+"-"+t))}
}
let link:string|undefined
if(day){
const n=admin&&svc==="Bloqueo"?0.5:(svc==="Bloqueo"?NaN:duration(Number(menu[svc]),items))
if(!(Number.isInteger(n*2)&&n>=1||admin&&svc==="Bloqueo"&&n===0.5)||!/^20\d\d-\d\d-\d\d$/.test(day)||!valid(day,h,n,Date.now())||!name?.trim()||name.length>70||!/^3\d{9}$/.test(phone))return fail("Revisa el horario, tu nombre y celular colombiano")
if(!Array.isArray(items)||(items.includes("Retiro")&&items.includes("Retiro cliente frecuente"))||new Set(items).size!==items.length||items.some(k=>typeof k!=="string"||!Object.hasOwn(extras,k)))return fail("Revisa los adicionales")
const data=JSON.stringify({id:crypto.randomUUID(),day,h,name,phone,svc,n,items,amount:total(svc,items)})
const keys=parts(h,n).map(t=>day+"-"+t)
const prior=await readAgenda()
if(keys.some(k=>prior.busy.includes(k)))return fail("Ese horario ya está ocupado.")
try{await db.batch(keys.map(k=>db.prepare("INSERT INTO agenda VALUES (?,?)").bind(k,data)))}catch{return fail("No se pudo reservar. Actualiza los horarios e intenta de nuevo.")}
if(!admin)link=whatsappLink(JSON.parse(data))
}
try{
const {busy,list}=await readAgenda()
return Response.json({link,menu,busy,list:admin?list:[]},{headers:{"Cache-Control":"no-store"}})
}catch(err){if(link)return Response.json({link},{headers:{"Cache-Control":"no-store"}});throw err}
}

