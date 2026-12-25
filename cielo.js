// ---------- El cielo en movimiento ----------
const lienzo=$("cielo"),X=lienzo.getContext("2d"),azar=(a,b)=>a+Math.random()*(b-a);
let W=0,A=0,tipo="cloud",cosas=[],salpica=[],nubes=[],viento=0,luz=0,rayo=null,prox=2,antes=0,vuelta=0,copo;
const FONDO={clear:["#1b6fb8","#0a2c52"],partly:["#33689a","#0f2740"],cloud:["#4b5563","#151a22"],fog:["#6b7280","#1d2128"],drizzle:["#33506a","#0b1620"],rain:["#23405a","#060d15"],storm:["#2a2b4a","#05060f"],snow:["#54708f","#101a28"]};
const nubePx=(()=>{const c=document.createElement("canvas");c.width=360;c.height=170;const g=c.getContext("2d");for(const[x,y,r]of[[90,105,60],[150,75,72],[220,80,70],[275,108,56],[185,112,64]]){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,"#ffffffb0");q.addColorStop(.6,"#ffffff50");q.addColorStop(1,"#ffffff00");g.fillStyle=q;g.fillRect(0,0,360,170)}return c})();
function mide(){const k=Math.min(devicePixelRatio||1,2);W=innerWidth;A=innerHeight;lienzo.width=W*k;lienzo.height=A*k;X.setTransform(k,0,0,k,0,0)}
const gota=(y=azar(-A,A))=>{const z=Math.random();return{x:azar(-40,W+160),y,z,v:tipo==="drizzle"?azar(330,460):620+z*620,l:tipo==="drizzle"?9:14+z*24}};
const nieva=(y=azar(-20,A))=>{const z=Math.random()**1.7;return{x:azar(0,W),y,z,r:1.4+z*5.2,v:26+z*62,f:azar(0,7),g:azar(0,6),w:azar(-.8,.8)}};
function cielo(k,d){
  tipo=k;viento=Math.min(1,d.gust/70);const f=W*A/(390*840),m=Math.min(2.2,f);salpica=[];rayo=null;luz=0;
  const n=k==="snow"?(d.snow>8?190:d.snow>2?140:100):k==="storm"?190:k==="rain"?(d.rain>20?230:d.rain>5?170:120):k==="drizzle"?90:0;
  cosas=Array.from({length:n*m|0},()=>k==="snow"?nieva():gota());
  nubes=Array.from({length:{clear:1,partly:4,cloud:8,fog:9,storm:7,rain:6,drizzle:5,snow:5}[k]},(_,i)=>({x:azar(-200,W),y:k==="fog"?azar(0,A*.9):azar(-60,A*(k==="cloud"?.5:.24)),e:azar(.9,2),v:azar(5,16)*(1+viento),a:k==="clear"?.16:k==="storm"?.22:azar(.25,.5)}));
  if(!mueve)cuadro(0);
}
function flor(c){X.save();X.translate(c.x+Math.sin(c.f)*14,c.y);X.globalAlpha=.45+c.z*.5;
  if(c.r<3.4){X.fillStyle="#fff";X.beginPath();X.arc(0,0,c.r,0,7);X.fill()}
  else{X.rotate(c.g);X.strokeStyle="#fff";X.lineWidth=1.2;X.lineCap="round";X.beginPath();const r=c.r*1.35;for(let i=0;i<6;i++){X.rotate(Math.PI/3);X.moveTo(0,0);X.lineTo(0,r);X.moveTo(0,r*.55);X.lineTo(r*.28,r*.85);X.moveTo(0,r*.55);X.lineTo(-r*.28,r*.85)}X.stroke()}X.restore()}
