const $=i=>document.getElementById(i),esc=t=>String(t).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const save=(k,v)=>{try{localStorage.setItem("clima-"+k,JSON.stringify(v))}catch{}},read=k=>{try{return JSON.parse(localStorage.getItem("clima-"+k))}catch{return null}};
const slug=t=>t.toLowerCase().replace(" ","-"),fromHash=()=>{const i=TABS.findIndex(t=>"#"+slug(t)===location.hash);return i<0?0:i};
const DIAS=5;
let tab=fromHash(),dia=0,ahora=null,cargado=0,F=(read("unidad")??"f")==="f",datos=null,avisos={},ejemplo=false,mueve=read("mueve")??!matchMedia("(prefers-reduced-motion:reduce)").matches;

// ---------- Píldoras: un color por grupo ----------
document.body.insertAdjacentHTML("beforeend",`<style>
#tabs{--c:#7be8dc;--c2:#43c9bb;--t:#03231f}#dias{--c:#ffdc8f;--c2:#f3b344;--t:#2b1b00}#unidad{--c:#d9c9ff;--c2:#a98bf5;--t:#1d0c45}
#tabs .pill,#dias .pill,#unidad{color:#fff;border-color:color-mix(in srgb,var(--c) 60%,transparent);background:linear-gradient(color-mix(in srgb,var(--c) 34%,transparent),color-mix(in srgb,var(--c2) 14%,transparent)),#0a121fa6;transition:background .3s,color .3s,box-shadow .3s,transform .35s cubic-bezier(.3,1.7,.5,1)}
#tabs .pill[aria-pressed=true],#dias .pill[aria-pressed=true],#unidad i.si{color:var(--t);background:linear-gradient(var(--c),var(--c2));border-color:#fffc;box-shadow:inset 0 1px 0 #ffffffb3,0 6px 20px color-mix(in srgb,var(--c2) 48%,transparent)}
#dias .pill[aria-pressed=true]{transform:translateY(-3px)}#tabs .pill:active,#dias .pill:active,#unidad:active{transform:scale(.94)}
#dias{display:grid;grid-template-columns:repeat(${DIAS},minmax(0,1fr));gap:6px}
#dias .pill{border-radius:22px;padding:9px 2px 8px;display:grid;justify-items:center;gap:3px;font-size:clamp(12.5px,3.5vw,15px);line-height:1.2;white-space:nowrap}
#dias b{font-size:19px}#dias small{font-size:13px;opacity:.85}#dias svg{filter:drop-shadow(0 1px 1px #0007)}#dias [aria-pressed=true] svg{background:#2b1b00d9;border-radius:9px;padding:2px;filter:none}
#barra{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:14px;text-shadow:0 1px 6px #000c}
#unidad{min-height:44px;padding:4px;display:flex;gap:2px;border-radius:99px;margin:0}#unidad i{font-style:normal;display:grid;place-items:center;min-width:46px;min-height:34px;border-radius:99px;transition:background .3s,color .3s}
</style>`);
{const f=$("hoy").parentNode,barra=document.createElement("div");f.id="dias";f.className="";barra.id="barra";barra.innerHTML='<span id="cuando" role="status"></span>';barra.append($("unidad"));f.after(barra);
$("unidad").classList.remove("fin");$("unidad").innerHTML="<i>°F</i><i>°C</i>";
for(let i=2;i<DIAS;i++){const b=document.createElement("button");b.className="pill";b.onclick=()=>{dia=i;datos&&pinta()};f.append(b)}
$("tabs").innerHTML=TABS.map((t,i)=>`<button class="pill" data-i="${i}">${t}</button>`).join("")}

