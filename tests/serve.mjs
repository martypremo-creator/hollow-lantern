// A small static server for the game. three.js comes from node_modules, so tests need no internet.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
export const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const TYPE={'.html':'text/html','.js':'text/javascript','.json':'application/json','.jpg':'image/jpeg','.png':'image/png'};
export function serve(port=0){return new Promise(ok=>{const s=http.createServer((q,r)=>{const p=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(ROOT,p.endsWith('/')?p+'index.html':p);
  if(!f.startsWith(ROOT+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){r.writeHead(404).end();return}
  r.writeHead(200,{'content-type':TYPE[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(f).pipe(r)}).listen(port,'127.0.0.1',()=>ok(s))})}
if(process.argv[1]===fileURLToPath(import.meta.url)){const s=await serve(+process.argv[2]||8080);console.log('Play at http://localhost:'+s.address().port)}