function cuadro(dt){
  vuelta+=dt;const[a,b]=FONDO[tipo],g=X.createLinearGradient(0,0,0,A);g.addColorStop(0,a);g.addColorStop(.55,b);g.addColorStop(1,"#000");X.globalAlpha=1;X.fillStyle=g;X.fillRect(0,0,W,A);
  if(tipo==="clear"||tipo==="partly"){const x=W*.8,y=A*.27,r=Math.min(W,520)*.13;X.save();X.translate(x,y);
    let q=X.createRadialGradient(0,0,r*.6,0,0,r*5.5);q.addColorStop(0,"#ffe3a0b0");q.addColorStop(.35,"#ffd88033");q.addColorStop(1,"#ffd88000");X.fillStyle=q;X.fillRect(-r*6,-r*6,r*12,r*12);
    X.rotate(vuelta*.12);X.fillStyle="#ffe7b01f";for(let i=0;i<12;i++){X.rotate(Math.PI/6);const l=r*(3.4+Math.sin(vuelta*1.3+i*1.7)*.7);X.beginPath();X.moveTo(-r*.16,r*1.15);X.lineTo(r*.16,r*1.15);X.lineTo(r*.5,l);X.lineTo(-r*.5,l);X.fill()}
    X.fillStyle="#ffdf94";X.beginPath();X.arc(0,0,r*(1+Math.sin(vuelta*1.6)*.02),0,7);X.fill();X.restore()}
  for(const n of nubes){n.x+=n.v*dt;if(n.x>W+20)n.x=-360*n.e;X.globalAlpha=n.a;X.drawImage(nubePx,n.x,n.y,360*n.e,170*n.e)}X.globalAlpha=1;
  if(tipo==="snow"){for(const c of cosas){c.y+=c.v*dt;c.x+=viento*c.v*.5*dt;c.f+=dt*(.6+c.z);c.g+=c.w*dt;if(c.y>A+12||c.x>W+20){Object.assign(c,nieva(-14));if(viento>.3&&Math.random()<.4){c.x=-14;c.y=azar(0,A)}}flor(c)}}
  else if(cosas.length){const s=.1+viento*.22;X.lineCap="round";
    for(const cerca of[0,1]){X.strokeStyle=cerca?"#cdeaffb8":"#a5d4f566";X.lineWidth=cerca?2:1.2;X.beginPath();for(const c of cosas){if((c.z>.55)!=cerca)continue;X.moveTo(c.x,c.y);X.lineTo(c.x-c.l*s,c.y+c.l)}X.stroke()}
    for(const c of cosas){c.y+=c.v*dt;c.x-=c.v*s*dt;if(c.y>A-4-c.z*30){if(c.z>.55&&salpica.length<70)salpica.push({x:c.x,y:A-4-c.z*30,t:0});Object.assign(c,gota(azar(-90,-10)))}}
    X.strokeStyle="#d8efff";X.lineWidth=1.3;for(const p of salpica){p.t+=dt*3.2;X.globalAlpha=Math.max(0,.7-p.t*.7);X.beginPath();X.ellipse(p.x,p.y,2+p.t*11,1+p.t*3.4,0,0,7);X.stroke()}salpica=salpica.filter(p=>p.t<1);X.globalAlpha=1}
  if(tipo==="storm"&&dt){prox-=dt;if(prox<0){prox=azar(4,9);luz=1;let x=azar(W*.15,W*.85),y=0;rayo=[[x,y]];while(y<A*.5){x+=azar(-30,30);y+=azar(16,40);rayo.push([x,y])}}
    if(luz>0){luz-=dt*1.9;const l=Math.max(0,luz);X.fillStyle=`rgba(205,214,255,${l*.2})`;X.fillRect(0,0,W,A);X.globalAlpha=l;X.strokeStyle="#fff6d8";X.lineWidth=3;X.shadowColor="#f5d08a";X.shadowBlur=18;X.beginPath();rayo.forEach(([x,y],i)=>i?X.lineTo(x,y):X.moveTo(x,y));X.stroke();X.shadowBlur=0;X.globalAlpha=1}}
}
let pide=0;function anda(t){pide=0;if(!mueve||document.hidden)return;cuadro(Math.min(.05,(t-antes)/1000));antes=t;pide=requestAnimationFrame(anda)}
const arranca=()=>{$("mover").textContent=mueve?"Pausar el cielo":"Animar el cielo";if(mueve&&!pide){antes=performance.now();pide=requestAnimationFrame(anda)}};

// ---------- Toques ----------
$("tabs").onclick=e=>{const b=e.target.closest("button");if(!b)return;tab=+b.dataset.i;try{history.replaceState(null,"","#"+slug(TABS[tab]))}catch{}if(datos){pinta();$("tabs").children[tab].focus({preventScroll:true})}};
$("hoy").onclick=()=>{dia=0;datos&&pinta()};$("man").onclick=()=>{dia=1;datos&&pinta()};
$("unidad").onclick=()=>{F=!F;save("unidad",F?"f":"c");datos&&pinta()};$("otra").onclick=carga;
$("mover").onclick=()=>{mueve=!mueve;save("mueve",mueve);arranca()};
addEventListener("hashchange",()=>{tab=fromHash();datos&&pinta()});
let ancho=innerWidth,espera;addEventListener("resize",()=>{mide();if(!mueve)cuadro(0);if(innerWidth!==ancho){ancho=innerWidth;clearTimeout(espera);espera=setTimeout(()=>datos&&pinta(),150)}});
let ultima=Date.now();document.addEventListener("visibilitychange",()=>{if(document.hidden)return;arranca();if(Date.now()-ultima>9e5){ultima=Date.now();carga()}});
mide();cielo("cloud",{gust:10,snow:0,rain:0});arranca();carga();
