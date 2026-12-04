import {PDFDocument,StandardFonts,rgb,degrees,PDFArray,PDFRawStream,PDFRef,decodePDFRawStream} from 'https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/+esm';
import * as pdfjs from 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/pdf.mjs';
pdfjs.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/pdf.worker.mjs';

// Conservative native editing: only a unique, standalone ASCII text-show operand.
// Reject ambiguous, composite or unsupported content rather than hiding original text.
function removeNativeText(doc,p,original){
  if(!original||!/^[\x20-\x7e]+$/.test(original))throw Error('Native editing requires a simple supported text run.');
  const contents=p.node.Contents(), streams=contents instanceof PDFArray?contents.asArray():[contents];
  const hex=Array.from(original,ch=>ch.charCodeAt(0).toString(16).padStart(2,'0')).join('').toUpperCase();
  const literal=original.replace(/[\\()]/g,ch=>'\\'+ch);
  const matches=[];
  for(const ref of streams){
    const stream=doc.context.lookup(ref);
    if(!(stream instanceof PDFRawStream))continue;
    const data=decodePDFRawStream(stream).decode();
    const source=new TextDecoder('iso-8859-1').decode(data);
    // Only rewrite ASCII streams, avoiding byte changes to binary inline images.
    if(data.some(b=>b>127)||/\bBI\s/.test(source))continue;
    const tokens=['<'+hex+'>','<'+hex.toLowerCase()+'>','('+literal+')'];
    for(const token of new Set(tokens)){
      let pos=-1;
      while((pos=source.indexOf(token,pos+1))!==-1){
        const tail=source.slice(pos+token.length);
        if(/^\s*(?:Tj\b|\]\s*TJ\b)/.test(tail)){
          // TJ arrays are supported only when this is the sole operand.
          if(/^\s*\]/.test(tail)&&! /\[\s*$/.test(source.slice(0,pos)))continue;
          matches.push({ref,source,pos,token});
        }
      }
    }
  }
  if(matches.length!==1)throw Error('Native editing unavailable for this text run (unsupported encoding or repeated text). No PDF was exported.');
  const m=matches[0];
  // Allow the trailing next-line operator emitted by pdf-lib before ET.
  // Only isolated text objects are supported; other layouts are rejected.
  const before=m.source.slice(0,m.pos), after=m.source.slice(m.pos+m.token.length);
  if(!/\bBT\b(?:(?!\bET\b)[\s\S])*$/.test(before)||!/^\s*(?:Tj|\]\s*TJ)\s*(?:T\*\s*)?ET\b/.test(after))throw Error('Native editing unavailable for a shared text object.');
  const updated=before+(m.token.startsWith('<')?'<>':'()')+after;
  if(!(m.ref instanceof PDFRef))throw Error('Unsupported direct content stream.');
  doc.context.assign(m.ref,doc.context.flateStream(updated));
}

