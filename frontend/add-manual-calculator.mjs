import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

function createEngine() {
  let value='0', left=null, op=null, fresh=true, entered=false, memory=0, history=[];
  const put=n=>{value=Number.isFinite(n)?String(Number(n.toPrecision(12))):'Error';fresh=true;};
  const reset=()=>{value='0';left=null;op=null;fresh=true;entered=false;};
  const calculate=()=>{
    if(left===null||!op||value==='Error')return;
    const right=Number(value), a=left, sign=op;
    put(sign==='+'?a+right:sign==='−'?a-right:sign==='×'?a*right:sign==='÷'?a/right:Math.pow(a,right));
    history.unshift(a+' '+sign+' '+right+' = '+value);history=history.slice(0,20);
    left=null;op=null;
  };
  function press(k){
    if(k==='C'){reset();return;}
    if(k==='CE'){value='0';fresh=true;entered=true;return;}
    if(k==='MC'){memory=0;return;}
    if(k==='MR'){put(memory);entered=true;return;}
    if(value==='Error'){if(/^[0-9.]$/.test(k))reset();else return;}
    if(/^[0-9.]$/.test(k)){
      entered=true;
      if(fresh){value=k==='.'?'0.':k;fresh=false;}
      else if(k!=='.'||!value.includes('.')){if(value.length<16)value=value==='0'&&k!=='.'?k:value+k;}
      return;
    }
    if(k==='⌫'){if(!fresh){value=value.slice(0,-1);if(!value||value==='-')value='0';}return;}
    const n=Number(value);
    if(k==='MS'){memory=n;return;}
    if(k==='M+'||k==='M−'){const m=memory+(k==='M+'?n:-n);if(Number.isFinite(m))memory=m;return;}
    if(['+','−','×','÷','xʸ'].includes(k)){
      if(op&&entered)calculate();
      if(value==='Error')return;
      left=Number(value);op=k;fresh=true;entered=false;return;
    }
    if(k==='='){calculate();return;}
    const unary={'±':()=>-n,'%':()=>left!==null&&(op==='+'||op==='−')?left*n/100:n/100,'1/x':()=>1/n,'x²':()=>n*n,'√':()=>Math.sqrt(n),'sin':()=>Math.sin(n*Math.PI/180),'cos':()=>Math.cos(n*Math.PI/180),'tan':()=>Math.tan(n*Math.PI/180),'log':()=>Math.log10(n),'ln':()=>Math.log(n),'π':()=>Math.PI};
    if(unary[k]){put(unary[k]());entered=true;}
  }
  return {press,get value(){return value;},get expression(){return op?left+' '+op:'';},get history(){return history.slice();}};
}
function mount(createEngine){
  const dialog=document.getElementById('ut-manual-calculator');
  if(!dialog)return;
  const engine=createEngine(), $=id=>document.getElementById(id);
  const render=()=>{$('ut-mc-value').textContent=engine.value;$('ut-mc-expression').textContent=engine.expression;$('ut-mc-history').textContent=engine.history.join('\n')||'No calculations yet.';};
  const mode=$('ut-mc-mode');
  const changeMode=()=>{dialog.querySelectorAll('[data-mc-panel]').forEach(e=>e.hidden=!e.dataset.mcPanel.split(' ').includes(mode.value));};
  let launcher=null;
  document.querySelectorAll('[data-mc-open]').forEach(b=>b.addEventListener('click',()=>{launcher=b;if(!dialog.open){dialog.showModal();if(['standard','scientific'].includes(mode.value))$('ut-mc-value').focus();else mode.focus();}}));
  $('ut-mc-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>launcher?.focus());
  mode.addEventListener('change',changeMode);
  dialog.querySelectorAll('[data-mc-key]').forEach(b=>b.addEventListener('click',()=>{engine.press(b.dataset.mcKey);render();}));
  dialog.addEventListener('keydown',e=>{
    if(!['standard','scientific'].includes(mode.value)||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;
    const map={'*':'×','/':'÷','-':'−','Enter':'=','Backspace':'⌫','Delete':'C','Escape':null};
    if(e.key==='Enter'&&e.target.tagName==='BUTTON')return;
    const k=map[e.key]??e.key;
    if(/^[0-9.+%=]$/.test(k)||['×','÷','−','⌫','C'].includes(k)){e.preventDefault();engine.press(k);render();}
  });
  const programmer=()=>{
    const raw=$('ut-mc-int').value.trim();
    if(!/^-?\d{1,30}$/.test(raw)){$('ut-mc-bases').textContent='Enter a whole decimal number (up to 30 digits).';return;}
    const n=BigInt(raw);
    $('ut-mc-bases').textContent=['DEC  '+n,'HEX  '+n.toString(16).toUpperCase(),'OCT  '+n.toString(8),'BIN  '+n.toString(2)].join('\n');
  };
  $('ut-mc-int').addEventListener('input',programmer);
  const dates=()=>{
    const a=$('ut-mc-start').value,b=$('ut-mc-end').value;
    $('ut-mc-days').textContent=a&&b?String(Math.round((Date.parse(b)-Date.parse(a))/86400000))+' days (end minus start)':'Choose both dates.';
  };
  ['ut-mc-start','ut-mc-end'].forEach(id=>$(id).addEventListener('input',dates));
  const graph=()=>{
    const nums=['ut-mc-a','ut-mc-b','ut-mc-c'].map(id=>$(id).value.trim());
    const [a,b,c]=nums.map(Number), svg=$('ut-mc-graph'), curve=$('ut-mc-curve');
    if(nums.some(s=>!s)||![a,b,c].every(v=>Number.isFinite(v)&&Math.abs(v)<=1e6)){curve.setAttribute('d','');$('ut-mc-graph-info').textContent='Enter finite coefficients between −1,000,000 and 1,000,000.';return;}
    const points=Array.from({length:201},(_,i)=>{const x=-10+i/10;return [x,a*x*x+b*x+c];});
    const max=Math.max(1,...points.map(p=>Math.abs(p[1])));
    curve.setAttribute('d',points.map(([x,y],i)=>(i?'L':'M')+(160+x*15).toFixed(2)+' '+(100-y/max*90).toFixed(2)).join(' '));
    svg.setAttribute('aria-label','Quadratic graph with x from minus 10 to 10 and y range plus or minus '+max);
    $('ut-mc-graph-info').textContent='x: −10 to 10 · y: ±'+Number(max.toPrecision(5));
  };
  ['ut-mc-a','ut-mc-b','ut-mc-c'].forEach(id=>$(id).addEventListener('input',graph));
  changeMode();render();programmer();dates();graph();
}

const key=(value,label=value,extra='')=>'<button type="button" data-mc-key="'+value+'" '+extra+'>'+label+'</button>';
const keys=['%','CE','C','⌫','1/x','x²','√','÷','7','8','9','×','4','5','6','−','1','2','3','+','±','0','.','='];
const markup='<dialog id="ut-manual-calculator" aria-labelledby="ut-mc-title"><div class="ut-mc-head"><div><strong id="ut-mc-title">ToolBench Calculator</strong><small>Manual calculation</small></div><button type="button" id="ut-mc-close" aria-label="Close calculator">×</button></div><label class="ut-mc-mode-label" for="ut-mc-mode">Mode</label><select id="ut-mc-mode"><option value="standard">Standard</option><option value="scientific">Scientific</option><option value="graphing">Graphing</option><option value="programmer">Programmer</option><option value="date">Date calculation</option></select><div data-mc-panel="standard scientific"><div class="ut-mc-screen"><div id="ut-mc-expression"></div><output id="ut-mc-value" tabindex="0" aria-live="polite">0</output></div><div class="ut-mc-memory">'+['MC','MR','M+','M−','MS'].map(k=>key(k)).join('')+'</div><p data-mc-panel="scientific">Trigonometry uses degrees.</p><div class="ut-mc-grid" data-mc-panel="scientific">'+['sin','cos','tan','log','ln','π','xʸ'].map(k=>key(k)).join('')+'</div><div class="ut-mc-grid">'+keys.map(k=>key(k,k,k==='='?'class="ut-mc-equals"':k==='⌫'?'aria-label="Backspace"':'')).join('')+'</div><details><summary>Calculation history</summary><div id="ut-mc-history"></div></details></div><div data-mc-panel="programmer" hidden><label for="ut-mc-int">Decimal integer</label><input id="ut-mc-int" inputmode="numeric" value="255"><output id="ut-mc-bases"></output></div><div data-mc-panel="date" hidden><label for="ut-mc-start">Start date</label><input type="date" id="ut-mc-start"><label for="ut-mc-end">End date</label><input type="date" id="ut-mc-end"><output id="ut-mc-days"></output></div><div data-mc-panel="graphing" hidden><p>Plot y = ax² + bx + c</p><div class="ut-mc-coeff"><label>a<input id="ut-mc-a" type="number" value="1" step="any"></label><label>b<input id="ut-mc-b" type="number" value="0" step="any"></label><label>c<input id="ut-mc-c" type="number" value="0" step="any"></label></div><svg id="ut-mc-graph" viewBox="0 0 320 200" role="img"><path d="M10 100H310 M160 10V190" stroke="#7c9db2" fill="none"/><path id="ut-mc-curve" stroke="#50e8ce" stroke-width="2" fill="none"/></svg><p id="ut-mc-graph-info"></p></div></dialog>';
const css=`
button[data-mc-open]{font:600 14px system-ui;cursor:pointer;border:1px solid #62c8c4;border-radius:999px;background:#123048;color:#d7fffa;padding:8px 16px;min-height:40px;line-height:1.2}
button[data-mc-open]:focus-visible,#ut-manual-calculator :focus-visible{outline:3px solid #5ae5d1;outline-offset:2px}
#ut-manual-calculator{box-sizing:border-box;width:min(440px,calc(100% - 24px));max-height:calc(100dvh - 24px);margin:auto;padding:20px;border:1px solid #426179;border-radius:24px;background:#10253a;color:#f3f8fb;box-shadow:0 24px 100px #0008;font:15px/1.4 system-ui;overflow:auto}
#ut-manual-calculator::backdrop{background:#071321b8}
#ut-manual-calculator *{box-sizing:border-box}
#ut-manual-calculator [hidden]{display:none!important}
#ut-manual-calculator .ut-mc-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:16px}
#ut-manual-calculator .ut-mc-head strong{font-size:18px}
#ut-manual-calculator .ut-mc-head small{display:block;color:#b6c7d8}
#ut-manual-calculator button{font:600 16px system-ui;color:#f3f8fb;background:#24435b;border:1px solid #3e617a;border-radius:12px;padding:8px 4px;min-height:44px;margin:0;cursor:pointer;box-shadow:none}
#ut-manual-calculator button:hover{background:#345b72}
#ut-manual-calculator #ut-mc-close{width:44px;font-size:25px}
#ut-manual-calculator label{display:block;color:#d0e2ee;margin:8px 0;font-size:14px}
#ut-manual-calculator select,#ut-manual-calculator input{width:100%;min-width:0;color:#f3f8fb;background:#172f46;border:1px solid #49687d;border-radius:10px;padding:10px;margin:0 0 10px;font:inherit;color-scheme:dark}
#ut-manual-calculator .ut-mc-screen{background:#071b2b;border-radius:16px;padding:14px 16px;margin:8px 0 12px;text-align:right;min-height:84px;overflow-wrap:anywhere}
#ut-mc-expression{min-height:20px;color:#a7b9cc}
#ut-manual-calculator #ut-mc-value{display:block;font-size:clamp(24px,7vw,38px);font-variant-numeric:tabular-nums;line-height:1.2}
#ut-manual-calculator .ut-mc-grid,#ut-manual-calculator .ut-mc-memory{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-bottom:8px}
#ut-manual-calculator .ut-mc-memory{grid-template-columns:repeat(5,minmax(0,1fr))}
#ut-manual-calculator .ut-mc-memory button{font-size:13px;min-height:36px;background:#17344e}
#ut-manual-calculator .ut-mc-equals{background:#56e2cb;color:#082a32;border-color:#56e2cb}
#ut-manual-calculator details{margin-top:10px;color:#d0e2ee}
#ut-manual-calculator summary{cursor:pointer}
#ut-mc-history,#ut-mc-bases,#ut-mc-days{display:block;white-space:pre-wrap;overflow-wrap:anywhere;padding:10px 0}
#ut-manual-calculator .ut-mc-coeff{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
#ut-manual-calculator svg{width:100%;background:#071b2b;border-radius:12px}
#ut-manual-calculator p{color:#d0e2ee;margin:8px 0}
@media(max-width:420px){#ut-manual-calculator{padding:14px}#ut-manual-calculator button{min-height:42px}}
`;
const root=path.resolve('dist');
const launch=(label='Manual calculator')=>'<button type="button" data-mc-open aria-haspopup="dialog">'+label+'</button>';
function patch(html,home){
  if(html.includes('id="ut-manual-calculator"'))return html;
  if(!/<\/head>/i.test(html)||!/<\/body>/i.test(html))throw Error('Missing document boundaries');
  if(home&&html.includes('<span>Calculators</span>'))html=html.replace('<span>Calculators</span>',launch('Calculators'));
  else if(home&&/<\/header>/i.test(html))html=html.replace(/<\/header>/i,launch('Calculators')+'</header>');
  else if(/<\/h1>/i.test(html))html=html.replace(/<\/h1>/i,'</h1>'+launch());
  else throw Error('Missing calculator launcher insertion point');
  return html.replace(/<\/head>/i,'<link rel="stylesheet" href="/manual-calculator.css"></head>').replace(/<\/body>/i,()=>markup+'<script src="/manual-calculator.js" defer></script></body>');
}
const e=createEngine();
const run=(keys,result)=>{e.press('C');keys.forEach(k=>e.press(k));assert.equal(e.value,result);};
run(['2','+','3','='],'5');run(['1','0','÷','0','='],'Error');run(['0','.','1','+','0','.','2','='],'0.3');run(['9','√'],'3');run(['2','0','0','+','1','0','%','='],'220');run(['2','×','3','+','4','='],'10');run(['2','xʸ','3','='],'8');run(['5','MS','C','MR'],'5');run(['9','√','2'],'2');run(['2','+','3','x²','×','2','='],'22');
const fake='<html><head></head><body><header></header><h1>Page</h1><span>Calculators</span></body></html>';
assert.match(patch(fake,true),/data-mc-open[^>]*>Calculators<\/button>/);assert.equal(patch(patch(fake,true),true),patch(fake,true));assert.match(patch(fake,false),/Manual calculator/);
if(process.argv.includes('--test')){console.log('Manual calculator engine and markup tests passed');process.exit(0);}
fs.writeFileSync(path.join(root,'manual-calculator.js'),'('+mount.toString()+')('+createEngine.toString()+');\n');
fs.writeFileSync(path.join(root,'manual-calculator.css'),css);
const targets=['index.html','tools/index.html',...fs.readdirSync(root,{withFileTypes:true}).filter(e=>e.isDirectory()&&e.name.endsWith('-calculator')).map(e=>e.name+'/index.html')];
for(const target of targets){const f=path.join(root,target);const html=fs.readFileSync(f,'utf8');fs.writeFileSync(f,patch(html,target==='index.html'));}
console.log('Manual calculator added to '+targets.length+' pages; calculation tests passed.');