// ---------- Datos ----------
const URL_CLIMA="https://api.open-meteo.com/v1/forecast?latitude="+PLACES.map(p=>p.lat)+"&longitude="+PLACES.map(p=>p.lon)+"&current=temperature_2m,weather_code&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation_probability,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,uv_index_max,precipitation_sum,snowfall_sum,wind_speed_10m_max,wind_gusts_10m_max,sunrise,sunset&forecast_days="+(DIAS+1)+"&timezone=America%2FNew_York";
const lee=todo=>todo.map(({hourly:h,daily:d})=>Array.from({length:DIAS},(_,k)=>{
  const a=h.time.findIndex(t=>t.startsWith(d.time[k])),de=(c,m=0)=>h[c].slice(a+m,a+m+24).map(v=>v??0),hora=t=>+t.slice(11,13)+t.slice(14,16)/60;
  return{fecha:d.time[k],code:d.weather_code[k]??3,hi:d.temperature_2m_max[k],lo:d.temperature_2m_min[k],feelHi:d.apparent_temperature_max[k],feelLo:d.apparent_temperature_min[k],uv:d.uv_index_max[k]??0,rain:d.precipitation_sum[k]??0,snow:d.snowfall_sum[k]??0,wind:d.wind_speed_10m_max[k]??0,gust:d.wind_gusts_10m_max[k]??0,sale:hora(d.sunrise[k]),pone:hora(d.sunset[k]),
    humidity:mean(de("relative_humidity_2m")),temps:de("temperature_2m"),feels:de("apparent_temperature"),codes:de("weather_code"),winds:de("wind_speed_10m"),chances:de("precipitation_probability",1)}}));
// Ejemplo: solo donde la vista previa no deja pedir datos en vivo. Cada ciudad con otro cielo
function muestra(){
  const curva=[-4,-5,-5,-6,-6,-7,-7,-6,-4,-2,0,2,3,4,4,3,2,0,-1,-2,-2,-3,-3,-4],y=new Intl.DateTimeFormat("en-CA",{timeZone:ZONE}),
  hace=(k,code,base,prob,rain,snow)=>{const temps=curva.map((c,i)=>base+c+(i*7%5)/10),feels=temps.map((t,i)=>t-3-(i%4)/2),moja=code>50;
    return{fecha:y.format(Date.now()+k*DAY),code,hi:Math.max(...temps),lo:Math.min(...temps),feelHi:Math.max(...feels),feelLo:Math.min(...feels),uv:code<3?3:1,rain,snow,wind:19,gust:37,sale:7.32,pone:16.57,humidity:moja?78:54,temps,feels,codes:curva.map((_,i)=>moja&&(i<7||i>19)?3:code),winds:curva.map((_,i)=>11+i*5%9),chances:curva.map((_,i)=>Math.round(Math.max(0,prob-Math.abs(13-i)*prob/11)))}};
  return[[[3,3,10,0,0],[73,-1,82,5,4.2],[71,-3,55,2,1.4],[2,1,8,0,0],[0,4,3,0,0]],[[95,9,75,14,0],[63,7,88,11,0],[3,5,20,0,0],[61,6,60,3,0],[1,8,5,0,0]],[[45,5,15,0,0],[0,8,4,0,0],[2,7,10,0,0],[65,6,92,24,0],[75,-2,90,9,9]]].map(c=>c.map(([code,...x],k)=>hace(k,code,...x)));
}
let cerrado=false;addEventListener("securitypolicyviolation",()=>cerrado=true);
const nota=(html)=>{$("nota").hidden=!html;$("nota").innerHTML=html||""};
async function carga(){
  $("otra").textContent="Actualizando…";
  try{
    const r=await fetch(URL_CLIMA);if(!r.ok)throw Error(r.status);
    const j=await r.json();datos=lee(j);ahora=j.map(c=>c.current?{temp:c.current.temperature_2m,code:c.current.weather_code}:null);ejemplo=false;cargado=Date.now();save("dias",{at:cargado,datos});nota("");
    await Promise.all(Object.entries(COUNTIES).map(async([c,z])=>{try{const q=await fetch("https://api.weather.gov/alerts/active?zone="+z);if(!q.ok)throw 0;
      avisos[c]=(await q.json()).features.map(f=>f.properties).filter(p=>p.status==="Actual"&&p.messageType!=="Cancel").map(p=>({n:EVENTS[p.event]??p.event,h:Date.parse(p.ends??p.expires)||0})).filter((a,i,t)=>t.findIndex(b=>b.n===a.n)===i)}catch{avisos[c]=null}}));
  }catch{
    await new Promise(r=>setTimeout(r,50));
    ahora=null;const v=read("dias"),hoy=new Intl.DateTimeFormat("en-CA",{timeZone:ZONE}).format(Date.now());
    if(cerrado){datos=muestra();ejemplo=true;nota("<b>Vista previa con datos de ejemplo.</b> Aquí no se permite pedir el clima en vivo. Publicada en tu propia dirección, la página carga el pronóstico real.")}
    else if(v?.datos?.[0]?.[0]?.fecha===hoy){datos=v.datos;cargado=v.at;nota("Sin conexión. Este es el pronóstico guardado a las "+new Date(v.at).toLocaleTimeString("es",{hour:"numeric",minute:"2-digit"})+".")}
    else if(!datos){$("todo").innerHTML='<p class="card">No se pudo cargar el pronóstico. Revisa la conexión y toca Actualizar.</p>'}
    else nota("No se pudo actualizar. Los datos son de la última carga.");
  }
  $("otra").textContent="Actualizar";if(datos)pinta();
}

