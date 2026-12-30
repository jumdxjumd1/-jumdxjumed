// سيارات انسيابية + انعكاسات + GLB + غرف أونلاين
const rt=new T.WebGLCubeRenderTarget(128),cube=new T.CubeCamera(1,900,rt);S.add(cube);
const std=(color,metalness=.6,roughness=.25)=>new T.MeshStandardMaterial({color,metalness,roughness,envMap:rt.texture});
function prof(pts,w,m,g){const s=new T.Shape();s.moveTo(...pts[0]);for(let i=1;i<pts.length;i+=2)s.quadraticCurveTo(...pts[i],...pts[i+1]);
const q=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:true,bevelSize:.12,bevelThickness:.16,bevelSegments:3,curveSegments:8});q.rotateY(-Math.PI/2);q.translate(w/2,0,0);const o=new T.Mesh(q,m);g.add(o);return o}
function part(g,geo,m,x,y,z){const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o}
function makeCar(color,tailM){const body=new T.Group();body.rotation.order='YXZ';const paint=std(color),dark=std(0x0b1220,.9,.08),black=std(0x111111,.3,.6),chrome=std(0xe0e4e8,1,.2);
prof([[-2.15,.3],[0,.25],[2.15,.3],[2.4,.55],[1.9,.75],[1.3,.92],[.8,.96],[-.6,1.05],[-2.1,1],[-2.35,.75],[-2.15,.3]],1.75,paint,body);
prof([[-1.5,1],[-1,1.55],[-.3,1.56],[.35,1.55],[1.05,.95],[0,.9],[-1.5,1]],1.45,dark,body);
const led=new T.MeshBasicMaterial({color:0xeaf6ff});
for(const x of[-.65,.65]){part(body,new T.BoxGeometry(.5,.07,.08),led,x,.66,2.44);part(body,new T.BoxGeometry(.3,.12,.22),paint,x*1.65,1.08,.8)}
part(body,new T.BoxGeometry(1.6,.07,.08),tailM,0,.78,-2.47);
for(let i=0;i<4;i++)part(body,new T.BoxGeometry(1-i*.1,.03,.06),black,0,.34+i*.07,2.46);
shade(body,0,0,3.4,6,.02);S.add(body);
const tire=new T.CylinderGeometry(.45,.45,.38,24),rim=new T.TorusGeometry(.3,.035,8,24),disc=new T.CylinderGeometry(.25,.25,.05,20);tire.rotateZ(Math.PI/2);rim.rotateY(Math.PI/2);disc.rotateZ(Math.PI/2);
const ws=WP.map(([x])=>{const w=new T.Group(),out=Math.sign(x)*.2;w.rotation.order='YXZ';part(w,tire,black,0,0,0);part(w,disc,std(0x777777,1,.4),out*.9,0,0);part(w,rim,chrome,out,0,0);
for(let k=0;k<5;k++){const sp=part(w,new T.BoxGeometry(.04,.3,.06),chrome,out,Math.cos(k*1.2566)*.15,Math.sin(k*1.2566)*.15);sp.rotation.x=k*1.2566}S.add(w);return w});
return{body,ws,paint}}
let mine,doors=[];
function drop(c){S.remove(c.body);c.ws.forEach(w=>S.remove(w))}
model=function(){if(body){S.remove(body);wheels.forEach(w=>S.remove(w))}mine=makeCar(CARS[spec].c,tail);body=mine.body;wheels=mine.ws;if(glb)useGlb()};
// ---- GLB: سمِّ الأجزاء wheel_fl, wheel_fr, wheel_rl, wheel_rr, door_*, brake_* ----
let glb,glbW=[];
function useGlb(){const m=glb.clone(true),b=new T.Box3().setFromObject(m),k=4.6/Math.max(.01,b.max.z-b.min.z);
m.scale.setScalar(k);m.position.set(-(b.min.x+b.max.x)/2*k,-b.min.y*k,-(b.min.z+b.max.z)/2*k);
body.children.slice().forEach(o=>o.visible=false);body.add(m);glbW=[];doors=[];
m.traverse(o=>{const n=o.name.toLowerCase();if(n.startsWith('wheel'))glbW.push(o);if(n.startsWith('door'))doors.push(o);if(n.startsWith('brake')&&o.isMesh)o.material=tail;if(o.isMesh&&o.material.isMeshStandardMaterial)o.material.envMap=rt.texture});
if(glbW.length){wheels.forEach(w=>w.visible=false);glbW.forEach(o=>o.rotation.order='YXZ')}}
const loader=T.GLTFLoader&&new T.GLTFLoader(),load=url=>loader&&loader.load(url,g=>{glb=g.scene;model()},undefined,()=>{});
// ---- الواجهة ----
const menu=$('menu');menu.style.cssText='max-height:95%;overflow:auto;touch-action:auto';
const el=(tag,p,props)=>{const e=document.createElement(tag);Object.assign(e,props);p.append(e);return e};
const field=(ph,v)=>{const i=el('input',menu,{placeholder:ph,value:v,maxLength:12});i.style.cssText='width:47%;margin-top:6px;padding:8px;user-select:text;-webkit-user-select:text';i.onkeydown=e=>e.stopPropagation();return i};
const COLORS=[0xe4212e,0x1f6fe0,0xffa516,0x15a05a,0xf2f2f2,0x222222];let ci=0;
el('button',menu,{textContent:'غيّر اللون',onclick:()=>{CARS[spec].c=COLORS[++ci%6];model()}});
const base=CARS.map(c=>({...c})),TUNE=[['عادي',1,0],['سرعة',1.12,0],['درفت',1,.3]];let ti=0;
const tb_=el('button',menu,{textContent:'الضبط: عادي',onclick:()=>{const[n,top,rear]=TUNE[++ti%3];CARS.forEach((c,i)=>{c.top=base[i].top*top;c.rear=Math.min(1,base[i].rear+rear)});tb_.textContent='الضبط: '+n}});
const nameI=field('اسمك','لاعب'),roomI=field('رمز الغرفة',Math.random().toString(36).slice(2,6).toUpperCase());
const join=el('button',menu,{textContent:'ادخل الغرفة'});
el('input',menu,{type:'file',accept:'.glb',onchange:e=>e.target.files[0]&&load(URL.createObjectURL(e.target.files[0]))});
const board=el('div',$('app'),{className:'p'});board.style.cssText='top:128px;left:8px;white-space:pre;font-size:12px';board.hidden=true;
// ---- الشبكة ----
let ws,km=0,sendT=0;const others=new Map();
function label(t){const s=new T.Sprite(new T.SpriteMaterial({map:tex(256,64,g=>{g.font='bold 36px Tahoma';g.textAlign='center';g.fillStyle='#000a';g.fillRect(0,0,256,64);g.fillStyle='#fff';g.fillText(t,128,44)}),depthTest:false}));s.scale.set(4,1,1);S.add(s);return s}
function leave(id){const o=others.get(id);if(o){drop(o.car);S.remove(o.tag);others.delete(id)}}
join.onclick=()=>{if(ws)ws.close();[...others.keys()].forEach(leave);
if(!window.Peer){join.textContent='انتظر قليلاً ثم أعد المحاولة';return}
join.textContent='جارٍ الاتصال...';
const sock=ws=room(roomI.value.replace(/[^a-z0-9]/gi,'').toUpperCase());
sock.onopen=()=>join.textContent='متصل: '+roomI.value;sock.onclose=()=>{if(sock==ws)join.textContent='انقطع، أعد المحاولة'};
sock.onmessage=e=>{const d=JSON.parse(e.data);if(d.left)return leave(d.id);let o=others.get(d.id);
if(!o){const t=new T.MeshBasicMaterial({color:0x881111}),name=String(d.name).slice(0,12);o={car:makeCar(Number(d.c)||0,t),tail:t,tag:label(name),name,buf:[]};others.set(d.id,o)}
d.at=performance.now();o.buf.push(d);if(o.buf.length>20)o.buf.shift()}};
// ---- الحلقة: إرسال 15 مرة/ثانية + Interpolation ----
let prev=performance.now(),n=0;
(function net(now){const dt=Math.min(.05,(now-prev)/1000);prev=now;const spd=Math.hypot(car.vx,car.vz);if(on)km+=spd*dt/1000;
if(ws&&ws.readyState==1&&now-sendT>66){sendT=now;ws.send(JSON.stringify({x:car.x,z:car.z,h:car.h,vx:car.vx,vz:car.vz,s:car.steer,n:!!(K.n&&nitro>0),b:!!K.b,name:nameI.value,c:CARS[spec].c,km,score}))}
const rows=[[nameI.value,km,score]];
for(const o of others.values()){const at=now-120,B=o.buf;let a=B[0],b=B[B.length-1];for(let i=1;i<B.length;i++)if(B[i].at>=at){a=B[i-1];b=B[i];break}
const t=Math.max(0,Math.min(1,(at-a.at)/((b.at-a.at)||1))),ex=Math.max(0,Math.min(.3,(at-b.at)/1000)),L=(k)=>a[k]+(b[k]-a[k])*t;
const x=L('x')+b.vx*ex-ox,z=L('z')+b.vz*ex-oz,h=L('h');o.car.body.position.set(x,.05,z);o.car.body.rotation.y=h;o.tag.position.set(x,3,z);o.tail.color.setHex(b.b?0xff2020:0x881111);
o.car.ws.forEach((w,i)=>{const[p,q]=WP[i];w.position.set(x+Math.cos(h)*p+Math.sin(h)*q,.45,z-Math.sin(h)*p+Math.cos(h)*q);w.rotation.set(w.rotation.x+Math.hypot(b.vx,b.vz)*dt*2,h+(q>0?L('s'):0),0)});
if(b.n&&Math.random()<.5){const p=puffs[pi++%70];p.material=sparkM;p.wx=x+ox-Math.sin(h)*2.5;p.wz=z+oz-Math.cos(h)*2.5;p.life=.25;p.visible=true}
rows.push([o.name,Number(b.km)||0,Number(b.score)||0])}
if(glbW.length)glbW.forEach(w=>{w.rotation.x=spin;if(/_f/i.test(w.name))w.rotation.y=car.steer});
doors.forEach(d=>d.rotation.y=on?0:.9);
board.hidden=!others.size;board.textContent=rows.sort((a,b)=>b[1]-a[1]).map(r=>r[0]+'  '+r[1].toFixed(2)+' كم  '+r[2]).join('\n');
// LOD: انعكاسات أقل مع كثرة اللاعبين
if(++n%(others.size>2?60:12)==0){body.visible=false;cube.position.set(car.x-ox,1.5,car.z-oz);cube.update(R,S);body.visible=true}
for(const o of others.values()){const far=o.car.body.position.distanceTo(body.position)>90;o.car.ws.forEach(w=>w.visible=!far)}
requestAnimationFrame(net)})(prev);
model();load('car.glb');

