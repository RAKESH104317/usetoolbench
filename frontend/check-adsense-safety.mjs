import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'dist');
const errors=[];
const home=fs.readFileSync(path.join(root,'index.html'),'utf8');
const ads=fs.readFileSync(path.join(root,'ads.txt'),'utf8');
if(!/name=["']google-adsense-account["'][^>]*content=["']ca-pub-1634438933230522["']/i.test(home))errors.push('Missing publisher verification');
if(!ads.split(/\r?\n/).some(x=>x.trim()==='google.com, pub-1634438933230522, DIRECT, f08c47fec0942fa0'))errors.push('Missing authorized Google seller');
let count=0;let phase3=0;let phase4=0;
function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,e.name);if(e.isDirectory()){walk(f);continue}if(!e.name.endsWith('.html'))continue;count++;const h=fs.readFileSync(f,'utf8');for(const m of h.matchAll(/<script\b[^>]*>/gi)){if(/(?:src|data-ut-optional-src)\s*=\s*["'](?:https?:)?\/\/(?:[^/"']+\.)?(?:abscloud\.org|bauval\.org|infolinks\.com|highperformanceformat\.com|profitablecpmrate\.com)\//i.test(m[0]))errors.push('Legacy advertising loader: '+path.relative(root,f));}if(/id=["']ut-adsterra-popunder["']/i.test(h))errors.push('Popunder element: '+path.relative(root,f));if(h.includes('id="ut-phase3-guide"'))phase3++;if(h.includes('id="ut-phase4-guide"'))phase4++;if(/<h2>Infolinks advertising<\/h2>/i.test(h))errors.push('Legacy Infolinks disclosure: '+path.relative(root,f));}}
walk(root);
if(!count)errors.push('No HTML output');if(phase3<40)errors.push('Phase 3 editorial guidance missing: '+phase3);if(phase4<40)errors.push('Phase 4 editorial guidance missing: '+phase4);for(const slug of ['learn/sap-s4hana/aa','learn/excel/logic','learn/html/forms','blog/pdf-merge-guide','blog/understanding-gst-calculations']){const f=path.join(root,slug,'index.html');if(!fs.existsSync(f)||!fs.readFileSync(f,'utf8').includes('id="ut-phase4-guide"'))errors.push('Phase 4 page guidance missing: '+slug);}for(const slug of ['about','contact','editorial-policy']){const f=path.join(root,slug,'index.html');if(!fs.existsSync(f)||!fs.readFileSync(f,'utf8').includes('id="ut-phase3-guide"'))errors.push('Trust page guidance missing: '+slug);}

// Not-indexed cleanup guards (21 Dec 2026).
const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
if(/pdf-editing-checklist|calculator-result-checklist/.test(sitemap))errors.push('Checklist URL in sitemap');
if(/\.mjs(?:[?#<]|$)/i.test(sitemap))errors.push('JS module in sitemap');
const robots=fs.readFileSync(path.join(root,'robots.txt'),'utf8');
// Public JavaScript must remain crawlable for rendering. Only admin is excluded.
const disallows=[...robots.matchAll(/^\s*Disallow:\s*([^#\r\n]*)/gmi)].map(m=>m[1].trim()).filter(Boolean);
if(!disallows.includes('/admin/')||disallows.some(p=>p!=='/admin/'))errors.push('Unexpected robots exclusions: '+disallows.join(', '));
for(const [slug,target] of [['pdf-editing-checklist','/blog/how-to-edit-pdf-online/'],['calculator-result-checklist','/blog/online-calculator-accuracy/']]){const f=path.join(root,slug,'index.html');const h=fs.existsSync(f)?fs.readFileSync(f,'utf8'):'';if(!/noindex/i.test(h)||!h.includes('url='+target))errors.push('Checklist redirect missing: '+slug);}
const py=fs.readFileSync(path.join(root,'learn','python','index.html'),'utf8');
const canon=[...py.matchAll(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)/gi)].map(m=>m[1]);
if(canon.length!==1||canon[0]!=='https://usetoolbench.in/learn/python/')errors.push('Python canonical incorrect: '+canon.join(','));
for(const [slug,id] of [['tools','ut-discovery-tools'],['learn/sap-b1','ut-discovery-b1'],['learn','ut-discovery-learn']]){const h=fs.readFileSync(path.join(root,slug,'index.html'),'utf8');if(!h.includes('id="'+id+'"'))errors.push('Discovery links missing: '+slug);}

// SEO phase 5 guards (22 Dec 2026): no duplicated brand suffix, articles use
// Article schema, and key guides are linked from their topic hubs.
for(const entry of fs.readdirSync(root,{recursive:true})){const name=String(entry);if(!name.endsWith('.html'))continue;const h=fs.readFileSync(path.join(root,name),'utf8');if(/\| USETOOLBENCH \| USETOOLBENCH/.test(h))errors.push('Duplicated title suffix: '+name);}
for(const entry of fs.readdirSync(path.join(root,'blog'),{withFileTypes:true})){if(!entry.isDirectory())continue;const h=fs.readFileSync(path.join(root,'blog',entry.name,'index.html'),'utf8');if(!h.includes('"@type":"Article"'))errors.push('Blog Article schema missing: '+entry.name);if(!/<meta property="og:type" content="article">/.test(h))errors.push('Blog og:type article missing: '+entry.name);}
const pdfTools=fs.readFileSync(path.join(root,'pdf-tools','index.html'),'utf8');
if(!pdfTools.includes('href="/blog/compress-pdf-for-application-portals/"'))errors.push('PDF tools hub does not link compress-pdf guide');
const blogIndex=fs.readFileSync(path.join(root,'blog','index.html'),'utf8');
for(const slug of ['how-to-edit-pdf-online','online-calculator-accuracy']){const n=(blogIndex.match(new RegExp('href="/blog/'+slug+'/"','g'))||[]).length;if(n!==1)errors.push('Blog index duplicate/missing guide link '+slug+': '+n);}
if(errors.length)throw Error(errors.join('\n'));
console.log('AdSense static safety checks passed: '+count+' HTML files');
