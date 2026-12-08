import http from 'node:http';
import fs from 'node:fs/promises';
import { watch } from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const dist=path.join(root,'dist');
const production=process.argv.includes('--production');
function build(){const result=spawnSync(process.execPath,[path.join(root,'scripts/build.mjs')],{cwd:root,stdio:'inherit'});if(result.status!==0)throw new Error('Build failed');}
build();
const port=Number(process.env.PORT||4173);
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.pdf':'application/pdf','.txt':'text/plain; charset=utf-8','.xml':'application/xml; charset=utf-8'};
const server=http.createServer(async(req,res)=>{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{'Allow':'GET, HEAD'});return res.end();}
  try{const url=new URL(req.url,'http://localhost');const decoded=decodeURIComponent(url.pathname);let target=path.resolve(dist,'.'+decoded);if(target!==dist&&!target.startsWith(dist+path.sep)){res.writeHead(403);return res.end('Forbidden');}let status=200;try{const stats=await fs.stat(target);if(stats.isDirectory()){if(!url.pathname.endsWith('/')){res.writeHead(301,{Location:url.pathname+'/'+url.search});return res.end();}target=path.join(target,'index.html');}await fs.access(target);}catch{target=path.join(dist,'404.html');status=404;}const body=await fs.readFile(target);res.writeHead(status,{'Content-Type':types[path.extname(target)]||'application/octet-stream','Content-Length':body.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:body);}catch{res.writeHead(400);res.end('Invalid request');}
});
server.listen(port,'0.0.0.0',()=>console.log(`Local: http://localhost:${port}`));
if(!production){let timer;let running=false;for(const dir of ['src','public'])watch(path.join(root,dir),{recursive:true},()=>{clearTimeout(timer);timer=setTimeout(()=>{if(running)return;running=true;try{build();console.log('Rebuilt. Refresh your browser.');}catch(error){console.error(error.message);}finally{running=false;}},150);});}
for(const signal of ['SIGTERM','SIGINT'])process.on(signal,()=>server.close(()=>process.exit(0)));
