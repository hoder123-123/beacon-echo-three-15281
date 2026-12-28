import {fresh,step} from './reference/game.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
const bullet=x=>({x,y:-26,vx:0,vy:0})
test('R1 movement and clamp',()=>{
 let s=fresh()
 for(let i=0;i<80;i++)step(s,{ArrowLeft:true})
 assert.equal(s.x,-28);step(s,{ArrowRight:true,ShiftLeft:true});assert.equal(s.x,-27.78)
})
test('R2 Z shot, rotating fire',()=>{
 let s=fresh();step(s,{KeyZ:true});assert.equal(s.shots.length,1)
 while(s.t<50)step(s)
 assert.equal(s.foes[1].hp,7);assert.equal(s.bullets.length,18)
})
test('R3 single graze, blocked and full pulse',()=>{
 let s=fresh();s.bullets=[bullet(2)]
 step(s);step(s,{KeyX:true});assert.equal(s.energy,1);assert.equal(s.bullets.length,1)
 for(let i=0;i<9;i++)s.bullets.push(bullet(2))
 step(s);assert.equal(s.energy,10);step(s,{KeyX:true});assert.equal(s.energy,0);assert.equal(s.bullets.length,0)
})
test('R5 hit immunity, loss, frozen result, reset',()=>{
 let s=fresh();s.bullets=[bullet(0),bullet(0)];step(s);assert.equal(s.hp,4)
 s.hp=1;s.safe=0;s.bullets=[bullet(0)];step(s);assert.equal(s.end,'LOST')
 step(s);assert.equal(s.t,2);step(s,{KeyR:true});assert.deepEqual(s,fresh())
})
test('R4 R5 natural keyboard-only clear, one phase change',()=>{
 let s=fresh(),waves=new Set(),pulses=0
 while(!s.end&&s.t<7200){
  waves.add(s.wave)
  let f=s.foes[0],dx=f.home+(s.wave===4?14:4)*Math.sin((s.age+22)*.019+f.home)-s.x
  if(s.energy===10)pulses++
  step(s,{KeyZ:true,ArrowDown:s.y>-33,ArrowRight:dx>.3,ArrowLeft:dx<-.3,KeyX:s.energy===10})
  if(s.wave===4&&s.foes.length)assert.equal(s.phase,s.foes[0].hp<=55?2:1)
 }
 console.log({waves:[...waves],frames:s.t,hp:s.hp,pulses,result:s.end})
 assert.equal(waves.size,4);assert.equal(s.switches,1);assert.equal(s.end,'WON')
 step(s,{KeyR:true});assert.deepEqual(s,fresh())
})

