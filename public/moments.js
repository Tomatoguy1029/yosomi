import {fireworks} from './passing.js'
// 各行は名前、秒数、時間帯（0 朝、1 昼、2 夕、3 夜）。
const groups=[
 [
  ['cycle',14,'012'],['handcar',18,'012'],['runner',14,'0123'],['streetcar',17,'0123'],
  ['circus',22,'012'],['lanternWalk',19,'23'],['bridgeLights',10,'23'],['snowplow',17,'012'],
  ['trolley',14,'0123'],['railSurvey',15,'23'],['railBike',16,'012']
 ],[
  ['tent',15,'023'],['bonfire',12,'23'],['postbox',11,'012'],['swing',17,'012'],
  ['picnic',13,'01'],['pinwheel',12,'012'],['summit',13,'012'],['well',13,'01'],
  ['soap',12,'012'],['telescope',16,'23'],['snowman',12,'0123']
 ],[
  ['drone',14,'0123'],['zeppelinBoat',21,'023'],['umbrella',16,'012'],['rocket',10,'0123'],
  ['loop',14,'01'],['floatingRock',21,'0123'],['witch',12,'23'],['copterSeed',12,'01'],
  ['skyLetter',12,'0123'],['windsockFish',16,'012'],['spaceCapsule',13,'23']
 ],[
  ['mistfall',17,'0123'],['sunshaft',16,'01'],['dust',12,'012'],['cloudShadow',19,'012'],
  ['firstFrost',15,'03'],['puddle',11,'0123'],['waveGrass',12,'012'],['butterflies',11,'01'],
  ['wildflowers',14,'012'],['mushrooms',14,'23'],['tumbleweed',10,'012']
 ],[
  ['starBloom',10,'3'],['moonVeil',18,'3'],['eclipse',17,'01'],['saturn',18,'3'],
  ['infinity',14,'3'],['starTrail',17,'3'],['starBridge',14,'23'],['distantFestival',14,'23'],
  ['spaceStation',21,'3'],['orbDance',13,'23'],['skyWhale',18,'3']
 ],[
  ['scarf',13,'012'],['towerLift',16,'0123'],['inspection',11,'23'],['beacon',12,'23'],
  ['swallows',11,'012'],['parcels',12,'0123'],['windSock',13,'012'],['bunTing',14,'0123'],
  ['mirror',9,'01'],['bell',12,'0123'],['littleStars',11,'3']
 ]
]
export const moments=Object.fromEntries(groups.flatMap((items,group)=>items.map(([name,seconds,phases])=>[name,[seconds,phases,group]])))

