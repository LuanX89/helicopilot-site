// Página inicial: volta ao redor do AS350 em 3D. Sem WebGL, sem script ou com economia de dados, ficam as imagens paradas.
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
// os 54 itens da inspeção externa do build 15; posição = a do número sobre a arte no app [vista, x, y, z em px do desenho]; P = ponto solto, sem encostar na superfície
const IT={1:[[1,"Transparent panels, condition, cleanliness.","F",1500,401,-4],
[2,"Windshield wiper (if installed), condition.","F",1500,503,77],
[3,"MGB engine oil cooler air inlet, check no obstruction or foreign objects.","P",1372,250,0],
[4,"Side slip indicator, condition.","F",1500,530,0],
[5,"Pitot tube, cover removed, condition.","P",1790,606,0],
[6,"Landing lights, condition.","P",1600,742,0]],
2:[[1,"Front door, condition, jettison system check.","L",1727,497],
[2,"Rear door condition, closed or open locked (sliding door).","L",1576,493],
[3,"Left cargo door open.","L",1496,558],
[4,"Loads and objects carried stowed and secured.","L",1415,553],
[5,"Left cargo door closed, locked.","L",1345,549],
[6,"Fuel tank filler cap closed, locked.","L",1278,549],
[7,"Fuel tank bled (before the first flight, if OAT ≥ 0°C).","L",1241,610,-100],
[8,"MGB cowl, MGB oil level, cowl locked.","L",1368,392],
[9,"All lower fairing panels locked.","L",1519,789],
[10,"Landing gear and foot step attachment, visual check.","L",1732,702],
[11,"Static ports clear, covers removed.","L",1614,619],
[12,"OAT sensors, antennas condition.","L",1850,610,-40],
[13,"Main rotor head and blades visual inspection, no impact.","L",1340,253],
[14,"Engine cowl locked.","L",1217,323],
[15,"Rear cargo door open.","L",1217,527],
[16,"Loads and objects carried stowed and secured.","L",1122,532],
[17,"ELT check ARMED.","L",1255,431],
[18,"Rear cargo door closed, locked.","L",1151,462],
[19,"Oil drain, no oil under scupper.","L",1184,397]],
3:[[1,"Static ports clear, covers removed (if OP-4811 installed).","L",1040,486],
[2,"Heat shield on tail rotor drive condition, attachment.","L",267,394],
[3,"Tail boom, antennas condition, fairing fasteners locked.","L",923,486],
[4,"Stabilizer, fin, external lights general condition.","L",562,481],
[5,"Tail rotor guard (if fitted) condition, attachment.","L",467,563],
[6,"TGB fairing secured, fasteners locked.","L",334,486],
[7,"TGB oil level checked.","L",251,486],
[8,"Tail skid condition, attachment.","L",139,625]],
4:[[1,"Tail rotor head condition, laminated bearing. Checked for separation, cracks, etc.","R",263,366],
[2,"Tail rotor blades visual inspection, no impact.","R",357,483],
[3,"Stabilizer, fin, external lights general condition.","R",551,473],
[4,"Tail boom, antennas condition, fairing fasteners locked.","R",834,447],
[5,"Heat shield on tail rotor drive condition, attachment.","R",973,340]],
5:[[1,"Oil drain, no oil under scupper.","R",1151,389],
[2,"EPU door closed or EPU connected.","R",1128,550],
[3,"Engine air intake clean, no foreign objects or accumulations of ice or snow in or around the engine air intake and no stagnant water at the drain hole.","R",1481,259],
[4,"Engine cowl locked.","R",1189,324],
[5,"Exhaust cover removed.","R",1071,346],
[6,"Right cargo door open.","R",1297,524],
[7,"Loads and objects carried stowed and secured.","R",1378,516],
[8,"Right cargo door locked.","R",1448,520],
[9,"Main rotor head and blades visual inspection, no impact.","R",1349,237],
[10,"MGB cowl, no foreign objects on transmission deck. Cowl locked.","R",1373,312],
[11,"Hydraulic oil level, check reservoir level.","R",1321,389],
[12,"Engine oil level, check reservoir level.","R",1439,385],
[13,"Landing gear and foot step attachment, visual check.","R",1279,729],
[14,"All lower fairing panels locked.","R",1533,803],
[15,"Door condition, jettison system check.","R",1623,529],
[16,"External mirror (if fitted) set to avoid dazzling (night flight).","R",1887,503]]};
// câmera por trecho: az, el, dist, alvo x y, deslocamento de tela; m = celular
const K=[{az:128,el:9,d:33,x:.6,y:.2,sx:.172,sy:.1,m:[64,0,-.02]},{az:98,el:5,d:16.6,x:4,y:1.6,sx:.19,sy:0,m:[30,0,-.235]},{az:166,el:7,d:22,x:3.6,y:1.6,sx:.188,sy:0,m:[42,-.02,-.22]},{az:203,el:8,d:22,x:-6.2,y:1.3,sx:-.17,sy:0,m:[46,.04,-.2]},{az:337,el:8,d:22,x:-6,y:1.5,sx:.175,sy:0,m:[46,-.04,-.2]},{az:378,el:9,d:22,x:2.4,y:1.6,sx:-0.210,sy:0,m:[44,-.02,-.2]},
{az:405,el:6,d:37,x:.2,y:1.4,sx:-.215,sy:.17,m:[66,0,-.22]},{az:428,el:-9,d:27,x:.4,y:1.8,sx:.16,sy:-.03,m:[58,0,-.22],fly:1},{az:378,el:4,d:40,x:-1.2,y:2.6,sx:-.215,sy:.17,m:[78,0,-.22],fly:1,tilt:-.09},{az:482,el:8,d:28,x:.4,y:1.4,sx:0.180,sy:0,m:[58,0,-.22]}];
const secs=$$('[data-k]'),stage=$('#stage'),mob=()=>innerWidth<=820;let api;
// cartões
const st={};for(const n in IT){const card=$(`[data-k="${n}"] .card`);st[n]={i:0,res:{},card};card.innerHTML='<p lang="en" aria-live="polite"></p><div class="ans"><button class="n">NO</button><button class="o">OK</button></div>';
 $('.o',card).onclick=()=>ans(n,'ok');$('.n',card).onclick=()=>ans(n,'no');
 IT[n].forEach((it,i)=>{const b=document.createElement('button');b.className='pin';b.innerHTML=`<b>${it[0]}</b>`;b.setAttribute('aria-label',`Item ${it[0]}: ${it[1]}`);b.onclick=e=>{const j=e.detail?near(n,e):i;st[n].i=j;st[n].run=1;draw(n);say(n)};stage.append(b);it.el=b});draw(n)}
