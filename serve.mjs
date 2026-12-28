import http from 'node:http'
import {readFile} from 'node:fs/promises'
const files=['reference/index.html','reference/game.mjs','reference/view.mjs','starter/index.html','node_modules/three/build/three.module.js','node_modules/three/build/three.core.js']
http.createServer(async(req,res)=>{
 let name=req.url==='/'?files[0]:req.url.slice(1)
 if(!files.includes(name)){res.writeHead(404);return res.end()}
 try{let data=await readFile(name);res.setHeader('Content-Type',name.endsWith('html')?'text/html;charset=utf-8':'text/javascript');res.end(data)}
 catch{res.writeHead(500);res.end('Run npm ci first')}
}).listen(8152,'127.0.0.1',()=>console.log('http://127.0.0.1:8152/'))
