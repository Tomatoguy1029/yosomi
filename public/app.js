import {receive,transmit,still,fitKeyboard} from './sky.js'
const $=s=>document.querySelector(s)
const modal=$('#compose'), input=$('textarea'), submit=$('footer button')
let data,current,busy=false,timer
const seen=new Set()
function notice(text){
 clearTimeout(timer)
 $('#notice').textContent=text
 timer=setTimeout(()=>$('#notice').textContent='',3200)
}
const messages={
 "攻撃的な表現の可能性があります。言い方を変えてみてください。": "This may sound hurtful. Try rephrasing it.",
 "性的な表現や誘いの可能性があります。内容を見直してください。": "Please avoid explicit sexual language.",
 "連絡先や勧誘の文言を外してください。": "Leave out contact details and promotions.",
 "文字数を減らしてください。": "Please shorten your message.",
 "言葉を入れてください。": "Write a few words first.",
 "リンクやメールアドレスを外してください。": "Remove links and email addresses.",
 "同じ文字の繰り返しを減らしてください。": "Try using fewer repeated characters.",
 "少し混み合っています。1分ほど待ってください。": "Please wait a minute before posting again.",
 "同じ内容はすでに届いています。": "You’ve already sent that.",
 "この投稿にはすでにコメントしました。少し間をあけてください。": "You just commented here. Please wait a little.",
 "5秒ほど間をあけてください。": "Wait five seconds between posts.",
 "1分ほど待ってからもう一度お試しください。": "Please try again in a minute."
}
let english=false
const tr=(ja,en)=>english?en:ja
const wording=post=>post?.body
const paragraphs=[...document.querySelectorAll('#about p')]
const original=paragraphs.map(p=>p.textContent)
const aboutEnglish=[
 'See what people want to do, one post at a time.',
 'Tap “Next signal” for another post. Use the pen in the bottom right to share something you’d like to do.',
 'Choose “Write a comment” to share a thought or an experience.',
 'Comments fade from view after a few seconds. Tap one to dismiss it and see the next unread comment, if there is one.',
 'Posts and comments are anonymous. Please leave out names and contact details. Comments are stored for 30 days after you send them.'
]
function language(en){
 english=en
 document.documentElement.lang=en?'en':'ja'
 document.title=tr('よそみ','Yosomi')
 $('h1 img').alt=document.title
 $('#next').firstChild.textContent=tr('次の電波','Next signal')
 $('#share').textContent=tr('コメントを書く','Write a comment')
 $('#write').title=tr('発信する','Broadcast')
 $('#write').setAttribute('aria-label',$('#write').title)
 $('#info').setAttribute('aria-label',$('#aboutTitle').textContent=tr('よそみについて','About Yosomi'))
 paragraphs.forEach((p,i)=>p.textContent=(en?aboutEnglish:original)[i])
 for(const btn of document.querySelectorAll('#language button'))btn.setAttribute('aria-pressed',btn.lang===document.documentElement.lang)
 $('#about button').setAttribute('aria-label',tr('閉じる','Close'))
 $('#close span').textContent=tr('戻る','Back')
 if(current||data){
  for(const el of floating.keys())read.delete(Number(el.dataset.story))
  clearStory()
  renderWish()
  syncStory(300)
 }
 try{localStorage.setItem('yosomi-lang',en?'en':'ja')}catch{}
}
for(const btn of document.querySelectorAll('#language button'))btn.onclick=()=>{if((btn.lang==='en')!==english)language(btn.lang==='en')}
const mist=$('#mist')
const read=new Set(),lastShown=new Map()
const about=$('#about')
$('#info').onclick=()=>about.showModal()
$('#about button').onclick=()=>about.close()
about.onclose=()=>syncStory()
const random=(low,high)=>low+Math.random()*(high-low)
let target=null,arrival,firstSide
const floating=new Map()
function clearStory(){
 clearTimeout(arrival)
 arrival=null
 for(const timer of floating.values())clearTimeout(timer)
 floating.clear()
 mist.replaceChildren()
 firstSide=Math.random()<.5?-1:1
}
function unread(){
 return current?.stories.find(r=>!read.has(r.id)&&r.expiresAt>Date.now())
}
function syncStory(delay=1500){
 if(arrival||!unread()||document.hidden||about.open||modal.open)return
 arrival=setTimeout(()=>{
  arrival=null
  if(document.hidden||about.open||modal.open||!unread()||floating.size>=2)return
  showStory(unread())
 },delay)
}
function placeStory(el){
 const wish=$('#wish').getBoundingClientRect()
 const area=$('#radio').getBoundingClientRect()
 const height=el.offsetHeight,width=el.offsetWidth
 const direction=Number(el.dataset.side)
 const lower=el.dataset.lower==='true'
 const side=(innerWidth-wish.width)/2>width+80
 const edge=innerWidth/2-width/2-26
 const offset=side?Math.min(edge,wish.width/2+width/2+52):Math.min(edge,Math.max(66,wish.width*.44))
 const left=area.width/2+direction*offset-width/2
 const safeTop=document.querySelector('header').getBoundingClientRect().bottom+14
 const top=side?wish.top+wish.height*(lower?.89:.1)-height/2:
  lower?area.bottom+45:Math.max(safeTop,wish.top-height-42)
 if(!side&&(lower?top+height+12>$('#write').getBoundingClientRect().top:top+height>wish.top-14))return false
 el.style.left=left+'px'
 el.style.top=top-area.top+'px'
 return true
}
window.addEventListener('resize',()=>{
 for(const el of floating.keys()){el.hidden=false;el.hidden=!placeStory(el)}
})
function vapor(line,duration){
 const phase=random(0,Math.PI*2),period=random(3000,4150)
 const width=random(5,10),lift=random(11,19)
 const frames=[]
 // 大きな揺れに小さな揺れを重ねる。読む間は文字の並びを崩さない。
 for(let i=0;i<=80;i++){
  const t=i/80,angle=phase+t*duration/period*Math.PI*2
  const x=width*Math.sin(angle)+2.6*Math.sin(angle*1.81+phase)
  const y=5-lift*t+2.3*Math.sin(angle*1.23)+1.2*Math.cos(angle*2.1)
  frames.push({transform:'translate('+x+'px,'+y+'px)',opacity:Math.min(1,t*duration/640)})
 }
 line.animate(frames,{duration,fill:'both'})
 const curl=random(0,6.28),wind=random(-6,6)
 for(const [index,letter] of [...line.children].entries()){
  const wave=Math.sin(index*.48+curl)
  const dx=wind+wave*8+random(-3,3),dy=random(15,29)
  const span=random(860,1240)
  const delay=duration-span-210*(wave+1)-random(0,150)
  letter.animate([
   {opacity:1,transform:'none',filter:'blur(0)'},
   {opacity:.71,transform:'translate('+(-dx*.24)+'px,-5px)',filter:'blur(.8px)',offset:.42},
   {opacity:0,transform:'translate('+dx+'px,-'+dy+'px) scale(1.15)',filter:'blur(3px)'}
  ],{delay,duration:span,easing:'ease-in',fill:'forwards'})
 }
}
function showStory(story,slot){
 const other=mist.firstElementChild
 const el=document.createElement('button')
 el.type='button'
 el.className='vapor'
 el.dataset.side=slot?.side??(other?-Number(other.dataset.side):firstSide)
 el.dataset.lower=slot?.lower??(other?other.dataset.lower!=='true':Math.random()<.45)
 const line=document.createElement('span')
 el.dataset.story=story.id
 const message=story.body
 el.setAttribute('aria-label',message+tr('。閉じて次のコメントへ','. Dismiss and show the next comment'))
 el.onclick=event=>{
  event.stopPropagation()
  if(el.disabled)return
  const focused=event.detail===0
  clearTimeout(floating.get(el))
  clearTimeout(arrival)
  arrival=null
  const finish=()=>{
   floating.delete(el)
   el.remove()
   const next=unread()
   if(next&&!modal.open&&!about.open&&!document.hidden)showStory(next,el.dataset)
   if(focused&&!modal.open&&!about.open)(mist.lastElementChild||$('#next')).focus({preventScroll:true})
  }
  if(still.matches){finish();return}
  el.disabled=true
  // 自然消滅と同じ文字ごとの動きを、タップ時は残り約0.3秒に縮める。
  for(const letter of line.children){
   for(const animation of letter.getAnimations()){
    const start=Math.max(animation.currentTime??0,duration-1850)
    animation.currentTime=start
    animation.playbackRate=6
   }
  }
  el.animate([{opacity:1},{opacity:0}],{duration:310,easing:'ease-in',fill:'forwards'})
  floating.set(el,setTimeout(finish,315))
 }
 const parts=Array.from(new Intl.Segmenter(english?'en':'ja',{granularity:english?'word':'grapheme'}).segment(message),part=>part.segment)
 const duration=4300+parts.length*69
 if(still.matches)line.textContent=message
 else{
  const letters=[]
  for(const part of parts){
   if(letters.length&&/^[、。！？）」』… ]$/u.test(part))letters.at(-1).textContent+=part
   else{
    const letter=document.createElement('b')
    letter.textContent=part
    letters.push(letter)
   }
  }
  line.append(...letters)
 }
 el.append(line)
 mist.append(el)
 if(!placeStory(el)){
  if(other){el.remove();return}
  el.dataset.lower=el.dataset.lower!=='true'
  if(!placeStory(el)){el.remove();return}
 }
 read.add(story.id)
 lastShown.set(current.id,story.id)
 firstSide=-Number(el.dataset.side)
 if(!still.matches)vapor(line,duration)
 const lifetime=Math.min(duration,story.expiresAt-Date.now())
 floating.set(el,setTimeout(()=>{
  el.remove()
  floating.delete(el)
  syncStory(500)
 },lifetime))
 syncStory(random(2850,3650))
}
function tune(){
 clearStory()
 let pool=data.feed.filter(p=>!seen.has(p.id))
 if(!pool.length){
  seen.clear()
  pool=data.feed.filter(p=>p.id!==current?.id)
 }
 current=pool[Math.floor(Math.random()*pool.length)]||data.feed[0]
 if(current){
  seen.add(current.id)
  if(!unread()){
   for(const item of current.stories)read.delete(item.id)
   const last=lastShown.get(current.id)
   if(current.stories.length>1&&current.stories[0].id===last)current.stories.push(current.stories.shift())
  }
 }
 renderWish()
 receive()
 if(!still.matches)$('#wish').animate([{opacity:0},{opacity:1}],{duration:380,delay:290,fill:'backwards',easing:'ease-out'})
}
function renderWish(){
 const wish=$('#wish')
 const body=wording(current)||tr('まだ電波が届いていません。','No signals yet.')
 wish.classList.toggle('long',body.length>(english?80:36))
 const split=innerWidth<600?0:body.indexOf('、')+1
 wish.textContent=split>=6&&split<=16&&body.length-split>=6&&body.length-split<=16&&!body.includes('\n')?body.slice(0,split)+'\n'+body.slice(split):body
 $('#share').hidden=!current
}
let refreshed=0
async function request(change,advance=false){
 if(busy)return false
 if(advance&&!change&&data&&(Date.now()-refreshed<3000||(Date.now()-refreshed<60000&&data.feed.some(p=>!seen.has(p.id))))){tune();syncStory();return true}
 busy=true
 try{
  const headers=current&&!advance?{'X-Yosomi-Focus':String(current.id)}:{}
  const response=await fetch('/api/feed',change?{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(change)}:{headers})
  if(response.status===429||response.status===403){
   const error=(await response.json().catch(()=>null))?.error
   const msg=error?(english?messages[error]:error):tr('少し待ってから、もう一度お試しください。','Please wait a moment and try again.')
   if(modal.open)$('form p').textContent=msg
   else notice(msg)
   return false
  }
  if(response.status===422){
   const error=(await response.json()).error
   $('form p').textContent=english?messages[error]||'Please check your message.':error
   return false
  }
  if(response.status===409){$('form p').textContent=tr('この投稿にはコメントできません。','Comments are unavailable for this post.');return false}
  if(!response.ok)throw Error()
  data=await response.json()
  refreshed=Date.now()
  if(advance||!current)tune()
  else current=data.feed.find(p=>p.id===current.id)||current
  syncStory()
  return true
 }catch{
  const msg=tr('接続できませんでした。もう一度お試しください。','Could not connect. Please try again.')
  if(modal.open)$('form p').textContent=msg
  else notice(msg)
  return false
 }finally{busy=false}
}
$('#share').onclick=()=>compose(current)
$('#next').onclick=()=>request(null,true)
modal.addEventListener('close',()=>syncStory())
const drafts=new Map()
function updateCount(){
 const used=input.value.length,limit=input.maxLength
 const count=$('#count')
 count.textContent=used+' / '+limit
 count.classList.toggle('full',used>=limit)
 submit.disabled=!input.value.trim()||used>limit
}
function compose(post){
 target=post
 $('#sent').textContent=''
 modal.setAttribute('aria-label',post?tr('コメントを書く','Write a comment'):tr('発信','Broadcast'))
 $('#subject').hidden=!post
 $('#subject').textContent=wording(post)||''
 input.maxLength=post?48:140
 input.placeholder=post?tr('ひとこと','A few words…'):tr('ふと、やりたくなったこと','What would you like to do?')
 input.setAttribute('aria-label',input.placeholder)
 input.value=drafts.get(post?.id)||''
 submit.firstChild.textContent=tr('電波にのせる','Send')
 updateCount()
 $('form p').textContent=''
 modal.showModal()
 fitKeyboard()
 input.focus({preventScroll:true})
}
modal.onclose=()=>drafts.set(target?.id,input.value)
$('#write').onclick=()=>compose(null)
$('#close').onclick=()=>modal.close()
input.oninput=()=>{updateCount();$('form p').textContent=''}
$('form').onsubmit=async event=>{
 event.preventDefault()
 submit.disabled=true
 if(await request(target?{id:target.id,experience:input.value.trim()}:{body:input.value.trim()})){
  input.value=''
  $('form p').textContent=''
  modal.close()
  transmit()
  $('#sent').textContent=target?tr('コメントを送りました','Comment sent'):tr('発信しました','Sent')
  if(still.matches)notice($('#sent').textContent)
 }else submit.disabled=false
}
try{language(localStorage.getItem('yosomi-lang')==='en')}catch{language(false)}
request()
setInterval(()=>{if(!document.hidden&&!modal.open)request()},60000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)request()})
