import {landscape,hitEvent} from './scenery.js'
const canvas=document.querySelector('canvas')
const skyLayer=canvas.cloneNode(),motion=canvas.cloneNode()
canvas.before(skyLayer)
canvas.after(motion)
skyLayer.id='sky'
canvas.id='terrain'
motion.id='motion'
let trees=[],c,terrainKey=''
let phase,ridgeLine,refreshAt=0,active=false

const still=matchMedia('(prefers-reduced-motion: reduce)')
let w,h,x,y,size
const effects=[]
function line(points,color,width=1,fill=false){
 c.beginPath()
 for(const [u,v] of points)c.lineTo(u,v)
 c.strokeStyle=c.fillStyle=color;c.lineWidth=width
 if(fill)c.fill();else c.stroke()
}
function dot(u,v,r,color){
 c.fillStyle=color;c.beginPath();c.arc(u,v,r,0,7);c.fill()
}
function glow(u,v,r,color){
 const g=c.createRadialGradient(u,v,0,u,v,r)
 g.addColorStop(0,color);g.addColorStop(1,'transparent')
 c.save();c.globalCompositeOperation='lighter';dot(u,v,r,g);c.restore()
}
function smooth(v){
 const t=Math.min(1,Math.max(0,v))
 return t*t*(3-2*t)
}
function mixColor(a,b,t){
 return '#'+[1,3,5].map(i=>{
  const v=parseInt(a.slice(i,i+2),16)
  return Math.round(v+(parseInt(b.slice(i,i+2),16)-v)*t).toString(16).padStart(2,'0')
 }).join('')
}
function paint(){
 const now=new Date(),hour=now.getHours()+now.getMinutes()/60+now.getSeconds()/3600
 phase=hour<5||hour>=19?3:hour<8?0:hour<16?1:2
 const step=still.matches?0:Math.floor(now.getTime()/800)
 const palettes=[
 ['#243c72','#495a91','#836693','#ee9989','#ffce9c','#fff0c1','#915f7f','#b27b89','#795e83','#433d67','#1d2447'],
 ['#134478','#2166a1','#317ab0','#62b6d9','#a5e2ed','#e1f6ee','#88c3c4','#71a6b5','#427f90','#245164','#102c46'],
 ['#17254c','#453d75','#764f81','#cc7180','#ff996a','#ffce80','#85405c','#985779','#603e66','#392e54','#171932'],
 ['#081431','#102652','#18346a','#315a9f','#766fae','#efa094','#252b5b','#585588','#393f75','#202e58','#0a1633']
 ]
 const keys=[[0,3],[4.5,3],[6,0],[8.5,1],[15.5,1],[17.75,2],[19.5,3],[24,3]]
 const end=keys.findIndex(([time])=>time>hour)
 const [a,i]=keys[end-1],[b,j]=keys[end]
 const blend=smooth((hour-a)/(b-a))
 const tones=palettes[i].map((v,k)=>mixColor(v,palettes[j][k],blend))
 const darkness=1-smooth((hour-4.5)/2.5)+smooth((hour-17)/2.5)
 let seed=43
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 const scale=w<620?.67:.5
 const width=Math.round(w*scale),height=Math.round(h*scale)
 if(canvas.width!==width||canvas.height!==height){
  for(const layer of [canvas,skyLayer,motion]){
   layer.width=width;layer.height=height
   layer.getContext('2d').setTransform(width/w,0,0,height/h,0,0)
  }
 }
 c=skyLayer.getContext('2d')
 c.setTransform(width/w,0,0,height/h,0,0)
 const sky=c.createLinearGradient(0,0,0,h)
 ;tones.slice(0,7).forEach((s,i)=>sky.addColorStop([0,.26,.49,.69,.80,.91,1][i],s))
 c.fillStyle=sky;c.fillRect(0,0,w,h)
 // 太陽と月は同じ時計で進む。山の奥に描いて稜線で隠す。
 const orbit=t=>({x:w*(.5-.385*Math.cos(Math.PI*t)),y:h*(.91-.754*Math.sin(Math.PI*t))})
 const sun=orbit((hour-5.5)/13)
 sun.radius=Math.min(w*.047,h*.04)
 if(hour>=5.5&&hour<=18.5){
  glow(sun.x,sun.y,h*.19,'#ffa15b80')
  dot(sun.x,sun.y,sun.radius,'#fff1bb')
 }
 const nightHour=hour<12?hour+24:hour
 const moon=orbit((nightHour-18)/12)
 moon.radius=Math.min(20,w*.037,h*.028)
 if(nightHour>=18&&nightHour<=30){
  c.globalAlpha=.28+.72*darkness
  glow(moon.x,moon.y,moon.radius*3.3,'#ffdf9744')
  c.save();c.translate(moon.x,moon.y);c.rotate(-.55)
  const r=moon.radius
  c.beginPath();c.arc(0,0,r,Math.PI/2,1.5*Math.PI)
  c.bezierCurveTo(-r*.66,-r*.56,-r*.66,r*.56,0,r)
  c.fillStyle='#fff1c4';c.fill();c.restore()
 }
 c.globalAlpha=1-darkness
 if(darkness<1){
  for(let i=0;i<9;i++){
   const u=(i*317+step*2)%(w+260)-130,v=h*[.17,.69,.14,.24,.73,.65,.76,.19,.61][i]
   c.fillStyle=phase===1?'#fffefa59':'#ffceab55'
   for(const [dx,dy,l] of [[0,0,94],[18,-4,65],[40,-8,29],[48,-12,14],[102,0,20],[-22,6,54]])
    c.fillRect(u+dx,v+dy,l,4)
  }
 }
 c.globalAlpha=1
 const shade=c.createRadialGradient(w*.5,h*.41,0,w*.5,h*.41,Math.max(w*.4,h*.47))
 shade.addColorStop(0,'#04193655');shade.addColorStop(1,'#04193600')
 c.fillStyle=shade;c.fillRect(0,0,w,h)
 for(let i=0;i<w*h/1250;i++){
  const a=rand()*w,b=rand()*h*.84,r=rand()**5*1.35+.32
  const alpha=(.34+rand()*.66)*(1-b/h)
  if(!darkness||b>h*.75|| (a>w*.21&&a<w*.79&&b>h*.2&&b<h*.62))continue
  c.globalAlpha=alpha*darkness*(.78+.22*Math.sin(step*.8+i))
  dot(a,b,r,'#ebffff')
  if(r>1.35){
   glow(a,b,9,'#7abcdcaa')
   line([[a,b-4],[a,b+4]],'#fff',.65);line([[a-4,b],[a+4,b]],'#fff',.65)
  }
 }
 c.globalAlpha=1
 refreshAt=performance.now()+800
 if(ridgeLine)Object.assign(ridgeLine,{sun,moon,darkness})
 const key=[w,h,...tones.slice(7)].join('/')
 if(key===terrainKey)return
 terrainKey=key
 c=canvas.getContext('2d')
 c.setTransform(width/w,0,0,height/h,0,0)
 c.clearRect(0,0,w,h)
 x=w*(w<620?.81:.83)
 size=Math.min(h*.255,w*.385,275)
 const ground=h*.863
 y=ground-size
 trees=[]
 ridgeLine=Object.assign(new Float32Array(w+1),{sun,moon,darkness,far:new Float32Array(w+1)})
 for(let layer=0;layer<4;layer++){
  if(layer===3){
   const track=Math.floor(h*.927)
   c.fillStyle=tones[10]
   c.fillRect(0,track,w,3)
   for(let u=0;u<w;u+=40)c.fillRect(u,track,3,h-track)
  }
  const color=tones[7+layer]
  let noise=0
  for(let u=0;u<=w;u++){
   noise=noise*.963+rand()*1.7-.85
   const t=u/w
   const ridge=layer===3?.97-.108*Math.exp(-(((t-.84)/.17)**2))-.09*Math.exp(-((t/.18)**2)):
    .825+layer*.044+.026*Math.sin(t*9+layer*2)+.012*Math.sin(t*22+layer)+.006*Math.cos(t*51)
   const v=layer===3?Math.min(ridge*h+noise,ground-2+Math.max(0,Math.abs(x-u)-size*.13)*.65):ridge*h+noise
   if(layer===0)ridgeLine.far[u]=v
   if(layer===3)ridgeLine[u]=v
   c.fillStyle=color;c.fillRect(u,v,3,h)
   if(layer===3&&rand()<.22&&Math.abs(x-u)>size*.1){
    let s=rand()**3*size*.16+3
    trees.push({u,v,s,color})
   }
   if(layer===2&&rand()<.34){
    let a=v+rand()*h*.09,b=rand()*7+2
    c.fillStyle=tones[9];c.fillRect(u,a,b,h-a)
    if(rand()<.75){
     const tint=rand()>.3?'#ffca88':'#94c5ec'
     c.globalAlpha=.16+darkness*(.54+.3*Math.sin(u));c.fillStyle=tint;c.fillRect(u+1,a+2,rand()*2+1,1.5)
     if(darkness>.2)glow(u+1,a+3,5,'#ff9b4344');c.globalAlpha=1
    }
   }
  }
 }
 c.save();c.translate(x,y);c.scale(size/200,size/200)
 const steel='#0b1736'
 for(let i=0;i<8;i++){
  let a=40+i*20,b=a+20,p=2+i*i*.34,q=2+(i+1)**2*.34
  line([[-p,a],[q,b],[-q,b],[p,a]],steel,1.35)
  for(let sign of [-1,1])line([[sign*p,a],[sign*q,b]],steel,2.6)
 }
 line([[0,0],[0,42]],steel,3)
 for(const [v,r] of [[39,6],[69,9],[121,14],[163,20]]){
  line([[-r,v],[r,v]],steel,4);line([[-r,v-5],[r,v-5]],steel,.9)
  for(let j=-r;j<=r;j+=4)line([[j,v-5],[j,v]],steel,.75)
  dot(-r,v,1.6,'#ff926c');glow(-r,v,7,'#f5391888')
 }
 glow(0,0,25,'#ff7654');dot(0,0,5,'#ff8262');dot(0,0,3,'#fffce0')
 c.restore()

}
function signal(outgoing){
 if(still.matches)return
 addEffect({action:'pulse',start:performance.now(),duration:960,outgoing})
}
function drawPulse(now,pulse){
 const t=Math.min(1,(now-pulse.start)/960)
 const progress=pulse.outgoing?t:1-t
 c.save()
 for(let i=0;i<3;i++){
  const f=(progress-i*.10)/.8
  if(f<=0||f>=1)continue
  const r=f*Math.min(w*.68,h*.66)
  c.beginPath();c.arc(x,y,r,0,7)
  c.strokeStyle='rgba(193,244,255,'+(.76*(1-f))+')'
  c.lineWidth=2;c.stroke()
 }
 glow(x,y,44,'rgba(255,186,116,'+Math.max(0,1-progress*3)+')')
 c.restore()
}
const receive=()=>signal(false),transmit=()=>signal(true)
let tick,wake
function addEffect(effect){
 // 連打しても再生中の動きは残す。同じ場所での過度な重なりだけ抑える。
 if(effects.length>=24||effects.some(e=>e.action===effect.action&&
    e.outgoing===effect.outgoing&&effect.start-e.start<160&&
    (['pulse','tower','town'].includes(e.action)||Math.hypot(e.x-effect.x,e.y-effect.y)<18)))return
 effects.push(effect)
 schedule()
}
document.addEventListener('click',e=>{
 if(still.matches||e.target.closest('button,dialog,header,#wish')||document.querySelector('dialog[open]'))return
 const now=performance.now()
 const px=e.clientX,py=e.clientY
 const kind=hitEvent(px,py,now,w,h,ridgeLine)
 if(kind==='escape'){schedule();return}
 const town=Math.abs(px-w*.32)<w*.165&&Math.abs(py-ridgeLine[px|0])<19
 const tower=Math.abs(px-x)<Math.max(20,size*.13)&&py>=y-20&&py<y+size+5
 const mountain=py>=ridgeLine.far[px|0]-6
 const action=kind||(tower?'tower':town?'town':mountain?'trees':'star')
 addEffect({x:px,y:py,start:now,action,duration:{steam:1700,tower:1800,town:2400,trees:3300,star:1300}[action]})
})
function forest(now){
 const shakes=effects.filter(e=>e.action==='trees'&&now-e.start<1500)
 for(const {u,v,s,color} of trees){
  let shake=0
  for(const e of shakes){
   const dx=Math.abs(u-e.x)
   if(dx>=80)continue
   const age=(now-e.start)/1000
   shake+=Math.sin(age*18-dx*.03)*Math.exp(-age*3.6)*(1-dx/80)*s*.38
  }
  shake=Math.max(-s*.45,Math.min(s*.45,shake))
  for(let j=0;j<3;j++){
   const a=u+shake*j*.31
   line([[a-s*.18,v+3-j*s*.22],[u+shake*(.56+j*.22),v-s*.56-j*s*.22],[a+s*.18,v+3-j*s*.22]],color,1,true)
  }
 }
}
function glint(now,twinkle){
 const t=(now-twinkle.start)/twinkle.duration
 const px=twinkle.x,py=twinkle.y
 c.save()
 if(twinkle.action==='trees'){
  for(let i=0;i<5;i++){
   const f=(t-i*.043)/.82
   if(f<0||f>1)continue
   const start=Math.max(4,Math.min(w-4,Math.round(px+(i-2)*9)))
   const a=start+(px>w/2?-1:1)*f*(72+i*17)+15*Math.sin(f*4+i)*f
   const b=ridgeLine[start]-9-(100+11*i)*Math.pow(f,.82)+4*Math.sin(9*f+i)
   const wing=Math.sin(f*42+i)*4
   c.globalAlpha=Math.min(1,10*f,4*(1-f))
   line([[a-6,b-wing],[a-2,b-1],[a,b+1],[a+2,b-1],[a+6,b-wing]],'#07132b',1.8)
  }
 }else if(twinkle.action==='tower'){
  for(let i=0;i<3;i++){
   const a=(t-i*.14)/.72
   if(a<0||a>1)continue
   c.globalAlpha=(1-a)*.8
   c.beginPath();c.arc(x,y,4+a*65,0,Math.PI*2);c.strokeStyle='#bff8ff';c.lineWidth=1.6;c.stroke()
  }
  glow(x,y,22,'#a0ecff')
 }else if(twinkle.action==='town'){
  for(const [i,d] of [-.134,-.093,-.066,.065,.11,.143].entries()){
   const a=t*2-i*.12
   if(a<=0||a>=1)continue
   const xx=Math.floor(w*.32)+Math.floor(w*d),yy=ridgeLine[xx]-4
   c.globalAlpha=Math.sin(a*Math.PI)
   glow(xx,yy,16,'#ffb051cc')
   for(const j of [-3,3])dot(xx+j,yy,1.8,'#fff7be')
  }
 }else if(twinkle.action==='steam'){
  for(let i=0;i<5;i++){
   const a=(t-.075*i)/.70
   if(a<=0||a>=1)continue
   c.globalAlpha=.76*Math.sin(a*Math.PI)*(1-a)
   dot(px-28*a+5*Math.sin(a*6+i),h*.927-15-a*50,3+7*a,'#fff9ea')
  }
 }else{
 const k=Math.sin(Math.PI*Math.sqrt(t))
 const x=twinkle.x,y=twinkle.y-t*12
 c.save();c.globalAlpha=k
 glow(x,y,19,'#fff5b877')
 line([[x,y-10*k],[x+1.7,y-2],[x+7*k,y],[x+1.7,y+2],[x,y+10*k],[x-1.7,y+2],[x-7*k,y],[x-1.7,y-2]],'#fff4cd',1,true)
 c.restore()
 }
 c.restore()
}
function schedule(){
 cancelAnimationFrame(tick)
 clearTimeout(wake)
 if(document.hidden)return
 if(active||effects.length)tick=requestAnimationFrame(update)
 else wake=setTimeout(update,still.matches?60000:Math.max(30,refreshAt-performance.now()))
}
function update(){
 const now=performance.now()
 if(now>=refreshAt)paint()
 c=motion.getContext('2d')
 c.setTransform(motion.width/w,0,0,motion.height/h,0,0)
 c.clearRect(0,0,w,h)
 for(let i=effects.length-1;i>=0;i--){
  if(now-effects[i].start>=effects[i].duration)effects.splice(i,1)
 }
 forest(now)
 active=!still.matches&&landscape(c,w,h,ridgeLine,phase,now)
 for(const e of effects){
  if(e.action==='pulse')drawPulse(now,e)
  else glint(now,e)
 }
 schedule()
}
function restart(){
 refreshAt=0
 if(still.matches)effects.length=0
 update()
}
// キーボードの開閉中も、空・地形・動きの3層は同じ座標系のまま描く。
const composer=document.querySelector('#compose')
const viewport=window.visualViewport
let keyboardLock=false,settleTimer
function fitScene(){
 if(w===innerWidth&&h===innerHeight)return
 w=innerWidth
 h=innerHeight
 // 入力位置は背景と同じ高さを基準に、フォーカス前に決める。
 composer.classList.toggle('compact',w<=600||h<510||matchMedia('(pointer:coarse)').matches)
 document.body.style.setProperty('--scene-height',h+'px')
 for(const layer of [canvas,skyLayer,motion]){
  layer.style.width=w+'px'
  layer.style.height=h+'px'
 }
 restart()
}
function fitKeyboard(){
 if(composer.open){
  clearTimeout(settleTimer)
  keyboardLock=true
  const visible=viewport?.height||innerHeight
  document.body.style.setProperty('--visible-height',visible+'px')
 }else if(keyboardLock){
  clearTimeout(settleTimer)
  settleTimer=setTimeout(()=>{
   keyboardLock=false
   document.body.style.removeProperty('--visible-height')
   document.body.style.removeProperty('--pan')
   fitScene()
  },350)
 }
 if(keyboardLock){
  document.body.style.setProperty('--pan',(viewport?.offsetTop||0)+'px')
 }
}
composer.addEventListener('close',fitKeyboard)
viewport?.addEventListener('resize',fitKeyboard)
viewport?.addEventListener('scroll',fitKeyboard)
window.addEventListener('resize',()=>{
 if(innerWidth!==w||(!composer.open&&!keyboardLock))fitScene()
 fitKeyboard()
})
document.addEventListener('visibilitychange',restart)
still.addEventListener('change',restart)
fitScene()
export {receive,transmit,still,fitKeyboard}
