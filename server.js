require('dotenv').config();const express=require('express');const cors=require('cors');const helmet=require('helmet');const rateLimit=require('express-rate-limit');const path=require('path'),fs=require('fs');const{Pool}=require('pg');const{z}=require('zod');
const app=express(),port=Number(process.env.PORT||3000),pool=new Pool({connectionString:process.env.DATABASE_URL,ssl:process.env.DATABASE_URL&&!process.env.DATABASE_URL.includes('localhost')?{rejectUnauthorized:false}:false,connectionTimeoutMillis:3000});
app.disable('x-powered-by');
app.use(helmet({contentSecurityPolicy:false}));
app.use((req,res,next)=>{res.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');next()});
const allowedOrigins=new Set(['https://usetoolbench.in','https://www.usetoolbench.in','https://usetoolbench-deals.onrender.com','https://rakesh104317.github.io',...(process.env.CORS_ALLOWED_ORIGINS||'').split(',').map(x=>x.trim()).filter(Boolean)]);
app.use(cors({origin:(origin,cb)=>cb(null,!origin||allowedOrigins.has(origin))}));
app.use(express.json({limit:'200kb'}));app.use(rateLimit({windowMs:60000,max:120}));
app.use('/api/admin',rateLimit({windowMs:60000,max:30}), (req,res,next)=>{res.set('Cache-Control','no-store');next()});
const discount=d=>Math.max(0,Math.round((1-Number(d.current_price)/Number(d.original_price))*100));const map=d=>({...d,discount_percent:discount(d),saved_amount:Math.max(0,Number(d.original_price)-Number(d.current_price))});
async function resolveOriginalImage(url){try{const r=await fetch(url,{redirect:"follow",headers:{"User-Agent":"Mozilla/5.0 (compatible; DealHubBot/1.0)"}});if(!r.ok)return null;const html=(await r.text()).slice(0,200000);const attrs=[/property=["']og:image["'][^>]*content=["']([^"']+)["']/i,/content=["']([^"']+)["'][^>]*property=["']og:image["']/i,/name=["']twitter:image["'][^>]*content=["']([^"']+)["']/i,/content=["']([^"']+)["'][^>]*name=["']twitter:image["']/i];for(const re of attrs){const m=html.match(re);if(m&&m[1])return new URL(m[1],url).href}const json=[...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\\s\\S]*?)<\/script>/gi)];for(const m of json){try{const j=JSON.parse(m[1]);const items=Array.isArray(j)?j:[j];for(const x of items){const im=x&&x.image;if(typeof im==="string")return new URL(im,url).href;if(Array.isArray(im)&&im[0])return new URL(typeof im[0]==="string"?im[0]:im[0].url,url).href;if(im&&im.url)return new URL(im.url,url).href}}catch{}}return null}catch{return null}}
function admin(req,res,next){const crypto=require('crypto');const expected=process.env.ADMIN_TOKEN;const supplied=req.headers.authorization||'';if(!expected||!crypto.timingSafeEqual(crypto.createHash('sha256').update(supplied).digest(),crypto.createHash('sha256').update('Bearer '+expected).digest()))return res.status(401).json({error:'Unauthorized'});next()}
// PDF allowance: atomic daily reservation, no document upload.
if(process.env.RENDER==='true')app.set('trust proxy',1);
const pdfCrypto=require('crypto');
app.post('/api/pdf/allowance',async(req,res)=>{
 const pages=Number(req.body.pages);if(!Number.isInteger(pages)||pages<1||pages>20)return res.status(400).json({error:'Maximum 20 PDF pages per browser per UTC day.'});
 if(!process.env.DATABASE_URL||!process.env.ADMIN_TOKEN)return res.status(503).json({error:'PDF allowance service is not configured.'});
 const visitorId=req.body.visitorId;
 if(typeof visitorId!=='string'||! /^[a-f0-9]{32}$/.test(visitorId))return res.status(400).json({error:'Refresh the PDF editor to initialize your browser allowance.'});
 const ip=pdfCrypto.createHmac('sha256',process.env.ADMIN_TOKEN).update('pdf-browser:'+visitorId).digest('hex');
 res.set('Cache-Control','no-store');
 try{await pool.query('CREATE TABLE IF NOT EXISTS pdf_daily_allowance (ip_hash text NOT NULL, day date NOT NULL, pages integer NOT NULL, PRIMARY KEY(ip_hash,day))');
 const result=await pool.query("INSERT INTO pdf_daily_allowance(ip_hash,day,pages) VALUES($1,(now() AT TIME ZONE 'UTC')::date,$2) ON CONFLICT(ip_hash,day) DO UPDATE SET pages=pdf_daily_allowance.pages+EXCLUDED.pages WHERE pdf_daily_allowance.pages+EXCLUDED.pages<=20 RETURNING pages",[ip,pages]);
 if(!result.rowCount)return res.status(429).json({error:'Daily PDF allowance exceeded. Try again after midnight UTC.'});
 res.json({remaining:20-result.rows[0].pages});
 }catch(e){res.status(503).json({error:'PDF allowance service unavailable.'})}
});
app.post('/api/traffic/landing',rateLimit({windowMs:60000,max:20}),async(req,res)=>{
 res.set('Cache-Control','no-store');
 if(!process.env.DATABASE_URL||!process.env.ADMIN_TOKEN)return res.status(503).json({error:'Traffic counter unavailable'});
 try{const hash=require('crypto').createHmac('sha256',process.env.ADMIN_TOKEN).update(String(req.ip)).digest('hex');
 await pool.query('CREATE TABLE IF NOT EXISTS landing_unique_visitors (ip_hash text PRIMARY KEY, first_seen timestamptz NOT NULL DEFAULT now())');
 await pool.query('INSERT INTO landing_unique_visitors(ip_hash) VALUES($1) ON CONFLICT DO NOTHING',[hash]);
 const result=await pool.query('SELECT COUNT(*) AS total FROM landing_unique_visitors');
 res.json(result.rows[0]);}catch(e){res.status(503).json({error:'Traffic counter unavailable'})}
});
app.get('/health',async(req,res)=>{res.set('Cache-Control','no-store');let database=false;if(process.env.DATABASE_URL){try{await pool.query('select 1');database=true}catch{}}res.json({ok:true,database,aiConfigured:process.env.AI_ENABLED==='true'&&Boolean(process.env.HF_TOKEN),visitorCounterConfigured:database&&Boolean(process.env.ADMIN_TOKEN)});});
// Readiness is separate from liveness: Render keeps /health as its restart-safe health check.
app.get('/ready',async(req,res)=>{res.set('Cache-Control','no-store');try{if(!process.env.DATABASE_URL)return res.status(503).json({ready:false,database:false});await pool.query('select 1');return res.json({ready:true,database:true});}catch{return res.status(503).json({ready:false,database:false});}});
app.get('/api/stores',(req,res)=>res.json(['Amazon India','Flipkart','Myntra','AJIO','Zepto','Flipkart Minutes','Instamart','Blinkit']));
app.get('/api/deals',async(req,res)=>{try{const q=String(req.query.q||''),store=String(req.query.store||''),category=String(req.query.category||''),min=Number(req.query.minDiscount||0),coupon=req.query.coupon==='true',sort=String(req.query.sort||'discount');const a=[],w=['enabled=true','verified=true','current_price <= original_price * 0.60','(expiry_at IS NULL OR expiry_at > NOW())','last_checked_at > NOW() - INTERVAL \'48 hours\''];if(q){a.push('%'+q+'%');w.push(`(name ILIKE $${a.length} OR brand ILIKE $${a.length} OR category ILIKE $${a.length})`)}if(store){a.push(store);w.push(`store=$${a.length}`)}if(category){a.push(category);w.push(`category=$${a.length}`)}if(min){a.push(min);w.push(`(100-current_price*100/NULLIF(original_price,0)) >= $${a.length}`)}if(coupon)w.push('coupon_code IS NOT NULL');const order={discount:'(current_price/original_price) ASC',price:'current_price ASC',savings:'(original_price-current_price) DESC',newest:'created_at DESC',ending:'expiry_at ASC NULLS LAST'}[sort]||'(current_price/original_price) ASC';const r=await pool.query(`SELECT * FROM deals WHERE ${w.join(' AND ')} ORDER BY ${order} LIMIT 100`,a);res.json(r.rows.map(map))}catch(e){res.status(503).json({error:'Database unavailable',code:'DATABASE_UNAVAILABLE'})}});
const schema=z.object({name:z.string().min(2),brand:z.string().optional().nullable(),store:z.enum(['Amazon India','Flipkart','Myntra','AJIO','Zepto','Flipkart Minutes','Instamart','Blinkit']),category:z.string().min(2).max(100),image_url:z.string().url().optional().nullable(),product_url:z.string().url(),original_price:z.number().positive(),current_price:z.number().min(0),previous_price:z.number().positive().optional().nullable(),coupon_code:z.string().optional().nullable(),coupon_discount_percent:z.number().min(50).max(60).optional().nullable(),coupon_min_order:z.number().positive().optional().nullable(),coupon_type:z.enum(['coupon','bank','sale','verified_discount','limited_time']).optional(),expiry_at:z.string().datetime().optional().nullable(),verified:z.boolean().default(false),enabled:z.boolean().default(true)});
app.post('/api/admin/coupons',admin,async(req,res)=>{const p=schema.safeParse({...req.body,coupon_type:'coupon',verified:true,enabled:true});if(!p.success)return res.status(400).json({error:p.error.flatten()});const d=p.data;if(d.coupon_discount_percent==null||d.coupon_discount_percent<50||d.coupon_discount_percent>60)return res.status(400).json({error:'Coupon discount must be between 50% and 60% inclusive'});if(!d.image_url)d.image_url=await resolveOriginalImage(d.product_url);const r=await pool.query('SELECT * FROM deals WHERE product_url=$1 LIMIT 1',[d.product_url]);if(r.rowCount){const current=r.rows[0];await pool.query(`UPDATE deals SET name=$1,brand=$2,store=$3,category=$4,image_url=$5,original_price=$6,current_price=$7,previous_price=$8,coupon_code=$9,coupon_discount_percent=$10,coupon_min_order=$11,coupon_type='coupon',expiry_at=$12,verified=true,enabled=true,last_checked_at=NOW(),updated_at=NOW() WHERE id=$13`,[d.name,d.brand,d.store,d.category,d.image_url,d.original_price,d.current_price,current.current_price,d.coupon_code,d.coupon_discount_percent,d.coupon_min_order,d.expiry_at,current.id]);await pool.query('INSERT INTO price_history(deal_id,price) VALUES($1,$2)',[current.id,d.current_price]);const updated=await pool.query('SELECT * FROM deals WHERE id=$1',[current.id]);return res.json(map(updated.rows[0]));}const created=await pool.query(`INSERT INTO deals(name,brand,store,category,image_url,product_url,original_price,current_price,previous_price,coupon_code,coupon_discount_percent,coupon_min_order,coupon_type,expiry_at,verified,enabled) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'coupon',$13,true,true) RETURNING *`,[d.name,d.brand,d.store,d.category,d.image_url,d.product_url,d.original_price,d.current_price,d.previous_price,d.coupon_code,d.coupon_discount_percent,d.coupon_min_order,d.expiry_at]);await pool.query('INSERT INTO price_history(deal_id,price) VALUES($1,$2)',[created.rows[0].id,d.current_price]);res.status(201).json(map(created.rows[0]))});app.post('/api/admin/deals',admin,async(req,res)=>{const p=schema.safeParse(req.body);if(!p.success)return res.status(400).json({error:p.error.flatten()});const d=p.data;if(!d.image_url){d.image_url=await resolveOriginalImage(d.product_url)}const discountPercent=d.original_price>0?Math.round((1-d.current_price/d.original_price)*100):0;if(discountPercent<10||discountPercent>100)return res.status(400).json({error:'Auto-post accepts discounts from 10% to 100% only'});d.verified=true;d.enabled=true;const r=await pool.query(`INSERT INTO deals(name,brand,store,category,image_url,product_url,original_price,current_price,previous_price,coupon_code,coupon_min_order,coupon_type,expiry_at,verified,enabled) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING *`,[d.name,d.brand,d.store,d.category,d.image_url,d.product_url,d.original_price,d.current_price,d.previous_price,d.coupon_code,d.coupon_min_order,d.coupon_type,d.expiry_at,d.verified,d.enabled]);await pool.query('INSERT INTO price_history(deal_id,price) VALUES($1,$2)',[r.rows[0].id,d.current_price]);res.status(201).json(map(r.rows[0]))});
app.post('/api/admin/feed-deals',admin,async(req,res)=>{const p=schema.safeParse(req.body);if(!p.success)return res.status(400).json({error:p.error.flatten()});const d=p.data;const pct=100*(1-d.current_price/d.original_price);if(pct<40||pct>100||d.expiry_at&&Date.parse(d.expiry_at)<=Date.now())return res.status(400).json({error:'Invalid or expired offer'});const client=await pool.connect();try{await client.query('BEGIN');await client.query('SELECT pg_advisory_xact_lock(hashtext($1))',[d.product_url]);const old=await client.query('SELECT id,current_price FROM deals WHERE product_url=$1 ORDER BY id LIMIT 1',[d.product_url]);const vals=[d.name,d.brand??null,d.store,d.category,d.image_url??null,d.product_url,d.original_price,d.current_price,d.coupon_code??null,d.coupon_min_order??null,d.coupon_type??'sale',d.expiry_at??null];let row;if(old.rowCount){const prev=old.rows[0];row=(await client.query('UPDATE deals SET name=$1,brand=$2,store=$3,category=$4,image_url=$5,product_url=$6,original_price=$7,current_price=$8,coupon_code=$9,coupon_min_order=$10,coupon_type=$11,expiry_at=$12,previous_price=CASE WHEN current_price<>$8 THEN current_price ELSE previous_price END,coupon_discount_percent=NULL,verified=true,enabled=true,last_checked_at=NOW(),updated_at=NOW() WHERE id=$13 RETURNING *',[...vals,prev.id])).rows[0];if(Number(prev.current_price)!==d.current_price)await client.query('INSERT INTO price_history(deal_id,price) VALUES($1,$2)',[row.id,d.current_price]);}else{row=(await client.query('INSERT INTO deals(name,brand,store,category,image_url,product_url,original_price,current_price,coupon_code,coupon_min_order,coupon_type,expiry_at,verified,enabled) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,true,true) RETURNING *',vals)).rows[0];await client.query('INSERT INTO price_history(deal_id,price) VALUES($1,$2)',[row.id,d.current_price]);}await client.query('COMMIT');res.json(map(row));}catch(e){await client.query('ROLLBACK');res.status(500).json({error:'Feed update failed'});}finally{client.release();}});
app.patch('/api/admin/deals/:id',admin,async(req,res)=>{const keys=['name','brand','category','image_url','product_url','original_price','current_price','previous_price','coupon_code','coupon_min_order','coupon_type','expiry_at','verified','enabled'];const e=Object.entries(req.body).filter(([k])=>keys.includes(k));if(!e.length)return res.status(400).json({error:'No editable fields'});const set=e.map(([k],i)=>`${k}=$${i+1}`).join(','),v=e.map(([,x])=>x);v.push(req.params.id);const r=await pool.query(`UPDATE deals SET ${set},updated_at=NOW(),last_checked_at=NOW() WHERE id=$${v.length} RETURNING *`,v);if(!r.rowCount)return res.status(404).json({error:'Not found'});if(req.body.current_price!=null)await pool.query('INSERT INTO price_history(deal_id,price) VALUES($1,$2)',[req.params.id,req.body.current_price]);res.json(map(r.rows[0]))});
app.delete('/api/admin/deals/:id',admin,async(req,res)=>{await pool.query('DELETE FROM deals WHERE id=$1',[req.params.id]);res.status(204).end()});app.get('/api/admin/price-history/:id',admin,async(req,res)=>res.json((await pool.query('SELECT * FROM price_history WHERE deal_id=$1 ORDER BY checked_at DESC',[req.params.id])).rows));app.get('/api/admin/notifications',admin,async(req,res)=>res.json((await pool.query('SELECT * FROM notification_logs ORDER BY created_at DESC LIMIT 100')).rows));

const aiModes={chat:'Answer clearly, ask a brief clarifying question when necessary, and distinguish facts from uncertainty',pdf:'Summarize document text, extract key facts and dates, and answer questions only from the supplied text',coding:'Help write and debug programming code; explain assumptions and include safe examples',email:'Draft a professional email',writing:'Draft clear professional writing',grammar:'Correct grammar while preserving meaning',summary:'Summarize the supplied text accurately',sql:'Generate SQL Server SELECT queries; explain assumptions and never execute queries',sap:'Explain SAP Business One workflows and SQL Server troubleshooting; flag uncertainty and recommend testing in a sandbox',excel:'Suggest Excel formulas and explain cell references',resume:'Draft resume content without inventing experience'};
// Enable alternative providers only with explicitly configured free-tier credentials.
function aiProviders(){const e=process.env;return [
{name:'Gemini',key:e.GEMINI_API_KEY,url:'https://generativelanguage.googleapis.com/v1beta/models',model:e.GEMINI_FREE_MODEL||'gemini-2.5-flash-lite'},
{name:'Groq',key:e.GROQ_API_KEY,url:'https://api.groq.com/openai/v1/chat/completions',model:'openai/gpt-oss-20b'},
{name:'OpenRouter',key:e.OPENROUTER_API_KEY,url:'https://openrouter.ai/api/v1/chat/completions',model:'openrouter/free'},
{name:'Hugging Face',key:e.HF_TOKEN,url:'https://router.huggingface.co/v1/chat/completions',model:e.HF_MODEL||'deepseek-ai/DeepSeek-V4.1-Flash:cheapest'}
].filter(p=>p.key&&p.model)}
let aiDay='',aiCount=0;
app.post('/api/ai',rateLimit({windowMs:60000,max:3}),async(req,res)=>{
 if(process.env.AI_ENABLED!=='true'||!aiProviders().length)return res.status(503).json({error:'AI service is not enabled yet.'});
 const p=z.object({mode:z.enum(['chat','pdf','email','writing','grammar','summary','sql','sap','excel','resume','coding']),input:z.string().trim().min(1).max(4000)}).safeParse(req.body);
 if(!p.success)return res.status(400).json({error:'Choose a tool and enter 1–4000 characters.'});
 const day=new Date().toISOString().slice(0,10);if(day!==aiDay){aiDay=day;aiCount=0;}
 const cap=Math.min(100,Math.max(1,Number(process.env.AI_DAILY_LIMIT)||20));if(aiCount>=cap)return res.status(429).json({error:'Daily AI limit reached.'});aiCount++;
 const messages=[{role:'system',content:aiModes[p.data.mode]+'. Do not invent facts or request secrets.'},{role:'user',content:p.data.input}];
 for(const provider of aiProviders()){
 try{
  let models=[provider.model];
  if(provider.name==='Gemini'){
   const catalog=await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000',{headers:{'x-goog-api-key':provider.key},signal:AbortSignal.timeout(10000)});
   if(catalog.ok){
    const payload=await catalog.json();
    const available=(payload.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>m.name.startsWith('models/') ? m.name.slice(7) : m.name);
    const flash=available.filter(m=>/^gemini-/.test(m)&&/flash/i.test(m)&&!/image|audio|tts|live/i.test(m));
    models=[...new Set([...flash.sort((a,b)=>Number(/lite/i.test(b))-Number(/lite/i.test(a))),...available.filter(m=>/^gemini-/.test(m))])].slice(0,5);
    if(!models.length){console.warn('Gemini no accessible text models');continue;}
   }else{console.warn('Gemini discovery HTTP',catalog.status);continue;}
  }
  for(const model of models){
   const isGemini=provider.name==='Gemini';
   const url=isGemini?provider.url+'/'+encodeURIComponent(model)+':generateContent':provider.url;
   const body=isGemini?{contents:[{role:'user',parts:[{text:messages.map(m=>m.content).join('\\n\\n')}]}],generationConfig:{maxOutputTokens:1500}}:{model,messages,max_tokens:1500};
   const headers=isGemini?{'x-goog-api-key':provider.key,'Content-Type':'application/json'}:{Authorization:'Bearer '+provider.key,'Content-Type':'application/json'};
   const upstream=await fetch(url,{method:'POST',headers,body:JSON.stringify(body),signal:AbortSignal.timeout(15000)});
   if(!upstream.ok){console.warn('AI provider status',provider.name,model,upstream.status);if(isGemini&&[400,404].includes(upstream.status))continue;break;}
   const data=await upstream.json();
   const output=isGemini?data.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join(''):data.choices?.[0]?.message?.content;
   if(typeof output==='string'&&output.trim())return res.json({output});
  }
 }catch(e){console.warn('AI provider unavailable',provider.name,e?.name||'request error')}
 }
 return res.status(503).json({error:'All configured AI providers are currently unavailable or out of quota. Please try again later.'});
});

// AI image generation uses a server-side Hugging Face token; credentials never reach the browser.
app.post('/api/ai/image',rateLimit({windowMs:60000,max:2}),async(req,res)=>{
 res.set('Cache-Control','no-store');
 if(process.env.AI_ENABLED!=='true'||!process.env.HF_TOKEN)return res.status(503).json({error:'Image generation is not configured. Add the server-side HF_TOKEN in Render.'});
 const parsed=z.object({prompt:z.string().trim().min(5).max(1000)}).safeParse(req.body);
 if(!parsed.success)return res.status(400).json({error:'Enter an image prompt between 5 and 1,000 characters.'});
 const model=process.env.HF_IMAGE_MODEL||'black-forest-labs/FLUX.1-schnell';
 try{
  const upstream=await fetch('https://router.huggingface.co/hf-inference/models/'+encodeURIComponent(model),{method:'POST',headers:{Authorization:'Bearer '+process.env.HF_TOKEN,'Content-Type':'application/json',Accept:'image/*'},body:JSON.stringify({inputs:parsed.data.prompt,options:{wait_for_model:true}}),signal:AbortSignal.timeout(110000)});
  if(!upstream.ok){console.warn('Image provider status',upstream.status);return res.status(502).json({error:upstream.status===429?'Image provider rate limit reached.':upstream.status===402?'Image provider credits exhausted.':'Image model unavailable. Check HF_IMAGE_MODEL and provider access.'});}
  const mime=upstream.headers.get('content-type')||'image/png';
  if(!mime.startsWith('image/'))return res.status(502).json({error:'Image provider returned an unsupported response.'});
  const bytes=Buffer.from(await upstream.arrayBuffer());
  if(!bytes.length||bytes.length>8*1024*1024)return res.status(502).json({error:'Generated image was empty or exceeded the 8 MB limit.'});
  return res.json({image:bytes.toString('base64'),mimeType:mime});
 }catch(e){console.warn('Image generation unavailable',e?.name||'request error');return res.status(502).json({error:'Image generation timed out or is temporarily unavailable.'});}
});
// Private Hugging Face chat: bearer authentication enforced server-side.
const privateChatLimit=rateLimit({windowMs:60000,max:5});
app.post('/api/admin/hf-chat',admin,privateChatLimit,async(req,res)=>{
 res.set('Cache-Control','no-store');
 if(process.env.AI_ENABLED!=='true'||!process.env.HF_TOKEN)return res.status(503).json({error:'Hugging Face chat is not configured.'});
 const parsed=z.object({messages:z.array(z.object({role:z.enum(['user','assistant']),content:z.string().trim().min(1).max(4000)})).min(1).max(12)}).safeParse(req.body);
 if(!parsed.success||parsed.data.messages.at(-1).role!=='user')return res.status(400).json({error:'Provide up to 12 valid chat messages ending with a user message.'});
 try{
 const upstream=await fetch('https://router.huggingface.co/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+process.env.HF_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.HF_MODEL||'deepseek-ai/DeepSeek-V4.1-Flash:cheapest',messages:[{role:'system',content:'You are a helpful private AI assistant. Never request secrets.'},...parsed.data.messages],max_tokens:1200}),signal:AbortSignal.timeout(45000)});
 if(!upstream.ok){console.warn('Private Hugging Face status',upstream.status);return res.status(502).json({error:upstream.status===429?'Provider rate limit reached.':upstream.status===402?'Provider credits exhausted.':'Hugging Face provider unavailable.'});}
 const data=await upstream.json();const output=data.choices?.[0]?.message?.content;
 if(typeof output!=='string'||!output.trim())return res.status(502).json({error:'No chat response returned.'});
 return res.json({output,provider:'Hugging Face'});
 }catch{return res.status(502).json({error:'Chat service temporarily unavailable.'});}
});

// Serve crawler discovery files explicitly; never return the SPA HTML for these paths.
for (const [route, filename, mime] of [
  ['/ads.txt', 'ads.txt', 'text/plain; charset=utf-8'],
  ['/robots.txt', 'robots.txt', 'text/plain; charset=utf-8'],
  ['/sitemap.xml', 'sitemap.xml', 'application/xml; charset=utf-8']
]) {
  app.get(route, (req, res) => {
    const file = path.join(__dirname, 'frontend', 'dist', filename);
    res.type(mime);
    res.set('Cache-Control', 'public, max-age=300');
    res.sendFile(file, err => {
      if (err && !res.headersSent) res.status(err.statusCode || 500).end();
    });
  });
}
app.post('/api/contact',rateLimit({windowMs:3600000,max:5}),async(req,res)=>{
res.set('Cache-Control','no-store');
if(!allowedOrigins.has(req.headers.origin))return res.status(403).json({error:'Origin not allowed'});
const p=z.object({name:z.string().trim().min(1).max(100),email:z.string().email().max(254),subject:z.enum(['General support','Report a bug','Suggest a tool','Other enquiry']),message:z.string().trim().min(1).max(2000)}).safeParse(req.body);
if(!p.success)return res.status(400).json({error:'Invalid contact details'});
if(!process.env.CONTACT_EMAIL||!process.env.RESEND_API_KEY||!process.env.CONTACT_FROM)return res.status(503).json({error:'Contact delivery not configured'});
try{const d=p.data;const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:process.env.CONTACT_FROM,to:[process.env.CONTACT_EMAIL],reply_to:d.email,subject:'USETOOLBENCH: '+d.subject,text:'Name: '+d.name+'\nEmail: '+d.email+'\n\n'+d.message}),signal:AbortSignal.timeout(15000)});if(!r.ok)return res.status(502).json({error:'Delivery unavailable'});return res.json({ok:true})}catch{return res.status(502).json({error:'Delivery unavailable'})}
});
app.use('/api',(req,res)=>res.status(404).json({error:'API route not found'}));
app.use(express.static(path.join(__dirname,'frontend','dist'),{dotfiles:'deny',maxAge:'1h',etag:true,lastModified:true}));
app.use((req,res)=>res.sendFile(path.join(__dirname,'frontend','dist','index.html')));
app.use((err,req,res,next)=>{if(res.headersSent)return next(err);const status=err.status===413?413:err.status===400?400:500;res.status(status).json({error:status===413?'Request too large':status===400?'Invalid request':'Internal server error'});});
async function init(){if(!process.env.DATABASE_URL){console.warn('DATABASE_URL not set; API will return database errors until configured.');return}const sql=fs.readFileSync(path.join(__dirname,'schema.sql'),'utf8');for(const statement of sql.split(';').map(x=>x.trim()).filter(Boolean))await pool.query(statement);}
async function startServer(){
 let databaseReady=false;
 try{
  if(process.env.DATABASE_URL){
   await init();
   if(process.env.ADMIN_TOKEN){
    await pool.query('CREATE TABLE IF NOT EXISTS pdf_daily_allowance (ip_hash text NOT NULL, day date NOT NULL, pages integer NOT NULL, PRIMARY KEY(ip_hash,day))');
    const client=await pool.connect();
    try{
     await client.query('BEGIN');
     const result=await client.query("INSERT INTO pdf_daily_allowance(ip_hash,day,pages) VALUES($1,CURRENT_DATE,1) ON CONFLICT(ip_hash,day) DO UPDATE SET pages=EXCLUDED.pages RETURNING pages",['startup-self-test']);
     if(result.rows[0]?.pages!==1)throw Error('PDF quota self-test failed');
    }finally{try{await client.query('ROLLBACK')}finally{client.release()}}
    console.log('PDF quota database write self-test passed');
   }else console.warn('PDF quota configuration missing');
   databaseReady=true;
  }else console.warn('DATABASE_URL not set; database-backed APIs will fail closed.');
 }catch(e){
  console.error('Database unavailable; starting in degraded mode. Database-backed APIs will return 503.',e?.code||e?.message||'unknown');
 }
 app.listen(port,()=>console.log('DealHub Deals on '+port+' (database '+(databaseReady?'ready':'unavailable')+')'));
}
startServer().catch(e=>{console.error('Unexpected server startup failure',e?.message||'unknown');process.exit(1)});
