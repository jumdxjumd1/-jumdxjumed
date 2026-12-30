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

// ======== طبيعة + تحطم + ضرر + منافسين ========
;(()=>{
// عشب وطريق أنعم
const mat=(w,draw,rx,ry)=>new T.MeshLambertMaterial({map:tex(w,w,draw,rx,ry)});
groundM.grass=mat(512,(g,w,h)=>{g.fillStyle='#4b7f2c';g.fillRect(0,0,w,h);
for(let i=0;i<60;i++){const x=Math.random()*w,y=Math.random()*h,q=g.createRadialGradient(x,y,0,x,y,50);q.addColorStop(0,Math.random()<.5?'#6a8f3566':'#2f5e2266');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(x-50,y-50,100,100)}
for(let i=0;i<9000;i++){const x=Math.random()*w,y=Math.random()*h;g.strokeStyle=['#5f9a38','#3a6b22','#7fae48','#8c8a45'][i%4];g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.random()*4-2,y-3-Math.random()*5);g.stroke()}},6,6);
for(const k of['dry','wet'])roadM[k]=mat(512,(g,w,h)=>{g.fillStyle=k=='dry'?'#4a4c50':'#30363e';g.fillRect(0,0,w,h);speckle(g,w,h,['#0003','#fff1','#9992'],9000,2);
for(const x of[.2,.36,.64,.8]){g.fillStyle='#0002';g.fillRect(x*w-14,0,28,h)}
g.fillStyle='#e8e8e8';g.fillRect(26,0,7,h);g.fillRect(w-33,0,7,h);g.fillStyle='#ffc61a';g.fillRect(w/2-9,0,5,h);g.fillRect(w/2+4,0,5,h);
for(let y=0;y<h;y+=64){g.fillStyle='#d8222c';g.fillRect(0,y,24,32);g.fillRect(w-24,y,24,32);g.fillStyle='#fff';g.fillRect(0,y+32,24,32);g.fillRect(w-24,y+32,24,32)}},1,6);
// أشجار وأعشاب
const trunkG=new T.CylinderGeometry(.25,.45,3.6,7),leafG=new T.IcosahedronGeometry(1,1),leaves=[0x2f6b25,0x3f8030,0x55933a];
const blade=new T.BufferGeometry();blade.setAttribute('position',new T.Float32BufferAttribute([-.07,0,0,.07,0,0,.05,.45,0,0,0,-.07,0,0,.07,0,.35,.05],3));blade.computeVertexNormals();
const bladeM=new T.MeshLambertMaterial({color:0x8cc94a,side:T.DoubleSide}),dummy=new T.Object3D();
function tree(){const t=new T.Group();add(t,trunkG,0x5d3f24,0,1.8,0);for(let i=0;i<6;i++)add(t,leafG,leaves[i%3],Math.sin(i*2.1)*1.3,4.2+i*.45,Math.cos(i*2.1)*1.3,1.7-i*.1,1.4,1.7-i*.1);t.scale.setScalar(.8+Math.random()*.5);return t}
const build0=build;
build=function(i,j){const cell=build0(i,j),g=cell.g,x0=i*CS,z0=j*CS;
g.children.slice().forEach(o=>{if(o.geometry==CONE||o.material==M(0x6b4423)||o.material==soft&&o.scale.x==9)g.remove(o)});
cell.obj=cell.heavy.map(o=>{if(o.r==1.5){const m=tree();m.position.set(o.x-x0,0,o.z-z0);g.add(m);return{...o,r:1.4,m,tree:true}}return o});cell.heavy=[];
if(!desert(x0+64,z0+64)){const im=new T.InstancedMesh(blade,bladeM,350);let n=0;for(let k=0;k<900&&n<350;k++){const x=Math.random()*CS,z=Math.random()*CS;if(near(x0+x)<RW+1||near(z0+z)<RW+1)continue;dummy.position.set(x,-.15,z);dummy.rotation.y=Math.random()*3;dummy.scale.setScalar(.6+Math.random());dummy.updateMatrix();im.setMatrixAt(n++,dummy.matrix)}im.count=n;im.frustumCulled=false;g.add(im)}
return cell};
for(const c of cells.values())S.remove(c.g);cells.clear();
// حطام
const bits=pool(90,BOX,soft);let bi=0;
function burst(x,z,color,v,n){for(let i=0;i<n;i++){const p=bits[bi++%90];p.material=M(color);p.scale.set(.15+Math.random()*.4,.1+Math.random()*.2,.2+Math.random()*.5);p.wx=x;p.wz=z;p.y_=.8+Math.random();p.v=[car.vx*.5+Math.random()*10-5,3+Math.random()*7,car.vz*.5+Math.random()*10-5];p.life=4;p.visible=true}}
// الضرر
let health=100,cool=0;
function damage(power,nx,nz){if(power<4||cool>0)return;cool=.25;health=Math.max(0,health-power*.9);crash(power);hit=Math.min(.8,power*.03);
const c=Math.cos(car.h),s=Math.sin(car.h),d=new T.Vector3(nx*c-nz*s,0,nx*s+nz*c).normalize(),edge=Math.abs(d.x)*1+Math.abs(d.z)*2.4,amt=Math.min(.6,power*.022);
body.children.forEach(o=>{if(!o.isMesh||o.material==soft)return;const p=o.geometry.attributes.position;if(!o.userData.own){o.geometry=o.geometry.clone();o.userData.own=true}const q=o.geometry.attributes.position;let changed=false;
for(let i=0;i<q.count;i++){const x=q.getX(i)+o.position.x,y=q.getY(i)+o.position.y,z=q.getZ(i)+o.position.z,k=(x*d.x+z*d.z-(edge-1.1))/1.1;if(k<=0)continue;const r=Math.sin(x*13+y*7+z*11),m=amt*Math.min(1,k)*(.7+.5*r);q.setXYZ(i,q.getX(i)-d.x*m,q.getY(i)-Math.abs(r)*m*.4,q.getZ(i)-d.z*m);changed=true}
if(changed){q.needsUpdate=true;o.geometry.computeVertexNormals()}});
burst(car.x+nx*2,car.z+nz*2,CARS[spec].c,power,Math.min(12,power/2|0));
if(health<50){const parts=body.children.filter(o=>o.userData.loose&&o.visible);if(parts.length){parts[0].visible=false;burst(car.x,car.z,0x111111,power,3)}}}
// مؤخرة السيارة
const model0=model;
model=function(){model0();health=100;const k=std(0x111111,.4,.5),paint=mine.paint,put=(geo,m,x,y,z,loose)=>{const o=part(body,geo,m,x,y,z);o.userData.loose=loose};
put(new T.BoxGeometry(2.1,.08,.45),paint,0,1.38,-2.05,true);for(const x of[-.7,.7]){put(new T.BoxGeometry(.08,.38,.22),k,x,1.18,-2.05,true);put(new T.CylinderGeometry(.13,.13,.3,12).rotateX(1.5708),std(0xcccccc,1,.2),x,.4,-2.5);put(new T.BoxGeometry(.55,.16,.06),tail,x,.82,-2.5)}
put(new T.BoxGeometry(1.6,.22,.2),k,0,.34,-2.42);put(new T.BoxGeometry(.6,.2,.04),std(0xffffff,0,.6),0,.58,-2.52,true)};
model();
// منافسون يتسابقون إلى نقطة التفتيش
const rivals=[0x8a2be2,0x00b3b3,0xf2f2f2].map((c,i)=>{const t=new T.MeshBasicMaterial({color:0x881111}),m=makeCar(c,t);return{...m,x:(i-1)*4,z:-10-i*9,h:0,v:0,max:19+i*3,wins:0,off:(i-1)*3.5}});
// أزرار وملء الشاشة
const fix=el('button',$('app'),{textContent:'🔧',onclick:()=>repair(Math.ceil((100-health)*3))});fix.style.cssText='position:absolute;top:8px;left:126px;width:48px;height:48px;padding:0';
const info=el('div',$('app'),{className:'p'});info.style.cssText='top:64px;left:126px;font-size:12px';
document.head.append(Object.assign(document.createElement('style'),{textContent:'.pad button{opacity:.75;width:62px;height:62px}.pad button[data-k=g]{width:88px;height:88px;background:#2a9d4a;color:#fff}.pad{align-items:flex-end}'}));
$('go').addEventListener('click',()=>{const e=document.documentElement;e.requestFullscreen&&e.requestFullscreen().then(()=>screen.orientation.lock('landscape')).catch(()=>{})});
const fumes=[M(0x999999),M(0x222222)];
let last2=performance.now(),smokeT=0;
(function loop(now){const dt=Math.min(.05,(now-last2)/1000);last2=now;cool-=dt;const spd=Math.hypot(car.vx,car.vz);
for(const cell of cells.values()){
for(const o of cell.obj||[]){if(o.fall!==undefined){if(o.fall<1.5){o.fall=Math.min(1.5,o.fall+dt*(1+o.fall*4));o.m.rotation.set(o.fz*o.fall,0,-o.fx*o.fall)}continue}
const dx=o.x-car.x,dz=o.z-car.z,d=Math.hypot(dx,dz),min=o.r+.6;if(d>=min||!d)continue;const nx=dx/d,nz=dz/d,into=car.vx*nx+car.vz*nz;
if(o.tree&&into>13){o.fall=0;o.fx=nx;o.fz=nz;damage(into*.7,nx,nz);car.vx*=.7;car.vz*=.7;burst(o.x,o.z,0x3f8030,into,14)}
else{car.x=o.x-nx*min;car.z=o.z-nz*min;if(into>0){damage(into*(o.tree?.8:1.2),nx,nz);car.vx-=nx*into*1.25;car.vz-=nz*into*1.25;car.r+=(Math.random()-.5)*into*.08}}}
for(const b of cell.light){if(b.v&&!b.done){b.done=true;b.m.visible=false;burst(b.x,b.z,0xe4212e,spd,6);burst(b.x,b.z,0xffffff,spd,4);const d=Math.hypot(b.x-car.x,b.z-car.z)||1;damage(spd*.25,(b.x-car.x)/d,(b.z-car.z)/d)}else if(!b.v&&b.done){b.done=false;b.m.visible=true;b.m.rotation.set(0,0,0)}}}
const lim=12+health*.9;if(spd>lim){car.vx*=1-dt;car.vz*=1-dt}
for(const r of rivals){if(on&&cp){if(Math.hypot(r.x-car.x,r.z-car.z)>350){r.x=Math.round(car.x/256)*256+r.off;r.z=car.z-40}
const lane=Math.round(r.z/256)*256;let tx,tz;
if(Math.abs(r.x-cp.x)<8){tx=cp.x+r.off;tz=cp.z}else if(Math.abs(r.z-lane)>6){tx=r.x;tz=lane+r.off}else{tx=cp.x+r.off;tz=lane+r.off}
let turn=Math.atan2(tx-r.x,tz-r.z)-r.h;turn=Math.atan2(Math.sin(turn),Math.cos(turn));r.h+=Math.max(-2.2*dt,Math.min(2.2*dt,turn));r.v+=(r.max*(Math.abs(turn)>.5?.45:1)-r.v)*dt;r.x+=Math.sin(r.h)*r.v*dt;r.z+=Math.cos(r.h)*r.v*dt;
if(Math.hypot(r.x-cp.x,r.z-cp.z)<10){r.wins++;next()}
const dx=r.x-car.x,dz=r.z-car.z,d=Math.hypot(dx,dz);if(d<3&&d>0){const nx=dx/d,nz=dz/d,into=(car.vx-Math.sin(r.h)*r.v)*nx+(car.vz-Math.cos(r.h)*r.v)*nz;r.x=car.x+nx*3;r.z=car.z+nz*3;if(into>0){damage(into*.8,nx,nz);car.vx-=nx*into*.6;car.vz-=nz*into*.6;r.v*=.6}}}
const x=r.x-ox,z=r.z-oz;r.body.position.set(x,.05,z);r.body.rotation.y=r.h;r.ws.forEach((w,i)=>{const[a,b]=WP[i];w.position.set(x+Math.cos(r.h)*a+Math.sin(r.h)*b,.45,z-Math.sin(r.h)*a+Math.cos(r.h)*b);w.rotation.set(w.rotation.x+r.v*dt*2,r.h,0)})}
for(const p of bits)if(p.visible){p.life-=dt;p.v[1]-=20*dt;p.wx+=p.v[0]*dt;p.wz+=p.v[2]*dt;p.y_+=p.v[1]*dt;if(p.y_<0){p.y_=0;p.v=[p.v[0]*.5,-p.v[1]*.3,p.v[2]*.5]}else p.rotation.x+=p.v[1]*dt;p.position.set(p.wx-ox,p.y_,p.wz-oz);p.visible=p.life>0}
if(health<55&&(smokeT+=dt)>.2){smokeT=0;const p=puffs[pi++%70];p.material=fumes[health<25?1:0];p.wx=car.x+Math.sin(car.h)*1.8;p.wz=car.z+Math.cos(car.h)*1.8;p.life=.7;p.visible=true}
info.textContent='السيارة '+Math.round(health)+'% | فوز المنافسين '+rivals.reduce((a,r)=>a+r.wins,0);
requestAnimationFrame(loop)})(last2);
})();

