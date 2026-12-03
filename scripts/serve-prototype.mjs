import { createServer } from 'node:http';
import { stat, readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';

const root = resolve('out');
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.txt':'text/plain','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.mp4':'video/mp4','.pdf':'application/pdf'};
async function missing(response) {
  const body=await readFile(resolve(root,'404.html')).catch(()=>Buffer.from('Not found'));
  response.writeHead(404,{'Content-Type':'text/html; charset=utf-8'}).end(body);
}
createServer(async (request,response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url,'http://127.0.0.1').pathname);
    const target = resolve(root,'.'+pathname);
    if(target!==root && !target.startsWith(root+sep)) {response.writeHead(403).end();return;}
    let file;
    for(const candidate of [target, target+'.html', resolve(target,'index.html')]) {
      try {if((await stat(candidate)).isFile()) {file=candidate;break;}} catch {}
    }
    if(!file) {await missing(response);return;}
    const body = await readFile(file);
    response.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
    response.end(body);
  } catch { await missing(response); }
}).listen(4180,'127.0.0.1',()=>console.log('Local: http://127.0.0.1:4180'));
