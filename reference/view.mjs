import * as T from '../node_modules/three/build/three.module.js'
import {fresh,step} from './game.mjs'
const s=fresh(),keys={},scene=new T.Scene(),camera=new T.OrthographicCamera(-30,30,40,-40,.1,150)
camera.position.z=80
const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true})
renderer.setSize(840,1120,false);renderer.setClearColor(0x06172a)
const hud=document.querySelector('#hud'),screen=document.querySelector('#screen')
let mode='ready',pool=[],used=0
const shapes={disc:new T.CircleGeometry(1,24),hex:new T.CircleGeometry(1,6),ring:new T.RingGeometry(.91,1,48),box:new T.PlaneGeometry(),fin:new T.CircleGeometry(1,3)}
function paint(type,color,x,y,w,h=w,r=0){
 let m=pool[used]
 if(!m){m=new T.Mesh(shapes[type],new T.MeshBasicMaterial({depthTest:false}));scene.add(m);pool.push(m)}
 m.geometry=shapes[type];m.material.color.setHex(color);m.position.set(x,y,0);m.scale.set(w,h,1);m.rotation.z=r;m.visible=true;m.renderOrder=++used
}
function draw(){
 used=0
 for(let i=-25;i<=25;i+=5)paint('box',0x102c42,i,0,.07,80)
 for(let i=0;i<16;i++)paint('box',0x102c42,0,40-(5*i+s.t*.035)%80,60,.07)
 for(let i=0;i<100;i++)paint('disc',0x35627c,29*Math.sin(i*61),40-(i*13.71+s.t*.08)%80,i%3?.055:.11)
 for(let f of s.foes){
  const {x,y,r}=f,c=f.flash?0xffffff:s.phase===2?0xff476b:0xffac66
  paint('ring',0x934153,x,y,r*1.12)
  for(let j=0;j<6;j++){
   let a=s.t*.024+j*Math.PI/3
   paint('box',c,x+r*.8*Math.cos(a),y+r*.8*Math.sin(a),r*.58,r*.28,a)
  }
  paint('hex',0x972943,x,y,r*.72,r*.72,-s.t*.03);paint('ring',c,x,y,r*.55);paint('disc',0xffedca,x,y,r*.25)
  paint('box',0x492e40,x,y+r+1,2*r,.4);paint('box',c,x-r+r*f.hp/f.max,y+r+1,2*r*f.hp/f.max,.4)
 }
 for(let b of s.shots)paint('box',0x6bffe7,b.x,b.y,.45,2.2)
 const {x,y}=s
 paint('ring',s.safe?0xffffff:0x216572,x,y,3.6)
 paint('fin',0x36f8db,x,y,2.2,2.5,Math.PI/2)
 paint('fin',0x0c4258,x,y-.65,1.5,2,Math.PI/2)
 paint('fin',0x36ccff,x,y-2,.46,1.3,-Math.PI/2)
 paint('disc',0xffffff,x,y,.46)
 if(s.pulse)paint('ring',0x76ffec,x,y,1+(24-s.pulse)*3)
 for(let b of s.bullets){
  paint('disc',b.aim?0xffb441:0xff3866,b.x,b.y,.66)
  paint('disc',0xffefe2,b.x,b.y,.36)
 }
 for(let i=used;i<pool.length;i++)pool[i].visible=false
 renderer.render(scene,camera)
 hud.textContent=(s.wave===4?'BOSS   PHASE 0'+s.phase:'WAVE   0'+s.wave+' / 03')+'\nHULL   '+'♥ '.repeat(s.hp)+'\nPULSE  '+'▰'.repeat(s.energy)+'▱'.repeat(10-s.energy)+(s.energy===10?' X':'')
 let title=s.end==='WON'?'灯塔已点亮':s.end?'信号丢失':mode==='ready'?'巡灯艇就位':mode==='pause'?'航行暂停':''
 if(screen.dataset.title!==title){
  screen.dataset.title=title;screen.style.display=title?'grid':'none'
  screen.innerHTML=title+'<button>'+(s.end?'R · 再次出航':mode==='pause'?'P · 继续':'ENTER · 出航')+'</button>'
 }
}
function start(){if(s.end)step(s,{KeyR:true});mode='play'}
screen.onclick=start
onkeydown=e=>{
 if(e.code.startsWith('Arrow'))e.preventDefault()
 if(e.repeat)return
 keys[e.code]=true
 if(e.code==='Enter')start()
 if(e.code==='KeyR'){step(s,{KeyR:true});mode='play'}
 if(e.code==='KeyP'&&mode!=='ready')mode=mode==='play'?'pause':'play'
 keys.KeyR=false
}
onkeyup=e=>keys[e.code]=false
onblur=()=>{for(let k in keys)keys[k]=false;if(mode==='play')mode='pause'}
let last=performance.now(),acc=0
function frame(now){
 acc+=Math.min(100,now-last);last=now
 while(acc>=1000/60){if(mode==='play')step(s,keys);acc-=1000/60}
 draw();requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
