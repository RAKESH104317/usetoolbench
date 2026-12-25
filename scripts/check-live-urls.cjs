// Public production audit; no login, no ad interaction, no paid crawler.
const fs = require('node:fs');
const origin = 'https://usetoolbench.in';
const report = {checkedAt: new Date().toISOString(), origin, endpoints: [], pages: [], links: [], duplicates: []};
const wait = ms => new Promise(r => setTimeout(r, ms));
const headers = {'User-Agent': 'USETOOLBENCH-owner-live-audit/1.0', Accept: 'text/html,application/xml,text/plain;q=0.9,*/*;q=0.1'};
const errors = [];
function attr(tag, name) {
  return tag.match(new RegExp('\\b'+name+'\\s*=\\s*["\\x27]([^"\\x27]*)["\\x27]', 'i'))?.[1] || '';
}
async function get(url) {
  for (let n=0;n<3;n++) {
    try {
      const r = await fetch(url,{headers,redirect:'manual',signal:AbortSignal.timeout(15000)});
      if (r.status===404 && n===0) {
        await r.body?.cancel();
        await wait(2000);
        continue;
      }
      if ([429,502,503,504].includes(r.status) && n<2) {
        const retry = r.headers.get('retry-after');
        const seconds = retry && /^\d+$/.test(retry) ? Number(retry) : 2**n;
        await r.body?.cancel();
        if(seconds>30) throw new Error('Retry-After exceeds audit limit: '+seconds);
        await wait(Math.max(1000, seconds*1000)); continue;
      }
      return {status:r.status,type:r.headers.get('content-type')||'',location:r.headers.get('location'),cfRay:r.headers.get('cf-ray'),cfMitigated:r.headers.get('cf-mitigated'),cfCacheStatus:r.headers.get('cf-cache-status'),server:r.headers.get('server'),text:await r.text()};
    } catch(e) { if(n===2) throw e; await wait(1000*2**n); }
  }
}
async function getFollowing(url) {
  let current=url;
  for(let hop=0;hop<6;hop++){
    const r=await get(current);
    if([301,302,303,307,308].includes(r.status)){if(!r.location)return {status:r.status,finalUrl:current};current=new URL(r.location,current).href;continue;}
    return {status:r.status,finalUrl:current};
  }
  return {status:310,finalUrl:current,error:'Too many redirects'};
}
async function endpoint(path, validate) {
  const url=origin+path;
  try {
    const r=await get(url);const issues=[];
    if(r.status!==200) issues.push('HTTP '+r.status);
    if(r.status===200) issues.push(...validate(r.text,r.type));
    report.endpoints.push({url,status:r.status,issues,edge:{cfRay:r.cfRay,cfMitigated:r.cfMitigated,cfCacheStatus:r.cfCacheStatus,server:r.server}});
    errors.push(...issues.map(i=>url+': '+i));return r.text;
  } catch(e){errors.push(url+': '+e.message);report.endpoints.push({url,issues:[e.message]});return '';}
}
async function main(){
  const sitemap=await endpoint('/sitemap.xml',(h,t)=>[/<urlset\b/i.test(h)&&/xml/i.test(t)?null:'Not an XML sitemap'].filter(Boolean));
  await endpoint('/robots.txt',(h,t)=>[/text\/plain/i.test(t)?null:'Not plain text',/Sitemap:\s*https:\/\/usetoolbench\.in\/sitemap\.xml/i.test(h)?null:'Missing sitemap reference'].filter(Boolean));
  await endpoint('/ads.txt',(h,t)=>[/text\/plain/i.test(t)?null:'Not plain text',h.split(/\r?\n/).some(x=>x.trim()==='google.com, pub-1634438933230522, DIRECT, f08c47fec0942fa0')?null:'Expected Google seller missing'].filter(Boolean));
  const locs=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1].trim());
  const unique=[...new Set(locs)];
  if(!unique.length) errors.push('Empty sitemap');
  if(unique.length!==locs.length) errors.push('Duplicate sitemap URLs');
  if(unique.length>1000) throw new Error('Safety limit: more than 1000 URLs; split audit into batches');
  const seen=new Map();
  for(const url of unique){
    let u;try{u=new URL(url);}catch{errors.push('Invalid URL: '+url);continue;}
    if(u.origin!==origin||!u.pathname.endsWith('/')||u.search||u.hash||u.pathname.startsWith('/admin')) {errors.push('Unexpected sitemap URL: '+url);continue;}
    const item={url,issues:[]};
    try{
      const r=await get(url);item.status=r.status;item.location=r.location;item.edge={cfRay:r.cfRay,cfMitigated:r.cfMitigated,cfCacheStatus:r.cfCacheStatus,server:r.server};
      if(r.status!==200) item.issues.push('HTTP '+r.status);
      else {
        if(!/text\/html/i.test(r.type))item.issues.push('Non-HTML response');
        for(const tag of [...r.text.matchAll(/<a\b[^>]*>/gi)].map(x=>x[0])){
          const href=attr(tag,'href').trim();
          if(!href||/^(mailto:|tel:|javascript:|#)/i.test(href))continue;
          try{
            const target=new URL(href,url);
            if(target.origin!==origin||target.pathname.startsWith('/admin/'))continue;
            target.hash='';
            report.links.push({url:target.href,source:url,issues:[]});
          }catch{}
        }
        const head=r.text.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1]||'';
        item.title=head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim()||'';
        const metas=[...head.matchAll(/<meta\b[^>]*>/gi)].map(x=>x[0]);
        const links=[...head.matchAll(/<link\b[^>]*>/gi)].map(x=>x[0]);
        item.canonicals=links.filter(x=>attr(x,'rel').toLowerCase().split(/\s+/).includes('canonical')).map(x=>attr(x,'href'));
        item.robots=metas.filter(x=>/^(robots|googlebot)$/i.test(attr(x,'name'))).map(x=>attr(x,'content'));
        item.description=metas.find(x=>attr(x,'name').toLowerCase()==='description') ? attr(metas.find(x=>attr(x,'name').toLowerCase()==='description'),'content'):'';
        if(!item.title)item.issues.push('Missing title');
        if(!item.description)item.issues.push('Missing description');
        if(item.canonicals.length!==1||item.canonicals[0]!==url)item.issues.push('Canonical mismatch');
        if(item.robots.some(x=>/\b(noindex|none)\b/i.test(x)))item.issues.push('Sitemap page marked noindex');
        if(!item.robots.some(x=>/max-image-preview:large/i.test(x)))item.issues.push('Missing large image preview directive');
        const schemas=[...head.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
        if(!schemas.length)item.issues.push('Missing JSON-LD');
        for(const s of schemas){try{JSON.parse(s[1]);}catch{item.issues.push('Invalid JSON-LD');}}
        if(/<title[^>]*>\s*(404|Just a moment|Attention Required)/i.test(r.text))item.issues.push('Possible soft 404 or challenge');
        if(item.title){const key=item.title.toLowerCase().replace(/\s+/g,' ');if(seen.has(key))report.duplicates.push({title:item.title,urls:[seen.get(key),url]});else seen.set(key,url);}
      }
    }catch(e){item.issues.push(e.message);}
    report.pages.push(item);errors.push(...item.issues.map(i=>url+': '+i));
    await wait(900);
  }
  report.links=[...new Map(report.links.map(x=>[x.url,x])).values()];
  for(const item of report.links){
    try{
      const r=await getFollowing(item.url);
      item.status=r.status;item.finalUrl=r.finalUrl;
      if(r.status<200||r.status>=400)item.issues.push('HTTP '+r.status+(r.error?' '+r.error:''));
    }catch(e){item.issues.push(e.message);}
    errors.push(...item.issues.map(i=>item.url+': '+i));
    await wait(350);
  }
  report.summary={sitemapURLs:unique.length,checked:report.pages.length,passed:report.pages.filter(x=>!x.issues.length).length,internalLinksFound:report.links.length,internalLinksChecked:report.links.length,linkScanStatus:unique.length?'completed':'not_run',brokenInternalLinks:unique.length?report.links.filter(x=>x.issues.length).length:null,errors:errors.length,duplicateTitlePairs:report.duplicates.length};
}
main().catch(e=>errors.push(e.message)).finally(()=>{
  report.errors=errors;fs.writeFileSync('live-url-audit.json',JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report.summary||{},null,2));for(const e of errors)console.error(e);
  if(errors.length)process.exitCode=1;
});