// ---- غرف بدون سيرفر (PeerJS): أول لاعب يصبح المضيف ----
document.head.append(Object.assign(document.createElement('script'),{src:'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'}));
function room(code){const s={readyState:0},conns=new Map(),hostId='openroad-jx-'+code;let peer=new Peer(hostId),hosting=false;
const fail=()=>{s.readyState=3;s.onclose&&s.onclose()};
const all=(m,not)=>conns.forEach(c=>c!==not&&c.send(m));
function wire(c){c.on('open',()=>{conns.set(c.peer,c);if(!hosting){s.readyState=1;s.onopen()}});
c.on('data',m=>{if(hosting){const out=JSON.stringify({...JSON.parse(m),id:c.peer});s.onmessage({data:out});all(out,c)}else s.onmessage({data:m})});
c.on('close',()=>{conns.delete(c.peer);if(hosting){const out=JSON.stringify({left:true,id:c.peer});s.onmessage({data:out});all(out)}else fail()})}
peer.on('open',()=>{hosting=true;s.readyState=1;s.onopen()});
peer.on('connection',c=>conns.size<7?wire(c):c.close());
peer.on('error',e=>{if(e.type!='unavailable-id'){if(!hosting)fail();return}
peer.destroy();peer=new Peer();peer.on('open',()=>wire(peer.connect(hostId)));peer.on('error',fail)});
s.send=m=>all(hosting?JSON.stringify({...JSON.parse(m),id:'host'}):m);
s.close=()=>peer.destroy();return s}