const $=id=>document.getElementById(id), canvas=$('preview'), overlay=$('overlay'), ctx=overlay.getContext('2d');
let originalFilename="document.pdf";
let bytes, pdf, page=1, viewport, marks=[], redo=[], busy=false, start=null, imageBytes=null, imageType=null;
let runs=[], selected=null, inline=null, activeMark=null, moving=null, loading=false;
function bounds(m){return m.type==='text'||m.type==='replace'?[m.x,m.y-(m.h||m.size*1.25),m.w||Math.max(20,m.text.length*m.size*.65),m.h||m.size*1.25]:[Math.min(m.x,m.x+m.w),Math.min(m.y,m.y+m.h),Math.abs(m.w),Math.abs(m.h)]}
function elements(){const list=$('elements');list.replaceChildren();for(const m of marks.filter(m=>m.page===page).slice().reverse()){const b=document.createElement('button');b.textContent=m.type+ (m.text&&['text','replace'].includes(m.type)?': '+m.text.slice(0,35):'');b.setAttribute('aria-pressed',String(activeMark===m));b.onclick=()=>{activeMark=m;$('mode').value='move';syncTextTargets();draw()};list.append(b)}}
function changeElement(action){if(!activeMark)return;const i=marks.indexOf(activeMark);if(i<0)return;if(action==='delete'){marks.splice(i,1);activeMark=null}else if(action==='front'){marks.push(...marks.splice(i,1))}else if(action==='back'){marks.unshift(...marks.splice(i,1))}else{const factor=action==='grow'?1.15:.85;if(['text','replace'].includes(activeMark.type))activeMark.size*=factor;else{activeMark.w*=factor;activeMark.h*=factor}}redo=[];draw()}
for(const a of ['delete','front','back','grow','shrink'])$('element-'+a).onclick=()=>changeElement(a);$('clear-elements').onclick=()=>{if(confirm('Remove all edits on this page?')){marks=marks.filter(m=>m.page!==page);activeMark=null;redo=[];draw()}};
const stage=overlay.parentElement;
let zoom=1,autoFit=true;const work=stage.parentElement;function fitZoom(){return Math.max(.05,Math.min(1,(work.clientWidth-24)/overlay.width))}function syncTextTargets(){let layer=stage.querySelector('.pdf-text-targets');if(!layer){layer=document.createElement('div');layer.className='pdf-text-targets';Object.assign(layer.style,{position:'absolute',inset:'0',zIndex:'3',pointerEvents:'none'});stage.append(layer)}layer.replaceChildren();if($('mode').value!=='select'||!viewport)return;for(const r of runs){const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Edit '+r.text);Object.assign(b.style,{position:'absolute',left:(r.x/overlay.width*100)+'%',top:(Math.max(0,r.y-r.h)/overlay.height*100)+'%',width:(Math.max(r.w,8)/overlay.width*100)+'%',height:(Math.max(r.h,10)/overlay.height*100)+'%',padding:'0',margin:'0',border:'0',background:'transparent',boxShadow:'none',borderRadius:'0',pointerEvents:'auto',touchAction:'manipulation',minHeight:'0',minWidth:'0'});b.onclick=e=>{e.stopPropagation();finishInline();selected=r;$('text').value=r.text;$('size').value=Math.round(r.h/viewport.scale*10)/10;$('color').value=sampleColor(r);$('fontstyle').value=r.font;openInline(r)};layer.append(b)}}function applyZoom(){stage.style.width=Math.round(overlay.width*zoom)+'px';stage.style.maxWidth='none';canvas.style.width='100%';overlay.style.width='100%';$('zoomvalue').textContent=Math.round(zoom*100)+'%';syncTextTargets()}
$('zoomin').onclick=()=>{finishInline();autoFit=false;zoom=Math.min(3,zoom+.15);applyZoom()};$('zoomout').onclick=()=>{finishInline();autoFit=false;zoom=Math.max(.05,zoom-.15);applyZoom()};$('fit').onclick=()=>{finishInline();autoFit=true;zoom=fitZoom();applyZoom()};$('fullscreen').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else $('workspace').requestFullscreen?.()};
for(const b of document.querySelectorAll('[data-pdf-mode]'))b.onclick=()=>{finishInline();$('mode').value=b.dataset.pdfMode;for(const t of document.querySelectorAll('[data-pdf-mode]'))t.setAttribute('aria-pressed',String(t===b));syncTextTargets();if(b.dataset.pdfMode==='image')$('image').click();status('Tool: '+b.textContent)};
$('findreplace').onclick=async()=>{finishInline();if(!pdf||busy)return;const q=$('findtext').value;if(!q)return status('Enter text to find.');const replacement=$('replacetext').value;let count=0;busy=true;try{for(let n=1;n<=pdf.numPages;n++){const p=await pdf.getPage(n),vp=p.getViewport({scale:1.25}),tc=await p.getTextContent();for(const i of tc.items){if(!i.str?.includes(q)||!i.transform)continue;const t=pdfjs.Util.transform(vp.transform,i.transform);if(Math.abs(Math.atan2(t[1],t[0]))>.05)continue;const h=Math.hypot(t[2],t[3]);marks.push({page:n,type:'replace',x:t[4],y:t[5],w:i.width*vp.scale,h,original:i.str,text:i.str.split(q).join(replacement),size:h/vp.scale,color:$('color').value,font:fontChoice(tc.styles[i.fontName]?.fontFamily||i.fontName)});count++}}redo=[];draw();status(count+' text runs queued for native replacement. Review before downloading.')}catch(e){status(e.message)}finally{busy=false}};

function finishInline(commit=true){if(!inline)return;const el=inline;inline=null;const m=el.mark;if(commit&&(el.value!==el.dataset.original||m.size!==el.initialSize||m.color!==el.initialColor||m.font!==el.initialFont)){m.text=el.value;const i=marks.findIndex(o=>o.page===m.page&&o.type==='replace'&&o.x===m.x&&o.y===m.y);if(i>=0)marks.splice(i,1);marks.push(m);redo=[]}el.remove();selected=null;draw()}
function openInline(r){finishInline();selected=r;const old=marks.slice().reverse().find(m=>m.page===page&&m.type==='replace'&&m.x===r.x&&m.y===r.y);const m={page,type:'replace',x:r.x,y:r.y,w:r.w,h:r.h,original:r.text,text:old?.text??r.text,size:old?.size??Number($('size').value),color:old?.color??$('color').value,font:old?.font??r.font};const el=document.createElement('input');el.dataset.original=m.text;inline=el;el.mark=m;el.value=m.text;el.setAttribute('aria-label','Edit PDF text');el.setAttribute('inputmode','text');el.setAttribute('enterkeyhint','done');el.autocomplete='off';const sx=overlay.clientWidth/overlay.width,sy=overlay.clientHeight/overlay.height;Object.assign(el.style,{position:'absolute',zIndex:'5',left:(r.x*sx)+'px',top:((r.y-r.h)*sy)+'px',width:Math.max(60,r.w*sx+12)+'px',height:Math.max(24,r.h*sy+8)+'px',margin:'0',padding:'0 2px',border:'1px solid #2563eb',borderRadius:'2px',background:'white',boxSizing:'border-box'});stage.append(el);styleInline();el.initialSize=m.size;el.initialColor=m.color;el.initialFont=m.font;el.oninput=()=>{$('text').value=el.value;el.style.width=Math.min(stage.clientWidth-r.x*sx,Math.max(60,r.w*sx+12,el.scrollWidth+8))+'px'};el.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();finishInline()}if(e.key==='Escape'){e.preventDefault();finishInline(false)}};el.onblur=()=>{setTimeout(()=>{if(inline===el&&!['size','color','fontstyle','text','applytext'].includes(document.activeElement?.id))finishInline()},0)};el.focus({preventScroll:true});el.setSelectionRange(0,el.value.length);$('applytext').textContent='Replace selected text'}
function styleInline(){if(!inline)return;const m=inline.mark;m.size=Number($('size').value)||12;m.color=$('color').value;m.font=$('fontstyle').value;const f=m.font;inline.style.color=m.color;inline.style.fontFamily=/Times/.test(f)?'Times New Roman':/Courier/.test(f)?'Courier New':'Arial';inline.style.fontWeight=/Bold/.test(f)?'bold':'normal';inline.style.fontStyle=/Italic|Oblique/.test(f)?'italic':'normal';inline.style.fontSize=(m.size*viewport.scale*overlay.clientWidth/overlay.width)+'px'}
for(const id of ['size','color','fontstyle'])$(id).addEventListener('input',styleInline);
const fontChoice=n=>{n=String(n).toLowerCase();const family=/times|serif/.test(n)&&!/sans/.test(n)?'TimesRoman':/courier|mono/.test(n)?'Courier':'Helvetica';const bold=/bold|black|heavy/.test(n),italic=/italic|oblique/.test(n);return family==='TimesRoman'?(bold?(italic?'TimesRomanBoldItalic':'TimesRomanBold'):(italic?'TimesRomanItalic':'TimesRoman')):family+(bold?(italic?'BoldOblique':'Bold'):(italic?'Oblique':''))};
function sampleColor(r){const x=Math.max(0,Math.floor(r.x)),y=Math.max(0,Math.floor(r.y-r.h)),w=Math.min(canvas.width-x,Math.ceil(r.w)),h=Math.min(canvas.height-y,Math.ceil(r.h));if(w<=0||h<=0)return '#000000';const d=canvas.getContext('2d').getImageData(x,y,w,h).data;let best=Infinity,hex='#000000';for(let i=0;i<d.length;i+=4){const v=d[i]+d[i+1]+d[i+2];if(d[i+3]>200&&v<best){best=v;hex='#'+[d[i],d[i+1],d[i+2]].map(v=>v.toString(16).padStart(2,'0')).join('')}}return hex}
function selectRun(x,y){const tolerance=Math.max(5,10/Math.max(.05,zoom));selected=runs.filter(r=>x>=r.x-tolerance&&x<=r.x+r.w+tolerance&&y>=r.y-r.h-tolerance&&y<=r.y+tolerance).sort((a,b)=>Math.abs(y-(a.y-a.h/2))-Math.abs(y-(b.y-b.h/2)))[0];if(!selected)return status('No selectable text here. Scanned pages require OCR.');$('text').value=selected.text;$('size').value=Math.round(selected.h/viewport.scale*10)/10;$('color').value=sampleColor(selected);$('fontstyle').value=selected.font;status('Edit directly on the page. Enter to save, Esc to cancel. Font and color are approximate.');draw();openInline(selected)}
const status=s=>{$('status').textContent=s;if($('pdf-export-status'))$('pdf-export-status').textContent=s;};
function compatibilityControl(){
  let input=$('pdf-flatten');
  if(input instanceof HTMLInputElement && input.type==='checkbox')return input;
  const save=$('save');
  if(!save)return null;
  if(input)input.remove();
  const label=document.createElement('label');
  label.style.cssText='font-size:12px;max-width:320px';
  input=document.createElement('input');input.type='checkbox';input.id='pdf-flatten';
  label.append(input,document.createTextNode(' Compatibility export: edited pages become images (text, links and forms on those pages will not remain interactive)'));
  const actions=$('pdf-export-actions');
  (actions||save).after(label);
  Object.assign(label.style,{display:'flex',alignItems:'flex-start',gap:'6px',width:'100%',maxWidth:'none'});
  Object.assign(input.style,{display:'inline-block',width:'18px',height:'18px',flexShrink:'0',position:'static',opacity:'1'});
  return input;
}
let allowanceReserved=false,saving=false;
function pdfVisitorId(){const key='usetoolbench.pdf.visitor.v1';let id=localStorage.getItem(key);if(!/^[a-f0-9]{32}$/.test(id||'')){id=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');localStorage.setItem(key,id)}return id;}
async function reservePdfAllowance(){if(allowanceReserved)return;const api=(document.querySelector('meta[name="pdf-api"]')?.content||'https://usetoolbench-deals.onrender.com').replace(/\/$/,'');if(!api){throw Error('PDF allowance service is not configured.')}let allowance;try{const response=await fetch(api+'/api/pdf/allowance',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({pages:pdf.numPages,visitorId:pdfVisitorId()}),signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(90000):undefined});allowance=await response.json();if(!response.ok)throw Error(allowance.error||'PDF allowance unavailable')}catch(e){throw e} allowanceReserved=true;return allowance.remaining;}
let readyPdfUrl=null;function clearReadyPdf(){if(readyPdfUrl){URL.revokeObjectURL(readyPdfUrl);readyPdfUrl=null}const link=$('pdf-download-ready');if(link){link.hidden=true;link.removeAttribute('href')}}
let lastWorkWidth=work.clientWidth;window.addEventListener('resize',()=>{const w=work.clientWidth;if(inline)return;if(w===lastWorkWidth)return;lastWorkWidth=w;if(pdf&&viewport&&autoFit){zoom=fitZoom();applyZoom()}});
function point(e){const r=overlay.getBoundingClientRect();return [(e.clientX-r.left)*overlay.width/r.width,(e.clientY-r.top)*overlay.height/r.height]}
function paintMarks(ctx,pageNumber,view){for(const m of marks.filter(m=>m.page===pageNumber)){ctx.save();ctx.fillStyle=m.color;ctx.strokeStyle=m.color;ctx.lineWidth=2;if(m.type==='text'||m.type==='replace'){if(m.type==='replace'){ctx.fillStyle='#ffffff';ctx.fillRect(m.x-1,m.y-m.h,m.w+2,m.h+3);ctx.fillStyle=m.color}const f=m.font||'Helvetica';ctx.font=(/Bold/.test(f)?'bold ':'')+(/Italic|Oblique/.test(f)?'italic ':'')+m.size*view.scale+'px '+(/Times/.test(f)?'Times New Roman':/Courier/.test(f)?'Courier New':'Arial');ctx.fillText(m.text,m.x,m.y)}else if(m.type==='highlight'||m.type==='whiteout'){ctx.globalAlpha=m.type==='whiteout'?1:.3;if(m.type==='whiteout')ctx.fillStyle='white';ctx.fillRect(m.x,m.y,m.w,m.h)}else if(m.type==='rectangle'){ctx.strokeRect(m.x,m.y,m.w,m.h)}else if(m.type==='image'){ctx.drawImage(m.preview,m.x,m.y,m.w,m.h)}else{ctx.beginPath();ctx.moveTo(m.x,m.y);ctx.lineTo(m.x+m.w,m.y+m.h);ctx.stroke()}ctx.restore()}}
function draw(){ctx.clearRect(0,0,overlay.width,overlay.height);paintMarks(ctx,page,viewport);if(selected){ctx.save();ctx.strokeStyle='#2563eb';ctx.setLineDash([4,3]);ctx.strokeRect(selected.x,selected.y-selected.h,selected.w,selected.h+3);ctx.restore()}if(activeMark&&activeMark.page===page&&marks.includes(activeMark)){const [x,y,w,h]=bounds(activeMark);ctx.save();ctx.strokeStyle='#2563eb';ctx.setLineDash([4,3]);ctx.strokeRect(x-3,y-3,w+6,h+6);ctx.restore()}elements()}
async function render(){if(!pdf||busy)return;finishInline();busy=true;try{const p=await pdf.getPage(page);viewport=p.getViewport({scale:1.25});canvas.width=overlay.width=Math.ceil(viewport.width);canvas.height=overlay.height=Math.ceil(viewport.height);await p.render({canvasContext:canvas.getContext('2d'),viewport}).promise;selected=null;const tc=await p.getTextContent();runs=tc.items.filter(i=>i.str&&i.transform).map(i=>{const t=pdfjs.Util.transform(viewport.transform,i.transform),style=tc.styles[i.fontName]||{};const name=style.fontFamily||i.fontName;let actual=name;try{actual=p.commonObjs.get(i.fontName)?.name||name}catch{}return {text:i.str,x:t[4],y:t[5],w:i.width*viewport.scale,h:Math.hypot(t[2],t[3]),name:actual,font:fontChoice(actual),angle:Math.atan2(t[1],t[0])}}).filter(r=>Math.abs(r.angle)<.05);$('counter').textContent=page+' / '+pdf.numPages;$('pagejump').max=pdf.numPages;$('pagejump').value=page;if(autoFit)zoom=fitZoom();applyZoom();draw()}catch(e){status(e.message)}finally{busy=false}}
// Recover only a genuine PDF that the second parser can read. Never upload it.
async function openPdfBytes(file){
  const original=new Uint8Array(await file.arrayBuffer());
  if(!original.length)throw Error('The selected file is empty. Download or save the original PDF again. No allowance charged.');
  // Sniff bytes, not filename or browser MIME. Let the PDF parser decide validity.
  const png=[137,80,78,71,13,10,26,10].every((v,i)=>original[i]===v);
  const jpeg=original[0]===255&&original[1]===216&&original[2]===255;
  if(png||jpeg){
    status('Converting image to a PDF page locally…');
    try{
      const result=await PDFDocument.create(),image=png?await result.embedPng(original):await result.embedJpg(original);
      const scale=Math.min(1,1440/Math.max(image.width,image.height));
      const width=image.width*scale,height=image.height*scale;
      const page=result.addPage([width,height]);
      page.drawImage(image,{x:0,y:0,width,height});
      const data=await result.save(),doc=await pdfjs.getDocument({data:data.slice()}).promise;
      return {data,doc,recovered:false,converted:true};
    }catch(error){throw Error('This image cannot be opened. Save a fresh JPG or PNG copy and try again. No allowance charged.')}
  }
  const header=new TextDecoder().decode(original.subarray(0,Math.min(original.length,65536)));
  const looksPdf=header.includes('%PDF-');
  try{
    const doc=await pdfjs.getDocument({data:original.slice()}).promise;
    if(doc.numPages<1){await doc.destroy();throw Error('Invalid PDF structure: no readable pages.')}
    return {data:original,doc,recovered:false};
  }catch(error){
    if(error?.name==='PasswordException')throw Error('This PDF is password protected. Unlock it in a trusted PDF reader first. No allowance charged.');
    if(error?.name!=='InvalidPDFException'&&!/invalid pdf structure|invalid pdf|no readable pages/i.test(error?.message||''))throw error;
    if(!looksPdf)throw Error('Unsupported or damaged file: no readable PDF, JPG or PNG was found. Select the original document or save it as PDF first. No allowance charged.');
    status('PDF structure is damaged. Attempting local recovery…');
    try{
      const repair=await PDFDocument.load(original,{updateMetadata:false});
      const count=repair.getPageCount();
      if(count<1)throw Error('No recoverable pages');
      if(count>20)throw Error('PDF exceeds the 20-page file limit');
      const data=await repair.save();
      const doc=await pdfjs.getDocument({data:data.slice()}).promise;
      if(doc.numPages!==count){await doc.destroy();throw Error('Page count mismatch')}
      return {data,doc,recovered:true};
    }catch(recoveryError){
      throw Error('Invalid PDF structure: this file could not be recovered locally. Open the original in a PDF reader and Save As a new PDF. If it will not open, download a fresh copy. No allowance charged.');
    }
  }
}
async function load(f){if(!f||busy||loading||saving)return;loading=true;clearReadyPdf();$('upload').disabled=true;finishInline(false);status('Opening PDF locally…');$('quota').textContent='Opening PDF. No daily allowance has been used for this upload.';try{const {data:b,doc:d,recovered,converted}=await openPdfBytes(f);if(d.numPages>20){const count=d.numPages;await d.destroy();throw Error('This PDF contains '+count+' pages. The free editor supports a maximum of 20 pages per file. No allowance was charged. Split the PDF into smaller files first.')}$('quota').textContent='PDF opened. Your allowance is charged only when the edited PDF is ready to download.';const previous=pdf;allowanceReserved=false;originalFilename=converted?((f.name||"image").replace(/\.[^.]+$/,"")||"image")+".pdf":(f.name||"document.pdf");const flatten=compatibilityControl();if(flatten)flatten.checked=false;bytes=b;pdf=d;if(previous)await previous.destroy();page=1;autoFit=true;marks=[];redo=[];activeMark=null;selected=null;$('mode').value='select';for(const t of document.querySelectorAll('[data-pdf-mode]'))t.setAttribute('aria-pressed',String(t.dataset.pdfMode==='select'));$('workspace').hidden=false;$('drop').hidden=true;await render();$('workspace').scrollIntoView({block:'start',behavior:'instant'});status((converted?'Image converted to PDF. Add text, images or annotations; original image text is not directly editable. ':recovered?'PDF recovered locally. Review all pages, formatting and forms against the original before downloading. ':'')+'Tap existing text to edit it directly. Press Done to apply. Native export supports simple text runs; use Compatibility export for complex text.')}catch(e){status(e.message);$('quota').textContent=e.message;$('upload').value=''}finally{loading=false;$('upload').disabled=false}}
$('upload').onchange=e=>load(e.target.files[0]);$('drop').ondragover=e=>e.preventDefault();$('drop').ondrop=e=>{e.preventDefault();load(e.dataTransfer.files[0])};
$('pagejump').onchange=()=>{if(pdf&&!busy){finishInline();activeMark=null;page=Math.max(1,Math.min(pdf.numPages,Number($('pagejump').value)||1));render()}};$('prev').onclick=()=>{if(pdf&&!busy&&page>1){finishInline();activeMark=null;page--;render()}};$('next').onclick=()=>{if(pdf&&!busy&&page<pdf.numPages){finishInline();activeMark=null;page++;render()}};
$('undo').onclick=()=>{finishInline();if(marks.length){redo.push(marks.pop());draw()}};$('redo').onclick=()=>{if(redo.length){marks.push(redo.pop());draw()}};
$('image').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{imageBytes=new Uint8Array(await f.arrayBuffer());imageType=f.type;const im=new Image();im.src=URL.createObjectURL(f);await im.decode();URL.revokeObjectURL(im.src);$('image').preview=im;$('mode').value='image';status('Drag a rectangle to place the image or signature.')}catch(e){status(e.message)}};
overlay.onpointerdown=e=>{if(!pdf||busy)return;if($('mode').value==='move'){const [x,y]=point(e);activeMark=marks.slice().reverse().find(m=>{if(m.page!==page)return false;const [a,b,w,h]=bounds(m);return x>=a-5&&x<=a+w+5&&y>=b-5&&y<=b+h+5});if(activeMark){moving={x,y,ox:activeMark.x,oy:activeMark.y};overlay.setPointerCapture(e.pointerId)}draw();return}if($('mode').value==='select'){e.preventDefault();finishInline();selectRun(...point(e));return}start=point(e);overlay.setPointerCapture(e.pointerId)};overlay.onpointercancel=()=>{start=null;moving=null;draw()};overlay.onpointermove=e=>{if(!start&&!moving&&$('mode').value==='select'){const [x,y]=point(e);overlay.style.cursor=runs.some(r=>x>=r.x-5&&x<=r.x+r.w+5&&y>=r.y-r.h-5&&y<=r.y+5)?'text':'default'}else overlay.style.cursor=$('mode').value==='move'?'move':'crosshair';if(moving&&activeMark){const [x,y]=point(e);activeMark.x=moving.ox+x-moving.x;activeMark.y=moving.oy+y-moving.y;draw();return}if(!start||busy)return;draw();const [x,y]=start,[ex,ey]=point(e),type=$('mode').value;ctx.save();ctx.strokeStyle=$('color').value;ctx.fillStyle=$('color').value;ctx.lineWidth=2;if(type==='text'){ctx.font=Number($('size').value)*viewport.scale+'px Arial';ctx.fillText($('text').value,ex,ey)}else if(type==='highlight'){ctx.globalAlpha=.3;ctx.fillRect(x,y,ex-x,ey-y)}else if(type==='image'&&$('image').preview){ctx.drawImage($('image').preview,Math.min(x,ex),Math.min(y,ey),Math.abs(ex-x),Math.abs(ey-y))}else if(type==='rectangle'){ctx.strokeRect(x,y,ex-x,ey-y)}else{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ex,ey);ctx.stroke()}ctx.restore()};overlay.onpointerup=e=>{if(moving){moving=null;return}if(!start)return;const [x,y]=start,[ex,ey]=point(e);start=null;const type=$('mode').value,m={page,type,x,y,w:ex-x,h:ey-y,color:$('color').value,size:Math.max(6,Math.min(100,Number($('size').value)||16)),text:$('text').value,font:$('fontstyle').value};if(type==='text'&&!m.text.trim()){const value=prompt('Enter text to add');if(!value)return;m.text=value;$('text').value=value}if(type==='image'){if(!imageBytes||!$('image').preview)return status('Choose a PNG or JPEG image first.');m.bytes=imageBytes;m.imageType=imageType;m.preview=$('image').preview}if(['image','rectangle','highlight','whiteout'].includes(type)){m.x=Math.min(x,ex);m.y=Math.min(y,ey);m.w=Math.abs(m.w);m.h=Math.abs(m.h);if(m.w<2||m.h<2)return status('Drag to select an area.')}marks.push(m);redo=[];draw()};
$('applytext').onclick=()=>{if(inline){finishInline();return}if(!selected)return status('Select existing text first.');marks.push({page,type:'replace',x:selected.x,y:selected.y,w:selected.w,h:selected.h,original:selected.text,text:$('text').value,size:Number($('size').value)||12,color:$('color').value,font:$('fontstyle').value});selected=null;redo=[];draw();status('Native replacement queued. Unsupported text will be rejected on export.')};
async function exportCompatibility(){
  const source=await PDFDocument.load(bytes),output=await PDFDocument.create();
  for(let n=1;n<=pdf.numPages;n++){
    if(!marks.some(m=>m.page===n)){const [copy]=await output.copyPages(source,[n-1]);output.addPage(copy);continue}
    const pg=await pdf.getPage(n),base=pg.getViewport({scale:1.25}),scale=Math.min(2.5,Math.sqrt(12000000/(base.width*base.height))*1.25),renderView=pg.getViewport({scale});
    const cv=document.createElement('canvas');cv.width=Math.ceil(renderView.width);cv.height=Math.ceil(renderView.height);
    const c=cv.getContext('2d');await pg.render({canvasContext:c,viewport:renderView,background:'white'}).promise;
    c.save();c.scale(scale/1.25,scale/1.25);paintMarks(c,n,base);c.restore();
    const image=await output.embedPng(cv.toDataURL('image/png')),out=output.addPage([base.width/1.25,base.height/1.25]);
    out.drawImage(image,{x:0,y:0,width:out.getWidth(),height:out.getHeight()});cv.width=cv.height=1;
  }
  return output.save();
}
$('save').onclick=async()=>{if(saving)return;if(!bytes)return status('Open a PDF first.');if(busy||loading){status('Waiting for PDF rendering to finish…');const deadline=Date.now()+30000;while((busy||loading)&&Date.now()<deadline)await new Promise(resolve=>setTimeout(resolve,50));if(busy||loading)return status('PDF is still busy. Please try downloading again.');}if(saving)return;saving=true;finishInline();clearReadyPdf();const b=$('save');b.disabled=true;$('upload').disabled=true;status('Preparing edited PDF…');try{let outputBytes;let compatibility=Boolean(compatibilityControl()?.checked);if(compatibility){outputBytes=await exportCompatibility()}else nativeExport:{const doc=await PDFDocument.load(bytes),font=await doc.embedFont(StandardFonts.Helvetica);for(const m of marks){const p=doc.getPage(m.page-1),vp=(await pdf.getPage(m.page)).getViewport({scale:1.25}),[x,y]=vp.convertToPdfPoint(m.x,m.y),[ex,ey]=vp.convertToPdfPoint(m.x+m.w,m.y+m.h),hex=m.color.slice(1),color=rgb(...[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255)),rot=degrees(p.getRotation().angle);if(m.type==='text'||m.type==='replace'){if(m.type==='replace'){try{removeNativeText(doc,p,m.original)}catch(e){const control=compatibilityControl();if(control&&confirm('Native text replacement is unavailable on page '+m.page+'. Download using Compatibility export instead? Edited pages become images; text, links and forms on those pages will not remain interactive.')){control.checked=true;compatibility=true;status('Preparing compatibility PDF…');outputBytes=await exportCompatibility();break nativeExport;}throw Error('Native text replacement unavailable on page '+m.page+'. Your edits are preserved. Choose Compatibility export or undo the unsupported edit. No allowance charged.')}}const useFont=m.font?await doc.embedFont(StandardFonts[m.font]||StandardFonts.Helvetica):font;if(m.text){try{useFont.encodeText(m.text);p.drawText(m.text,{x,y,font:useFont,size:m.size,color,rotate:rot})}catch(e){const cv=document.createElement('canvas'),ct=cv.getContext('2d'),f=m.font||'Helvetica',scale=3;const css=(/Bold/.test(f)?'bold ':'')+(/Italic|Oblique/.test(f)?'italic ':'')+(m.size*scale)+'px '+(/Times/.test(f)?'Times New Roman':/Courier/.test(f)?'Courier New':'Arial');ct.font=css;cv.width=Math.max(1,Math.ceil(ct.measureText(m.text).width+6));cv.height=Math.max(1,Math.ceil(m.size*scale*1.6));ct.font=css;ct.fillStyle=m.color;ct.textBaseline='alphabetic';ct.fillText(m.text,0,m.size*scale);const im=await doc.embedPng(cv.toDataURL('image/png'));p.drawImage(im,{x,y:y-(cv.height-m.size*scale)/scale,width:cv.width/scale,height:cv.height/scale,rotate:rot})}}}else if(m.type==='line'){p.drawLine({start:{x,y},end:{x:ex,y:ey},color,thickness:1.6})}else{const [bx,by]=vp.convertToPdfPoint(m.x,m.y+m.h),w=m.w/vp.scale,h=m.h/vp.scale;if(m.type==='image'){const im=m.imageType==='image/png'?await doc.embedPng(m.bytes):await doc.embedJpg(m.bytes);p.drawImage(im,{x:bx,y:by,width:w,height:h,rotate:rot})}else p.drawRectangle({x:bx,y:by,width:w,height:h,rotate:rot,...(m.type==='whiteout'?{color:rgb(1,1,1)}:m.type==='highlight'?{color,opacity:.3}:{borderColor:color,borderWidth:1.6})})}}outputBytes=await doc.save()}if(!allowanceReserved){status('PDF prepared. Checking daily download allowance…');const remaining=await reservePdfAllowance();$('quota').textContent=remaining+' of 20 pages remaining today (UTC)';}const u=URL.createObjectURL(new Blob([outputBytes],{type:'application/pdf'})),a=document.createElement('a');readyPdfUrl=u;const ready=$('pdf-download-ready');if(ready){ready.href=u;ready.download=originalFilename;ready.hidden=false}status((compatibility?'Compatibility PDF ready. Edited pages are images. ':'PDF ready. ')+'If automatic download is blocked, click Download ready PDF.');a.href=u;a.download=originalFilename;a.textContent='Download edited PDF again';a.setAttribute('aria-label','Download edited PDF again');$('status').append(' ',a);a.click()}catch(e){status(e.message)}finally{b.disabled=false;$('upload').disabled=false;saving=false}};


