const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws');
const root=__dirname,types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.glb':'model/gltf-binary'};
const server=http.createServer((req,res)=>{const f=path.join(root,path.normalize(req.url.split('?')[0]==='/'?'/index.html':req.url.split('?')[0]));
if(!f.startsWith(root+path.sep)||!/(index\.html|extra\.js|\.glb)$/.test(f))return res.writeHead(403).end();
fs.readFile(f,(e,d)=>e?res.writeHead(404).end():res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'}).end(d))});
const rooms=new Map();let next=1;
new WebSocketServer({server,maxPayload:1024}).on('connection',(ws,req)=>{
const code=(new URL(req.url,'http://x').searchParams.get('room')||'PUBLIC').slice(0,12),room=rooms.get(code)||new Set(),id=next++;
if(room.size>=8)return ws.close();rooms.set(code,room.add(ws));
const send=o=>{const m=JSON.stringify(o);for(const c of room)if(c!==ws&&c.readyState===1)c.send(m)};
ws.on('message',m=>{try{send({...JSON.parse(m),id})}catch{}});ws.on('error',()=>{});
ws.on('close',()=>{room.delete(ws);send({left:true,id});if(!room.size)rooms.delete(code)})});
server.listen(process.env.PORT||3000,'0.0.0.0',()=>console.log('http://localhost:'+(process.env.PORT||3000)));
