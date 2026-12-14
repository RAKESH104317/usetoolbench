import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'dist');
const resources={
 html:['MDN HTML','https://developer.mozilla.org/en-US/docs/Web/HTML'],
 css:['MDN CSS','https://developer.mozilla.org/en-US/docs/Web/CSS'],
 javascript:['MDN JavaScript','https://developer.mozilla.org/en-US/docs/Web/JavaScript'],
 python:['Python documentation','https://docs.python.org/3/'],
 sql:['Microsoft SQL documentation','https://learn.microsoft.com/en-us/sql/'],
 excel:['Microsoft Excel help','https://support.microsoft.com/en-us/excel'],
 'sap-b1':['SAP Business One documentation','https://help.sap.com/docs/SAP_BUSINESS_ONE'],
 'sap-s4hana':['SAP Help Portal','https://help.sap.com/']
};
let count=0;
function walk(dir){
 for(const e of fs.readdirSync(dir,{withFileTypes:true})){
 const f=path.join(dir,e.name);
 if(e.isDirectory()){walk(f);continue}
 if(e.name!=='index.html')continue;
 const parts=path.relative(root,f).split(path.sep);
 const selected=parts.length===2?Object.values(resources):[resources[parts[2]?.startsWith('sql-')?'sql':parts[1]]||['SAP Help Portal','https://help.sap.com/']];
 let h=fs.readFileSync(f,'utf8');
 if(!/<body\b[^>]*>/i.test(h)||!/<\/body>/i.test(h))throw Error('Invalid learning HTML: '+f);
 h=h.replace(/<nav id="ut-learning-navigation"[\s\S]*?<\/nav>/g,'').replace(/<section id="ut-learning-resources"[\s\S]*?<\/section>/g,'');
 const nav='<nav id="ut-learning-navigation" aria-label="Learning navigation" style="display:flex;flex-wrap:wrap;gap:16px;padding:12px"><a href="/learn/">Back to Learning</a><a href="/">Exit Learning / Home</a></nav>';
 const links='<section id="ut-learning-resources" style="max-width:900px;margin:24px auto;padding:16px"><h2>Official learning resources</h2><ul>'+selected.map(([label,url])=>'<li><a href="'+url+'">'+label+'</a></li>').join('')+'</ul></section>';
 h=h.replace(/<body\b[^>]*>/i,m=>m+nav).replace(/<\/body>/i,()=>links+'</body>');
 fs.writeFileSync(f,h);
 if(!h.includes('href="/learn/"')||!h.includes('href="/"')||!h.includes('id="ut-learning-resources"'))throw Error('Learning navigation validation failed: '+f);
 count++;
 }
}
if(!fs.existsSync(path.join(root,'index.html'))||!fs.existsSync(path.join(root,'learn','index.html')))throw Error('Learning navigation targets missing');
walk(path.join(root,'learn'));
if(!count)throw Error('No learning pages found');
console.log('Learning navigation and resource links checked on '+count+' pages');