const downloadButton=$('save');
downloadButton.textContent='Download PDF';
downloadButton.style.background='#15803d';
downloadButton.style.color='#fff';
const applyChanges=document.createElement('button');
applyChanges.id='pdf-apply-changes';
applyChanges.type='button';
applyChanges.textContent='Apply Changes';
Object.assign(applyChanges.style,{background:'#2563eb',color:'#fff',minHeight:'44px',whiteSpace:'normal'});
const actions=document.createElement('div');
actions.id='pdf-export-actions';
Object.assign(actions.style,{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:'8px',width:'100%',boxSizing:'border-box',position:'relative'});
downloadButton.before(actions);
actions.append(applyChanges,downloadButton);
for(const button of [applyChanges,downloadButton]){
  for(const [property,value] of Object.entries({position:'static',inset:'auto',transform:'none',width:'100%',minWidth:'0',maxWidth:'100%',margin:'0',minHeight:'44px',whiteSpace:'normal',boxSizing:'border-box'}))button.style.setProperty(property.replace(/[A-Z]/g,c=>'-'+c.toLowerCase()),value,'important');
}
for(const [property,value] of Object.entries({display:'grid','grid-template-columns':'repeat(2,minmax(0,1fr))',gap:'10px',width:'min(100%, 380px)','max-width':'380px','min-width':'0','flex':'0 1 380px','align-items':'center','justify-content':'center',margin:'0 auto'}))actions.style.setProperty(property,value,'important');
downloadButton.type='button';
for(const [button,color,symbol] of [[applyChanges,'#2563eb','✓'],[downloadButton,'#15803d','↓']]){
  for(const [property,value] of Object.entries({display:'inline-flex','align-items':'center','justify-content':'center',gap:'6px',background:color,color:'#fff',border:'1px solid '+color,'border-radius':'10px','font-weight':'700','font-size':'14px',padding:'10px 8px','min-height':'44px','grid-column':'auto','grid-row':'auto',float:'none'}))button.style.setProperty(property,value,'important');
  const icon=document.createElement('span');icon.setAttribute('aria-hidden','true');icon.textContent=symbol;icon.style.pointerEvents='none';button.prepend(icon);
}
applyChanges.addEventListener('pointerdown',event=>event.preventDefault());
applyChanges.onclick=(event)=>{
  event.preventDefault();
  event.stopPropagation();
  if(!pdf||busy||loading||saving)return status('Open a PDF and wait for rendering to finish.');
  finishInline();
  clearReadyPdf();
  draw();
  status('Changes applied to preview. Select Download PDF to export.');
};
