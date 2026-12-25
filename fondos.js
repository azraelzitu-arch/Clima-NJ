// Fondos animados del dato del día: cada tema elige el suyo con "fondo"
const Fondos=(()=>{const cv=document.getElementById("fondo"),X=cv.getContext("2d"),az=(a,b)=>a+Math.random()*(b-a),T2=Math.PI*2,quieto=matchMedia("(prefers-reduced-motion:reduce)").matches;
let W=0,H=0,C=[],P=[],que="",t=0,antes=0,extra={};
const con=(c,a)=>c+Math.round(a*255).toString(16).padStart(2,"0"),lista=(n,f)=>P=Array.from({length:n},(_,i)=>f(i)),cir=(x,y,r)=>{X.beginPath();X.arc(x,y,r,0,T2)};
const luz=(x,y,r,c,a)=>{const g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,con(c,a));g.addColorStop(1,con(c,0));X.fillStyle=g;X.fillRect(x-r,y-r,r*2,r*2)};
const E={
// Economía: monedas que caen girando sobre líneas de billete
dinero:{pon(){lista(20,()=>({x:az(0,W),y:az(-H,H),r:az(8,24),v:az(22,60),g:az(0,6),w:az(.8,2.4)}))},ve(d){X.lineWidth=1;X.strokeStyle=con(C[2],.13);for(let i=-1;i<H/46+1;i++)for(const s of[1,-1]){X.beginPath();for(let x=0;x<=W+20;x+=20)X.lineTo(x,i*46+s*30*Math.sin(x/78+t*.25+i*.5));X.stroke()}
  for(const p of P){p.y+=p.v*d;p.g+=p.w*d;if(p.y>H+30){p.y=-30;p.x=az(0,W)}const e=Math.abs(Math.cos(p.g))*.9+.1;X.save();X.translate(p.x,p.y);X.scale(e,1);X.globalAlpha=.5;X.fillStyle=C[3];cir(0,0,p.r);X.fill();X.strokeStyle=C[2];X.lineWidth=2;cir(0,0,p.r*.76);X.stroke();X.restore()}}},
// Astronomía: estrellas que parpadean, nebulosa, una luna y alguna estrella fugaz
cosmos:{pon(){lista(150,()=>({x:az(0,W),y:az(0,H),r:az(.4,1.8),f:az(0,6),w:az(.6,2.2)}));extra={e:3,x:0,y:0,v:-1}},ve(d){luz(W*.2+Math.sin(t*.1)*30,H*.72,H*.5,C[1],.6);luz(W*.95,H*.42+Math.cos(t*.12)*30,H*.42,C[3],.22);X.fillStyle="#fff";for(const p of P){X.globalAlpha=.35+.6*Math.abs(Math.sin(t*p.w+p.f));cir((p.x+t*2*p.r)%W,p.y,p.r);X.fill()}X.globalAlpha=1;
  const x=W*.1,y=H*.84+Math.sin(t*.3)*6,r=Math.min(W,560)*.13;luz(x,y,r*3.4,C[2],.35);X.fillStyle="#d5d9e4";cir(x,y,r);X.fill();X.fillStyle="#a9b0c2";for(const[a,b,c]of[[-.35,-.25,.22],[.2,-.45,.13],[.15,.25,.27],[-.4,.35,.12],[.52,-.05,.1]]){cir(x+a*r,y+b*r,c*r);X.fill()}
  extra.e-=d;if(extra.e<0){extra={e:az(4,8),x:az(W*.1,W*.7),y:az(0,H*.4),v:0}}if(extra.v>=0&&extra.v<1){extra.v+=d*1.4;const q=extra.x+extra.v*230,s=extra.y+extra.v*110;X.strokeStyle=con("#ffffff",Math.max(0,1-extra.v));X.lineWidth=2;X.beginPath();X.moveTo(q,s);X.lineTo(q-62,s-30);X.stroke()}}},
// Filosofía: olas de tinta que suben y bajan
filosofia:{pon(){lista(16,()=>({x:az(0,W),y:az(0,H),r:az(14,60),v:az(4,12),f:az(0,6)}))},ve(d){for(const p of P){p.y-=p.v*d;if(p.y<-70){p.y=H+70;p.x=az(0,W)}luz(p.x+Math.sin(t*.4+p.f)*20,p.y,p.r*1.8,C[2],.14)}
  for(let k=0;k<5;k++){const b=H*(.44+k*.12);X.fillStyle=con(k%2?C[3]:C[1],.24+k*.05);X.beginPath();X.moveTo(0,H);for(let x=0;x<=W+16;x+=16)X.lineTo(x,b+Math.sin(x/(120-k*9)+t*(.35+k*.09)+k*1.7)*(22+k*4)+Math.sin(x/47-t*.3+k)*7);X.lineTo(W+16,H);X.fill()}}},
// Historia: polvo dorado, haces de luz y bloques que se separan despacio
historia:{pon(){lista(70,()=>({x:az(0,W),y:az(0,H),r:az(.8,3),v:az(6,24),f:az(0,6)}))},ve(d){X.save();X.translate(W*.5,-H*.1);for(let i=0;i<7;i++){const a=(i-3)*.24+Math.sin(t*.14+i)*.07;X.fillStyle=con(C[2],.05+.03*Math.sin(t*.5+i*2)**2);X.beginPath();X.moveTo(0,0);X.lineTo(Math.sin(a-.05)*H*1.5,Math.cos(a-.05)*H*1.5);X.lineTo(Math.sin(a+.05)*H*1.5,Math.cos(a+.05)*H*1.5);X.fill()}X.restore();
  const n=5,u=W/n,ab=6+5*Math.sin(t*.35);for(let i=0;i<n;i++)for(let j=0;j<3;j++){const h=(i*7+j*5)%4*5;X.fillStyle=con(C[1],.5-j*.08);X.fillRect(i*u+ab*(i-n/2)*.5+2,H-(j+1)*(u*.52+ab*.6)-h*(1+Math.sin(t*.4+i)*.3),u-ab*.8,u*.5)}
  X.fillStyle=C[2];for(const p of P){p.y-=p.v*d;p.x+=Math.sin(t+p.f)*.3;if(p.y<-5){p.y=H+5;p.x=az(0,W)}X.globalAlpha=.25+.45*Math.abs(Math.sin(t*.9+p.f));cir(p.x,p.y,p.r);X.fill()}X.globalAlpha=1}},
// Ciencia, psicología y neurociencia: neuronas que se mandan destellos
mente:{pon(){lista(Math.min(46,W/11|0),()=>({x:az(0,W),y:az(0,H),a:az(0,6),v:az(5,14),f:az(0,6)}))},ve(d){for(const p of P){p.a+=az(-.5,.5)*d;p.x=(p.x+Math.cos(p.a)*p.v*d+W)%W;p.y=(p.y+Math.sin(p.a)*p.v*d+H)%H}for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j],q=Math.hypot(a.x-b.x,a.y-b.y);if(q<130){X.strokeStyle=con(C[2],.42*(1-q/130));X.lineWidth=1.2;X.beginPath();X.moveTo(a.x,a.y);X.lineTo(b.x,b.y);X.stroke();const s=(t*.5+a.f)%3;if(s<1&&(i+j)%4===0){X.fillStyle="#fff";cir(a.x+(b.x-a.x)*s,a.y+(b.y-a.y)*s,2.4);X.fill()}}}for(const p of P){luz(p.x,p.y,13,C[2],.55);X.fillStyle=C[2];cir(p.x,p.y,2.6);X.fill()}}},
// Física y lógica: relojes y geometría que gira
fisica:{pon(){lista(6,i=>({x:az(0,W),y:H*(i+.5)/6,r:az(50,130),w:az(-.25,.25)||.1,n:3+i%4}))},ve(){X.strokeStyle=con(C[2],.1);X.lineWidth=1;for(let x=(t*6)%44-44;x<W;x+=44){X.beginPath();X.moveTo(x,0);X.lineTo(x,H);X.stroke()}for(let y=0;y<H;y+=44){X.beginPath();X.moveTo(0,y);X.lineTo(W,y);X.stroke()}
  for(const p of P){X.save();X.translate(p.x,p.y);X.strokeStyle=con(C[2],.36);X.lineWidth=1.6;cir(0,0,p.r);X.stroke();X.rotate(t*p.w);X.beginPath();for(let i=0;i<=p.n;i++)X.lineTo(Math.cos(i*T2/p.n)*p.r,Math.sin(i*T2/p.n)*p.r);X.stroke();X.strokeStyle=con(C[3],.7);for(const[k,l]of[[1,.8],[.083,.5]]){X.save();X.rotate(t*k*.6);X.beginPath();X.moveTo(0,0);X.lineTo(0,-p.r*l);X.stroke();X.restore()}X.restore()}}},
