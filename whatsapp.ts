import {money,prices,extras,total} from "./prices"
import {hour as time,durationText} from "./hours"
export function whatsappLink(b:{name:string,phone:string,svc:string,items:string[],day:string,h:number,n:number}){

 const date=new Date(b.day).toLocaleDateString("es-CO",{dateStyle:"full",timeZone:"UTC"})
 const message=[
 "💅 *Nueva reserva · LiliNails*",
 "Clienta: "+b.name.trim(),
 "Celular: +57 "+b.phone,
 "Fecha: "+date,
 "Horario: "+time(b.h)+" a "+time(b.h+b.n)+" (Colombia)",
 "Duración: "+durationText(b.n),
 "Servicio: "+b.svc+" · "+money(prices[b.svc]),
 "Adicionales: "+(b.items.length?b.items.map(k=>k+" ("+money(extras[k])+")").join(", "):"Ninguno"),
 "*Total estimado: "+money(total(b.svc,b.items))+" COP*",
 "Calle 16A #3A-38, Santana, Floridablanca"
 ].join("\n")
 return "https://wa.me/573223041891?text="+encodeURIComponent(message)
}
