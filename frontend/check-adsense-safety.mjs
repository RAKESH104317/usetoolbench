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
if(errors.length)throw Error(errors.join('\n'));
console.log('AdSense static safety checks passed: '+count+' HTML files');