// ---------- Palabras y dibujos ----------
const num=c=>String(Math.round(F?c*1.8+32:c)||0).replace("-","−"),deg=c=>num(c)+"°",vel=v=>F?Math.round(v/1.609)+" mph":Math.round(v)+" km/h",hr=h=>(h%12||12)+(h%24<12?" am":" pm");
const cuanto=d=>d.snow>=.1?(F?(d.snow/2.54).toFixed(1)+" in":d.snow.toFixed(1)+" cm"):F?(d.rain/25.4).toFixed(2)+" in":d.rain.toFixed(1)+" mm";
const forma=([k,...v])=>k==="c"?`<circle cx="${v[0]}" cy="${v[1]}" r="${v[2]}" fill="${v[3]}"/>`:k==="p"?`<path d="${v[0]}" fill="${v[1]}"/>`:`<path d="${v[0]}" fill="none" stroke="${v[1]}" stroke-width="${v[2]}" stroke-linecap="round"/>`;
const mascota=c=>`<svg viewBox="0 0 100 100" role="img" aria-label="${MASCOTS[mascotOf(c)]}">${ART[mascotOf(c)].map(forma).join("")}</svg>`;
const prenda=w=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${CLOTHES[w.art]}" fill="${w.art==="tee"?INK:GOLD}"/>${w.art==="tee"?"":`<path d="${w.art==="coat"?"M12 6V22":"M12 7V18"}" stroke="#6B5426" stroke-width="1.4"/>`}${w.art==="coat"?'<path d="M8.6 4.4Q12 9 15.4 4.4" fill="none" stroke="#C9574B" stroke-width="2.6"/>':""}</svg>`;
const icono=(c,noche,s=24)=>{const k=kindOf(c),sol=noche?INK:GOLD;
  if(k==="clear")return`<svg width="${s}" height="${s}" viewBox="0 0 20 20" role="img" aria-label="${wordOf(c)}">${noche?`<path d="M13 3A7.4 7.4 0 1 0 17 13A6.4 6.4 0 0 1 13 3Z" fill="${INK}"/>`:`<circle cx="10" cy="10" r="4" fill="${GOLD}"/><path d="M10 1.8V3.6M10 16.4V18.2M1.8 10H3.6M16.4 10H18.2M4.2 4.2L5.5 5.5M14.5 14.5L15.8 15.8M4.2 15.8L5.5 14.5M14.5 5.5L15.8 4.2" stroke="${GOLD}" stroke-width="1.6" stroke-linecap="round"/>`}</svg>`;
  return`<svg width="${s}" height="${s}" viewBox="0 0 20 20" role="img" aria-label="${wordOf(c)}">${k==="partly"?`<circle cx="13.4" cy="7.4" r="4.4" fill="${sol}"/>`:""}<path d="${SKY[k==="partly"?"low":k==="cloud"?"mid":"high"]}" fill="${SOFT}"/>${SKY[k]?`<path d="${SKY[k]}" ${k==="storm"?`fill="${GOLD}"`:`fill="none" stroke="${k==="snow"?"#fff":AQUA}" stroke-width="1.6" stroke-linecap="round"`}/>`:""}</svg>`};
const palabra=c=>({61:"Lloviendo ligero",80:"Lloviendo ligero",63:"Lloviendo",81:"Lloviendo",65:"Lloviendo fuerte",82:"Lloviendo fuerte",71:"Nevando ligero",85:"Nevando ligero",73:"Nevando",77:"Nevando",75:"Nevando bastante",86:"Nevando bastante"})[c]??wordOf(c);
const card=(t,x,h)=>`<section class="card">${t?`<div class="top"><h2>${t}</h2><span>${x||""}</span></div>`:""}${h}</section>`,par=(a,b)=>`<div class="par"><span class="soft">${a}</span><b>${b}</b></div>`;

