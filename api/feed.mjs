import {isIP} from 'node:net'
import {randomUUID, createHmac, timingSafeEqual} from 'node:crypto'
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
  const h=req.headers
  const post=req.method==='POST'
  if(!post&&req.method!=='GET'){
    res.setHeader('Allow','GET, POST')
    return reply(405)
  }
  if(h['sec-fetch-site'] && h['sec-fetch-site']!=='same-origin')return reply(403)
  if(!h.host || ((post||h.origin) && h.origin!=='https://'+h.host))return reply(403)
  const {SUPABASE_URL:url,SUPABASE_SECRET_KEY:secret,YOSOMI_SALT:salt}=process.env
  if(!/^https:\/\/[a-z]{20}\.supabase\.co\/?$/.test(url)||!secret||!salt||salt.length<32)return reply(503)

  const hash=value=>createHmac('sha256',salt).update(value).digest('hex')
  const token=h.cookie?.match(/(?:^|; *)__Host-yosomi=([a-f0-9-]{36})\.([a-f0-9]{64})(?:;|$)/)
  let user=token?.[1]
  if(!user||!timingSafeEqual(Buffer.from(hash('cookie:'+user)),Buffer.from(token[2]))){
    user=randomUUID()
    res.setHeader('Set-Cookie','__Host-yosomi='+user+'.'+hash('cookie:'+user)+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=31536000')
    if(post)return reply(403)
  }
  const args={actor:hash('user:'+user)}
  if(h['x-yosomi-focus']!==undefined){
    const focus=Number(h['x-yosomi-focus'])
    if(!Number.isSafeInteger(focus)||focus<1)return reply(400)
    args.focus_id=focus
  }
  if(post){
    if(!/^application\/json(?:; *charset=utf-8)?$/i.test(h['content-type'])||h['content-encoding'])return reply(415)
    if(!/^\d+$/.test(h['content-length']))return reply(411)
    if(Number(h['content-length'])>4096)return reply(413)
    const ip=h['x-vercel-forwarded-for']?.trim()
    if(!isIP(ip))return reply(503)
    let payload
    try{
      payload=req.body
      if(Buffer.byteLength(JSON.stringify(payload))>4096)return reply(413)
    }catch{return reply(400)}
    if(!payload||typeof payload!=='object'||Array.isArray(payload))return reply(400)
    const {body,id,experience}=payload
    const comment=Object.hasOwn(payload,'experience')
    if(comment?Object.keys(payload).length!==2||!Number.isSafeInteger(id)||id<1
              :Object.keys(payload).length!==1||!Object.hasOwn(payload,'body'))return reply(400)
    const raw=comment?experience:body
    if(typeof raw!=='string'||!raw.isWellFormed())return reply(400)
    const {text,key,error}=checkText(raw,comment?48:140)
    if(error)return reply(422,{error})
    Object.assign(args,{network:hash('ip:'+ip),message:text,fingerprint:hash('body:'+key),parent_id:comment?id:null})
  }
  try{
    const result=await fetch(new URL('/rest/v1/rpc/yosomi_feed',url),{
      method:'POST',redirect:'error',headers:{apikey:secret,'Content-Type':'application/json'},
      body:JSON.stringify(args),signal:AbortSignal.timeout(8000)
    })
    if(!result.ok)return reply(503)
    const data=await result.json()
    if(data.error==='missing')return reply(409)
    if(errors[data.error])return reply(429,{error:errors[data.error]})
    // DBの返却項目が増えても、公開する項目はここで限定する。
    const feed=data.feed.filter(p=>!checkText(p.body,140).error).map(({id,body,stories})=>({
      id,body,stories:stories.filter(s=>!checkText(s.body,48).error)
        .map(({id,body,created,expiresAt})=>({id,body,created,expiresAt}))
    }))
    return reply(200,{feed})
  }catch{return reply(503)}
}