// Biografías y misterios: niebla y luz de vela
misterio:{pon(){lista(12,()=>({x:az(-100,W),y:az(H*.2,H),r:az(120,260),v:az(6,18)}))},ve(d){const f=.75+.12*Math.sin(t*7)+.08*Math.sin(t*13.7);luz(W*.5,H*.2,H*.5,C[2],.3*f);luz(W*.5,H*.2,H*.12,"#fff1c9",.5*f);for(const p of P){p.x+=p.v*d;if(p.x>W+p.r)p.x=-p.r;luz(p.x,p.y,p.r,C[1],.34)}}}};
function mide(){const k=Math.min(devicePixelRatio||1,1.75);W=innerWidth;H=innerHeight;cv.width=W*k;cv.height=H*k;X.setTransform(k,0,0,k,0,0)}
function ve(d){t+=d;const g=X.createLinearGradient(0,0,W*.4,H);g.addColorStop(0,C[1]);g.addColorStop(.55,C[0]);g.addColorStop(1,C[0]);X.globalAlpha=1;X.fillStyle=g;X.fillRect(0,0,W,H);E[que].ve(d)}
function anda(n){if(!document.hidden&&que)ve(Math.min(.05,(n-antes)/1000));antes=n;requestAnimationFrame(anda)}
addEventListener("resize",()=>{const w=W,h=H;mide();if(!que)return;if(w!==W||Math.abs(h-H)>140)E[que].pon();if(quieto)ve(0)});
mide();if(!quieto)requestAnimationFrame(anda);
return{pon(f,c){que=E[f]?f:"historia";C=c;E[que].pon();if(quieto)ve(0)},nombres:Object.keys(E)}})();