// ---------- Página ----------
const delDia=k=>{const ds=datos.map(c=>c[k]);return tab===LAST?{...blend(ds.map(({fecha,...r})=>r)),fecha:ds[0].fecha}:ds[tab]};
function pinta(){
  const suma=tab===LAST,ds=datos.map(c=>c[dia]),d=delDia(dia),nieve=d.snow>=.1||isWhite(d.code),que=nieve?"Nieve":"Lluvia",prob=Math.round(Math.max(...d.chances));
  [...$("tabs").children].forEach((b,i)=>b.setAttribute("aria-pressed",i===tab));
  [...$("dias").children].forEach((b,k)=>{const x=delDia(k),f=new Date(x.fecha+"T12:00");b.setAttribute("aria-pressed",k===dia);
    b.innerHTML=`<span>${k<2?["Hoy","Mañana"][k]:f.toLocaleDateString("es",{weekday:"short"}).replace(".","").replace(/^./,c=>c.toUpperCase())+" "+f.getDate()}</span>${icono(x.code,false,26)}<b>${deg(x.hi)}</b><small>${deg(x.lo)}</small>`});
  [...$("unidad").children].forEach((e,i)=>e.className=!i===F?"si":"");$("unidad").setAttribute("aria-label",F?"Cambiar a Celsius":"Cambiar a Fahrenheit");
  $("cuando").textContent=ejemplo?"Datos de ejemplo":cargado?"Actualizado a las "+new Date(cargado).toLocaleTimeString("es",{hour:"numeric",minute:"2-digit"}):"";
  const fecha=new Date(d.fecha+"T12:00").toLocaleDateString("es",{weekday:"long",day:"numeric",month:"long"}),ny=+new Intl.DateTimeFormat("en-US",{timeZone:ZONE,hour:"numeric",hourCycle:"h23"}).format(Date.now()),noche=h=>h<d.sale||h>=d.pone;
  const conds=suma?Object.keys(COUNTIES):[PLACES[tab].county],av=conds.flatMap(c=>(avisos[c]||[]).filter(a=>!a.h||a.h>Math.max(Date.now(),+new Date(d.fecha+"T05:00Z"))).map(a=>({...a,c})));
  const hasta=h=>h?"Hasta el "+new Date(h).toLocaleString("es",{timeZone:ZONE,weekday:"long",hour:"numeric",minute:"2-digit"}):"Vigente";
  // Hoy manda la temperatura de este momento; en los demás días, la máxima
  const ya=!dia&&ahora?.every(Boolean)?suma?{temp:mean(ahora.map(a=>a.temp)),code:middle(ahora.map(a=>a.code))}:ahora[tab]:null,code=ya?ya.code:d.code;
  let H=`<header class="hero"><div class="ti"><p>${["Hoy, ","Mañana, "][dia]??""}${dia<2?fecha:fecha.replace(/^./,c=>c.toUpperCase())}</p><h1>${suma?"Promedio de las tres":TABS[tab]}</h1></div><div><div class="g">${deg(ya?ya.temp:d.hi)}</div><p class="c">${ya?palabra(code):wordOf(code)}</p><p>${ya?`Máx. ${deg(Math.max(d.hi,ya.temp))} · Mín. ${deg(Math.min(d.lo,ya.temp))}`:"Mínima "+deg(d.lo)}<br>${que} ${prob}%</p></div>${mascota(code)}</header>`;
  H+=av.map(a=>`<section class="card alerta"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="${GOLD}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex:none" aria-hidden="true"><path d="M12 4L21 20H3ZM12 10V14M12 17V17.1"/></svg><p><b>${esc(a.n)}</b><br>${hasta(a.h)} · condado de ${a.c}</p></section>`).join("");
  H+=card("Hora por hora",d.rain||d.snow?cuanto(d)+" en total":"Día seco",`<div class="horas" tabindex="0" role="group" aria-label="Hora por hora">${d.temps.map((t,h)=>`<div class="${!dia&&h===ny?"ya":""}"><span>${!dia&&h===ny?"Ahora":hr(h)}</span>${icono(d.codes[h],noche(h),28)}<b>${deg(t)}</b><i>${Math.round(d.chances[h])}%</i></div>`).join("")}</div>`);
  if(suma){
    const lo=Math.min(...ds.map(c=>c.lo)),hi=Math.max(...ds.map(c=>c.hi)),pos=v=>(v-lo)/(hi-lo||1)*100,ord=[0,1,2].sort((a,b)=>ds[b].hi-ds[a].hi),dif=Math.round((ds[ord[0]].hi-ds[ord[2]].hi)*(F?1.8:1));
    H+=card("Las tres ciudades","mínima a máxima",ds.map((c,i)=>`<div class="cmp"><div class="par"><b>${icono(c.code,false,22)} ${PLACES[i].name}</b><span>${deg(c.lo)} a <b style="color:var(--gold)">${deg(c.hi)}</b></span></div><div class="med" style="margin-bottom:6px"><i style="left:${pos(c.lo)}%;right:${100-pos(c.hi)}%"></i></div><span class="soft" style="font-size:14px">${wordOf(c.code)}, ${Math.round(Math.max(...c.chances))}% · viento ${vel(c.wind)}</span></div>`).join("")+`<p style="padding-top:8px">${dif<1?"Las tres están casi iguales.":`Más cálida: ${PLACES[ord[0]].name}, ${dif}° más que ${PLACES[ord[2]].name}.`}</p>`);
    const hielo=d.codes.some(c=>[56,57,66,67].includes(c))||d.snow>=1,frio=momentsOf(d).reduce((a,b)=>a.feel<b.feel?a:b);
    H+=card("Recomendación","",par("Ropa",frio.words)+par(que,prob>=40?(nieve?"Lleva botas impermeables":"Lleva paraguas"):"No hace falta paraguas")+par("Traslado",hielo?"Sal con tiempo: calles con nieve o hielo":prob>=50?"Pavimento mojado: suma unos minutos":d.gust>=60?"Cuidado con las ráfagas en puentes":"Sin problemas por el clima"));
  }
  H+=`<div class="dos">${[["Sensación",deg(d.feelHi),"mínima "+deg(d.feelLo)],["Viento",vel(d.wind),"ráfagas "+vel(d.gust)],["Humedad",Math.round(d.humidity)+"%","promedio del día"],["Índice UV",Math.round(d.uv),uvWord(d.uv)]].map(([a,b,c])=>`<section class="card"><span>${a}</span><b>${b}</b><span>${c}</span></section>`).join("")}</div>`;
  const pico=d.temps.indexOf(Math.max(...d.temps)),mas=d.chances.indexOf(Math.max(...d.chances));
  H+=card("Temperatura",`<output id="lee">Pico a las ${hr(pico)}</output>`,`<svg class="gr" id="gt" role="img" aria-label="Temperatura por hora, de ${deg(d.lo)} a ${deg(d.hi)}"></svg>`);
  H+=card(que+" por hora",prob?`Más probable: ${hr(mas)}`:"",prob?`<svg class="gr" id="gl" role="img" aria-label="Probabilidad por hora, máxima ${prob}%"></svg>`:"<p>Sin lluvia ni nieve en todo el día.</p>");
  const lugar=c=>Math.max(0,Math.min(100,(c+20)/.6));
  H+=card("Medidor térmico",deg(-20)+" a "+deg(40),`<div class="med"><i style="left:${lugar(d.lo)}%;right:${100-lugar(d.hi)}%"></i></div>`+par("Mínima",`${deg(d.lo)}, se siente ${deg(d.feelLo)}`)+par("Máxima",`${deg(d.hi)}, se siente ${deg(d.feelHi)}`));
  const partes=SKIES.map(([n,c,es])=>({n,c,k:d.codes.filter(es).length})).filter(p=>p.k).sort((a,b)=>b.k-a.k);let de=0;
  H+=card("Cielo","24 horas",`<div class="cie"><svg viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(-90 50 50)" fill="none" stroke-width="15">${partes.map(p=>{const l=p.k/24*245,s=`<circle cx="50" cy="50" r="39" stroke="${p.c}" stroke-dasharray="${partes.length>1?l-2:l} 245.1" stroke-dashoffset="${-de}"/>`;de+=l;return s}).join("")}</g></svg><div>${partes.map(p=>`<div class="par"><span><i style="background:${p.c}"></i>${p.n}</span><b>${p.k} h</b></div>`).join("")}</div></div>`);
  H+=card("Qué ponerse","por sensación térmica",momentsOf(d).map(m=>`<div class="ropa">${prenda(m)}<div><b>${m.name} · ${deg(m.feel)}</b><br><span class="soft">${m.words}${m.extra?" + "+m.extra:""}</span></div></div>`).join(""));
  H+=card("Las 24 horas","",`<table><thead><tr><th>Hora<th>Temp.<th>Sensación<th>${que}<th>Viento</thead><tbody>${d.temps.map((t,h)=>`<tr><td>${hr(h)}<td>${icono(d.codes[h],noche(h),20)} <b>${deg(t)}</b><td>${deg(d.feels[h])}<td style="color:var(--aqua)">${Math.round(d.chances[h])}%<td>${vel(d.winds[h])}`).join("")}</tbody></table>`);
  const sitio=PLACES[suma?1:tab];
  H+=card("Fuentes","",(av.length?"":`<p>${ejemplo?"Los avisos oficiales aparecen con los datos en vivo.":conds.every(c=>avisos[c])?"Sin avisos para este día del Servicio Meteorológico Nacional.":"No se pudieron consultar los avisos oficiales."}</p>`)+`<a href="https://open-meteo.com/" target="_blank" rel="noopener">Pronóstico: Open-Meteo</a><a href="https://forecast.weather.gov/MapClick.php?lat=${sitio.lat}&lon=${sitio.lon}" target="_blank" rel="noopener">Avisos: weather.gov</a>`);
  $("todo").innerHTML=H;graficas(d);{const y=document.querySelector(".horas .ya");if(y)y.parentNode.scrollLeft=y.offsetLeft-y.parentNode.offsetLeft-12}
  cielo(kindOf(code),d);
}
function graficas(d){
  const g=$("gt"),W=g.clientWidth,A=170,x=h=>16+h*(W-32)/23,min=Math.min(...d.temps),max=Math.max(...d.temps),y=t=>34+(max-t)/(max-min||1)*88,p=d.temps.map((t,h)=>[x(h),y(t)]);
  let c=`M${p[0]}`;for(let i=1;i<p.length;i++){const m=(p[i-1][0]+p[i][0])/2;c+=`C${m} ${p[i-1][1]} ${m} ${p[i][1]} ${p[i]}`}
  const eje=[0,6,12,18,23].map((h,i)=>`<text x="${x(h)}" y="${A-6}" text-anchor="${i?i<4?"middle":"end":"start"}">${hr(h)}</text>`).join("");
  g.innerHTML=`<defs><linearGradient id="q" x2="0" y2="1"><stop stop-color="${GOLD}" stop-opacity=".45"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></linearGradient></defs><path d="${c}L${x(23)} 142L${x(0)} 142Z" fill="url(#q)"/><path d="${c}" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/><line id="raya" y1="24" y2="142" stroke="#fff6"/><circle id="punto" r="6" fill="#fff"/><text id="val" y="18" text-anchor="middle" style="fill:#fff;font-weight:700;font-size:15px"></text>${eje}`;
  const marca=h=>{$("raya").setAttribute("x1",x(h));$("raya").setAttribute("x2",x(h));$("punto").setAttribute("cx",x(h));$("punto").setAttribute("cy",y(d.temps[h]));$("val").setAttribute("x",Math.max(20,Math.min(W-20,x(h))));$("val").textContent=deg(d.temps[h])};
  marca(d.temps.indexOf(max));const toca=e=>{const h=Math.max(0,Math.min(23,Math.round((e.clientX-g.getBoundingClientRect().left-16)/(W-32)*23)));marca(h);$("lee").textContent=hr(h)+", se siente "+deg(d.feels[h])};g.onpointerdown=toca;g.onpointermove=toca;
  const l=$("gl");if(l){const b=(W-32)/24;l.innerHTML=d.chances.map((v,h)=>{const k=Math.max(3,v*1.12);return`<rect x="${16+h*b+b*.14}" y="${142-k}" width="${b*.72}" height="${k}" rx="${Math.min(4,k/2)}" fill="${AQUA}" opacity="${v?1:.3}"/>`}).join("")+(()=>{const h=d.chances.indexOf(Math.max(...d.chances));return`<text x="${Math.max(22,Math.min(W-22,16+(h+.5)*b))}" y="${Math.max(14,134-d.chances[h]*1.12)}" text-anchor="middle" style="fill:#fff;font-weight:700;font-size:15px">${Math.round(d.chances[h])}%</text>`})()+eje}
}