export function renderMoment({c,w,h,phase,t,event,unit,rect,light,ridge,fade}){
 const {name:n,side,offset}=event
 const group=moments[n][2]
 const pi=Math.PI,tau=2*pi,s=Math.sin,q=Math.cos
 const mix=(a,b,f)=>a+(b-a)*f
 const smooth=v=>{const k=Math.min(1,Math.max(0,v));return k*k*(3-2*k)}
 const sky='#b8ecfc',navy='#102039',ink='#091629',red='#ed7158',gold='#ffce78',white='#fff3d7',mint='#80e5cd',rose='#ffadc0'
 const colors=[red,gold,mint,sky,rose]
 const u=Math.min(unit,h/330),sign=side?1:-1
 const track=Math.floor(.927*h)
 const towerX=w*(w<620?.81:.83),towerH=Math.min(h*.255,w*.385,275),towerY=h*.863-towerH
 const hill=Math.floor(w*(.075+offset*.082))
 const base=ridge[hill]+1
 function stroke(points,color=ink,width=1,fill=false){
  c.beginPath()
  for(const [a,b] of points)c.lineTo(a,b)
  c.strokeStyle=c.fillStyle=color;c.lineWidth=width
  if(fill)c.fill();else c.stroke()
 }
 const poly=(pts,color)=>stroke(pts,color,1,true)
 function circle(x,y,r,color,solid=true,width=1){
  c.beginPath();c.arc(x,y,Math.max(.01,r),0,tau)
  c.strokeStyle=c.fillStyle=color;c.lineWidth=width
  if(solid)c.fill();else c.stroke()
 }
 function lamp(x,y,color=gold,k=3){
  light(x,y,k*2,color+'88');circle(x,y,k*.42,color)
 }
 function star(x,y,k,color){
  poly([[x,y-k],[x+k*.28,y-k*.23],[x+k*.85,y],[x+k*.23,y+k*.2],[x,y+k],[x-k*.24,y+k*.2],[x-k*.85,y],[x-k*.24,y-k*.23]],color)
 }
 function local(x,y,z,rotation,fn){
  c.save();c.translate(x,y);c.rotate(rotation);c.scale(z,z);fn();c.restore()
 }
 function wheel(x,y,r,p){
  circle(x,y,r,ink,false,1.2)
  stroke([[x-r*s(p),y-r*q(p)],[x+r*s(p),y+r*q(p)]],ink,.7)
 }
 function person(x,y,col,stride=0){
  circle(x,y-7,1.55,ink)
  rect(x-1,y-6,2,4,col)
  stroke([[x-stride,y],[x,y-3],[x+stride,y]],ink,1.2)
 }
 function flag(x,y,color){
  stroke([[x,y],[x,y-15]],ink,1)
  for(let i=0;i<10;i++)rect(x+i,y-15+s(i*.61-t*21),1.2,5-i*.33,color)
 }
 function blade(x,y,size,col){
  poly([[x,y],[x-size*.27,y-size*.7],[x,y-size],[x+size*.27,y-size*.6]],col)
 }
 if(group===0){
  c.beginPath();c.moveTo(0,0);c.lineTo(w,0)
  for(let i=w;i>=0;i--)c.lineTo(i,ridge[i])
  c.closePath();c.clip()
  if(side){c.translate(w,0);c.scale(-1,1)}
  if(n==='bridgeLights'){
   for(let i=0;i<26;i++){
    const a=i*w/25
    c.globalAlpha=fade*smooth(t*6-i*.12)*smooth((1-t)*6-(25-i)*.12)
    rect(a,track-7,1,7,ink);lamp(a,track-7,white,3)
   }
   return
  }
  const tail=n==='circus'?115:n==='lanternWalk'?75:30
  c.translate(-22*u+(w+(22+tail)*u)*t,track);c.scale(u,u)
  if(n==='cycle'||n==='railBike'){
   const tandem=n==='railBike',back=tandem?-16:-7
   wheel(back,-3,3,t*100);wheel(6,-3,3,t*100)
   stroke([[back,-3],[back+3,-8],[3,-8],[6,-3],[back,-3]],red,1)
   for(const a of tandem?[-11,-2]:[-2]){
    person(a,-5,a< -5?gold:mint,s(t*50)*1.8)
    stroke([[a,-10],[a+5,-8]],ink)
   }
   if(tandem)flag(back,-4,red)
  }else if(n==='runner'||n==='lanternWalk'){
   const count=n==='runner'?1:5
   for(let i=0;i<count;i++){
    const b=s(t*(count===1?118:68)+i)
    person(-i*12,-Math.abs(b),colors[i],b*2.5)
    if(count===1)stroke([[-1,-6],[-6,-6+b],[-9,-5]],red,1.5)
    else{stroke([[3-i*12,-3],[3-i*12,-13]],ink);lamp(3-i*12,-13,colors[i],3)}
   }
  }else if(n==='handcar'){
   for(const a of [-6,6]){wheel(a,-2,2,t*88);person(a,-4,red,1)}
   rect(-9,-4,18,2,ink);rect(-1,-10,2,6,ink)
   const v=s(t*46)*2
   stroke([[-6,-10+v],[6,-10-v]],gold,1.2)
  }else if(n==='circus'){
   for(let i=0;i<5;i++){
    const a=-21*i
    rect(a-18,-9,19,8,colors[i])
    for(let j=0;j<4;j++)rect(a-18+j*5,-9,2,6,white)
    poly([[a-20,-9],[a-10,-15],[a+1,-9]],colors[i])
    for(const d of [-15,-4])wheel(a+d,-1.5,1.6,t*90)
    if(!i)flag(a-10,-14,red)
   }
  }else{
   const tram=n==='streetcar',survey=n==='railSurvey'
   const len=tram?29:17
   rect(-len,-9,len,8,tram?red:survey?navy:gold)
   rect(-len,-10,len,1,ink)
   for(let j=-len+2;j<-2;j+=5)rect(j,-8,3,4,phase>1?white:navy)
   for(const j of [-len+3,-4])wheel(j,-1.6,1.6,t*81)
   lamp(-1,-4,white,2)
   if(tram)stroke([[-18,-10],[-14,-14],[-8,-14],[-13,-10]],ink)
   if(survey){
    poly([[0,-4],[27,-4+3*s(t*36)],[28,0]],'#ffe29a4d')
    lamp(-8,-11,red,2+s(t*30))
   }
   if(n==='snowplow'){
    poly([[0,-6],[6,0],[0,0]],red)
    for(let i=0;i<16;i++){const a=(i*.618+t*6)%1;rect(4+a*10,-s(a*pi)*8,1.2,1.2,white)}
   }
   if(n==='trolley'){
    rect(-24,-5,7,4,navy);rect(-26,-2,10,1,ink)
    for(let i=0;i<4;i++)rect(-23+i*2,-8+s(i+t*21),2,4,colors[i])
    flag(-16,-8,red)
   }
  }
 }else if(group===1){
  c.translate(hill,base);c.scale(u,u)
  const sway=s(t*16)
  if(n==='tent'){
   poly([[-17,0],[-5,-16],[7,0]],gold);poly([[-5,-16],[6,-14],[16,0],[7,0]],red)
   poly([[-11,0],[-5,-11],[-1,0]],ink);lamp(11,-4,gold,3+sway)
   for(let i=0;i<4;i++)lamp(-17+i*9,-14-s(i)*3,colors[i],1.5)
  }else if(n==='bonfire'){
   light(0,-4,18+2*s(t*47),'#ff77396e')
   stroke([[-6,0],[5,-3]],ink,2);stroke([[6,0],[-5,-3]],ink,2)
   for(let i=-3;i<=3;i++)rect(i,-6-3*s(t*40+i*4),1.4,5,i%2?red:gold)
   for(let i=0;i<8;i++){const a=(t*3+i/8)%1;rect(6*a*s(i+a*6),-5-a*19,1,1,gold)}
  }else if(n==='postbox'){
   rect(-1,-12,2,12,ink);rect(-6,-16,12,10,red);rect(-4,-14,8,2,ink)
   local(-26*(1-smooth(t*1.6)),-13-18*(1-smooth(t*1.6)),1,sway*.3,()=>{
    if(t<.62){rect(-4,-2,8,5,white);stroke([[-4,-2],[0,1],[4,-2]],red,.7)}
   })
   if(t>.62)flag(5,-9,gold)
  }else if(n==='swing'){
   stroke([[-12,0],[-10,-21],[10,-21],[12,0]],navy,2)
   local(0,-21,1,s(t*17)*.47,()=>{
    for(const x of [-4,4])stroke([[x,0],[x,16]],white,.8)
    rect(-6,16,12,2,red)
   })
  }else if(n==='picnic'){
   rect(-17,-2,34,3,rose);rect(-11,-8,8,6,'#c48759')
   circle(-7,-8,3,ink,false)
   rect(5,-7,5,5,white)
   for(let i=0;i<4;i++){const a=(i/4+t*3)%1;rect(7+2*s(7*a),-8-9*a,2,1,'#fff8')}
  }else if(n==='pinwheel'){
   rect(-1,-17,2,17,navy)
   local(0,-17,1,t*19+sway*.25,()=>{for(let i=0;i<4;i++){blade(0,0,9,colors[i]);c.rotate(pi/2)}})
   circle(0,-17,2,white)
  }else if(n==='summit'){
   flag(0,0,red)
   person(-7,0,gold,1)
   stroke([[-8,-5],[-12,-8+sway*2]],ink,1.6)
  }else if(n==='well'){
   rect(-7,-5,14,6,'#49566b')
   for(const a of [-6,6])rect(a,-14,1,12,ink)
   poly([[-9,-13],[0,-19],[9,-13]],red)
   const b=-7+3*s(t*10)
   stroke([[0,-14],[0,b]],ink);rect(-2,b,4,3,gold)
  }else if(n==='soap'){
   for(let i=0;i<12;i++){
    const a=(i*.617+t*1.45)%1,x=24*a+5*s(t*12+i),y=-a*74,r=1.6+i%4
    c.globalAlpha=fade*s(a*pi)*.85
    circle(x,y,r,sky,false,.8);rect(x-r*.5,y-r*.6,1,1,white)
   }
  }else if(n==='telescope'){
   stroke([[-7,0],[0,-11],[7,0]],sky,1.4)
   local(0,-11,1,-.71+sway*.16,()=>{rect(-6,-2,17,4,white);rect(9,-3,3,6,navy);lamp(12,0,sky,2)})
  }else{
   circle(0,-5,6,white);circle(0,-13,4,white);rect(-5,-17,10,1,ink);rect(-3,-21,6,4,ink)
   rect(-4,-10,9,2,red);rect(1,-14,1,1,ink);rect(3,-13,3,1,'#ff8937')
   for(let i=0;i<7;i++)rect(i+4,-10+s(i-t*14),1.3,2,red)
  }
 }else if(group===2){
  const f=side?1-t:t
  const x=mix(-55,w+55,f),y=h*(.155+.045*offset)+s(t*11)*7
  if(n==='rocket'){
   const k=smooth(t)
   c.translate(.125*w+k*.08*w,h*(.81-.89*k));c.scale(u,u);c.rotate(.12)
   for(let i=0;i<12;i++){
    c.globalAlpha=fade*(1-i/12)*.42
    circle(s(t*28+i)*i*.25,10+i*4,2+i*.42,white)
   }
   c.globalAlpha=fade
   poly([[-4,6],[0,13+2*s(t*52)],[4,6]],gold)
   poly([[0,-11],[4,-2],[6,7],[0,5],[-6,7],[-4,-2]],red)
   rect(-3,-5,6,10,white);circle(0,-2,1.7,navy)
  }else if(n==='spaceCapsule'){
   c.translate(w*(.18+.04*s(t*5)),mix(h*.12,h*.78,t));c.scale(u,u)
   c.rotate(.13*s(t*16))
   for(let i=-9;i<=9;i++)rect(i,-15-Math.sqrt(82-i*i),1.2,Math.sqrt(82-i*i),i%4?red:white)
   for(const i of [-9,0,9])stroke([[i,-15],[0,-3]],sky)
   poly([[-3,-4],[3,-4],[6,3],[-6,3]],white);rect(-6,3,12,2,ink);circle(0,0,1.6,navy)
  }else if(n==='loop'){
   const r=Math.min(w*.083,h*.052)
   function pos(a){
    if(a<.3)return [mix(-30,w*.56,a/.3),y]
    if(a>.68)return [mix(w*.56,w+30,(a-.68)/.32),y]
    const angle=(a-.3)/.38*tau
    return [w*.56+r*s(angle),y+r*(q(angle)-1)]
   }
   for(let i=1;i<60;i++){
    const a=t-i/230
    if(a>0)stroke([pos(a),pos(a+1/230)],'rgba(255,255,255,'+(.45*(1-i/60))+')',2)
   }
   local(...pos(t),u,t<.3||t>.68?0:-(t-.3)/.38*tau,()=>{
    rect(-8,-1,16,3,red);rect(-3,-4,4,8,white);rect(-8,-4,2,4,red)
   })
  }else{
   c.translate(x,y);c.scale(side?-u:u,u)
   if(n==='drone'){
    rect(-9,-1,18,2,ink);rect(-3,-2,6,5,navy)
    for(const a of [-8,8]){const r=3+2*q(t*78);rect(a-r,-3,2*r,1,white);lamp(a,0,a<0?red:mint,2)}
    stroke([[-3,1],[0,8],[3,1]],ink)
    rect(-4,7,8,6,gold);rect(-1,7,2,6,red)
   }else if(n==='zeppelinBoat'){
    c.rotate(.06*s(t*13))
    poly([[-18,0],[16,0],[11,6],[-12,6]],'#824857')
    rect(-1,-18,1,20,ink)
    poly([[0,-18],[12,-3],[0,-3]],white);poly([[-3,-15],[-13,-2],[-3,-2]],gold)
    for(let i=-2;i<=2;i++)lamp(i*4,3,gold,1.6)
    for(let i=0;i<7;i++)rect(-18-i*3,s(i+t*12)+2,1.5,1.5,sky)
   }else if(n==='umbrella'){
    c.rotate(.37*s(t*10))
    stroke([[0,0],[0,11],[3,12],[4,10]],gold,1.6)
    for(let i=-10;i<=10;i++)rect(i,-Math.sqrt(104-i*i)*.77,1.3,Math.sqrt(104-i*i)*.77+1,Math.floor((i+10)/5)%2?rose:red)
   }else if(n==='floatingRock'){
    poly([[-16,0],[14,0],[7,8],[2,7],[-3,15],[-12,7]],'#50506c')
    rect(-16,-2,30,3,'#6fbe88');rect(-5,-11,2,10,'#533956')
    for(const i of [0,-4,-8])poly([[-12,-6+i],[-4,-15+i],[4,-6+i]],'#34776b')
    for(let j=0;j<12;j++)rect(7+1.4*s(j*.6+t*18),j*2,1.5,1.5,'#b3edffad')
   }else if(n==='witch'){
    stroke([[-13,3],[12,0]],'#bf8968',1.5)
    poly([[-10,3],[-18,-1],[-17,7]],gold)
    poly([[-8,2],[1,-6],[4,2]],ink);circle(1,-7,3,ink)
    rect(-5,-10,12,1,ink);poly([[-3,-10],[0,-17],[4,-10]],ink)
    for(let i=0;i<9;i++)rect(-1-i,-5+s(i*.6+t*24),1.4,1.5,red)
   }else if(n==='copterSeed'){
    c.rotate(t*21)
    for(let i=0;i<2;i++){
     poly([[0,0],[5,-14],[10,-11],[7,-6]],i?'#d4935a':'#f5c980')
     circle(0,0,2,'#7d4e46');c.rotate(pi*.62)
    }
   }else if(n==='skyLetter'){
    c.rotate(.12*s(t*28));rect(-7,-5,14,10,white)
    stroke([[-7,-5],[0,1],[7,-5]],red)
    circle(0,0,1.6,red)
    for(const j of [-1,1])poly([[j*7,-2],[j*17,-5+5*s(t*42)],[j*12,1],[j*7,2]],sky)
   }else{
    for(let i=0;i<23;i++){
     const k=i<17?5-i*.2:i-16
     rect(10-i,2*s(i*.35+t*23)-k,1.4,k*2,i<4?red:colors[Math.floor(i/4)%5])
    }
    circle(8,s(t*23)*2-1,1,ink)
   }
  }
 }else if(group===3){
  if(n==='mistfall'){
   for(let i=0;i<18;i++){
    const a=(i/18+t*1.2)%1
    c.globalAlpha=fade*s(a*pi)*.45
    local(w*(.32+.08*s(i*9)),h*(.79+.15*a),1,0,()=>{c.scale(3,1);light(0,0,26,'#efeaff66')})
   }
  }else if(n==='sunshaft'){
   const {x,y}=ridge.sun
   for(let i=0;i<6;i++){
    const a=.13+i*.26+t*.19,r=Math.min(h*.45,w*.29)
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,'#fff4bf44');g.addColorStop(1,'#fff6dd00')
    poly([[x,y],[x+r*s(a),y+r*q(a)],[x+r*s(a+.14),y+r*q(a+.14)]],g)
   }
  }else if(n==='dust'||n==='tumbleweed'){
   if(n==='dust'){
    for(let i=0;i<48;i++){
     const a=(t*1.6+i*.618)%1
     const x=w*(.10+.23*t)+20*a*s(a*26+t*14+i),y=h*.83-68*a
     c.globalAlpha=fade*s(a*pi)*.64
     rect(x,y,3,2,'#ffdbad')
    }
   }else{
    const a=t*9%1,x=Math.floor(w*(.02+.60*t))
    local(x,ridge[x]-8-18*s(a*pi),u,t*43,()=>{
     for(let i=0;i<7;i++)stroke([[4*s(i),5*q(i)],[0,0],[3*q(i),4*s(i)]],'#c0975e',.95)
     circle(0,0,3,'#7d5c40',false)
    })
   }
  }else if(n==='cloudShadow'){
   c.save();c.beginPath();c.moveTo(0,h)
   for(let i=0;i<w;i+=2)c.lineTo(i,ridge[i])
   c.lineTo(w,h);c.clip()
   const x=w*(1.4*t-.2)
   const g=c.createLinearGradient(x-w*.2,0,x+w*.2,0)
   g.addColorStop(0,'#06072d00');g.addColorStop(.5,'#030525aa');g.addColorStop(1,'#06072d00')
   rect(0,0,w,h,g);c.restore()
  }else if(n==='firstFrost'){
   for(let j=0;j<70;j++){
    const x=Math.floor(w*(.05+.54*j/70))
    c.globalAlpha=fade*smooth(4*t-j/30)*.53
    rect(x,ridge[x],3,1.5,sky)
    if(j%7===0)star(x,ridge[x]-2,2+1.7*s(j+t*18),white)
   }
  }else if(n==='puddle'){
   local(w*.84,h*.947,1,0,()=>{
    c.scale(1,.21);circle(0,0,Math.min(40,w*.085),'#6098cb77')
    for(let i=0;i<3;i++){const a=(t*4+i/3)%1;c.globalAlpha=fade*(1-a);circle(0,0,30*a,sky,false,1.6)}
   })
  }else if(n==='waveGrass'){
   for(let j=0;j<48;j++){
    const x=Math.floor(w*(.02+.19*j/48)),y=ridge[x]
    const wind=3+5*s(t*17-j*.12)
    stroke([[x,y+2],[x+wind*.4,y-5],[x+wind,y-8-j%5]],'#78a571',1.4)
    if(j%3===0)rect(x+wind,y-9-j%5,2,3,'#e0c380')
   }
  }else if(n==='butterflies'){
   for(let j=0;j<4;j++){
    const x=w*(.05+t*.15)+19*s(t*9+j),y=h*.73+24*q(t*17+j*4)
    const r=1+2*Math.abs(s(t*48+j))
    for(const d of [-1,1])circle(x+d*r,y,r,colors[j])
    rect(x,y-1,1,4,ink)
   }
  }else{
   for(let j=0;j<9;j++){
    const x=Math.floor((n==='mushrooms'?.73:.03)*w+j*Math.min(6*u,w*.027))
    const y=ridge[x]+(n==='mushrooms'?24:1)
    const growth=smooth(t*3-j*.17)*smooth((1-t)*4-j*.17)
    local(x,y,u*growth,.09*s(t*12+j),()=>{
     rect(-.5,-6,1,6,n==='mushrooms'?sky:mint)
     if(n==='mushrooms'){
      light(0,-6,7,'#97f8ed66');rect(-3,-6,6,1,mint);rect(-2,-8,4,2,mint)
     }else{
      for(let i=0;i<5;i++)circle(1.7*q(i*tau/5),-6+1.7*s(i*tau/5),1.2,j%2?rose:white)
      circle(0,-6,1,gold)
     }
    })
   }
  }
 }else if(group===4){
  const x=w*(.23+.53*offset),y=h*.186
  if(n==='starBloom'){
   for(let i=0;i<8;i++){
    const a=tau*i/8+t*1.7,r=smooth(t*2)*28
    star(x+r*s(a),y+r*q(a),2+s(t*16+i),i%2?gold:sky)
   }
   star(x,y,6+3*s(pi*t),white);light(x,y,28,'#ffeba55c')
  }else if(n==='moonVeil'){
  const {x,y,radius}=ridge.moon
  for(let i=0;i<7;i++){
   local(x+radius*(9*t-5+i*.27),y+radius*(.16*i-.48),1,0,()=>{
    c.scale(3.2,1)
    light(0,0,radius*.63,'#8ba7cb58')
   })
  }
 }else if(n==='eclipse'){
  const {x:mx,y:my,radius:r}=ridge.sun
  const cover=smooth(t*4)*smooth((1-t)*4)
   c.globalAlpha=cover
   c.save();c.beginPath();c.arc(mx,my,r,0,tau);c.clip()
   circle(mx+(t-.5)*r*4,my,r*.96,'#273150');c.restore()
   light(mx,my,r*1.8,'#ffe18927')
  }else if(n==='saturn'){
   local(w*(.56+.12*t),y-7*s(pi*t),u,-.36,()=>{
    light(0,0,22,'#eec59a32')
    function rings(start){
     for(const [a,b,color] of [[12,15.6,'#dec6a4'],[16.3,17.6,'#b09e94']]){
      c.beginPath()
      c.ellipse(0,0,b,b*.31,0,start,start+pi)
      c.ellipse(0,0,a,a*.31,0,start+pi,start,true)
      c.closePath();c.fillStyle=color;c.fill()
     }
    }
    rings(pi)
    c.save()
    c.beginPath();c.arc(0,0,9,0,tau);c.clip()
    const shade=c.createRadialGradient(-4,-5,1,0,0,11)
    shade.addColorStop(0,'#ffe4ad');shade.addColorStop(.65,'#d3a380');shade.addColorStop(1,'#786580')
    c.fillStyle=shade;c.fillRect(-9,-9,18,18)
    rect(-9,-3,18,1,'#a86b543d');rect(-9,0,18,2,'#ffebbf45')
    c.beginPath();c.ellipse(0,1.2,14,4.3,0,0,pi)
    c.strokeStyle='#52425966';c.lineWidth=1.6;c.stroke()
    c.restore()
    rings(0)
   })
  }else if(n==='infinity'){
   for(let i=0;i<30;i++){
    const a=(t*2-i/110)*tau
    c.globalAlpha=fade*(1-i/30)
    const mx=x+41*s(a),my=y+15*s(2*a)
    if(i===0)lamp(mx,my,white,4)
    else rect(mx,my,2,2,sky)
   }
  }else if(n==='starTrail'){
   for(let j=0;j<22;j++){
    const a=j*1.77+t*.63,r=21+j*4
    c.beginPath();c.arc(x,y,r,a-.24*t,a);c.strokeStyle='#d5ebff55';c.lineWidth=1;c.stroke()
    rect(x+r*s(a+pi/2),y+r*s(a),1.6,1.6,white)
   }
  }else if(n==='starBridge'){
   for(let j=0;j<25;j++){
    const k=j/24
    c.globalAlpha=fade*smooth((t-k*.57)*8)
    const a=w*(.09+.70*k),b=h*(.75-.09*s(k*pi))
    if(j%4===0)star(a,b,3+s(j+t*12),white)
    else lamp(a,b,sky,2)
   }
  }else if(n==='distantFestival'){
   fireworks(c,w,h,event,t,fade,light)
  }else if(n==='spaceStation'){
   local(w*(.1+.8*t),y+15*q(t*4),u,t*.47-.45,()=>{
    rect(-16,-.5,32,1,white);rect(-2,-4,4,8,sky)
    for(const i of [-14,-9,5,10]){
     rect(i,-6,4,12,'#708bbf');rect(i,-5,1,10,'#b8d7ff')
    }
    if(t>.38&&t<.56)star(0,0,8*s((t-.38)/.18*pi),white)
   })
  }else if(n==='orbDance'){
   for(const a of [0,pi]){
    const r=24*(1-.85*s(pi*t)),p=a+t*15
    lamp(x+r*q(p),y+r*s(p)*.55,a?rose:mint,5)
   }
  }else{
   local(w*(t*1.2-.1),y+6*s(t*10),u,0,()=>{
    const pts=[[-21,0],[-12,-3],[2,-7],[14,-6],[19,-2],[16,4],[3,7],[-8,5],[-21,0],[-27,-5+s(t*14)],[-25,0],[-28,4+s(t*14)],[-21,0]]
    stroke(pts,'#c0efff77',.8)
    for(const [a,b] of pts)lamp(a,b,white,1.65)
    for(let j=0;j<5;j++)rect(4+s(j)*j*1.3,-7-j*2+s(t*9+j),1,1,sky)
   })
  }
 }else{
  const k=towerH/200
  c.translate(towerX,towerY)
  c.scale(k,k)
  if(n==='scarf'||n==='windSock'){
   const scarf=n==='scarf',y=scarf?70:38
   for(let j=0;j<36;j++){
    const wave=s(j*.16-t*21)*j*.13
    rect(-j,y+wave+j*(scarf?.29:.09),1.5,scarf?5:9-j*.15,scarf?red:Math.floor(j/6)%2?white:red)
   }
  }else if(n==='towerLift'){
   const b=170-117*(.5-.5*q(t*tau))
   stroke([[0,40],[0,170]],ink,1)
   rect(-5,b,10,10,navy);rect(-4,b+1,8,5,gold)
   rect(-1,b,2,8,navy);lamp(0,b,red,2)
  }else if(n==='inspection'){
   const a=pi*.34+.7*s(t*8)
   const g=c.createRadialGradient(0,69,0,0,69,118)
   g.addColorStop(0,'#ffe8bc55');g.addColorStop(1,'#ffffff00')
   poly([[0,69],[-117*s(a),69+117*q(a)],[-117*s(a+.21),69+117*q(a+.21)]],g)
   lamp(0,69,white,3)
  }else if(n==='beacon'){
   for(let j=0;j<5;j++){
    const y=[163,121,69,39,0][j],a=Math.max(0,s(t*15-j*.94))
    c.globalAlpha=a*fade
    lamp(0,y,gold,5)
   }
  }else if(n==='swallows'){
   for(let i=0;i<3;i++){
    const a=t*11+i*1.4,x=42*s(a),y=78+22*q(a)-49*t,d=4*s(t*65+i)
    stroke([[x-7,y-d],[x,y],[x+7,y-d]],ink,2)
   }
  }else if(n==='parcels'){
   const a=smooth(t*2.8),b=smooth((t-.67)*3)
   const x=-16-(1-a+b)*110,y=12-39*(1-a+b)+s(t*21)*2
   rect(x-12,y,24,3,navy)
   for(const v of [-10,10])rect(x+v-5,y-2,10,1.6,white)
   const packet=31*smooth((t-.32)*4)
   if(t<.65)stroke([[x,y+2],[x,y+packet+8]],ink,1)
   rect(t<.65?x-5:-14,t<.65?y+packet+4:60,10,8,gold)
  }else if(n==='bunTing'){
   for(let i=0;i<12;i++){
    const x=-i*9,y=69+24*s(i*.21)+i*3
    stroke([[x,y],[x-9,69+24*s((i+1)*.21)+(i+1)*3]],ink)
    poly([[x,y],[x-8,y+4],[x-4+3*s(i+t*19),y+13]],colors[i%5])
   }
  }else if(n==='mirror'){
   for(const [i,y] of [120,68,38].entries()){
    const a=Math.max(0,1-Math.abs(t-.3-i*.17)*6)
    star(-7,y,10*a,white);light(-7,y,1+15*a,'rgba(255,255,240,'+a*.6+')')
   }
  }else if(n==='bell'){
   local(-9,70,1,s(t*23)*.24,()=>{
    stroke([[0,0],[0,8]],ink)
    poly([[-4,8],[4,8],[7,17],[-7,17]],gold);circle(0,18,2,red)
    rect(-2,20,4,14,sky)
   })
  }else{
   for(let j=0;j<10;j++){
    const z=(t*1.6+j/10)%1,a=z*15
    c.globalAlpha=fade*s(pi*z)
    star(23*s(a),164-164*z,3+q(a),j%2?white:gold)
   }
  }
 }
}
