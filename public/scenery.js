import {moments,renderMoment} from './moments.js'
import {extras,passing} from './passing.js'
// 風景の中で、一度に一つだけ動かす。
const events=[
 ['birds','balloon','train'],
 ['birds','train','balloon'],
 ['train','birds','fireflies'],
 ['eyes','meteor','train','fireflies']
]
const seconds={birds:13,balloon:24,train:15,eyes:5,meteor:2.4,fireflies:9}
for(const [name,[duration,phases]] of Object.entries({...extras,...moments})){
 seconds[name]=duration
 for(const phase of phases)events[phase].push(name)
}
const bags=events.map(()=>[])
let showing,last,scene,due=performance.now()+4500
function moment(now,phase){
 if(scene && (now>=scene.end||scene.phase!==phase)){
  last=scene.name
  scene=null
  due=now+11000+Math.random()*17000
 }
 if(!scene&&now>=due){
  const bag=bags[phase]
  if(!bag.length)bag.push(...events[phase])
  const options=bag.filter(name=>name!==last)
  const name=options[Math.floor(Math.random()*options.length)]
  bag.splice(bag.indexOf(name),1)
  const abduct=name==='saucer'&&Math.random()<.2
  const duration=abduct?13500:seconds[name]*1000
  scene={name,abduct,phase,end:now+duration,duration,side:Math.random()<.5,offset:Math.random(),pair:name==='eyes'&&Math.random()<.35}
 }
 return scene
}
const distant=new Set(['plane','heli','airship','paper','glider','balloon','birds','party','parachute','kite','spaceStation','saturn','santa','saucer'])
const aerial=document.createElement('canvas')
const streets=[-.134,-.093,-.066,.065,.11,.143]
function landscape(c,w,h,ridge,phase,now){
 const event=moment(now,phase)
 showing=event
 const houseScale=Math.min(1.9,Math.max(1.5,w/550))
 const roofs=streets.map(d=>{
  const x=Math.floor(Math.floor(w*.32)+w*d)
  return {x,y:Math.round(ridge[x])+2-9*houseScale}
 })
 if(ridge.darkness>0){
  c.save();c.globalAlpha=ridge.darkness
  const t=event?.abduct?1-(event.end-now)/event.duration:0
  c.save()
  for(const [i,d] of streets.entries()){
   const x=roofs[i].x,y=Math.round(ridge[x])+2
   const k=houseScale
   c.save()
   c.translate(x,y);c.scale(k,k)
   c.fillStyle='#091329'
   c.fillRect(-4,-5,8,6)
   c.beginPath();c.moveTo(-5,-5);c.lineTo(0,-9);c.lineTo(5,-5);c.fill()
   const delay=Math.abs(d)*.36
   c.globalAlpha=ridge.darkness*Math.max(event?.failed!=null?Math.min(1,(t-event.failed)*8):0,Math.min(1,Math.max(0,(.344+delay-t)*28,(t-.77-delay)*12)))
   c.fillStyle=i%3?'#ffc479':'#a2cce3'
   c.fillRect(-3,-4,1.6,2);c.fillRect(1,-4,1.6,2)
   c.restore()
  }
  c.restore();c.restore()
 }
 if(!event)return false
 const {name,end,duration,side,offset}=event
 const soften=distant.has(name)||moments[name]?.[2]===2
 const original=c
 if(soften){
  if(aerial.width!==c.canvas.width||aerial.height!==c.canvas.height){
   aerial.width=c.canvas.width;aerial.height=c.canvas.height
  }
  c=aerial.getContext('2d')
  c.setTransform(original.getTransform())
  c.clearRect(0,0,w,h)
 }
 const t=1-(end-now)/duration
 const fade=Math.min(1,t*9,(1-t)*9)
 const unit=Math.min(2.5,Math.max(1.5,w/550))
 function rect(x,y,a,b,color){
  c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),a,b)
 }
 function light(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,'transparent')
  rect(x-r,y-r,r*2,r*2,g)
 }
 c.save()
 c.globalAlpha=fade
 if(moments[name])renderMoment({c,w,h,phase,t,event,unit,rect,light,ridge,fade})
 else if(extras[name])passing({c,w,h,roofs,phase,t,event,unit,rect,light,ridge,fade})
 else if(name==='eyes'){
  const start=Math.floor(w*(side?.055+offset*.08:.73+offset*.2))
  function eyes(x,depth,time,blinks){
   if(time<=0||time>=1)return
   const y=Math.min(h-10,Math.max(ridge[x-4],ridge[x],ridge[x+4])+depth)
   // 最初はすぐ開き、最後はゆっくり閉じる。
   let open=Math.min(1,time/.025,(1-time)/.11)
   for(const blink of blinks){
    open=Math.min(open,Math.max(0,(Math.abs(time-blink)-.014)/.022))
   }
   if(open<=0)return
   const d=Math.min(2.8,unit+0.8)
   c.globalAlpha=.78*open
   for(const sign of [-1,1]){
    const u=x+sign*3.6
    light(u,y,4,'#ffd88935')
    rect(u-d/2,y-d*open/2,d,d*open,'#ffe2a0')
   }
  }
  eyes(start,18,t,[.28,.61,.69])
  if(event.pair){
   const gap=Math.round(Math.min(w*.095,68))
   eyes(start+(side||start<w*.82?gap:-gap),31,(t-.18)/.75,[.38,.76])
  }
 }else if(name==='train'){
  const track=Math.floor(h*.927)
  c.beginPath();c.moveTo(0,0);c.lineTo(w,0)
  for(let i=w;i>=0;i-=2)c.lineTo(i,ridge[i]-1)
  c.closePath();c.clip()
  // 車両は手前の山に隠れる
  if(side){c.translate(w,0);c.scale(-1,1)}
  const k=Math.min(unit,h/350)
  c.translate((w+125*k)*t,track)
  c.scale(k,k)
  for(let i=0;i<4;i++){
   const u=-29*(i+1)
   rect(u,-7,28,6,'#28334b')
   rect(u+1,-8,26,1,'#dbb19b')
   rect(u,-3,28,1,'#cb6548')
   for(let j=0;j<6;j++)rect(u+2+j*4,-6,3,2,phase===1?'#b6e7eb':'#ffdb89')
   rect(u+3,-1,3,1,'#07192a');rect(u+21,-1,3,1,'#07192a')
  }
  light(0,-4,8,'#ffd67ba8');rect(-2,-5,2,2,'#fff9c0')
  rect(-116,-4,2,2,'#ff704a')
 }else if(name==='birds'){
  for(let i=0;i<5;i++){
   const v=i%2?1:-1
   const x=(w+190)*t-30-i*23,y=h*(.18+offset*.04)+Math.sin(t*7+i*.4)*9+v*i*5
   c.save();c.translate(side?x:w-x,y);c.scale(unit*.77,unit*.77)
   const wing=Math.sin(t*58+i*2)>0?-1:1
   for(const d of [-1,1]){
    rect(d*2-1,wing,2,1.4,'#172740')
    rect(d*4-1,wing*2,2,1.35,'#172740')
   }
   rect(-1,0,2,1.5,'#172740');c.restore()
  }
 }else if(name==='balloon'){
  c.translate(w*(.06+t*.21),h*(.73-t*.16)+Math.sin(t*13)*4)
  c.scale(unit,unit)
  for(let j=0;j<14;j++){
   const r=[3,5,6,7,7,7,7,6,6,5,4,3,2,2][j]
   rect(-r,j,2*r,1.2,'#bc5b48');rect(-r*.46,j,Math.round(r*.92),1.2,'#ffcb84')
  }
  rect(-2,14,1,2,'#53405a');rect(1,14,1,2,'#53405a');rect(-2,16,4,3,'#462e40')
 }else if(name==='meteor'){
  const x=w*(.65+offset*.32)-t*Math.min(w*.43,390),y=h*(.06+t*.18)
  c.globalAlpha=fade*.8
  for(let i=0;i<38;i++){
   c.globalAlpha=fade*(1-i/38)**2
   rect(x+i*2,y-i*2*h*.18/Math.min(w*.43,390),2,1.8,'#d4f7ff')
  }
  c.globalAlpha=fade
  light(x,y,10,'#a8edff');rect(x,y,3,3,'#f2ffff')
 }else{
  for(let i=0;i<9;i++){
   const x=w*(.1+offset*.34+i*.028)+Math.sin(t*7+i)*10
   const y=h*(.98-t*.09)+Math.cos(i*2+t*5)*10
   c.globalAlpha=fade*(.5+.5*Math.sin(t*12+i*4))
   light(x,y,9,'#ebf68aaf');rect(x,y,2.3,2.3,'#fffdad')
  }
 }
 c.restore()
 if(soften){
  c.save()
  c.globalCompositeOperation='source-atop'
  c.globalAlpha=.23+ridge.darkness*.09
  c.resetTransform()
  c.drawImage(document.getElementById('sky'),0,0,aerial.width,aerial.height)
  c.restore()
  original.save()
  original.resetTransform()
  original.filter='saturate(68%)'
  original.drawImage(aerial,0,0)
  original.restore()
 }
 return true
}
function hitEvent(px,py,now,w,h,ridge){
 const e=showing
 if(!e)return
 const t=1-(e.end-now)/e.duration
 if(e.name==='saucer'&&e.abduct&&e.failed==null&&t>.31&&t<.78){
  const field=Math.floor(w*.32),bottom=ridge[field]+4
  if(Math.abs(px-field)<44&&py>bottom-Math.min(h*.24,175)-24&&py<bottom+12){
   e.failed=t
   return 'escape'
  }
 }
 const k=Math.min(2.5,Math.max(1.5,w/550),h/350)
 const trains={train:[0,125,116],steam:[0,145,128],freight:[0,272,258],streetcar:[22,52,29],circus:[22,137,105],snowplow:[22,52,18],railSurvey:[22,52,18],trolley:[22,52,27]}
 const spec=trains[e.name]
 if(!spec)return
 const head=t*(w+spec[1]*k)-spec[0]*k
 const behind=head-(e.side?w-px:px)
 if(behind>=-12&&behind<=spec[2]*k+12&&Math.abs(py-(h*.927-5*k))<21&&py<ridge[Math.floor(px)]+10)return 'steam'
}
export {landscape,hitEvent}
