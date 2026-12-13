// 出現する時間帯は朝・昼・夕方・夜の順。
export const extras={
 santa:[7,'3'],plane:[19,'0123'],airship:[22,'012'],kite:[16,'01'],glider:[16,'01'],
 parachute:[14,'01'],party:[15,'012'],heli:[14,'0123'],paper:[12,'012'],
 steam:[16,'012'],freight:[21,'123'],walk:[15,'0123'],cabin:[10,'23'],smoke:[16,'012'],
 snow:[14,'0123'],rain:[10,'0123'],petals:[12,'01'],leaves:[12,'012'],seeds:[13,'01'],
 mist:[20,'0123'],bow:[15,'01'],aurora:[17,'3'],satellite:[14,'23'],saucer:[10,'3'],
 constellation:[12,'3'],lanterns:[14,'23'],firework:[13,'23'],comet:[16,'3'],shower:[8,'3']
}
export function passing({c,w,h,roofs,phase,t,event,unit,rect,light,ridge,fade}){
 const {name,offset,side}=event,night=phase===3
 const pi=Math.PI,s=Math.sin,q=Math.cos
 const ink=night?'#111936':'#24314b',cream='#fff1c9',red='#ec7556',gold='#ffd47f'
 const u=unit
 const flip=()=>{if(side){c.translate(w,0);c.scale(-1,1)}}
 function path(pts,color,width=1,fill=false){
  c.beginPath()
  for(const [x,y] of pts)c.lineTo(x,y)
  c.fillStyle=c.strokeStyle=color;c.lineWidth=width
  if(fill)c.fill();else c.stroke()
 }
 const poly=(pts,color)=>path(pts,color,1,true)
 function lamp(x,y,color,r=6){
  light(x,y,r,color+'99');rect(x-1,y-1,2,2,color)
 }
 const skyY=h*(.145+.072*offset)
 const walkX=t*(w+120)-60
 if(name==='santa'){
  const sec=t*7,run=.82,white='#ffffff'
  const altitude=a=>h*(.17+.034*q(a*4+.4))
  const progress=(sec-.42)/run
  flip()
  const k=Math.min(2.25,Math.max(1.2,w/370))
  const position=a=>a*(w+190*k)-95*k
  if(progress>-.12&&progress<1.6){
   for(let i=0;i<42;i++){
    const a=progress-i*.011
    c.globalAlpha=fade*(1-i/42)*.64
    const x=position(a),y=altitude(a)
    rect(x,y+4,Math.max(4,w*.014),1.5,'#fff8cc')
    if(i%2===0)rect(x,y+q(i*17)*i*.41,2.5,2.5,white)
   }
   c.globalAlpha=fade
   c.save();c.translate(position(progress),altitude(progress));c.scale(k,k)
   c.rotate(-.095*s(progress*4+.4))
   // そり、袋、赤い帽子
   for(let j=0;j<3;j++)rect(-52+j*8,j*4-5,23,1,'#fff9')
   poly([[-19,-7],[-13,4],[8,4],[15,-4],[2,-1]],red)
   rect(-15,6,28,1.5,gold);path([[12,6],[17,4],[17,2]],gold,1.6)
   rect(-11,3,2,4,gold);rect(7,3,2,4,gold)
   rect(-16,-13,10,10,'#c69059');rect(-13,-16,5,4,'#c69059')
   rect(-5,-11,10,10,'#dc3a36');rect(-2,-17,8,7,'#ffd1a3')
   rect(0,-12,7,5,white);rect(5,-14,1,1,ink)
   poly([[-12,-18],[0,-24],[6,-16],[-3,-16]],'#f44d3e')
   rect(-4,-18,11,2,white);rect(-13,-19,3,3,white)
   path([[5,-6],[21,-2],[58,-9]],gold,.85)
   for(let j=0;j<2;j++){
    c.save();c.translate(30+j*23,-5-j*4+1.6*s(sec*19+j))
    rect(-6,-3,12,5,'#bb7950');rect(4,-7,4,8,'#b67445')
    rect(5,-8,6,4,'#c78a5c');lamp(11,-6,'#ff5741',2.5)
    path([[6,-8],[3,-12],[4,-15]],gold,1.2);path([[4,-11],[1,-11],[0,-13]],gold,1.2)
    for(const d of [-1,1])path([[d*4,0],[d*5,3],[d*(7+2*s(sec*32+j)),5]],'#bd8653',1.6)
    c.restore()
   }
   c.restore()
  }
  // 反転して飛ぶ場合も、着地点は街の実際の屋根に合わせる。
  for(const [i,roof] of roofs.entries()){
   const dest=side?w-roof.x:roof.x
   const start=dest-Math.min(44,w*.08)*(1+.2*s(i*4))
   const release=(start+95*k+12*k)/(w+190*k)
   const age=sec-.42-run*release
   const duration=3.4+.7*s(i*8+offset)+.14*i
   if(age<0||age>duration+.42)continue
   const f=Math.min(1,age/duration)
   const x=start+(dest-start)*(1-(1-f)**3)+s(f*9+i)*6*s(pi*f)
   const y=altitude(release)+(roof.y-2-altitude(release))*(.42*f+.58*f*f)
   if(f<1){
    const color=['#d48676','#79b6af','#d8ac6f'][i%3]
    rect(x-2,y-2,5,4,color);rect(x,y-2,1,4,cream);rect(x-2,y-1,5,1,cream)
   }else{
    c.globalAlpha=fade*(1-(age-duration)/.42)
    light(dest,roof.y+7,8,'#ffd499b0')
   }
  }
 }else if(['plane','heli','airship','glider','paper'].includes(name)){
  flip()
  const y=skyY+Math.sin(t*7)*5
  c.translate(walkX,y);c.scale(u,u)
  if(name==='plane'){
   c.rotate(-.09)
   for(let i=1;i<20;i++)rect(-11-i*4,0,4,1+i*.07,'rgba(255,255,255,'+(.3-i*.015)+')')
   poly([[-12,-4],[-10,-4],[-7,-1],[8,-1],[12,1],[10,2],[-10,2]],night?ink:cream)
   poly([[-2,0],[3,0],[-4,6],[-6,6]],night?'#32446b':'#a3bdd2')
   if(s(t*62)>.72)lamp(-10,-3,'#ff976c',3)
   if(night)lamp(10,1,cream,3)
  }else if(name==='airship'){
   poly([[-11,0],[-16,-5],[-15,4]],red)
   for(let i=-5;i<=5;i++){
    const a=Math.round(Math.sqrt(32-i*i)*2.6)
    rect(-a,i,2*a,1.1,i>1?'#d99269':i===1?red:cream)
   }
   rect(-2,6,7,2,ink);rect(0,6,3,1,gold)
  }else if(name==='heli'){
   rect(-6,-2,11,5,ink);rect(5,-1,2,3,ink);rect(2,-1,3,2,'#a7c6cf')
   rect(-13,-1,8,1,ink);rect(-14,-3,2,4,ink);rect(-1,-5,1,4,ink)
   const blade=3+Math.abs(s(t*94))*9
   rect(-blade,-5,blade*2,1,ink);rect(-6,4,12,1,ink)
   if(s(t*42)>.4)lamp(-13,-2,red,3)
  }else if(name==='glider'){
   c.rotate(.22*s(t*9))
   poly([[-11,4],[1,-5],[13,2],[0,0]],'#f7b85e')
   path([[-6,2],[0,6],[7,1]],ink,.7);rect(-2,5,5,1.5,ink)
  }else{
   c.translate(0,8*s(t*13));c.rotate(.34*q(t*13))
   poly([[-10,-5],[11,0],[-8,5],[-4,0]],'#f4faff')
   poly([[-4,0],[11,0],[-3,4]],'#adcdeb')
  }
 }else if(name==='kite'){
  const x=w*(.12+.048*s(t*8)),y=h*(.63+.049*q(t*9))
  path([[w*.15,h*.85],[x-8,y+42],[x,y]],'#e9e4d677')
  c.translate(x,y);c.scale(u,u);c.rotate(.28*s(t*10))
  poly([[0,-9],[7,-2],[0,8],[-7,-2]],red);poly([[0,-9],[7,-2],[0,-2],[-7,-2]],gold)
  for(let i=1;i<5;i++)rect(3*s(t*12+i),7+i*3,2,2,i%2?cream:red)
 }else if(name==='parachute'){
  c.translate(w*(.1+.09*t)+9*s(t*10),h*(.57+.22*t))
  c.scale(u,u);c.rotate(.15*s(t*10))
  for(let i=-10;i<=10;i++){
   const a=Math.sqrt(105-i*i)
   rect(i,-a,1.3,a,Math.floor((i+10)/4)%2?cream:red)
  }
  for(const i of [-10,0,10])path([[i,0],[0,9]],ink,.7)
  rect(-1,8,2,5,ink)
 }else if(name==='party'||name==='lanterns'){
  for(let i=0;i<5;i++){
   c.save()
   const x=w*(.057+.039*i)+10*s(t*7+i),y=h*(.81-.19*t)-i*11+8*q(i*11)
   c.translate(x,y);c.scale(u*.85,u*.85)
   if(name==='party'){
    path([[0,4],[2*s(i+t*8),12],[1,16]],'#fff3')
    rect(-3,-4,6,8,[red,cream,gold,'#f9a4bc','#94d6db'][i]);rect(-2,4,4,1,cream)
   }else{
    light(0,0,10,'#ff9c4588');rect(-2,-3,4,6,'#fd9246');rect(-1,0,2,3,cream)
   }
   c.restore()
  }
 }else if(name==='steam'||name==='freight'){
  const y=Math.floor(h*.927)
  c.beginPath();c.moveTo(0,0);c.lineTo(w,0)
  for(let j=w;j>=0;j-=2)c.lineTo(j,ridge[j]-1)
  c.closePath();c.clip();flip()
  const k=Math.min(u,h/350),steam=name==='steam'
  c.translate((w+(steam?145:272)*k)*t,y);c.scale(k,k)
  for(let i=1;i<=(steam?4:9);i++){
   const a=-i*26-24
   rect(a,-8,24,7,steam?'#75443f':['#426383','#a15046','#547773','#b69b73'][i%4])
   if(steam)for(let j=2;j<23;j+=4)rect(a+j,-6,2,3,gold)
   else for(let j=2;j<23;j+=3)rect(a+j,-8,1,7,'#14203955')
   rect(a,-2,26,1,ink);rect(a+3,-1,3,1,ink);rect(a+18,-1,3,1,ink)
  }
  rect(-23,-8,22,7,ink);rect(-20,-11,8,6,ink);rect(-18,-9,4,3,gold)
  lamp(-2,-5,cream,5)
  if(steam){
   rect(-6,-12,3,6,ink)
   for(let i=0;i<9;i++){
    const a=(t*5+i/9)%1
    c.globalAlpha=fade*.48*(1-a)
    rect(-6-36*a,-14-13*a+2*s(9*a),4+a*6,4+a*5,'#fff7e7')
   }
  }
 }else if(name==='walk'){
  for(let i=0;i<3;i++){
   const x=Math.floor(w*(.08+.16*t)-10*i),y=ridge[x]-4+Math.round(s(t*47+i))
   if(x<0)continue
   rect(x-1,y,3,5,ink);rect(x-1,y-2,2,2,night?cream:red)
   if(phase>1)lamp(x+3,y,gold,5)
  }
 }else if(name==='cabin'||name==='smoke'){
  const x=Math.floor(w*(.06+.09*offset)),y=ridge[x]+4
  if(name==='smoke'){
   for(let i=0;i<10;i++){
    const a=(i*.1+t*2)%1
    c.globalAlpha=fade*.24*(1-a)
    rect(x+18*a+4*s(a*7+t*4),y-a*48,5+8*a,6+8*a,'#ffefe0')
   }
  }else for(let i=0;i<3;i++)if(t>i*.13&&t<.94-i*.04)lamp(x+i*6,y+7,gold,6)
 }else if(name==='rain'){
  // 雨粒ごとに速さと初期位置を決め、進行方向に沿って線を引く。
  const count=Math.round(w*h/4200)
  const wind=-.12-offset*.07
  const frac=a=>a-Math.floor(a)
  for(let i=0;i<count;i++){
   const seed=(j)=>frac(s((i+1)*78.23+j*12.743)*41981.716)
   const depth=seed(1)
   const dist=h+45
   const travel=seed(2)*dist+t*10*(330+depth*310)
   const y=travel%dist-25,x=frac(seed(3)+wind*travel/w)*w
   const len=6+depth*9
   const middle=x>w*.16&&x<w*.84&&y>h*.2&&y<h*.66
   c.globalAlpha=fade*(.16+.28*depth)*(middle?.26:1)
   path([[x,y],[x+wind*len,y+len]],'#d3e5fa',.9+depth*.5)
  }
 }else if(name==='snow'){
  const count=Math.min(960,Math.round(70+w*h/3000))
  if(!event.flakes||event.flakes.length!==count){
   event.flakes=Array.from({length:count},()=>{
    const z=Math.random()
    return {x:Math.random(),y:Math.random(),z,size:.86+z*2.55,speed:31+z*73,angle:Math.random()*2*pi,rate:.72+Math.random()*1.4}
   })
  }
  const seconds=t*14
  c.fillStyle='#fff'
  for(const f of event.flakes){
   const y=(f.y*(h+12)+f.speed*seconds)%(h+12)-6
   const dx=seconds*(7+f.z*12)+(3+f.z*6)*s(f.angle+seconds*f.rate)+9*s(seconds*.59+f.y)
   const x=(f.x*(w+14)+w+14+dx)%(w+14)-7
   const distance=Math.hypot((x/w-.5)*2.7,(y/h-.46)*3.2)
   c.globalAlpha=fade*(.34+.55*f.z)*Math.min(1,.22+.78*distance**3)
   c.fillRect(x,y,f.size,f.size)
  }
 }else if(['petals','leaves','seeds'].includes(name)){
  for(let i=0;i<36;i++){
   const a=(t*1.1+Math.abs(s(i*79.23)*1427))%1
   const x=((i*.381+1+t*.18)%1)*w+10*s(t*8+i),y=h*(.59+a*.41)
   c.globalAlpha=fade*Math.sin(a*pi)*.62
   if(name==='seeds'){
    path([[x,y],[x+3,y+6]],'#fff8dc',.9);rect(x-2,y,5,1,cream)
   }else rect(x,y,2+3*Math.abs(s(t*19+i)),3,name==='petals'?'#ffc8d2':i%2?'#ed974d':'#e9c661')
  }
 }else if(name==='mist'){
  for(let i=0;i<11;i++){
   c.save();c.translate(((i*.18+t*.26)%1)*w,h*(.82+.06*s(i*8)))
   c.scale(6,1);light(0,0,h*.045,'#d5eaff33');c.restore()
  }
 }else if(name==='bow'){
  c.globalAlpha=fade*.27
  for(const [i,color] of ['#ff8383','#ffcb68','#ffee88','#89efbe','#7abaff','#bd97ff'].entries()){
   c.beginPath();c.arc(w*.35,h*.79,Math.min(w*.29,h*.165)-i*3,pi,pi*2)
   c.strokeStyle=color;c.lineWidth=3;c.stroke()
  }
 }else if(name==='aurora'){
  for(let band=0;band<3;band++){
   const time=t*(3.6+band*.8)+band*2.3+offset*4
   const step=Math.max(1.5,w/560)
   for(let i=0;i<w;i+=step){
    const a=i/w,z=6*a+time*.39
    const fold=s(z*2.4-time*.48)+.44*s(z*5.4+time*.8)+.12*s(z*14-time)
    const arc=.70-.12*band+.054*s(z+band)+.028*fold
    const height=h*(.11+.10*(.5+.5*q(z*1.4+time))+.029*s(z*6-time))
    const y=h*arc
    const bright=(.56+.31*s(z*1.7+time)+.13*q(z*9-time))*(.77+.23*s(z*42+time*2))
    const g=c.createLinearGradient(0,y-height,0,y+height*.11)
    g.addColorStop(0,'#866aff00');g.addColorStop(.35,'#9e7aff44')
    g.addColorStop(.77,band===1?'#6aefff86':'#68f4cba1')
    g.addColorStop(.88,band===2?'#96deff8a':'#84ffbece');g.addColorStop(1,'#52d7ca00')
    c.globalAlpha=fade*bright*(.52-.075*band)*Math.pow(s(pi*a),.46)
    const tilt=height*(.21+.10*q(z*2-time))
    poly([[i,y+height*.11],[i+step+.7,y+height*.11],[i+step+tilt+.7,y-height],[i+tilt,y-height]],g)
   }
  }
 }else if(name==='firework'){
  fireworks(c,w,h,event,t,fade,light)
 }else if(name==='constellation'){
  const pts=[[0,4],[22,8],[31,20],[50,26],[73,22],[70,38],[49,39],[50,26]]
  c.translate(w*.66,h*.15);c.scale(u*.72,u*.72)
  for(let i=0;i<pts.length&&i<8*t*1.8;i++){
   if(i)path([pts[i-1],pts[i]],'#bbeaff66',.8)
   lamp(...pts[i],'#d3edff',4)
  }
 }else if(name==='saucer'){
  let x=w*(.08+.79*(t<.4?t*1.2:t<.75?.48:.48+2.08*(t-.75)))
  let y=skyY+4*s(t*18)-h*.11*Math.max(0,(t-.75)*4)**2
  if(event.abduct){
   const smooth=v=>{v=Math.max(0,Math.min(v,1));return v*v*(3-2*v)}
   const approach=smooth(t/.30),leave=smooth((t-.79)/.21)
   const field=Math.floor(w*.32)
   const ground=Math.min(h-4,ridge[field]+4)
   const hover=ground-Math.min(h*.24,175)
   x=field-(field+36)*(1-approach)+(w*.39-field)*leave
   y=hover-58*(1-approach)+2*s(t*29)-leave*(hover+32)
   const failed=event.failed!=null,age=failed?(t-event.failed)*13.5:0
   const beam=smooth((t-.31)/.065)*(1-smooth((t-.716)/.064))*(1-smooth(age/.19))
   const up=smooth(((failed?event.failed:t)-.417)/.283)*(1-smooth(age/1.05))
   if(failed){
    const fly=a=>[field+5*s(a*29)*Math.max(0,1-a*2)-(field+60)*(a/2.2)**2,hover-78*a+12*s(9*a)]
    ;[x,y]=fly(age)
    for(let i=0;i<13;i++){
     const z=(age*1.45+i/13)%1
     if(z>age*1.45)continue
     const [sx,sy]=fly(age-z/1.45)
     c.globalAlpha=(1-z)*.74
     rect(sx+z*7*s(i),sy-z*16,3+z*7,3+z*7,i%2?'#8293a9':'#48526a')
    }
    c.globalAlpha=1
   }
   const scale=Math.max(1.25,Math.min(2.2,w/360,h/440))
   if(beam>0){
    c.save()
    c.globalAlpha=beam
    const g=c.createLinearGradient(0,y,0,ground)
    g.addColorStop(0,'#bafffbb5');g.addColorStop(.78,'#6ef6dd46');g.addColorStop(1,'#9fffd31a')
    poly([[x-5,y+3],[x+5,y+3],[field+21*scale,ground],[field-21*scale,ground]],g)
    light(field,ground-3,24*scale,'#80ffdf44')
    for(let i=0;i<10;i++){
     const k=(i*.618+t*3)%1
     c.globalAlpha=beam*.76*s(k*pi)
     rect(field+q(i*8+k*4)*(1-k)*15*scale,ground-(ground-y)*k,2,2,'#defff4')
    }
    c.restore()
   }
   // 牛の白い斑点と小さな脚が、光の中でだけ見える。
   if(failed||t<.71){
    c.save()
    const distance=ground-6*scale-(hover+4)
    c.translate(field+up*s(t*28)*3,ground-6*scale-distance*up)
    c.rotate(up*(.35*s(t*25)-.5))
    const k=scale*(1-.57*up)*(failed?1-smooth((age-1.35)/.55):1-smooth((t-.65)/.06))
    c.scale(k,k)
    c.globalAlpha=failed?.92:fade*(.14+.86*beam)
    const fur='#f6eed5',patch='#223044'
    for(const j of [-5,-3,2,4])rect(j,2,1,4+Math.round(up*s(j+t*41)),fur)
    rect(-6,-3,12,6,fur);rect(-5,-3,4,3,patch);rect(1,-2,3,4,patch)
    rect(4,-5,5,5,fur);rect(6,-2,4,2,'#f5ae99');rect(7,-4,1,1,patch)
    rect(4,-6,1,2,cream);rect(8,-6,1,2,cream);rect(3,-5,2,1,patch)
    path([[-6,-2],[-8,-1],[-9,2+s(t*38)]],fur,1)
    c.restore()
   }
   c.save()
   c.translate(x,y);if(failed)c.rotate(-.38+.23*s(age*22));c.scale(scale,scale);c.translate(-x,-y)
  }
  light(x,y,17,'#80ecd555');rect(x-6,y-5,12,5,'#90b6cd');rect(x-13,y,26,3,'#88e8df')
  for(let i=-1;i<=1;i++)rect(x+i*7,y+3,2,2,cream)
  if(event.abduct)c.restore()
 }else if(name==='satellite'){
  flip();lamp(walkX,h*(.26-.14*t),'#cbebff',5)
 }else if(name==='shower'){
  for(let j=0;j<5;j++){
   const a=(t-[.04,.21,.27,.52,.76][j])/.18
   if(a<=0||a>=1)continue
   const x=w*([.31,.81,.65,.47,.88][j]-.16*a),y=h*(.10+.034*(j%3)+a*.09)
   for(let i=0;i<16;i++){
    c.globalAlpha=s(a*pi)*(1-i/16)*.83
    rect(x+2*i,y-i*h/w*1.125,2,1.5,'#cae9ff')
   }
   c.globalAlpha=s(a*pi);lamp(x,y,'#e5faff',5)
  }
 }else if(name==='comet'){
  const x=w*(.78-.28*t),y=h*(.13+.083*t)
  for(let i=0;i<40;i++){
   c.globalAlpha=fade*(1-i/40)*.37;rect(x+2*i,y-i*.62,3,2+i*.15,'#8aceee')
  }
  c.globalAlpha=fade;lamp(x,y,'#e3fbff',12)
 }
}

