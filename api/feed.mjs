import {randomUUID, createHmac} from 'node:crypto'
import {checkText} from '../lib/moderation.mjs'

const errors = {
  attempts:'1分ほど待ってからもう一度お試しください。',
  busy:'少し混み合っています。1分ほど待ってください。',
  duplicate:'同じ内容はすでに届いています。',
  commented:'この投稿にはすでにコメントしました。少し間をあけてください。',
  wait:'5秒ほど間をあけてください。'
}

export default async function handler(req,res){
  res.setHeader('Cache-Control','private, no-store')
  const reply=(status,data={})=>res.status(status).json(data)
  const {SUPABASE_URL:url,SUPABASE_SECRET_KEY:secret,YOSOMI_SALT:salt}=process.env
  if(!url||!secret||!salt)return reply(503)
  const hash=value=>createHmac('sha256',salt).update(value).digest('hex')
  let user=req.headers.cookie?.match(/(?:^|; *)__Host-yosomi=([a-f0-9-]{36})(?:;|$)/)?.[1]
  if(!user){
    user=randomUUID()
    res.setHeader('Set-Cookie','__Host-yosomi='+user+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=31536000')
  }
  const args={actor:hash('user:'+user)}
  let invalid
  if(req.method==='POST'){
    if(req.headers['content-type']!=='application/json'||req.headers['sec-fetch-site']==='cross-site')return reply(403)
    if(Number(req.headers['content-length'])>4096)return reply(413)
    const ip=req.headers['x-vercel-forwarded-for']?.split(',')[0].trim() || req.headers['x-real-ip']
    if(!ip)return reply(503)
    let payload
    try{payload=req.body}catch{return reply(400)}
    if(!payload||typeof payload!=='object'||Array.isArray(payload))return reply(400)
    const {body,id,experience}=payload
    const comment=experience!==undefined
    if(comment&&(!Number.isSafeInteger(id)||id<1||body!==undefined))return reply(400)
    const {text,key,error}=checkText(comment?experience:body,comment?48:140)
    invalid=error
    args.network=hash('ip:'+ip)
    if(!error)Object.assign(args,{message:text,fingerprint:hash('body:'+key),parent_id:comment?id:null})
  }else if(req.method!=='GET')return reply(405)
  try{
    const result=await fetch(new URL('/rest/v1/rpc/yosomi_feed',url),{
      method:'POST',headers:{apikey:secret,'Content-Type':'application/json'},
      body:JSON.stringify(args),signal:AbortSignal.timeout(8000)
    })
    if(!result.ok)return reply(503)
    const data=await result.json()
    if(data.error==='missing')return reply(409)
    if(errors[data.error])return reply(429,{error:errors[data.error]})
    if(invalid)return reply(422,{error:invalid})
    const feed=data.feed.filter(p=>!checkText(p.body,140).error)
    for(const p of feed)p.stories=p.stories.filter(s=>!checkText(s.body,48).error)
    return reply(200,{feed})
  }catch{return reply(503)}
}