// cores do app: cinza antes de começar, vermelho enquanto falta conferir ou com NO, verde com OK
function draw(n){const s=st[n],it=IT[n][s.i],p=$('p',s.card);p.textContent=`${it[0]}. ${it[1]}`;p.classList.toggle('lg',it[1].length>100);IT[n].forEach((x,i)=>{const c=x.el.classList;c.toggle('act',i===s.i&&!s.res[i]);c.toggle('ok',s.res[i]==='ok');c.toggle('no',s.res[i]==='no');c.toggle('run',!!s.run&&!s.res[i])})}
// números vizinhos: vale o mais perto do toque
function near(n,e){let m=1e9,k=0;IT[n].forEach((x,i)=>{const r=x.el.getBoundingClientRect(),d=Math.hypot(r.x+22-e.clientX,r.y+22-e.clientY);if(d<m){m=d;k=i}});return k}
function ans(n,r){const s=st[n],N=IT[n].length;s.run=1;s.res[s.i]=r;let nx=-1;for(let q=1;q<N&&nx<0;q++)if(!s.res[(s.i+q)%N])nx=(s.i+q)%N;if(nx>=0){s.i=nx;say(n)}else window.speechSynthesis?.cancel();draw(n)}
function say(n){const sy=window.speechSynthesis;if(!sy)return;sy.cancel();const v=sy.getVoices().find(v=>v.lang==='en-US'&&v.localService);if(!v)return;const u=new SpeechSynthesisUtterance(IT[n][st[n].i][1]);u.voice=v;u.lang='en-US';u.rate=.95;sy.speak(u)}
// ângulo em que o rotor para em cada trecho, para nenhuma pá passar por cima do texto (graus)
const ROT=[null,110,60,60,60,60,60,60,60,15];
let P=0,spin=0,last=0;
function target(){const y=scrollY+innerHeight/2;const c=secs.map(s=>s.offsetTop+(mob()&&s.classList.contains('ph')?innerHeight/2:s.offsetHeight/2));let i=0;while(i<c.length-1&&y>c[i+1])i++;if(i>=c.length-1)return c.length-1;let t=Math.max(0,Math.min(1,(y-c[i])/(c[i+1]-c[i])));if(RM)return i+Math.round(t);t=Math.max(0,Math.min(1,(t-.2)/.6));return i+t*t*(3-2*t)}
const L=(a,b,t)=>a+(b-a)*t;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;if(stage.getBoundingClientRect().bottom<=0)return;
 const T=target();P=RM?T:P+(T-P)*(1-Math.exp(-dt*7));if(Math.abs(T-P)<.0004)P=T;
 const i=Math.min(K.length-2,Math.floor(P)),t=P-i,a=K[i],b=K[i+1],m=mob(),g=k=>L(a[k]??0,b[k]??0,t);
 const D=m?L(a.m[0],b.m[0],t)*Math.max(1.04,.62/Math.max(.46,innerWidth/innerHeight))*.74:g('d')*Math.max(1,L(i?1.72:1.5,1.72,t)/(innerWidth/innerHeight));
 const tall=innerWidth<innerHeight?1.15:1,sx=m?L(a.m[1],b.m[1],t):g('sx')*L(i?tall:1,tall,t),sy=m?L(a.m[2],b.m[2],t):g('sy');
 const want=RM?0:P>5.6&&P<8.8?1:0;spin+=(want-spin)*(1-Math.exp(-dt*1.4));const h=api.heli;h.rotor.rotation.y+=dt*spin*13;h.tail.rotation.z+=dt*spin*21;const r=ROT[Math.round(P)];
 if(r==null){if(!RM&&spin<.02)h.rotor.rotation.y+=dt*.12}else if(spin<.3){const v=Math.PI*2/3,q=((r*Math.PI/180-h.rotor.rotation.y)%v+v*1.5)%v-v/2;h.rotor.rotation.y+=q*(RM?1:1-Math.exp(-dt*3*(1-spin/.3)))}
 const f=g('fly');h.group.position.y=f*1.2+(RM?0:f*Math.sin(now/900)*.12);h.group.rotation.z=g('tilt');h.shadow.material.uniforms.k.value=1-f;
 api.view(g('az'),g('el'),D,g('x'),g('y'),0,sx,sy);api.render();
 for(const n in IT){const on=Math.abs(P-n)<.14;IT[n].forEach(it=>{it.el.classList.toggle('on',on);if(on){const [x,y]=api.project(it.v);it.el.style.transform=`translate(${x}px,${y}px)`}})}
}
try{if(navigator.connection?.saveData)throw 'economia de dados';const {mount}=await import('./heli.js');api=await mount($('#c'),new URL('../img/as350-atlas.webp',import.meta.url).href);for(const n in IT)IT[n].forEach(it=>{it.v=it[2]==='P'?api.heli.group.position.clone().set((it[3]-1180)/100,(620-it[4])/100,it[5]/100):api.surf(it[2],it[3],it[4],it[5]||0)});api.heli.rotor.rotation.y=.5;addEventListener('resize',()=>api.resize());P=target();requestAnimationFrame(frame);document.documentElement.classList.add('d3')}catch(e){console.warn('Sem 3D:',e);document.documentElement.classList.add('no3d')}