// 花火ごとに色と風、火の粉の飛び方を決め、同じ軌道を毎フレームたどる。
export function fireworks(c,w,h,event,t,fade,light){
 const near=event.name==='firework'
 const time=t*(near?13:14)
 const starts=near?[.2,1.85,3.05,5.25,6.15,7.9,8.45,9.1]:[0,1.3,2.8,3.4,4.9,6.1,6.6,8.4,9.1,9.55,10.15]
 const palette=['#ffd17e','#ff9299','#91eaff','#bfaaff','#fff2be','#95ffce']
 const s=Math.sin,q=Math.cos
 const rand=k=>{const a=s(k*712.73+event.offset*66)*43197.34;return a-Math.floor(a)}
 c.save()
 c.globalCompositeOperation='lighter'
 for(const [i,start] of starts.entries()){
  const age=time-start
  if(age<0||age>3.85)continue
  const seed=i*917
  const x=w*(near?.105+rand(seed+1)*.29:.1+((i*.247+event.offset*.31)%.58))
  const y=h*((near?.642:.695)+rand(seed+2)*.055)
  const r=Math.min(w*.123,h*.094)*(near?1:.64)*(.71+rand(seed+3)*.45)
  const hue=palette[(i+Math.floor(event.offset*6))%6]
  const willow=i%4===1
  const wind=(event.offset-.5)*r*.29
  if(age<.89){
   const u=age/.89
   for(let j=0;j<11;j++){
    const a=u-j*.014
    if(a<0)continue
    c.globalAlpha=fade*.82*(1-j/11)
    c.fillStyle='#ffdf99'
    c.fillRect(x+r*.09*(1-a)+rand(j)*1.2,y+(h*.826-y)*(1-a)**1.6,1.7,2.6)
   }
   continue
  }
  const b=age-.89
  c.globalAlpha=fade*Math.exp(-b*4)
  light(x,y,r*.62,hue+'aa')
  const count=near?78:50
  for(let j=0;j<count;j++){
   const k=seed+j*9,angle=j*2.39996+.19*rand(k)
   const speed=r*(.22+.98*Math.sqrt(rand(k+1)))
   const life=(willow?2.65:2.05)*(.54+.47*rand(k+2))
   const a=b-.065*rand(k+3)
   if(a<0||a>life)continue
   const vx=q(angle)*speed,vy=s(angle)*speed*(willow?.68:.94)
   const fall=r*(willow?.19:.147)
   const tint=j%6===0?'#fff1c2':willow?'#ffc577':hue
   const opacity=fade*(1-(a/life)**1.6)*(.74+.25*rand(k+4))
   c.strokeStyle=tint;c.lineWidth=near?1.7:1.25
   c.fillStyle=tint
   let px,py
   for(let m=0;m<8;m++){
    const u=Math.max(0,a-m*(willow?.106:.078)),reach=1-Math.exp(-u*2.4)
    const xx=x+vx*reach+wind*u*u*.45,yy=y+vy*reach+fall*u*u
    if(yy>h*.824)break
    if(m===0){
     c.globalAlpha=opacity*(.82+.18*s(a*27+k))
     c.fillRect(xx,yy,near?2.3:1.8,near?2.3:1.8)
    }else{
     c.globalAlpha=opacity*.87*(1-m/8)
     c.beginPath();c.moveTo(px,py);c.lineTo(xx,yy);c.stroke()
    }
    px=xx;py=yy
   }
  }
 }
 c.restore()
}