// ======== عملات + متجر + كاميرا + دخان ناعم ========
let save={coins:0,owned:[3],car:3};
try{save={...save,...JSON.parse(localStorage.getItem('ofoq'))}}catch(e){}
const keep=()=>{try{localStorage.setItem('ofoq',JSON.stringify(save))}catch(e){}};
CARS.push({n:'البداية',c:0x9aa4ad,acc:5.5,top:38,rear:.5});base.push({...CARS[3]});
const PRICE={3:0,0:1500,2:2500,1:4000},ORDER=[3,0,2,1];
const bank=el('div',$('app'),{className:'p'});bank.style.cssText='top:8px;left:50%;transform:translateX(-50%);font-size:15px';
let noteT=0,note='';const say=t=>{note=t;noteT=2};
const earn=(n,t)=>{save.coins+=n;keep();say(t+' +'+n)};
function repair(cost){if(cost<=0)return say('السيارة سليمة');if(save.coins<cost)return say('الإصلاح يحتاج '+cost);save.coins-=cost;keep();model();say('تم الإصلاح -'+cost)}
const buy=el('button',menu,{hidden:true});menu.insertBefore(buy,$('go'));
function show(){const own=save.owned.includes(spec);$('car').textContent='السيارة: '+CARS[spec].n+(own?' ✓':' 🔒');buy.hidden=own;buy.textContent='شراء: '+PRICE[spec]+' 🪙';if(own){save.car=spec;keep()}model()}
$('car').onclick=()=>{spec=ORDER[(ORDER.indexOf(spec)+1)%4];show()};
buy.onclick=()=>{if(save.coins<PRICE[spec])return say('عملاتك لا تكفي');save.coins-=PRICE[spec];save.owned.push(spec);show()};
$('go').addEventListener('click',()=>{if(!save.owned.includes(spec)){spec=save.car;model()}});
spec=save.car;show();
CFG.fovMax=72;
// دخان: صور ناعمة تواجه الكاميرا
const cloud=tex(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.5,'#fff8');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,64,64)});
const haze=(c,o)=>new T.MeshBasicMaterial({color:c,map:cloud,transparent:true,opacity:o,depthWrite:false});
for(const k in SURF){const c=SURF[k][6];smoke[c]=haze(c,k=='dry'||k=='wet'?.1:.22)}
const flat=new T.PlaneGeometry(2.2,2.2);puffs.forEach(p=>p.geometry=flat);
const dark=[haze(0x999999,.25),haze(0x222222,.35)];
let lastGot=0,lastScore=0,prev3=performance.now();const passed=new Map();
(function eco(now){const dt=Math.min(.05,(now-prev3)/1000);prev3=now;
if(on){// تثبيت السيارة عند التوقف
if(!K.g&&!K.n&&Math.hypot(car.vx,car.vz)<.4)car.vx=car.vz=car.r=0;
if(got>lastGot){earn(200,'نقطة تفتيش');if(got%5==0)earn(500,'أكملت السباق')}else if(score>lastScore&&score-lastScore>=20)earn(Math.floor((score-lastScore)/10),'درفت');
lastGot=got;lastScore=score}
puffs.forEach(p=>{p.quaternion.copy(C.quaternion);if(p.material.color.getHex()==0x999999&&!p.material.map)p.material=dark[0];if(p.material.color.getHex()==0x222222&&!p.material.map)p.material=dark[1]});
noteT-=dt;bank.textContent='🪙 '+save.coins+(noteT>0?' | '+note:'');
requestAnimationFrame(eco)})(prev3);

// كاميرا ثابتة: تهتز فقط عند الاصطدام
const render0=R.render.bind(R);let camH=null,camT=performance.now();
R.render=(scene,cam)=>{if(cam===C&&on){const now=performance.now(),dt=Math.min(.05,(now-camT)/1000);camT=now;
if(camH===null)camH=car.h;const d=Math.atan2(Math.sin(car.h-camH),Math.cos(car.h-camH));camH+=d*(1-Math.exp(-9*dt));
const fx=Math.sin(camH),fz=Math.cos(camH),x=car.x-ox,z=car.z-oz,j=hit>0?Math.sin(now*.06)*hit*.25:0;
C.position.set(x-fx*8.5,3.5+j,z-fz*8.5);C.lookAt(x+fx*5,1,z+fz*5);sky.position.copy(C.position)}render0(scene,cam)};

// حد النيترو: عند النفاد يتوقف حتى يمتلئ 30% وتضغط من جديد
let empty=false;
(function limit(){if(nitro<=.02)empty=true;else if(nitro>=.3)empty=false;
if(empty)K.n=0;
const b=document.querySelector('[data-k=n]');b.style.filter=empty?'grayscale(1) brightness(.6)':'';
requestAnimationFrame(limit)})();
