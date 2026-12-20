import hero from "./hero.jpg";
"use client"
import {prices,extras,money,total} from "./prices"
import {useEffect,useState as S} from "react"
const iso=(d:Date)=>d.toISOString().slice(0,10)
import {hour,slots,closeAt,duration,durationText} from "./hours"
export default function Page(){
const [now,N]=S(0),[day,D]=S(""),[month,M]=S(0),[svc,V]=S(""),[h,H]=S(0),[data,A]=S<any>({menu:{},busy:[],list:[]}),[key,K]=S(""),[wait,W]=S(false),[ok,O]=S("")
const [wa,setWa]=S("")
const [items,I]=S<string[]>([])
const [query,Q]=S(''),[create,C]=S(false),[show,P]=S(false)
const [studio,T]=S(false),[filter,F]=S("")
useEffect(()=>{T(location.hash==="#estudio")},[])
useEffect(()=>{if(!key)return
const refresh=()=>{if(!document.hidden)fetch("/api",{method:"POST",body:JSON.stringify({key})}).then(r=>r.json()).then(x=>{if(x.list){A(x);N(Date.now())}}).catch(()=>{})}
const timer=setInterval(refresh,30000)
return ()=>clearInterval(timer)},[key])
async function api(body:any={},password=key){
W(true)
try{const x=await (await fetch("/api",{method:"POST",body:JSON.stringify({...body,key:password})})).json()
if(x.error){alert(x.error);return}
if(x.link)return x.link
A(x);K(password);N(Date.now());if(!x.menu[svc])V(Object.keys(x.menu)[0]);return true
}catch{alert("No se pudo consultar la agenda. Comprueba tu conexión.")}finally{W(false)}
}
useEffect(()=>{let d=new Date(Date.now()-18000000+((Date.now()-18000000)%86400000/3600000>=closeAt(iso(new Date(Date.now()-18000000)))-2?86400000:0));D(iso(d));M(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1));api()},[])
if(!month)return <p>Cargando agenda…</p>
const m=new Date(month),date=(i:number)=>new Date(Date.UTC(m.getUTCFullYear(),m.getUTCMonth(),i)),n=svc==="Bloqueo"?0.5:duration(Number(data.menu[svc]||1),items)
const times=(d:string)=>slots(d,n,data.busy,now)
const available=times(day),label=(d:Date,opts:any)=>d.toLocaleDateString("es-CO",{...opts,timeZone:"UTC"})
const today=iso(new Date(now-18000000)),tomorrow=iso(new Date(now-18000000+86400000)),chosen=filter||today
const appointments=data.list.filter((x:any)=>chosen==="all"||x.day===chosen)
const booked=appointments.filter((x:any)=>x.svc!=="Bloqueo")
const free=slots(chosen,0.5,data.busy,now)
const visible=appointments.filter((x:any)=>[x.name,x.phone,x.svc].join(" ").toLowerCase().includes(query.trim().toLowerCase()))
if(studio&&!key)return <div className="login"><aside><small>ACCESO PRIVADO</small><br/><strong>Lili<i>Nails</i></strong><h2>Mi estudio</h2><p>Inicia sesión para gestionar tus citas y horarios.</p><form onSubmit={e=>{e.preventDefault();api({},String(new FormData(e.currentTarget).get("pass")))}}><label>Clave de acceso<input autoComplete="current-password" required name="pass" type={show?"text":"password"} placeholder="Clave del estudio"/></label><button className="flat" type="button" onClick={()=>P(!show)}>{show?"Ocultar":"Mostrar"} clave</button><button className="cta" disabled={wait}>Ver mi agenda</button></form><p><a className="map" href="/">← Volver a reservas</a></p></aside></div>
if(key&&!create)return <div className="desk"><header><strong>Lili<i>Nails</i><sup>✧</sup></strong><button className="flat" onClick={()=>location.replace("/")}>Cerrar sesión ↗</button></header>
<main><div className="bar"><div><small>PANEL DEL ESTUDIO</small><h2>Mi agenda</h2></div><button className="book" onClick={()=>{C(true);H(0);I([]);let d=chosen==="all"?today:chosen;D(d);M(Date.parse(d.slice(0,7)+"-01"));window.scrollTo(0,0)}}>＋ Nueva cita</button></div>
<div className="tools">{[["Hoy",today],["Mañana",tomorrow],["Todas","all"]].map(([k,v])=><button key={k} aria-pressed={chosen===v} onClick={()=>{F(v===today?"":v);Q("")}}>{k}</button>)}<input aria-label="Consultar fecha" type="date" min={today} value={chosen==="all"?"":chosen} onChange={e=>{F(e.target.value);Q("")}}/></div>
<div className="stats">{[["Citas",booked.length],["Horas reservadas",durationText(booked.reduce((a:number,x:any)=>a+x.n,0))],["Valor estimado",money(booked.reduce((a:number,x:any)=>a+(x.amount||0),0))]].map(([k,v])=><aside key={k}>{k}<strong>{v}</strong></aside>)}</div>
<div className="panels"><aside><small>RESERVAS</small><h3>{chosen==="all"?"Desde hoy":label(new Date(chosen),{dateStyle:"full"})}</h3>
<input type="search" placeholder="Buscar por nombre, celular o servicio" value={query} onChange={e=>Q(e.target.value)}/>
{!visible.length&&<div className="empty">✧<h3>{query?"Sin coincidencias":"No hay citas ni bloqueos"}</h3><p>{query?"Prueba con otro nombre o número.":"Las nuevas reservas aparecerán aquí."}</p></div>}
{visible.map((x:any)=><div className="row" key={x.id}><div className="stamp">{chosen==="all"&&<div>{x.day}</div>}{hour(x.h)}<p>hasta {hour(x.h+x.n)}</p></div><div><b>{x.name}</b>{x.svc!=="Bloqueo"&&<><div>{[x.svc,...(x.items||[])].join(" + ")}</div><p>{x.phone} · {x.amount?money(x.amount):"Sin precio registrado"}</p><a className="map" href={"https://wa.me/57"+x.phone} target="_blank" rel="noopener">WhatsApp ↗</a></>} <button className="flat" disabled={wait} onClick={()=>confirm("¿Liberar el turno de "+x.name+" del "+x.day+" a las "+hour(x.h)+"?")&&api({remove:x.id})}>Liberar turno</button></div></div>)}</aside>
<div><aside><small>DISPONIBILIDAD</small><h3>Bloques libres de 30 min</h3>{chosen==="all"?<p>Selecciona una fecha para ver las horas libres.</p>:<>{!free.length&&<p>No quedan horas disponibles.</p>}{free.map(t=><div className="bar" key={t}>{hour(t)}<button className="flat" disabled={wait} onClick={()=>confirm("¿Bloquear "+hour(t)+" del "+chosen+"?")&&api({day:chosen,h:t,svc:"Bloqueo",name:"Bloqueo",phone:"3000000000"})}>Bloquear</button></div>)}</>}
<p>Hora de Colombia · Actualizado a las {new Date(now).toLocaleTimeString("es-CO",{timeZone:"America/Bogota"})}</p><button onClick={()=>api()} disabled={wait}>Actualizar</button></aside>
<aside><details><summary>Duración de servicios</summary><form onSubmit={async e=>{e.preventDefault();let config=Object.fromEntries(Array.from(new FormData(e.currentTarget),([k,v])=>[k,Number(v)]));if(await api({config}))alert("Duraciones guardadas")}}>{Object.keys(data.menu).map(k=><label key={k}>{k}<select name={k} defaultValue={data.menu[k]}>{[1,2,3,4,5,6].map(i=><option key={i} value={i}>{i} h</option>)}</select></label>)}<button className="cta" disabled={wait}>Guardar cambios</button></form></details></aside></div></div></main></div>
return <><header><strong>Lili<i>Nails</i><sup>✧</sup></strong>{!key&&<div className="links"><a href="#agenda">Servicios</a><a href="#ubicacion">Ubicación</a></div>}{key?<button onClick={()=>C(false)}>← Mi agenda</button>:<a href="#agenda" className="book"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10H21M8 2V8M16 2V8"/></svg> Reservar cita</a>}</header>
{!key&&<section><article><small>ESTUDIO DE UÑAS　 /　 FLORIDABLANCA</small><h1>Tu estilo,<br/><i>en tus manos.</i></h1><div>Uñas en gel, press-on y semipermanente en el<br className="wide"/> barrio Santana. Abierto todos los días.</div><a href="#agenda">Elegir mi cita　→</a></article><img alt="Imagen ilustrativa de manicure francés en rosa claro" src={hero}/></section>}
<main id="agenda"><div className="title"><small>AGENDA EN LÍNEA</small><h2>{ok?"Tu reserva":"Reserva tu cita"}</h2></div>
{ok?<aside><h2>✓ Cita confirmada</h2>{ok}<p>Tu cita ya está guardada. Pulsa «Enviar» en WhatsApp para compartir los detalles con LiliNails.</p><a className="book" href={wa} target="_blank" rel="noopener noreferrer">Abrir WhatsApp ↗</a><p>Calle 16A #3A-38, Santana, Floridablanca · Guarda esta pantalla.</p><p><a className="map" href="https://www.google.com/maps/@7.0777128,-73.0969897,947a,75y,42.19h,88.09t/data=!3m7!1e1!3m5!1sRIlp4_aLHs0XfoW02fhloA!2e0!6shttps:%2F%2Fstreetviewpixels-pa.clients6.google.com%2Fv1%2Fthumbnail%3Fcb_client%3Dmaps_sv.tactile%26w%3D900%26h%3D600%26pitch%3D1.9132418525318542%26panoid%3DRIlp4_aLHs0XfoW02fhloA%26yaw%3D42.18652074190186!7i16384!8i8192?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D" target="_blank" rel="noopener">Cómo llegar ↗</a></p><button onClick={()=>{O("");setWa("");api()}}>Otra reserva</button></aside>:<>
<div className="choices"><h3>1. Elige tu servicio</h3><div>{[...Object.keys(data.menu),...(key?["Bloqueo"]:[])].map(k=><button key={k} aria-pressed={svc===k} onClick={()=>{V(k);H(0);if(k==="Bloqueo")I([])}}>{k} <span>{data.menu[k]||0.5} h</span>{prices[k]&&<b>{money(prices[k])}</b>}</button>)}</div></div>{svc!=="Bloqueo"&&<div className="addons"><h3>Adicionales opcionales</h3>{Object.entries(extras).map(([k,v])=><label key={k}><input type="checkbox" checked={items.includes(k)} onChange={e=>I(e.target.checked?[...items.filter(i=>!k.startsWith("Retiro")||!i.startsWith("Retiro")),k]:items.filter(i=>i!==k))}/><span>{k}{k.startsWith("Retiro")&&" (+30 min)"}</span> <b>+{money(v)}</b></label>)}{prices[svc]&&<div className="sum"><span>Total estimado<br/>{durationText(n)}</span> <strong>{money(total(svc,items))} COP</strong></div>}</div>}<h3>2. Selecciona fecha y hora</h3>
<div className="cols"><article><nav><button aria-label="Anterior" disabled={date(0).getTime()<now-104400000} onClick={()=>{M(date(0).setUTCDate(1));H(0);D("")}}>‹</button>{label(m,{month:"long",year:"numeric"})}<button aria-label="Siguiente" onClick={()=>{M(date(32).setUTCDate(1));H(0);D("")}}>›</button></nav>
<div className="grid">{["Lu","Ma","Mi","Ju","Vi","Sá","Do"].map(x=><b key={x}>{x}</b>)}{Array.from({length:(m.getUTCDay()+6)%7},(_,i)=><span key={i}/>)}{Array.from({length:new Date(Date.UTC(m.getUTCFullYear(),m.getUTCMonth()+1,0)).getUTCDate()},(_,i)=>{let d=iso(date(i+1));return <button key={d} disabled={!svc||!times(d).length} aria-pressed={day===d} onClick={()=>{D(d);H(0);api()}}>{i+1}</button>})}</div></article>
<article><nav className="date">{day?label(new Date(day),{weekday:"long",day:"numeric",month:"long"}):"Elige una fecha"}</nav><p>Horarios disponibles · Hora de Colombia<br/>{day&&("Atención de 9:00 a. m. a "+hour(closeAt(day)))}</p>
<div className="times">{available.map(t=><button key={t} aria-pressed={t===h} onClick={()=>H(t)}>{hour(t)}</button>)}</div>
{day&&!available.length&&<p>Prueba con otra fecha.</p>}
{available.includes(h)&&<form onSubmit={async e=>{e.preventDefault();if(wait)return
const f=new FormData(e.currentTarget)
const popup=key?null:window.open("about:blank","_blank")
if(popup){popup.opener=null;popup.document.title="LiliNails";popup.document.body.textContent="Guardando tu cita en LiliNails…"}
const result=await api({day,h,svc,items,name:f.get("name")||"Bloqueo",phone:f.get("phone")||"3000000000"})
if(result){O([svc,...items,...(prices[svc]?[money(total(svc,items))+" COP"]:[])].join(" · ")+" · "+label(new Date(day),{dateStyle:"full"})+" · "+hour(h)+" a "+hour(h+n));if(key){F(day);C(false);O("");Q("");window.scrollTo(0,0)}I([]);H(0)
if(!key){
setWa(result)
requestAnimationFrame(()=>document.getElementById("agenda")?.scrollIntoView())
if(popup&&!popup.closed){try{popup.location.replace(result)}catch{popup.close()}}
else if(!popup)location.assign(result)
}
}else{popup?.close();api()}}}>
{svc!=="Bloqueo"&&<><h3>3. Tus datos</h3><div className="summary">{[svc,...items].join(" + ")} {prices[svc]&&money(total(svc,items))} · {durationText(n)}<br/>{label(new Date(day),{dateStyle:"full"})}<br/>{hour(h)} – {hour(h+n)}</div><input aria-label="Nombre y apellido" autoComplete="name" name="name" required maxLength={70} placeholder="Nombre y apellido"/><input aria-label="Número de celular" autoComplete="tel-national" name="phone" type="tel" required pattern="3[0-9]{9}" placeholder="Celular · 10 dígitos"/><p>Usaremos tus datos para gestionar la cita. {!key&&"Al confirmar se abrirá WhatsApp con tu reserva. Solo tendrás que pulsar Enviar."}</p></>}
<button className="cta" disabled={wait}>Confirmar {hour(h)} – {hour(h+n)}</button></form>}</article></div></>}
<footer id="ubicacion"><div><strong>Lili<i>Nails</i></strong><p>Calle 16A #3A-38, Santana<br/>Floridablanca, Santander<br/>Lunes a viernes de 9:00 a. m. a 7:00 p. m.<br/>Sábados y domingos de 9:00 a. m. a 4:00 p. m.</p><a className="map" href="https://www.google.com/maps/@7.0777128,-73.0969897,947a,75y,42.19h,88.09t/data=!3m7!1e1!3m5!1sRIlp4_aLHs0XfoW02fhloA!2e0!6shttps:%2F%2Fstreetviewpixels-pa.clients6.google.com%2Fv1%2Fthumbnail%3Fcb_client%3Dmaps_sv.tactile%26w%3D900%26h%3D600%26pitch%3D1.9132418525318542%26panoid%3DRIlp4_aLHs0XfoW02fhloA%26yaw%3D42.18652074190186!7i16384!8i8192?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D" target="_blank" rel="noopener">Abrir en Google Maps ↗</a><p><a className="map" href="https://wa.me/573223041891">WhatsApp · 322 304 1891</a>　<a className="map" href="https://www.instagram.com/lilinails__studio?fqnt=Ym15ODI3MGVrd3Y%3D&utm_source=qr">@lilinails__studio</a></p></div>{!key&&<button onClick={()=>{location.hash="estudio";T(true);window.scrollTo(0,0)}}>Acceso del estudio</button>}</footer></main></>}
