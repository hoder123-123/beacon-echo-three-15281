export function fresh(){
 return {t:0,x:0,y:-26,hp:5,safe:0,energy:0,pulse:0,shots:[],bullets:[],wave:1,age:0,phase:1,switches:0,end:'',foes:spawn(1)}
}
function spawn(w){
 return (w===4?[0]:[-18,0,18]).map((home,i)=>{
  let hp=w===4?110:6+w*2
  return {home,x:home,y:w===4?23:19+6*(i%2),hp,max:hp,r:w===4?5:2.8}
 })
}
export function step(s,k={}){
 if(k.KeyR)return Object.assign(s,fresh())
 if(s.end)return s
 s.t++;s.age++;s.safe=Math.max(0,s.safe-1);s.pulse=Math.max(0,s.pulse-1)
 const dx=+!!k.ArrowRight-!!k.ArrowLeft, dy=+!!k.ArrowUp-!!k.ArrowDown
 const v=(k.ShiftLeft?.22:.5)/Math.max(1,Math.hypot(dx,dy))
 s.x=Math.min(28,Math.max(-28,s.x+dx*v));s.y=Math.min(36,Math.max(-36,s.y+dy*v))
 if(k.KeyX&&s.energy>=10){s.energy=0;s.bullets=[];s.pulse=24}
 if(k.KeyZ&&s.t%5===1)s.shots.push({x:s.x,y:s.y+1})
 const boss=s.wave===4
 for(const f of s.foes){
  f.x=f.home+(boss?14:4)*Math.sin(s.age*.019+f.home)
  if(s.age% (boss?(s.phase===2?14:22):58-s.wave*9)===0 && !s.pulse){
   let n=boss?12+s.phase*3:5+s.wave
   for(let i=0;i<n;i++){
    let a=s.age*.024+i*Math.PI*2/n
    s.bullets.push({x:f.x,y:f.y,vx:.24*Math.cos(a),vy:.24*Math.sin(a)})
   }
   if(s.wave>1){
    let a=Math.atan2(s.y-f.y,s.x-f.x)
    s.bullets.push({x:f.x,y:f.y,vx:.32*Math.cos(a),vy:.32*Math.sin(a),aim:true})
   }
  }
 }
 s.shots=s.shots.filter(b=>{
  b.y+=1.25
  let hit=s.foes.find(f=>f.hp>0&&Math.hypot(b.x-f.x,b.y-f.y)<f.r+.5)
  if(hit){hit.hp--;hit.flash=4;return false}
  return b.y<40
 })
 s.foes=s.foes.filter(f=>f.hp>0)
 for(let f of s.foes){
  if(f.flash)f.flash--
  if(boss&&f.hp<=f.max/2&&s.phase===1){s.phase=2;s.switches++}
 }
 s.bullets=s.bullets.filter(b=>{
  b.x+=b.vx;b.y+=b.vy
  const d=Math.hypot(s.x-b.x,s.y-b.y)
  if(d<1.1){if(!s.safe){s.hp--;s.safe=90}return false}
  if(d<3.6&&!b.grazed){b.grazed=true;s.energy=Math.min(10,s.energy+1)}
  return Math.abs(b.x)<31&&Math.abs(b.y)<41
 })
 if(s.hp<=0)s.end='LOST'
 else if(!s.foes.length){
  if(boss)s.end='WON'
  else{s.foes=spawn(++s.wave);s.age=0;s.bullets=[];s.shots=[]}
 }
 return s
}
