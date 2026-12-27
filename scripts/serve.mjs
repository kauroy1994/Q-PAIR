import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const root = new URL('../docs/',import.meta.url);
const types = {'.html':'text/html','.css':'text/css','.mjs':'text/javascript',
  '.csv':'text/csv','.png':'image/png','.svg':'image/svg+xml','.bib':'text/plain'};
createServer(async (req, res) => {
  try {
    const path = new URL(req.url,'http://localhost').pathname;
    const name = path === '/' ? 'index.html' : path.slice(1);
    if (!/^(data\/)?[a-zA-Z0-9_-]+\.[a-z]+$/.test(name) || !types[extname(name)]) throw Error();
    const body = await readFile(new URL(name,root));
    res.writeHead(200,{'Content-Type':types[extname(name)]});
    res.end(body);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(8080,'127.0.0.1',() => console.log('http://127.0.0.1:8080/'));
