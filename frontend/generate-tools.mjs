import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { photoGuides, renderPhotoGuide } from './photo-tool-content.mjs';
const data=[["gst-calculator","GST Calculator","gst","Amount ₹|GST rate %","1000|18","Multiply the exclusive amount by the rate divided by 100. For an inclusive price divide by one plus the rate. Confirm the applicable GST rate."],["emi-calculator","EMI Calculator","emi","Loan ₹|Annual interest %|Months","500000|9|60","Assumes a fixed interest rate and equal monthly payments; lender fees are excluded."],["sip-calculator","SIP Calculator","sip","Monthly investment ₹|Expected annual return %|Years","5000|10|10","Assumes month-end contributions and constant monthly returns. Returns are not guaranteed."],["fd-calculator","FD Calculator","fd","Deposit ₹|Annual interest %|Years","100000|7|3","Assumes quarterly compounding without tax or early withdrawal."],["percentage-calculator","Percentage Calculator","percent","Number|Percentage","1000|15","Multiply the number by the percentage and divide by 100."],["discount-calculator","Discount Calculator","discount","Original price ₹|Discount %","1000|20","Subtract the discount from the original price."],["image-resizer","Image Resizer","resize","","","Resize images locally to specified dimensions; aspect ratio may change."],["image-compressor","Image Compressor","compress","","","Compress images to JPEG locally; transparent areas become white."],["word-counter","Word Counter","words","","","Count whitespace-separated words and Unicode characters locally."],["json-formatter","JSON Formatter","json","","","Validate and indent JSON locally."]];
data.push(...[["simple-interest-calculator","Simple Interest Calculator","simple","Principal ₹|Annual rate %|Years","100000|8|3","Simple interest equals principal multiplied by annual rate and years divided by 100. No compounding."],["compound-interest-calculator","Compound Interest Calculator","compound","Principal ₹|Annual rate %|Years","100000|8|5","Assumes annual compounding and no additional deposits."],["profit-margin-calculator","Profit Margin Calculator","margin","Selling price ₹|Cost ₹","1500|1000","Gross margin is profit divided by selling price, multiplied by 100."],["cagr-calculator","CAGR Calculator","cagr","Initial value ₹|Final value ₹|Years","100000|150000|5","CAGR measures annualized growth between two values without intermediate cash flows."],["salary-calculator","Monthly Take Home Salary Estimator","salary","Monthly gross ₹|Monthly deductions ₹","60000|5000","Subtract your actual monthly deductions from gross salary. This does not calculate statutory taxes or PF automatically."]]);
data.push(...[["loan-calculator","Loan Calculator","loan","Loan amount|Annual interest %|Months","10000|6|36","Fixed-rate monthly loan payments, in any currency."],["mortgage-calculator","Mortgage Calculator","loan","Loan principal|Annual interest %|Months","250000|5|360","Principal and interest only; excludes taxes, insurance and fees."],["bmi-calculator","BMI Calculator","bmi","Weight kg|Height cm","70|175","Adult BMI is weight divided by squared height in meters; not a diagnosis."],["temperature-converter","Temperature Converter","temp","Celsius","25","Convert Celsius to Fahrenheit and Kelvin."],["length-converter","Length Converter – Meters, Feet, Inches & CM","length","Meters","1","Convert meters, feet, inches, centimeters and kilometers. Examples: 1 meter = 100 cm = 3.28084 feet; 1 inch = 2.54 cm. Results are rounded for display."],["weight-converter","Weight Converter","weight","Kilograms","1","Convert kilograms to pounds, ounces and grams."],["speed-converter","Speed Converter","speed","Kilometers per hour","100","Convert km/h to mph and meters per second."],["area-converter","Area Converter","area","Square meters","100","Convert square meters to square feet, hectares and acres."],["volume-converter","Volume Converter","volume","Liters","1","Convert liters to milliliters and US gallons."],["tip-calculator","Tip Calculator","tip","Bill amount|Tip %|People","100|15|2","Calculate tip and split the bill in any currency."],["percentage-change-calculator","Percentage Change Calculator","change","Original value|New value","100|120","Calculate percentage increase or decrease."],["sales-tax-calculator","Sales Tax Calculator","tax","Price|Tax %","100|8","Calculate sales tax using your local rate."],["fuel-economy-calculator","Fuel Economy Calculator","fuel","Distance km|Fuel liters","500|40","Calculate liters per 100 km and US miles per gallon."],["time-converter","Time Converter","time","Hours","1","Convert hours to minutes, seconds and days."],["average-calculator","Average Calculator","average","First number|Second number|Third number","10|20|30","Calculate the arithmetic mean of three non-negative numbers."]]);
data.push(...[["bank-interest-calculator","Bank Interest Calculator","bankinterest","Deposit amount|Annual interest %|Years|Compounds per year","100000|7|3|4","Estimate deposit interest with a fixed annual rate and selectable compounding frequency."],["savings-interest-calculator","Savings Account Interest Calculator","savingsinterest","Average balance|Annual interest %|Days","50000|3|365","Estimate savings interest from average balance, annual rate and days. Formula: balance × rate × days ÷ 36,500; actual bank rates and rounding may differ."],["recurring-deposit-calculator","Recurring Deposit Calculator","rdinterest","Monthly deposit|Annual interest %|Months","5000|7|24","Estimate recurring deposits with month-end contributions and monthly compounding; actual bank rules may differ."],["loan-interest-calculator","Loan Interest Calculator","loan","Loan amount|Annual interest %|Months","100000|10|36","Estimate total interest and monthly payments for a fixed-rate amortizing loan."]]);
const pdfTools=[["compress-pdf","Compress PDF","compress-pdf","","","Reduce PDF size by rasterizing pages."],["pdf-to-jpg","PDF to JPG","pdf-to-jpg","","","Convert PDF pages into JPG images."],["merge-pdf","Merge PDF","merge-pdf","","","Process PDF files locally in your browser."],["split-pdf","Split PDF","split-pdf","","","Process PDF files locally in your browser."],["extract-pdf-pages","Extract PDF Pages","extract-pdf-pages","","","Process PDF files locally in your browser."],["remove-pdf-pages","Remove PDF Pages","remove-pdf-pages","","","Process PDF files locally in your browser."],["organize-pdf","Organize PDF","organize-pdf","","","Process PDF files locally in your browser."],["rotate-pdf","Rotate PDF","rotate-pdf","","","Process PDF files locally in your browser."],["add-pdf-watermark","Add PDF Watermark","add-pdf-watermark","","","Process PDF files locally in your browser."],["add-pdf-page-numbers","Add PDF Page Numbers","add-pdf-page-numbers","","","Process PDF files locally in your browser."],["crop-pdf","Crop PDF","crop-pdf","","","Process PDF files locally in your browser."],["edit-pdf","PDF Edit Online","edit-pdf","","","Process PDF files locally in your browser."],["jpg-to-pdf","JPG to PDF","jpg-to-pdf","","","Process PDF files locally in your browser."],["pdf-forms","Fill PDF Forms","pdf-forms","","","Process PDF files locally in your browser."]];
const browser=function browser(){const $=id=>document.getElementById(id);const money=n=>n.toLocaleString('en-IN',{style:'currency',currency:'INR'});$('go').onclick=async()=>{try{const k=document.body.dataset.kind,o=$('out');if(k==='words'){const t=$('text').value;o.textContent='Words: '+(t.trim()?t.trim().split(/\s+/).length:0)+'\nCharacters: '+Array.from(t).length;return}if(k==='json'){o.textContent=JSON.stringify(JSON.parse($('text').value),null,2);return}if(k==='resize'||k==='compress'){const f=$('file').files[0];if(!f)throw Error('Choose an image');const im=await createImageBitmap(f),c=document.createElement('canvas');c.width=k==='resize'?Number($('w').value):im.width;c.height=k==='resize'?Number($('h').value):im.height;if(c.width<1||c.height<1||c.width*c.height>25000000)throw Error('Invalid dimensions');const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);im.close();const q=k==='compress'?Number($('q').value):100;if(q<1||q>100)throw Error('Quality must be 1–100');const blob=await new Promise(r=>c.toBlob(r,k==='compress'?'image/jpeg':'image/png',q/100));if(!blob)throw Error('Conversion failed');const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=k==='compress'?'compressed.jpg':'resized.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);o.textContent='Output: '+Math.round(blob.size/1024)+' KB';return}const v=[...document.querySelectorAll('input[type=number]')].map(e=>e.value===''?NaN:Number(e.value));if(v.some(n=>!Number.isFinite(n)||(n<0&&k!=='temp')))throw Error('Enter valid non-negative numbers');const [a,b,c]=v;let r=b/1200,n=c*12;const fmt=x=>Number(x.toPrecision(10)).toLocaleString('en-US',{maximumFractionDigits:8});const show=(...pairs)=>o.textContent=pairs.map(([l,x])=>l+': '+fmt(x)).join('\n');if(k==='bankinterest'){const d=v[3];if(!Number.isInteger(d)||d<1||d>365||c>100)throw Error('Enter 1–365 compounding periods and up to 100 years');const total=a*Math.pow(1+b/100/d,c*d);show(['Interest earned',total-a],['Maturity amount',total])}if(k==='savingsinterest'){const interest=a*b/100*c/365;show(['Interest earned',interest],['Total balance',a+interest])}if(k==='rdinterest'){if(!Number.isInteger(c)||c<1||c>1200)throw Error('Enter 1–1200 months');const total=r?a*Math.expm1(c*Math.log1p(r))/r:a*c;show(['Total deposits',a*c],['Interest earned',total-a*c],['Maturity amount',total])}if(k==='loan'){if(!Number.isInteger(c)||c<1||c>1200)throw Error('Enter 1–1200 months');const m=r?a*r/(-Math.expm1(-c*Math.log1p(r))):a/c;show(['Monthly payment',m],['Total interest',m*c-a],['Total repayment',m*c])}if(k==='bmi'){if(a<=0||b<=0)throw Error('Enter positive height and weight');show(['BMI',a/(b/100)**2])}if(k==='temp'){if(a< -273.15)throw Error('Below absolute zero');show(['Fahrenheit',a*9/5+32],['Kelvin',a+273.15])}if(k==='length')show(['Centimeters',a*100],['Feet',a/0.3048],['Inches',a/0.0254],['Kilometers',a/1000]);if(k==='weight')show(['Pounds',a/0.45359237],['Ounces',a/0.028349523125],['Grams',a*1000]);if(k==='speed')show(['mph',a/1.609344],['m/s',a/3.6]);if(k==='area')show(['Square feet',a/0.09290304],['Hectares',a/10000],['Acres',a/4046.8564224]);if(k==='volume')show(['Milliliters',a*1000],['US gallons',a/3.785411784]);if(k==='tip'){if(!Number.isInteger(c)||c<1)throw Error('Enter a positive number of people');show(['Tip',a*b/100],['Total',a*(1+b/100)],['Per person',a*(1+b/100)/c])}if(k==='change'){if(a===0)throw Error('Original value must be positive');show(['Change %',(b-a)/a*100])}if(k==='tax')show(['Tax',a*b/100],['Total',a*(1+b/100)]);if(k==='fuel'){if(a<=0||b<=0)throw Error('Enter positive distance and fuel');show(['L/100 km',b/a*100],['US mpg',a/1.609344/(b/3.785411784)])}if(k==='time')show(['Minutes',a*60],['Seconds',a*3600],['Days',a/24]);if(k==='average')show(['Average',(a+b+c)/3]);if(k==='gst')o.textContent='GST: '+money(a*b/100)+' | Total: '+money(a*(1+b/100))+' | Base if inclusive: '+money(a/(1+b/100));if(k==='emi'){if(!Number.isInteger(c)||c<1||c>1200)throw Error('Enter 1–1200 months');const m=r?a*r/(1-Math.pow(1+r,-c)):a/c;o.textContent='EMI: '+money(m)+' | Interest: '+money(m*c-a)}if(k==='sip'){if(c>100)throw Error('Maximum 100 years');o.textContent='Estimated value: '+money(r?a*Math.expm1(n*Math.log1p(r))/r:a*n)+' | Invested: '+money(a*n)}if(k==='fd'){if(c>100)throw Error('Maximum 100 years');o.textContent='Maturity: '+money(a*Math.pow(1+b/400,c*4))}if(k==='simple')o.textContent='Interest: '+money(a*b*c/100)+' | Total: '+money(a+a*b*c/100);if(k==='compound')o.textContent='Final value: '+money(a*Math.pow(1+b/100,c));if(k==='margin'){if(a<=0)throw Error('Selling price must be positive');o.textContent='Profit: '+money(a-b)+' | Margin: '+((a-b)/a*100).toFixed(2)+'%'}if(k==='cagr'){if(a<=0||c<=0)throw Error('Initial value and years must be positive');o.textContent='CAGR: '+((Math.pow(b/a,1/c)-1)*100).toFixed(2)+'%'}if(k==='salary')o.textContent='Estimated take home: '+money(a-b);if(k==='percent')o.textContent=String(a*b/100);if(k==='discount'){if(b>100)throw Error('Maximum 100%');o.textContent='Sale price: '+money(a*(1-b/100))+' | Savings: '+money(a*b/100)}}catch(e){$('out').textContent=e.message}finally{if($('out').textContent){$('out').scrollIntoView({block:'nearest',behavior:'smooth'});$('out').focus({preventScroll:true});}}};document.querySelectorAll('input[type=number]').forEach(el=>el.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('go').click()}}));};

const base='https://usetoolbench.in',root='dist';
const links=[...data,...pdfTools].map(t=>'<a href="/'+t[0]+'/">'+t[1]+'</a>').join('');
const css="body{font:16px system-ui,sans-serif;color:#17243a;background:linear-gradient(145deg,#eaf2ff,#f8fafc 48%,#e9f8f3);min-height:100vh;margin:0}*{box-sizing:border-box}header,main,footer{max-width:1080px;margin:auto;padding:24px}header{display:flex;align-items:center;flex-wrap:wrap;gap:14px;border-bottom:1px solid #e2e8f0}header a:first-child{font-size:23px;font-weight:900;letter-spacing:-1px;margin-right:auto}a{color:#2456a6;text-decoration:none}a:hover{text-decoration:underline}h1{font-size:clamp(30px,5vw,46px);letter-spacing:-1.5px;margin:24px 0 10px}h2{font-size:23px;margin-top:36px}p{line-height:1.7;color:#52647b}nav{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}nav a{background:white;border:1px solid #e0e7f0;border-radius:10px;padding:16px;font-weight:650}.panel{background:white;border:1px solid #dce4ef;border-radius:16px;padding:clamp(18px,4vw,36px);border-top:4px solid #3568b8;box-shadow:0 12px 36px #183b8012;margin:28px 0}label{display:block;margin:16px 0;font-weight:600}label[hidden]{display:none}input,textarea{width:100%;padding:14px;border:1px solid #c5d3e8;border-radius:8px;font:inherit;margin-top:8px;background:#fff;color:#17243a}input[type=file]{border:2px dashed #a9bddb;padding:24px;background:#f3f7ff}button{background:linear-gradient(120deg,#163b80,#2866b7);color:white;padding:14px 24px;border:0;border-radius:9px;font:inherit;font-weight:700;cursor:pointer}button:disabled{opacity:.6}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#eef4ff;border-radius:8px;padding:16px;color:#163b80}pre:not(:empty){border:1px solid #a9c9e8;border-left:4px solid #168779;font-size:18px;line-height:1.8;font-weight:600;animation:resultIn .2s ease-out}pre:empty{display:none}@keyframes resultIn{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}button:active{transform:scale(.98)}button:focus-visible{outline:3px solid #168779;outline-offset:3px}footer{border-top:1px solid #e2e8f0;color:#64748b;font-size:14px}@media(max-width:600px){header,main,footer{padding:16px}header a:first-child{width:100%}nav{grid-template-columns:repeat(2,minmax(0,1fr))}nav a{padding:12px;font-size:14px}}";
const professionalCss="body{background:#f4f7fb}header{background:#fff;border-bottom:1px solid #dce5f0;border-radius:0 0 16px 16px}main{max-width:1080px}h1{color:#12284c}main>p{max-width:760px}.panel{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;border-top:4px solid #2456a6;box-shadow:0 12px 40px #12284c0d}.panel label{margin:0;font-size:14px;color:#334155}.panel label:has(textarea),.panel label:has(input[type=file]),.panel button,.panel pre,.panel nav{grid-column:1/-1}.panel input,.panel textarea{background:#f8fafc;border-color:#cbd5e1;transition:border-color .15s,box-shadow .15s}.panel input:focus,.panel textarea:focus{outline:none;border-color:#3568b8;box-shadow:0 0 0 3px #3568b822}.panel button{min-height:50px;background:#2456a6;transition:background .15s,transform .15s}.panel button:hover{background:#173b78}.panel pre:not(:empty){margin:0;background:#edf8f4;color:#115e50;border-color:#b8dfd2;padding:22px;font:600 18px/1.8 system-ui,sans-serif}.panel pre:focus{outline:2px solid #168779;outline-offset:3px}nav a{transition:box-shadow .15s,border-color .15s}nav a:hover{border-color:#7394c7;box-shadow:0 4px 16px #12284c10;text-decoration:none}footer{background:#12284c;color:#e2e8f0;border-radius:16px 16px 0 0;margin-top:36px} @media(max-width:600px){.panel{grid-template-columns:1fr;gap:14px}.panel button{width:100%}h1{letter-spacing:-.8px}}@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}}";
const glassCss="body:not([data-kind=learn]){background:radial-gradient(ellipse at 8% 7%,#cbdfff 0,transparent 36%),radial-gradient(ellipse at 95% 23%,#d4f5ec 0,transparent 38%),linear-gradient(155deg,#eef4ff,#f8fbff 55%,#eaf4ff);background-attachment:fixed;color:#162b48}body:not([data-kind=learn]) header{max-width:1120px;margin:16px auto 0;background:rgba(255,255,255,.66);border:1px solid rgba(255,255,255,.92);border-radius:20px;box-shadow:0 12px 40px #24477c13;backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px)}body:not([data-kind=learn]) main{max-width:1120px}body:not([data-kind=learn]) h1{font-weight:850;letter-spacing:-1.8px;background:linear-gradient(110deg,#15355d,#2869b8);background-clip:text;-webkit-background-clip:text;color:transparent}body:not([data-kind=learn]) .panel{background:rgba(255,255,255,.72);border:1px solid rgba(255,255,255,.96);border-top:3px solid #5792db;border-radius:24px;box-shadow:0 18px 54px #24477c17;backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)}body:not([data-kind=learn]) nav a{background:rgba(255,255,255,.67);border:1px solid rgba(255,255,255,.94);border-radius:16px;box-shadow:0 6px 20px #24477c0b;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);transition:transform .2s,box-shadow .2s,border-color .2s}body:not([data-kind=learn]) nav a:hover{transform:translateY(-3px);box-shadow:0 12px 26px #24477c1e;border-color:#9bbded}body:not([data-kind=learn]) input,body:not([data-kind=learn]) textarea{background:rgba(255,255,255,.8);border:1px solid #c6d7ed;border-radius:12px}body:not([data-kind=learn]) button{border-radius:13px;background:linear-gradient(115deg,#1e4c92,#347cd1);box-shadow:0 8px 22px #2358a32b}body:not([data-kind=learn]) footer{background:rgba(21,46,79,.93);border-radius:22px 22px 0 0}body:not([data-kind=learn]) a:focus-visible{outline:3px solid #2d6cbd;outline-offset:3px}@media(max-width:600px){body:not([data-kind=learn]) header{margin:8px 10px 0;border-radius:16px;padding:14px}body:not([data-kind=learn]) .panel{border-radius:18px;padding:18px}body:not([data-kind=learn]) h1{letter-spacing:-1px}}@media(prefers-reduced-motion:reduce){body:not([data-kind=learn]) nav a:hover{transform:none}}@keyframes ambientGlassDrift{0%{transform:translate3d(-8%,-6%,0) scale(1)}50%{transform:translate3d(10%,8%,0) scale(1.12)}100%{transform:translate3d(-8%,-6%,0) scale(1)}}body:not([data-kind=learn])::before{content:'';position:fixed;inset:-30%;z-index:-1;pointer-events:none;background:radial-gradient(ellipse at 28% 25%,rgba(92,167,255,.33),transparent 33%),radial-gradient(ellipse at 74% 65%,rgba(106,231,204,.3),transparent 35%),radial-gradient(ellipse at 55% 88%,rgba(182,156,255,.19),transparent 35%);animation:ambientGlassDrift 22s ease-in-out infinite;will-change:transform}body:not([data-kind=learn]){isolation:isolate}body:not([data-kind=learn]) .panel,body:not([data-kind=learn]) nav a{position:relative;overflow:hidden}body:not([data-kind=learn]) .panel::before,body:not([data-kind=learn]) nav a::before{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(115deg,rgba(255,255,255,.48),transparent 36%,rgba(255,255,255,.15) 70%,transparent);opacity:.55}body:not([data-kind=learn]) nav a:hover::before{opacity:.9}@media(prefers-reduced-motion:reduce){body:not([data-kind=learn])::before{animation:none;will-change:auto}}";
const learnCss="body[data-kind=\"learn\"]{background:#fff;color:#24352f}body[data-kind=\"learn\"] header{max-width:none;background:#fff;border-radius:0;padding:18px 4%;position:sticky;top:0;z-index:5}body[data-kind=\"learn\"] header a{color:#176b50}body[data-kind=\"learn\"] main{max-width:1320px}body[data-kind=\"learn\"] h1{color:#173e32}body[data-kind=\"learn\"] .lesson-layout{display:grid;grid-template-columns:240px minmax(0,1fr);gap:32px}body[data-kind=\"learn\"] aside{background:#eaf3ed;padding:18px;border-radius:8px}body[data-kind=\"learn\"] aside nav a{padding:10px;background:transparent;border:0;color:#174b38}body[data-kind=\"learn\"] aside nav a:hover{background:#d1e8d9}body[data-kind=\"learn\"] .panel{border-top-color:#16835b;background:#f5faf7}body[data-kind=\"learn\"] button{background:#16835b}body[data-kind=\"learn\"] pre{background:#edf3ef;color:#173e32;border-left:4px solid #16835b}body[data-kind=\"learn\"] footer{background:#203b32}body[data-kind=\"learn\"] .coursebar{background:#203b32;padding:12px;display:flex;flex-wrap:wrap;gap:20px}body[data-kind=\"learn\"] .coursebar a{color:white;font-weight:600}@media(max-width:700px){body[data-kind=\"learn\"] .lesson-layout{grid-template-columns:1fr}body[data-kind=\"learn\"] header{position:static}}body[data-kind=learn]{background:radial-gradient(ellipse at 10% 12%,#e0ecff,transparent 40%),radial-gradient(ellipse at 90% 75%,#e0f7ec,transparent 40%),#f8fbff;color:#193553}body[data-kind=learn] header{background:rgba(255,255,255,.9);box-shadow:0 6px 24px #24477c12;border-bottom:1px solid #e1eaf5}body[data-kind=learn] h1{color:#173e62;letter-spacing:-.04em}body[data-kind=learn] .lesson-layout{gap:24px;align-items:start}body[data-kind=learn] aside{background:rgba(255,255,255,.87);border:1px solid #dbe6f5;border-radius:18px;box-shadow:0 12px 32px #24477c0d}body[data-kind=learn] aside nav a{border-radius:10px;color:#244b7b;transition:background .18s}body[data-kind=learn] aside nav a:hover{background:#e6efff}body[data-kind=learn] .panel{background:rgba(255,255,255,.9);border:1px solid #dce7f5;border-top:3px solid #377cc1;border-radius:18px;box-shadow:0 12px 32px #24477c10}body[data-kind=learn] pre{overflow-x:auto;border-radius:12px;background:#edf4ff;border-left-color:#377cc1;color:#18385d}body[data-kind=learn] button{background:#2768b0;border-radius:10px}body[data-kind=learn] .coursebar{background:#173b65;gap:8px;position:relative}body[data-kind=learn] .coursebar a{padding:8px 12px;border-radius:9px}body[data-kind=learn] .coursebar a:hover{background:#ffffff24}body[data-kind=learn] :focus-visible{outline:3px solid #377cc1;outline-offset:3px}@media(max-width:700px){body[data-kind=learn] main{padding:18px}body[data-kind=learn] .coursebar{overflow-x:auto;flex-wrap:nowrap}body[data-kind=learn] .coursebar a{white-space:nowrap}}";
function page(slug,title,desc,body,kind=''){if(slug==='learn'||slug.startsWith('learn/'))kind='learn';const isArticle=slug.startsWith('blog/');const schema=isArticle?'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@type':'Article',headline:title,url:base+'/'+slug+'/',mainEntityOfPage:base+'/'+slug+'/',description:desc,inLanguage:'en-IN',author:{'@type':'Organization',name:'USETOOLBENCH Editorial Team'},publisher:{'@type':'Organization',name:'USETOOLBENCH',url:base+'/'}}).replace(/</g,'\\u003c')+'</script>':kind?'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@type':'WebApplication',name:title,url:base+'/'+slug+'/',description:desc,applicationCategory:'UtilitiesApplication',operatingSystem:'Any',offers:{'@type':'Offer',price:0,priceCurrency:'INR'}})+'</script>':'';const dir=path.join(root,slug);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'index.html'),'<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="google-adsense-account" content="ca-pub-1634438933230522"><title>'+title+' | USETOOLBENCH</title><meta name="description" content="'+desc+'"><link rel="canonical" href="'+base+'/'+slug+'/"><meta property="og:title" content="'+title+'"><meta property="og:type" content="'+(isArticle?'article':'website')+'"><meta property="og:url" content="'+base+'/'+slug+'/"><meta property="og:description" content="'+desc+'"><meta property="og:image" content="https://usetoolbench.in/seo-share.png"><meta property="og:locale" content="en_IN"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="https://usetoolbench.in/seo-share.png"><meta name="twitter:site" content="@usetoolbench"><meta name="theme-color" content="#102d52">'+schema+'<style>'+css+professionalCss+glassCss+learnCss+"body[data-kind=learn] .ut-lesson-nav{display:grid;grid-template-columns:minmax(0,1fr);gap:6px;width:100%;margin:0;padding:0}body[data-kind=learn] .ut-lesson-nav>a{display:flex;align-items:center;box-sizing:border-box;width:100%;min-height:56px;margin:0;padding:10px 12px;font-size:15px;font-weight:600;line-height:1.35;text-align:left;white-space:normal;overflow-wrap:anywhere;border:1px solid #dbe6f5;border-radius:8px;background:#fff;color:#244b7b;text-decoration:none}body[data-kind=learn] .ut-lesson-nav>a:hover,body[data-kind=learn] .ut-lesson-nav>a:focus-visible{background:#e6efff}"+'</style></head><body data-kind="'+kind+'"><header><a href="/">USETOOLBENCH</a> · <a href="/tools/">All tools</a> · <a href="/pdf-tools/">PDF tools</a> · <a href="/learn/">Learn</a> · <a href="/privacy/">Privacy</a> · <a href="/about/">About</a> · <a href="/terms/">Terms</a></header>'+ (kind==='learn'?'<div class="coursebar"><a href="/learn/">Tutorials</a><a href="/learn/html/">HTML</a><a href="/learn/css/">CSS</a><a href="/learn/javascript/">JavaScript</a><a href="/learn/sql/">SQL</a><a href="/learn/python/">Python</a><a href="/learn/excel/">Excel</a><a href="/learn/sap-b1/">SAP B1</a><a href="/learn/sap-s4hana/">SAP S/4HANA</a></div>':'') +'<main><h1>'+title+'</h1><p>'+desc+'</p>'+body+(['about','privacy','terms','contact','disclaimer','cookie-policy','editorial-policy','help'].includes(slug)?'':kind==='learn'?'<h2>Continue learning</h2><nav><a href="/learn/">All tutorials</a><a href="/learn/sql/">SQL</a><a href="/learn/excel/">Excel</a><a href="/learn/sap-b1/">SAP Business One</a><a href="/learn/sap-s4hana/">SAP S/4HANA</a></nav>':'<h2>Explore more tools</h2><nav>'+links+'</nav>')+'</main><footer>USETOOLBENCH · Estimates are informational, not financial advice.</footer></body></html>');}
for(const [slug,title,k,labels,defaults,guide] of data){const controls=labels?labels.split('|').map((l,i)=>'<label>'+l+'<input type="number" step="any" value="'+defaults.split('|')[i]+'"></label>').join(''):k==='words'||k==='json'?'<label>Text<textarea id="text" rows="8"></textarea></label>':'<label>Image<input type="file" id="file" accept="image/*"></label>'+(k==='resize'?'<label>Width<input type="number" id="w" value="800"></label><label>Height<input type="number" id="h" value="600"></label>':'<label>Quality (1–100)<input type="number" id="q" value="75"></label>');page(slug,title,'Free online '+title.toLowerCase()+'. '+guide,'<section class="panel">'+controls+'<button type="button" id="go">'+(labels?'Calculate':k==='words'?'Count words':k==='json'?'Format JSON':'Process image')+'</button><pre id="out" tabindex="-1" role="status" aria-live="polite"></pre></section><h2>How it works</h2><p>'+guide+'</p><script>('+browser.toString()+')()</script>',k);}
for(const [slug,title] of pdfTools){if(slug==='edit-pdf'){page(slug,'PDF Edit Online','Edit PDF online: replace supported text, add images, signatures and highlights, then download your edited PDF. Free daily browser allowance.',"<style>.pdf-work{background:#eef0f4;padding:16px;border-radius:14px;overflow:auto}.pdf-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0}.pdf-bar input,.pdf-bar select{width:auto;max-width:180px;margin:0}.pdf-bar button{margin:0}.pdf-stage{position:relative;width:fit-content;max-width:100%;margin:auto;line-height:0;box-shadow:0 4px 18px #0002}.pdf-stage canvas{display:block;max-width:100%;height:auto}.pdf-stage #overlay{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair}.pdf-drop{border:2px dashed #d33;border-radius:14px;padding:24px;text-align:center}.pdf-drop input{max-width:100%}#workspace:not([hidden]){background:#f4f5f7;color:#202632;border:1px solid #dce0e6;border-radius:12px;overflow:hidden}#workspace:fullscreen{border:0;border-radius:0;display:flex;flex-direction:column}.pdf-toolbar{display:flex;flex-wrap:wrap;gap:4px;align-items:center;padding:10px;background:white;border-bottom:1px solid #dce0e6;position:sticky;top:0;z-index:8}.pdf-toolbar button,.pdf-bar button{background:white;color:#253047;border:1px solid #dce0e6;border-radius:6px;padding:8px 12px;font-weight:600}.pdf-toolbar button[aria-pressed=true]{background:#e7f0ff;color:#1454b8;border-color:#8bb5ff}.pdf-toolbar #save{background:#16734b;color:white;border-color:#16734b;margin-left:auto}.pdf-work{height:65vh;min-height:300px;border-radius:0;background:#dfe3e8;padding:24px;flex:1}.pdf-stage canvas{max-width:none}.pdf-stage #overlay{height:100%}.pdf-bar{padding:8px 12px;margin:0;background:#fff;border-bottom:1px solid #dce0e6}.pdf-bar label{font-size:12px;display:flex;align-items:center;gap:5px}.pdf-bar input,.pdf-bar select{max-width:145px}.pdf-drop{background:#fff;padding:55px 20px;border-color:#9ba9ba}.pdf-drop h2{font-size:28px}.pdf-find{padding:8px 12px;background:#fff}.pdf-find input{max-width:180px;display:inline-block;margin:4px}.pdf-find button{display:inline-block}.pdf-shell:has(#workspace:not([hidden])){max-width:none;width:100%;padding:0}.pdf-shell #status{padding:8px 12px}.pdf-shell #mode{display:none}.pdf-shell.panel{display:block!important;grid-template-columns:none!important;width:100%;max-width:100%;min-width:0;box-sizing:border-box}.pdf-shell #workspace{width:100%;min-width:0;max-width:100%;box-sizing:border-box}.pdf-shell #drop{width:100%;box-sizing:border-box}.pdf-shell:has(#workspace:not([hidden])) #drop{padding:8px 12px}.pdf-shell:has(#workspace:not([hidden])) #drop h2,.pdf-shell:has(#workspace:not([hidden])) #drop>p:not(#quota){display:none}.pdf-shell:has(#workspace:not([hidden])) .pdf-select{font-size:14px;padding:8px 16px}.pdf-shell:has(#workspace:not([hidden])) #upload{margin:6px auto!important}.pdf-body{display:flex;min-width:0}.pdf-elements{width:210px;flex-shrink:0;background:white;padding:12px;border-right:1px solid #dce0e6;overflow:auto}.pdf-elements button{display:block;width:100%;margin:4px 0;padding:6px;background:white;color:#253047;border:1px solid #dce0e6;border-radius:5px;text-align:left}.pdf-elements button[aria-pressed=true]{background:#e7f0ff}.pdf-body .pdf-work{min-width:0;flex:1}@media(max-width:900px){.pdf-shell{box-sizing:border-box;max-width:100%;min-width:0}.pdf-body{flex-direction:column}.pdf-elements{order:2;width:auto;max-height:120px;border-right:0}.pdf-body .pdf-work{order:1;width:100%;box-sizing:border-box;padding:12px;height:auto;min-height:260px;flex:none}.pdf-toolbar{flex-wrap:nowrap;overflow-x:auto;position:static}.pdf-toolbar button{flex-shrink:0;white-space:nowrap}.pdf-bar{gap:5px}.pdf-bar button{padding:6px 8px}.pdf-stage{margin-inline:auto}}.pdf-select{display:inline-block;background:#e5322d;color:white!important;padding:20px 48px;border-radius:10px;font-size:24px;font-weight:700;cursor:pointer;box-shadow:0 4px 12px #e5322d33}.pdf-select:hover{background:#c92521}.pdf-drop{position:relative;border:0;background:transparent}.pdf-drop p{color:#536174}.pdf-shell #workspace{background:#f8fafc!important;color:#172033!important}.pdf-shell .pdf-toolbar{background:#fff!important;border-bottom:2px solid #cbd5e1!important;gap:8px!important}.pdf-shell .pdf-toolbar button,.pdf-shell .pdf-bar button,.pdf-shell .pdf-elements button{background:#fff!important;color:#172033!important;border:1.5px solid #94a3b8!important;opacity:1!important;min-height:40px!important}.pdf-shell .pdf-toolbar button[aria-pressed=true],.pdf-shell .pdf-elements button[aria-pressed=true]{background:#dbeafe!important;color:#1d4ed8!important;border:2px solid #2563eb!important}.pdf-shell #save{background:#15803d!important;color:#fff!important;border:2px solid #166534!important;font-weight:700!important}.pdf-shell .pdf-bar,.pdf-shell .pdf-find,.pdf-shell .pdf-elements{background:#fff!important;color:#172033!important}.pdf-shell .pdf-bar label,.pdf-shell .pdf-find summary,.pdf-shell .pdf-elements h3{color:#172033!important;font-weight:650!important}.pdf-shell .pdf-bar input,.pdf-shell .pdf-bar select,.pdf-shell .pdf-find input{background:#fff!important;color:#172033!important;border:1.5px solid #94a3b8!important;opacity:1!important;min-height:38px!important}.pdf-shell .pdf-work{background:#e2e8f0!important}.pdf-shell button:focus-visible,.pdf-shell input:focus-visible,.pdf-shell select:focus-visible{outline:3px solid #2563eb!important;outline-offset:2px!important}@media(max-width:900px){.pdf-shell .pdf-toolbar button{min-height:44px!important;padding:10px 12px!important}.pdf-shell .pdf-bar{overflow-x:auto}.pdf-shell #save{position:sticky;right:0;z-index:2}}</style><section class=\"panel pdf-shell\"><div id=\"drop\" class=\"pdf-drop\"><h2>PDF Edit Online</h2><p>Click existing text, add images or annotate your PDF.</p><label for=\"upload\" class=\"pdf-select\">Select PDF file</label><p>Drag and drop or browse. PDF, JPG and PNG files are supported. Images are converted locally to PDF pages; scanned image text is not directly editable. Files stay in your browser.</p><input id=\"upload\" type=\"file\" accept=\"application/pdf,.pdf,image/jpeg,image/png,.jpg,.jpeg,.png\" style=\"display:block;margin:16px auto;max-width:100%;opacity:1\"><p id=\"quota\" role=\"status\">Free allowance: 20 pages per browser per UTC day. Uploading and previewing are not charged. The limit applies when an edited PDF is ready to download.</p></div><div id=\"workspace\" hidden><div class=\"pdf-toolbar\"><button data-pdf-mode=\"select\" aria-pressed=\"true\">Edit text</button><button data-pdf-mode=\"move\">Select / Move</button><button data-pdf-mode=\"text\">Add text</button><button data-pdf-mode=\"image\">Image / Sign</button><button data-pdf-mode=\"whiteout\">Whiteout</button><button data-pdf-mode=\"highlight\">Highlight</button><button data-pdf-mode=\"rectangle\">Rectangle</button><button data-pdf-mode=\"line\">Line</button><button id=\"fullscreen\">Full screen</button><button id=\"save\">Apply changes &amp; download</button><label style=\"font-size:12px;max-width:320px\"><input type=\"checkbox\" id=\"pdf-flatten\"> Compatibility export: edited pages become images (text, links and forms on those pages will not remain interactive)</label><a id=\"pdf-download-ready\" hidden style=\"padding:8px 12px;border:1px solid #166534;border-radius:6px;background:#fff;color:#166534;font-weight:700\" download>Download ready PDF</a><span id=\"pdf-export-status\" role=\"status\" style=\"font-size:12px;color:#334155\"></span></div><div class=\"pdf-bar\"><button id=\"prev\">Previous</button><span id=\"counter\"></span><input id=\"pagejump\" type=\"number\" min=\"1\" value=\"1\" aria-label=\"Page number\" style=\"width:65px\"><button id=\"zoomout\">−</button><span id=\"zoomvalue\">100%</span><button id=\"zoomin\">+</button><button id=\"fit\">Fit page</button><button id=\"next\">Next</button><button id=\"undo\">Undo</button><button id=\"redo\">Redo</button></div><div class=\"pdf-bar\"><label hidden>Tool <select id=\"mode\"><option value=\"select\">Select existing text</option><option value=\"move\">Move elements</option><option value=\"text\">Add text</option><option value=\"whiteout\">Whiteout</option><option value=\"highlight\">Highlight</option><option value=\"rectangle\">Rectangle</option><option value=\"line\">Line</option><option value=\"image\">Image / signature</option></select></label><label>Text <input id=\"text\" placeholder=\"Type text\"></label><label>Size <input id=\"size\" type=\"number\" min=\"6\" max=\"100\" value=\"16\"></label><label>Font <select id=\"fontstyle\"><option>Helvetica</option><option>HelveticaBold</option><option>HelveticaOblique</option><option>HelveticaBoldOblique</option><option>TimesRoman</option><option>TimesRomanBold</option><option>TimesRomanItalic</option><option>TimesRomanBoldItalic</option><option>Courier</option><option>CourierBold</option><option>CourierOblique</option><option>CourierBoldOblique</option></select></label><button id=\"applytext\">Apply replacement</button><label>Color <input id=\"color\" type=\"color\" value=\"#e53935\"></label><label>Image <input id=\"image\" type=\"file\" accept=\"image/png,image/jpeg\"></label></div><details class=\"pdf-find\"><summary>Find and replace text</summary><input id=\"findtext\" placeholder=\"Find text\"><input id=\"replacetext\" placeholder=\"Replace with\"><button id=\"findreplace\">Replace all</button></details><div class=\"pdf-body\"><aside class=\"pdf-elements\"><h3>Elements</h3><div id=\"elements\"></div><div class=\"pdf-element-actions\"><button id=\"element-grow\">Larger</button><button id=\"element-shrink\">Smaller</button><button id=\"element-front\">Bring front</button><button id=\"element-back\">Send back</button><button id=\"element-delete\">Delete</button><button id=\"clear-elements\">Remove all on page</button></div></aside><div class=\"pdf-work\"><div class=\"pdf-stage\"><canvas id=\"preview\"></canvas><canvas id=\"overlay\"></canvas></div></div></div></div><p id=\"status\" role=\"status\"></p><p>Select existing text to edit it directly. Supported text replacements remove the original text from the exported PDF; unsupported replacements are rejected in native mode. For complex PDFs, choose Compatibility export to flatten edited pages to images. This is not secure redaction. Font and colour matching are approximate. Whiteout and other annotations are not secure redaction. Password-protected PDFs are not supported.</p></section><script type=\"module\">import(\"/pdf-editor.mjs?v=20261203m\").catch(e=>{document.getElementById(\"status\").textContent=\"Editor could not start: \"+e.message;document.getElementById(\"quota\").textContent=\"Editor failed to load. Refresh or try Chrome. \"+e.message;});</script>".replace('<section class="panel pdf-shell">','<meta name="pdf-api" content="'+String(process.env.VITE_API_BASE_URL||'https://usetoolbench-deals.onrender.com').replace(/[^a-zA-Z0-9:/._-]/g,'')+'"><section class="panel pdf-shell">'),slug);continue;}const opts={'compress-pdf':'Target size (100kb, 200kb, 500kb, 1mb) or quality: low, medium, high','split-pdf':'Pages to export as one PDF, e.g. 1-3','extract-pdf-pages':'Pages, e.g. 1,3-5','remove-pdf-pages':'Pages to remove','organize-pdf':'New page order, e.g. 3,1,2','rotate-pdf':'Degrees: 90, 180 or 270','crop-pdf':'Margin in points on all sides','add-pdf-watermark':'Watermark text','edit-pdf':'Page,x,y,text (coordinates in points from bottom left)','pdf-forms':'Text field values as JSON, e.g. {"Name":"Example"}'};const multi=['merge-pdf','jpg-to-pdf'].includes(slug);page(slug,title,({'compress-pdf':'Compress PDF online to reduce file size for email and upload limits. Pages are rasterized in your browser; check text and signatures after download.','pdf-to-jpg':'Convert PDF pages to JPG images online in your browser, one image per page, without uploading the file.','merge-pdf':'Merge multiple PDF files into one document online in your browser, in the order you select them.','split-pdf':'Split a PDF online by extracting a page range into a new PDF, processed locally in your browser.','extract-pdf-pages':'Extract selected pages from a PDF into a new file online, processed locally in your browser.','remove-pdf-pages':'Remove unwanted pages from a PDF online and download the cleaned document, processed in your browser.','organize-pdf':'Reorder PDF pages online by entering the new page order, processed locally in your browser.','rotate-pdf':'Rotate PDF pages 90, 180 or 270 degrees online and download the corrected document.','add-pdf-watermark':'Add a text watermark to every page of a PDF online, processed locally in your browser.','add-pdf-page-numbers':'Add page numbers to a PDF online for printing and sharing, processed locally in your browser.','crop-pdf':'Crop PDF page margins online by a fixed point margin on all sides, processed in your browser.','jpg-to-pdf':'Convert JPG and PNG images into a single PDF online, processed locally in your browser.','pdf-forms':'Fill PDF form text fields online by entering field values as JSON, processed in your browser.'}[slug]||('Free '+title.toLowerCase()+' tool. Process files locally in your browser.')),'<section class="panel"><label>Select files<input id="file" type="file" '+(multi?'multiple ':'')+'accept="'+(slug==='jpg-to-pdf'?'image/jpeg,image/png':'application/pdf')+'"></label>'+(slug==='compress-pdf'?'<div aria-label="Target size presets"><strong>Target size:</strong> '+[100,200,500,1024].map(kb=>'<button type="button" class="pdf-target" data-kb="'+kb+'">'+(kb===1024?'1MB':kb+'KB')+'</button>').join(' ')+'<p>Preset dabao, phir Compress PDF dabao. Ya Options mein low/medium/high ya 100kb jaisa target likho.</p></div><script>document.querySelectorAll(".pdf-target").forEach(b=>b.onclick=()=>{document.getElementById("option").value=b.dataset.kb+"kb";document.getElementById("out").textContent="Target set: "+b.textContent+". Ab Compress PDF dabao."})</'+'script>':'')+'<label '+(!opts[slug]?'hidden':'')+'>'+(opts[slug]||'Options')+'<input id="option"></label><button id="go">'+(slug==='pdf-to-jpg'?'Convert to JPG':slug==='compress-pdf'?'Compress PDF':'Create PDF')+'</button><pre id="out" aria-live="polite"></pre></section>'+(slug==='compress-pdf'?'<section aria-label="PDF size kam karein"><h2>PDF size kam kaise karein?</h2><p>PDF size kam karna hai portal upload ke liye? Pehle target select karo — 100KB, 200KB, 500KB ya 1MB. Scanned PDF sabse zyada chhota hota hai; text wali PDF pehle se chhoti hoti hai. Download ke baad sabse chhota text zoom karke padho, signature/stamp check karo, aur original file alag rakho. Dhyan do: compression ke baad text select/search nahi bhi ho sakta, kyunki pages images ban jate hain. Agar target par text padhna mushkil ho, to bada target chuno ya <a href="/split-pdf/">PDF split</a> karke alag-alag upload karo jahan portal allow kare.</p></section>':'')+'<p>Choose files, enter options if needed, and download the result. Password-protected files are not supported. Text overlays do not replace existing text or securely redact content.</p><script type="module" src="/pdf-tools.mjs"></script>',slug);}
page('pdf-tools','Free PDF Tools','Merge, edit and organize PDF files online.','<section class="panel"><nav>'+pdfTools.map(t=>'<a href="/'+t[0]+'/">'+t[1]+'</a>').join('')+'</nav></section>');
page('tools','Free Online Tools and Indian Calculators','GST, EMI, SIP, FD and browser tools.','<section class="panel"><nav>'+links+'</nav></section>');
page('privacy','Tools Privacy Information','Privacy information for browser tools.','<p>These calculator, PDF, image and text tools process inputs locally in your browser and do not intentionally upload them. Hosting providers may collect access logs. This notice covers the tools only, not the separate deals service.</p>');
fs.mkdirSync(path.join(root,'deals'),{recursive:true});fs.writeFileSync(path.join(root,'deals','index.html'),fs.readFileSync(path.join(root,'index.html'),'utf8').replace('<title>Free Online Tools &amp; Indian Calculators | USETOOLBENCH</title>','<title>Shopping Deals India | USETOOLBENCH</title>').replace('href="https://usetoolbench.in/"','href="https://usetoolbench.in/deals/"'));fs.mkdirSync(path.join(root,'admin'),{recursive:true});fs.writeFileSync(path.join(root,'admin','index.html'),fs.readFileSync(path.join(root,'index.html'),'utf8').replace('</head>','<meta name="robots" content="noindex"></head>'));

// Dedicated unlisted admin AI chat; the API enforces bearer-token authentication.
fs.mkdirSync(path.join(root,'admin','claude'),{recursive:true});
fs.writeFileSync(path.join(root,'admin','claude','index.html'),"<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"robots\" content=\"noindex,nofollow,noarchive\"><title>Private AI Chat | USETOOLBENCH Admin</title><style>body{font:16px system-ui,sans-serif;background:#f3f5fa;color:#17243a;margin:0}main{max-width:850px;margin:24px auto;background:white;padding:24px;border-radius:16px;box-shadow:0 5px 20px #0001}input,textarea{font:inherit;box-sizing:border-box;width:100%;padding:12px;border:1px solid #bdc8d7;border-radius:8px;margin:8px 0}button{background:#244e92;color:white;border:0;border-radius:8px;padding:12px 18px;cursor:pointer;margin:6px}button:disabled{opacity:.5}#history{min-height:200px;max-height:55vh;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;background:#f6f8fc;border-radius:10px;padding:16px}.entry{padding:10px;border-bottom:1px solid #dce4ed}.status{color:#a53a25}@media(max-width:600px){main{margin:8px;padding:14px}}</style></head><body><main><h1>Private Hugging Face AI Chat</h1><p>Admin only. Powered by the configured Hugging Face model, not official Anthropic Claude.</p><label for=\"token\">Admin access token</label><input id=\"token\" type=\"password\" autocomplete=\"off\" placeholder=\"Enter admin token\"><p>Token is held only in this tab and is not saved to browser storage.</p><div id=\"history\" aria-live=\"polite\">Start a private conversation.</div><label for=\"message\">Your message</label><textarea id=\"message\" rows=\"4\" maxlength=\"4000\" placeholder=\"Ask a question\"></textarea><button id=\"send\">Send</button><button id=\"clear\" type=\"button\">Clear conversation</button><p id=\"status\" class=\"status\" role=\"status\"></p></main><script>const history=[],box=document.getElementById('history'),status=document.getElementById('status'),send=document.getElementById('send');function draw(){box.replaceChildren();for(const m of history){const d=document.createElement('div');d.className='entry';const strong=document.createElement('strong');strong.textContent=m.role==='user'?'You: ':'Assistant: ';d.append(strong,document.createTextNode(m.content));box.append(d)}box.scrollTop=box.scrollHeight}document.getElementById('clear').onclick=()=>{history.length=0;box.textContent='Conversation cleared.';status.textContent=''};send.onclick=async()=>{const token=document.getElementById('token').value.trim(),message=document.getElementById('message').value.trim();if(!token||!message){status.textContent='Enter admin token and a message.';return}const next=[...history,{role:'user',content:message}].slice(-12);send.disabled=true;status.textContent='Waiting for Hugging Face…';try{const r=await fetch('https://usetoolbench-deals.onrender.com/api/admin/hf-chat',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({messages:next})});const type=r.headers.get('content-type')||'';if(!type.includes('application/json'))throw Error('AI backend returned a non-JSON response (HTTP '+r.status+'). Please retry or check Render API routing.');const data=await r.json();if(!r.ok)throw Error(data.error||'Request failed ('+r.status+')');history.splice(0,history.length,...next,{role:'assistant',content:data.output});document.getElementById('message').value='';draw();status.textContent=''}catch(e){status.textContent=e.message}finally{send.disabled=false}};</script></body></html>");
page('about','About USETOOLBENCH','Free online tools for everyday tasks and Indian financial estimates.','<p>USETOOLBENCH offers browser-based image and text utilities and calculators for GST, loans and investments. Our calculators explain their assumptions and are not substitutes for professional advice.</p><h2>About the team</h2><p>USETOOLBENCH is maintained by an independent editorial team focused on creating practical, accurate and free online tools. We test every tool before publication and update content based on user feedback. <a href="/editorial-policy/">Read our editorial policy</a>.</p><h2>Our principles</h2><ul><li>Tools process data in your browser whenever possible.</li><li>We do not sell or share your files.</li><li>We disclose assumptions and limitations clearly.</li><li>We correct errors promptly.</li></ul>');
page('terms','Terms of Use','Terms for using the free online tools.','<p>Tools are provided for informational use without a guarantee of accuracy or availability. Verify financial estimates independently before making decisions. You are responsible for the files and text you choose to process.</p>');
page('disclaimer','Disclaimer','Disclaimer for USETOOLBENCH tools and calculators.','<p>USETOOLBENCH tools and calculators are provided for informational purposes only. Results should be verified independently before making financial, business, tax or legal decisions. We are not responsible for any loss or damage arising from the use of these tools.</p>');
page('cookie-policy','Cookie Policy','Cookie policy for USETOOLBENCH.','<p>USETOOLBENCH may use cookies and similar technologies for analytics, advertising and site functionality. You can manage cookie preferences through your browser settings. Third-party services such as Google Analytics and Google AdSense may set their own cookies.</p>');
page('editorial-policy','Editorial Policy','Editorial policy for USETOOLBENCH content.','<p>Content on USETOOLBENCH is created to be accurate, original and useful. We do not publish scraped or misleading content. Tools are tested before publication. Corrections are made when errors are identified.</p>');
const lessons=[["html","HTML","HTML structures web pages.","<h1>Hello world</h1><p>My first page.</p>"],["css","CSS","CSS controls appearance and layout.","<style>h1{color:teal}</style><h1>Styled heading</h1>"],["javascript","JavaScript","JavaScript adds interactive behavior.","<button onclick=\"this.textContent='Clicked!'\">Click me</button>"],["sql","SQL","SELECT retrieves rows from a table.","SELECT ItemCode, ItemName FROM OITM;"],["python","Python","Variables store values and print displays output.","name = 'World'\nprint('Hello', name)"],["excel","Excel","SUM adds numeric cells in a range.","=SUM(A1:A10)"],["sap-b1","SAP Business One","Sales orders record customer demand. Delivery posts inventory movements for inventory items under perpetual inventory.","SELECT DocNum, CardCode, DocDate FROM ORDR;"]];
const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const lessonNav='<nav class="ut-lesson-nav" aria-label="Tutorials">'+[['sap-s4hana','SAP S/4HANA Modules'],...lessons.map(([slug,title])=>[slug,title+' Tutorial'])].map(([slug,title])=>'<a href="/learn/'+slug+'/">'+title+'</a>').join('')+'</nav>';
page('learn','Learn Programming and Business Software','Free beginner tutorials for HTML, CSS, JavaScript, SQL, Python, Excel and SAP Business One.','<section class="panel">'+lessonNav+'</section>');
const excelChapters=[
['basics','Workbook and cell basics','A workbook contains worksheets. Columns use letters and rows use numbers. Enter Product in A1, Quantity in B1 and Unit Price in C1. Enter Pen, 12 and 15 in row 2.','D2: =B2*C2','180','Enter another product with quantity 5 and price 40. Calculate its line total. Answer: 200.'],
['references','Relative and absolute references','Enter 18% in F1. A relative reference changes when copied; an absolute reference stays fixed. Calculate tax on the line total in D2 and copy the formula down.','=D2*$F$1','32.4 when D2 is 180','Copy the formula to row 3 with D3 equal to 200. Answer: 36.'],
['totals','SUM, AVERAGE, MIN and MAX','Enter 120, 180 and 300 in B2:B4. SUM adds values; AVERAGE divides by the count of numeric values. MIN and MAX find the smallest and largest.','=SUM(B2:B4) | =AVERAGE(B2:B4) | =MIN(B2:B4) | =MAX(B2:B4)','600 | 200 | 120 | 300','Add 400 in B5 and extend the ranges. New total: 1000; average: 250.'],
['logic','IF and AND','Enter invoice amount 5000 in B2 and received amount 3000 in C2. IF selects a result based on a condition.','=IF(C2>=B2,"Paid","Pending")','Pending','Change C2 to 5000. Expected: Paid.'],
['conditional','SUMIF and COUNTIF','Enter East, West, East in A2:A4 and 100, 200, 300 in B2:B4. SUMIF totals matching rows; COUNTIF counts matching cells.','=SUMIF(A2:A4,"East",B2:B4) | =COUNTIF(A2:A4,"East")','400 | 2','Calculate the West total. Answer: 200.'],
['lookup','VLOOKUP and XLOOKUP','Enter P01 and P02 in A2:A3, and Pen and Notebook in B2:B3. Enter P02 in E2. Use an exact match. XLOOKUP requires a supported newer Excel version.','=VLOOKUP(E2,A2:B3,2,FALSE) | =XLOOKUP(E2,A2:A3,B2:B3,"Not found")','Notebook','Try P03. VLOOKUP returns #N/A; XLOOKUP returns Not found.'],
['text','Text cleaning and joining','Imported data may contain extra ordinary spaces. TRIM removes leading and trailing spaces and reduces repeated ordinary spaces. Use the ampersand to join values.','=TRIM("  Sales   East  ") | ="INV-"&123','Sales East | INV-123','Join PO- and 456. Answer: PO-456.'],
['dates','Dates and overdue invoices','Enter actual Excel dates 1 Jan 2026 in A2 and 15 Jan 2026 in B2. Excel stores dates as serial numbers, so subtraction gives elapsed days.','=B2-A2','14','Change B2 to 31 Jan 2026. Answer: 30. Format the result as Number.'],
['tables','Tables, filters and PivotTables','Create columns Region, Product and Amount with rows East/Pen/100, West/Pen/200 and East/Book/300. Select the range, use Insert > Table, then Insert > PivotTable. Put Region in Rows and Amount in Values; confirm aggregation is Sum.','PivotTable: Rows = Region; Values = Sum of Amount','East 400; West 200; Grand Total 600','Add another West sale of 50 and refresh the PivotTable. West becomes 250.'],
['errors','Error handling and reconciliation','Use IFERROR only when you understand the underlying error. A missing lookup or division by zero should not silently become a valid business amount. Compare invoice total and payment separately.','=IFERROR(100/0,"Check denominator")','Check denominator','For invoice 5000 and payment 3000, calculate outstanding using =5000-3000. Answer: 2000.']
];
function excelCourse(){return '<div class="lesson-layout"><aside><h2>Excel chapters</h2><nav class="ut-lesson-nav">'+excelChapters.map(c=>'<a href="#excel-'+c[0]+'">'+esc(c[1])+'</a>').join('')+'</nav></aside><article><h2>Practical Excel course</h2><p>Follow these lessons in a blank workbook. All data is fictional. Formula examples use English function names and comma separators; regional settings may differ.</p>'+excelChapters.map((c,i)=>'<section id="excel-'+c[0]+'" style="scroll-margin-top:100px;margin:24px 0;padding:16px;border:1px solid #94a3b8;border-radius:10px"><h2>'+(i+1)+'. '+esc(c[1])+'</h2><p>'+esc(c[2])+'</p><h3>Example</h3><pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(c[3])+'</pre><p><strong>Expected result:</strong> '+esc(c[4])+'</p><h3>Practice exercise</h3><p>'+esc(c[5])+'</p></section>').join('')+'<p><a href="/learn/">All tutorials</a></p></article></div>';}
const utCourses={"html":[["Document structure","Use a doctype, language, head and body to define a complete page.","<!doctype html><html lang=\"en\"><head><title>Practice</title></head><body><h1>Welcome</h1></body></html>","Change the heading to your name."],["Links and lists","Links use href; unordered lists group related items.","<a href=\"#topics\">Topics</a><ul id=\"topics\"><li>HTML</li><li>CSS</li></ul>","Add a third list item."],["Tables","Use headers to identify columns and captions to explain tables.","<table><caption>Stock</caption><tr><th scope=\"col\">Item</th><th scope=\"col\">Qty</th></tr><tr><td>Pen</td><td>12</td></tr></table>","Add a second product."],["Forms","Associate each label with its input using matching for and id values.","<form><label for=\"email\">Email</label><input id=\"email\" type=\"email\" required><button>Submit</button></form>","Add a required name field. This demo does not send data."],["Semantic layout","Use meaningful elements for navigation, main content and footer.","<header>My site</header><main><article><h1>News</h1><p>First article.</p></article></main><footer>Contact</footer>","Add a second article."]],"css":[["Selectors","Class selectors target elements sharing a class.","<style>.note{color:teal}</style><p class=\"note\">Important</p><p>Normal</p>","Change only the note color."],["Box model","Padding is inside the border; margin is outside.","<style>.box{padding:16px;border:2px solid teal;margin:12px}</style><div class=\"box\">Box</div>","Double the padding."],["Flexbox","Flexbox arranges items along a main axis.","<style>.row{display:flex;gap:12px;flex-wrap:wrap}</style><div class=\"row\"><button>One</button><button>Two</button></div>","Add another button."],["Grid","Grid creates rows and columns.","<style>.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}</style><div class=\"grid\"><div>A</div><div>B</div><div>C</div></div>","Change to three columns."],["Responsive layout","Media queries adapt styling to available viewport width.","<style>p{font-size:20px}@media(max-width:500px){p{font-size:14px}}</style><p>Responsive text</p>","Resize the preview or browser."]],"javascript":[["Variables","Use const for bindings that are not reassigned and let for changing values.","<output id=\"o\"></output><script>const price=15;let qty=12;document.getElementById('o').textContent=price*qty;</script>","Change quantity to 5. Expected 75."],["Conditions","An if statement chooses a branch based on a condition.","<output id=\"o\"></output><script>const stock=5;document.getElementById('o').textContent=stock>0?'Available':'Out of stock';</script>","Set stock to zero."],["Arrays and loops","Arrays store ordered values; loops process each value.","<output id=\"o\"></output><script>let total=0;for(const n of [10,20,30])total+=n;document.getElementById('o').textContent=total;</script>","Add 40. Expected 100."],["Functions","Functions accept inputs and return results.","<output id=\"o\"></output><script>function total(q,p){return q*p}document.getElementById('o').textContent=total(4,25);</script>","Call the function with 8 and 25."],["Events","An event listener responds to user interaction.","<button id=\"b\">Count: 0</button><script>let n=0;document.getElementById('b').addEventListener('click',e=>{e.target.textContent='Count: '+(++n)});</script>","Click three times. Expected Count: 3."]],"sql":[["Sample data","Create a practice table in a disposable SQL database, not a production SAP database.","CREATE TABLE PracticeSales (Id INT, Region VARCHAR(20), Amount INT);\nINSERT INTO PracticeSales VALUES (1,'East',100),(2,'West',200),(3,'East',300);","Three rows should be inserted."],["SELECT and WHERE","Filter rows using a condition.","SELECT * FROM PracticeSales WHERE Region='East';","Expected IDs 1 and 3."],["Aggregation","GROUP BY produces one result per group.","SELECT Region,SUM(Amount) AS Total FROM PracticeSales GROUP BY Region;","Expected East 400 and West 200."],["Sorting","ORDER BY controls result ordering.","SELECT * FROM PracticeSales ORDER BY Amount DESC;","Expected amounts 300, 200, 100."],["HAVING","HAVING filters aggregated groups.","SELECT Region,SUM(Amount) AS Total FROM PracticeSales GROUP BY Region HAVING SUM(Amount)>250;","Expected East 400."]],"python":[["Variables","Python stores values in named variables.","price = 15\nqty = 12\nprint(price * qty)","Expected 180."],["Conditions","Indentation defines the body of a condition.","stock = 5\nif stock > 0:\n    print('Available')\nelse:\n    print('Out of stock')","Set stock to zero."],["Lists and loops","Iterate over a list to process each item.","total = 0\nfor amount in [100, 200, 300]:\n    total += amount\nprint(total)","Expected 600."],["Functions","Return a calculated value from a reusable function.","def total(qty, price):\n    return qty * price\nprint(total(4, 25))","Expected 100."],["Dictionaries","Dictionaries associate keys with values.","item = {'name': 'Pen', 'qty': 12}\nprint(item['qty'])","Expected 12."]]};
utCourses.javascript.unshift(["Introduction and syntax","JavaScript executes statements in order. Use the browser console to inspect values; strings use quotes and numbers do not.","<script>document.body.textContent='Hello JavaScript';</script>","Change the greeting."]);utCourses.javascript.splice(2,0,...[["Data types","Strings, numbers, booleans, undefined and null represent different kinds of values. typeof reports the type of most values.","<script>document.body.textContent=typeof 42+' / '+typeof '42';</script>","Expected number / string."],["Operators","Arithmetic operators calculate values; strict equality compares type and value.","<script>document.body.textContent=String(5=== '5')+' / '+(10%3);</script>","Expected false / 1."]]);utCourses.javascript.push(...[["Objects","Objects store named properties. Dot notation reads a known property.","<script>const item={name:'Pen',qty:12};document.body.textContent=item.name+' '+item.qty;</script>","Add a price property."],["Array methods","map transforms each element; filter selects matching elements.","<script>document.body.textContent=[10,20,30].filter(n=>n>15).map(n=>n*2).join(', ');</script>","Expected 40, 60."],["DOM manipulation","The DOM represents the page as objects. textContent safely sets plain text.","<p id='msg'>Before</p><script>document.getElementById('msg').textContent='After';</script>","Change After to your name."],["Error handling","try and catch handle exceptions without stopping the remaining program.","<script>try{JSON.parse('invalid')}catch(e){document.body.textContent='Invalid JSON'}</script>","Replace invalid with valid JSON."],["Promises and async","An async function returns a promise; await waits for its result inside that function.","<script>async function run(){const value=await Promise.resolve(42);document.body.textContent=value}run();</script>","Expected 42."],["JSON","JSON.stringify serializes supported values; JSON.parse reconstructs them.","<script>const data=JSON.stringify({qty:12});document.body.textContent=JSON.parse(data).qty;</script>","Expected 12."],["Classes","Classes define constructors and methods for creating objects.","<script>class Item{constructor(q,p){this.q=q;this.p=p}total(){return this.q*this.p}}document.body.textContent=new Item(4,25).total();</script>","Expected 100."]]);
function utCourse(slug,title){const chapters=utCourses[slug],run=['html','css','javascript'].includes(slug);return '<div class="lesson-layout"><aside><h2>'+title+' chapters</h2><nav class="ut-lesson-nav">'+chapters.map((c,i)=>'<a href="#chapter-'+i+'">'+esc(c[0])+'</a>').join('')+'</nav></aside><article>'+chapters.map((c,i)=>'<section id="chapter-'+i+'" style="scroll-margin-top:100px;margin-bottom:32px"><h2>'+esc(c[0])+'</h2><p>'+esc(c[1])+'</p>'+(run?'<label for="editor-'+i+'">Edit example</label><textarea id="editor-'+i+'" rows="7" style="width:100%;box-sizing:border-box;font-family:monospace">'+esc(c[2])+'</textarea><p><button type="button" id="run-'+i+'">Run example</button></p><iframe id="preview-'+i+'" title="Example output '+(i+1)+'" sandbox="allow-scripts" style="width:100%;height:150px;background:white;border:1px solid #cbd5e1"></iframe><script>document.getElementById("run-'+i+'").onclick=()=>{document.getElementById("preview-'+i+'").srcdoc=document.getElementById("editor-'+i+'").value}</script>':'<pre>'+esc(c[2])+'</pre><p>Run this example in your own authorized practice environment.</p>')+'<h3>Practice</h3><p>'+esc(c[3])+'</p></section>').join('')+'</article></div>';}
for(const [slug,title,desc,example] of lessons){if(utCourses[slug]){page('learn/'+slug,title+' Tutorial','Learn '+title+' with practical chapters, examples and exercises.',utCourse(slug,title));continue;}if(slug==='excel'){page('learn/excel','Excel Tutorial – Practical Beginner to Intermediate Course','Learn Excel formulas, references, lookups, PivotTables and reconciliation with ten practical lessons and exercises.',excelCourse());continue;}const runnable=['html','css','javascript'].includes(slug);page('learn/'+slug,title+' Tutorial',desc,'<div class="lesson-layout"><aside>'+lessonNav+'</aside><article><h2>Introduction to '+title+'</h2><p>'+desc+'</p><h2>Example</h2><pre>'+esc(example)+'</pre>'+(runnable?'<label>Try it yourself<textarea id="editor" rows="8">'+esc(example)+'</textarea></label><button id="run" type="button">Run example</button><iframe id="preview" title="Example output" sandbox="allow-scripts" style="width:100%;height:180px;background:white;border:1px solid #cbd5e1;margin-top:16px"></iframe><script>document.getElementById("run").onclick=()=>{document.getElementById("preview").srcdoc=document.getElementById("editor").value}</script>':'<p>Practice this example in your own '+title+' environment. This page does not execute it.</p>')+'<p><a href="/learn/">All tutorials</a></p></article></div>');}
const sapModules=[["fi","FI – Financial Accounting","General ledger, accounts payable, accounts receivable, asset accounting and closing.","Post a supplier invoice: debit expense or inventory clearing as applicable, credit supplier."],["co","CO – Controlling","Cost centers, profit centers, internal orders, product costing and profitability analysis.","Assign an expense to a cost center and review actual versus plan."],["mm","MM – Materials Management","Purchasing, inventory management, material master and invoice verification.","Purchase requisition → purchase order → goods receipt → invoice verification."],["sd","SD – Sales and Distribution","Sales orders, pricing, delivery, billing and credit management.","Sales order → outbound delivery → goods issue → billing."],["pp","PP – Production Planning","BOM, routing, MRP, production orders and confirmations.","Run MRP, create a production order, issue components and receive finished goods."],["qm","QM – Quality Management","Inspection plans, inspection lots, results and usage decisions.","Record inspection results for a goods receipt and make a usage decision."],["pm","Asset Management (PM/EAM)","Equipment, functional locations, notifications and maintenance orders.","Create a maintenance notification and plan corrective maintenance."],["ewm","Extended Warehouse Management","Inbound and outbound warehouse processes, storage bins and warehouse tasks.","Receive goods, create a putaway task and confirm the destination bin."],["tm","Transportation Management","Freight planning, freight orders and settlement.","Plan transportation for outbound deliveries and create a freight order."],["ps","Project System","WBS elements, networks, budgeting and project settlement.","Create a WBS structure and assign project costs."],["aa","Asset Accounting (FI-AA)","Asset acquisition, depreciation, transfers and retirement.","Acquire an asset and review planned depreciation."],["treasury","Treasury and Risk Management","Cash management, financial instruments and risk analysis.","Review cash positions and forecast liquidity."],["gr","Group Reporting","Financial consolidation, intercompany elimination and group reporting.","Prepare consolidation data and eliminate intercompany balances."],["service","Service Management","Service contracts, service orders, execution and billing.","Create a service order and confirm work performed."],["aATP","Advanced Available-to-Promise","Product availability checks, allocation and backorder processing.","Check requested delivery quantities against available supply."],["mdg","Master Data Governance","Governance workflows, validation and master data quality.","Submit a business partner change request for approval."],["fiori","SAP Fiori","Role-based applications, launchpad and user experience.","Locate an authorized business app and review its filters."],["abap","ABAP and Extensibility","ABAP development, CDS views, RAP and clean-core extensions.","Define a read-only CDS view in an authorized development environment."],["basis","Basis and Security","System administration, authorizations, transports and monitoring.","Review a role assignment and transport request in a test system."],["analytics","Embedded Analytics","CDS analytical queries, KPIs and operational reporting.","Review a sales or inventory analytical report."],["hcm","HR and SuccessFactors Integration","Employee data and integration with HR solutions; deployment scope varies.","Review employee master integration requirements."],["grc","Governance, Risk and Compliance","Access risk analysis, segregation of duties and controls; separate solutions may be required.","Identify conflicting purchasing and payment permissions."]];
const sapLinks='<nav>'+sapModules.map(([slug,title])=>'<a href="/learn/sap-s4hana/'+slug.toLowerCase()+'/">'+esc(title)+'</a>').join('')+'</nav>';
page('learn/sap-s4hana','SAP S/4HANA Tutorials','Learn SAP S/4HANA functional modules, technical topics and integrated business processes.','<p>Scope and app availability vary by edition, release and license. These original introductory lessons are not official SAP training.</p><section class="panel">'+sapLinks+'</section>');
for(const [slug,title,desc,example] of sapModules){page('learn/sap-s4hana/'+slug.toLowerCase(),'SAP S/4HANA '+title,desc,'<p><a href="/learn/sap-s4hana/">All SAP S/4HANA modules</a></p><section class="panel"><h2>Overview</h2><p>'+esc(desc)+'</p><h2>Practical exercise</h2><p>'+esc(example)+'</p><p>Practice only in an authorized training system. Exact applications and configuration depend on your edition.</p></section>'+sapLinks);}
const b1Topics=[["query-manager","SQL Query Manager","Open Tools → Queries → Query Generator or Query Manager (menu availability depends on authorization). Create a query, execute it, save it in a category and assign authorized users. Use [%0] and [%1] for date parameters.","SELECT DocNum, DocDate, CardCode, CardName, DocTotal FROM ORDR WHERE DocDate >= CONVERT(date, '[%0]') AND DocDate <= CONVERT(date, '[%1]') AND CANCELED = 'N';"],["sales","Sales and A/R","Quotation → Sales Order → Delivery → A/R Invoice → Incoming Payment. Delivery normally debits COGS and credits inventory; invoice debits customer and credits revenue and output tax.","SELECT H.DocNum,H.DocDate,H.CardName,L.ItemCode,L.Quantity,L.LineTotal FROM OINV H JOIN INV1 L ON H.DocEntry=L.DocEntry WHERE H.CANCELED='N';"],["purchase","Purchasing and A/P","Purchase Request → Purchase Order → GRPO → A/P Invoice → Outgoing Payment. Under perpetual inventory, GRPO normally debits inventory and credits allocation; invoice clears allocation and credits vendor, subject to tax and differences.","SELECT H.DocNum,H.CardName,L.ItemCode,L.OpenQty FROM OPOR H JOIN POR1 L ON H.DocEntry=L.DocEntry WHERE H.CANCELED='N' AND L.LineStatus='O';"],["inventory","Inventory Management","Item master, warehouses, stock transfers, goods receipts and issues. OnHand is physical stock; committed and ordered quantities affect availability.","SELECT I.ItemCode,I.ItemName,W.WhsCode,W.OnHand,W.IsCommited,W.OnOrder FROM OITM I JOIN OITW W ON I.ItemCode=W.ItemCode;"],["finance","Financial Accounting","Journal entries, chart of accounts, reconciliations, receivables and payables. Each journal entry balances debits and credits.","SELECT H.TransId,H.RefDate,L.Account,L.ShortName,L.Debit,L.Credit FROM OJDT H JOIN JDT1 L ON H.TransId=L.TransId;"],["production","Production and MRP","BOM → Production Order → Issue for Production → Receipt from Production → Close. Actual WIP and finished goods postings depend on valuation and configuration.","SELECT H.DocNum,H.ItemCode,H.PlannedQty,H.CmpltQty,H.Status FROM OWOR H WHERE H.Status IN ('P','R');"],["business-partners","Business Partners","Maintain customer and vendor master data, payment terms and addresses.","SELECT CardCode,CardName,CardType,Balance FROM OCRD WHERE CardType IN ('C','S');"],["banking","Banking and Payments","Incoming payments normally debit bank and credit customer; outgoing payments debit vendor and credit bank. Reconciliation matches open transactions.","SELECT DocNum,DocDate,CardCode,DocTotal FROM OVPM WHERE Canceled='N';"],["service","Service Management","Service calls, equipment cards and service contracts.","SELECT callID,customer,subject,status FROM OSCL;"],["fixed-assets","Fixed Assets","Asset acquisition, depreciation and retirement. Depreciation normally debits depreciation expense and credits accumulated depreciation.","SELECT ItemCode,ItemName FROM OITM WHERE AssetItem='Y';"],["crm","CRM and Opportunities","Track prospects, activities and sales opportunities.","SELECT CardCode,CardName FROM OCRD WHERE CardType='L';"],["fms","Formatted Search (FMS)","Assign a saved query to a field using user-defined values. Form references depend on the actual form and item IDs; verify using System Information.","SELECT ItemName FROM OITM WHERE ItemCode = $[$38.1.0];"],["transaction-notification","Transaction Notification","SBO_SP_TransactionNotification validates transactions before commit. Test changes in a sandbox; never modify SAP business tables directly. Example below is a read-only diagnostic, not a complete stored procedure.","SELECT DocEntry,DocNum,CardCode FROM ORDR WHERE CardCode IS NULL;"],["crystal-reports","Crystal Reports","Create reports using supported data connections, parameters and layouts. Test the report against a non-production database.","SELECT H.DocNum,H.CardName,L.Dscription,L.Quantity FROM OQUT H JOIN QUT1 L ON H.DocEntry=L.DocEntry;"],["query-library","SQL Query Library","Use read-only SELECT queries. Avoid direct UPDATE, INSERT or DELETE against SAP application tables. Validate results against standard reports.","SELECT T0.DocNum,T0.DocDate,T0.CardName,T1.ItemCode,T1.Quantity,T1.LineTotal FROM OQUT T0 INNER JOIN QUT1 T1 ON T0.DocEntry=T1.DocEntry WHERE T0.CANCELED='N';"],["administration","Administration and Authorizations","Company settings, users, roles, approvals, numbering series and backup coordination. Use authorized administration screens.","SELECT Series,SeriesName,ObjectCode FROM NNM1;"]];
const b1ExtraLinks={sales:[['Sales Cycle: Quotation → Incoming Payment','/learn/sap-b1/sales-cycle/']],purchase:[['Purchase Cycle: PR → Outgoing Payment','/learn/sap-b1/purchase-cycle/']],'query-manager':[['SQL Practice Playground','/learn/sap-b1/sql-practice/']]};
const b1Nav='<nav class="b1-module-nav" aria-label="SAP Business One modules">'+b1Topics.map(([slug,title])=>'<section class="b1-module-card"><a class="b1-module-link" href="/learn/sap-b1/'+slug+'/">'+esc(title)+'<span aria-hidden="true">›</span></a>'+(b1ExtraLinks[slug]||[]).map(([label,url])=>'<a class="b1-sub-link" href="'+url+'">'+esc(label)+'</a>').join('')+'</section>').join('')+'</nav>';
const b1Landing='<style>.b1-course{max-width:1100px;margin:auto}.b1-module-nav{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:14px!important}.b1-module-card{min-width:0;border:1px solid #cbd5e1;border-radius:12px;background:#fff;padding:14px;display:flex;flex-direction:column;gap:8px}.b1-module-link{display:flex!important;align-items:center;justify-content:space-between;gap:10px;padding:10px!important;text-decoration:none!important;font-weight:700;color:#174b38!important;overflow-wrap:anywhere}.b1-sub-link{display:block!important;margin:0 8px;padding:12px!important;border-top:1px solid #e2e8f0;color:#2563eb!important;text-decoration:underline!important;overflow-wrap:anywhere;line-height:1.5}.b1-module-link span{font-size:22px}@media(max-width:700px){.b1-module-nav{grid-template-columns:minmax(0,1fr)!important}.b1-module-card{padding:12px}}</style><div class="b1-course"><p>Choose a module below. Its related document flows and lessons are listed directly underneath that module.</p><h2>SAP B1 Modules</h2>'+b1Nav+'</div>';
page('learn/sap-b1','SAP Business One Training','SAP Business One 10.0 SQL Server tutorials, document flows, accounting and Query Manager.',b1Landing);
const purchaseModuleLinks={
 purchase:'<h2>Purchasing &amp; A/P — Step-by-step lessons</h2><p>Learn the full PR → PO → GRPO → A/P Invoice → Outgoing Payment flow with illustrated screens, practical values, debit and credit entries, and exercises.</p>',
 finance:'<h2>Financial Accounting — Purchase journal entries</h2><p>Follow inventory debit, GRIR clearing, input GST, vendor liability and payment postings from the purchase cycle.</p>',
 banking:'<h2>Banking — Vendor outgoing payment</h2><p>Practice applying an outgoing bank payment to an A/P Invoice and checking the remaining vendor balance.</p>',
 inventory:'<h2>Inventory — GRPO stock receipt</h2><p>See how received quantities and inventory value change when a PO is copied to GRPO.</p>',
 'business-partners':'<h2>Business Partners — Vendor transactions</h2><p>Learn how a vendor master is used from Purchase Order through A/P Invoice and payment.</p>'
};
const purchaseModuleCard=slug=>purchaseModuleLinks[slug]?'<section class="panel" style="padding:18px;margin:18px 0;border:1px solid #cbd5e1;border-radius:12px">'+purchaseModuleLinks[slug]+'<p><a href="/learn/sap-b1/purchase-cycle/" style="font-weight:700">Open illustrated PR → PO → GRPO → A/P Invoice lesson</a></p></section>':'';

/* Every SAP B1 module receives its own accessible visual learning walkthrough. */
const b1VisualDetails={
 'query-manager':['Tools → Queries → Query Manager','Choose a query category','Write a read-only SELECT','Execute, validate and save'],
 sales:['Sales – A/R → Sales Quotation','Create quotation for customer','Copy to Sales Order → Delivery → A/R Invoice','Receive Incoming Payment'],
 purchase:['Purchasing – A/P → Purchase Request','Create Purchase Request and Purchase Order','Copy PO to Goods Receipt PO','Create A/P Invoice and Outgoing Payment'],
 inventory:['Inventory → Item Master Data','Review item and warehouse','Check stock, committed and ordered','Post authorized inventory movement'],
 finance:['Financials → Journal Entry','Select posting date and accounts','Enter balanced debit and credit','Preview and add journal entry'],
 production:['Production → Bill of Materials','Maintain components and quantities','Create and release Production Order','Issue components and receive finished goods'],
 'business-partners':['Business Partners → Business Partner Master Data','Select customer or vendor type','Maintain tax, payment and address data','Save and validate master record'],
 banking:['Banking → Incoming Payments','Select customer or vendor','Apply payment against open documents','Check reconciliation and journal entry'],
 service:['Service → Service Call','Select customer and equipment','Record issue and assign technician','Update resolution and close'],
 'fixed-assets':['Financials → Fixed Assets','Create or inspect asset master','Review capitalization and depreciation','Run approved depreciation posting'],
 crm:['Opportunities → Sales Opportunities','Choose customer and sales stage','Record expected amount and activity','Update stages and close opportunity'],
 fms:['Tools → Queries → Query Manager','Save parameterized query','Attach query as formatted search','Test on the intended SAP form'],
 'transaction-notification':['SQL Server → Company Database','Review transaction notification procedure','Test validation on a test company','Verify errors and successful posting'],
 'crystal-reports':['SAP Business One → Report and Layout Manager','Open Crystal Reports layout','Bind parameters and test preview','Publish and assign authorized layout'],
 'query-library':['Tools → Queries → Query Manager','Choose a documented business question','Run read-only SQL and inspect rows','Save and share with authorized users'],
 administration:['Administration → System Initialization','Review company configuration','Inspect users and authorizations','Test changes with approved permissions']
};
const b1VisualLesson=(slug,title)=>{
 const steps=b1VisualDetails[slug]||['Open SAP Business One','Choose module','Review transaction','Validate results'];
 const escapeSvg=s=>esc(String(s)).replace(/"/g,'&quot;');
 const images=steps.map((step,i)=>{
  const y=104;const safe=escapeSvg(step);
  const svg='<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+escapeSvg(title+' step '+(i+1)+': '+step)+'" viewBox="0 0 640 200" style="display:block;width:100%;height:auto;border:1px solid #cbd5e1;border-radius:12px;background:#f8fafc"><rect width="640" height="47" fill="#173967"/><text x="18" y="30" fill="white" font-size="17" font-weight="700">SAP Business One · '+escapeSvg(title)+'</text><rect x="20" y="63" width="600" height="112" rx="10" fill="#fff" stroke="#d5deeb"/><circle cx="65" cy="119" r="30" fill="#dbeafe"/><text x="65" y="127" text-anchor="middle" font-size="24" fill="#1d4ed8">'+(i+1)+'</text><text x="110" y="103" font-size="13" fill="#64748b">STEP '+(i+1)+'</text><text x="110" y="129" font-size="15" font-weight="600" fill="#152d4b">'+safe+'</text></svg>';
  return '<section style="margin:18px 0"><h3>Step '+(i+1)+': '+esc(step)+'</h3><figure style="margin:10px 0">'+svg+'<figcaption style="font-size:12px;color:#64748b">Original learning illustration, not a screenshot from SAP software.</figcaption></figure><p>Open the relevant SAP B1 screen, review the fields and document status, and verify the result in a test company before moving to the next step.</p></section>';
 }).join('');
 return '<section class="panel" style="padding:18px;margin:18px 0"><h2>Visual step-by-step module guide</h2><p>Follow the illustrated workflow below. Menu availability, fields and accounting postings depend on configuration and authorizations.</p>'+images+'<h2>Practice exercise</h2><p>Reproduce these steps in an authorized SAP Business One test company. Record the document number, status, and relevant journal entry or report output. Compare with the standard SAP transaction.</p></section>';
};



/* Individual lessons are nested beneath their own SAP B1 module. */
const b1Chapters={
 sales:[['quotation','Sales Quotation','Prepare a customer offer and verify prices, validity and tax.','OQUT / QUT1'],['sales-order','Sales Order','Copy an accepted quotation; check committed quantity and delivery date.','ORDR / RDR1'],['delivery','Delivery','Copy open sales order rows and verify warehouse and issued stock.','ODLN / DLN1'],['ar-invoice','A/R Invoice','Copy delivery, validate GST and customer receivable.','OINV / INV1'],['incoming-payment','Incoming Payment','Apply the receipt to open invoices and verify the customer balance.','ORCT / RCT2']],
 purchase:[['purchase-request','Purchase Request','Raise an internal requirement; no accounting entry normally occurs.','OPRQ / PRQ1'],['purchase-order','Purchase Order','Choose vendor and terms; copy from purchase request when appropriate.','OPOR / POR1'],['grpo','Goods Receipt PO','Receive ordered items and inspect inventory and clearing postings.','OPDN / PDN1'],['ap-invoice','A/P Invoice','Recognize vendor liability and applicable input tax.','OPCH / PCH1'],['outgoing-payment','Outgoing Payment','Apply payment to the vendor invoice and verify clearing.','OVPM / VPM2']],
 inventory:[['item-master','Item Master Data','Review inventory item settings, valuation and UoM.','OITM'],['warehouse','Warehouse Stock','Compare on-hand, committed, ordered and available stock.','OITW'],['stock-transfer','Inventory Transfer','Transfer stock between warehouses with approval.','OWTR / WTR1'],['stock-count','Inventory Counting','Count and reconcile physical quantities.','OINC / INC1']],
 production:[['bom','Bill of Materials','Define parent item, components and required quantities.','OITT / ITT1'],['production-order','Production Order','Create, release and monitor a manufacturing order.','OWOR / WOR1'],['issue','Issue for Production','Issue components to WIP and check consumption.','OIGE / IGE1'],['receipt','Receipt from Production','Receive finished goods and review WIP valuation.','OIGN / IGN1']],
 finance:[['chart-of-accounts','Chart of Accounts','Review G/L structure and account determination.','OACT'],['journal-entry','Journal Entry','Post balanced debits and credits with correct dates.','OJDT / JDT1'],['reconciliation','Internal Reconciliation','Match open transactions and verify remaining balances.','OITR / ITR1'],['financial-reports','Financial Reports','Review trial balance, P&L and balance sheet.','OACT / JDT1']],
 banking:[['incoming','Incoming Payments','Receive customer payments against invoices.','ORCT / RCT2'],['outgoing','Outgoing Payments','Settle vendor invoices through bank or cash.','OVPM / VPM2'],['bank-reconciliation','Bank Reconciliation','Match bank statements to recorded transactions.','Banking reconciliation data']],
 'business-partners':[['customer','Customer Master','Create customer master and verify terms and tax details.','OCRD'],['vendor','Vendor Master','Create vendor master and validate payment terms.','OCRD'],['addresses','BP Addresses','Maintain bill-to and ship-to addresses.','CRD1']],
 crm:[['leads','Leads','Record prospect details and activities.','OCRD'],['opportunities','Opportunities','Manage stages, expected amounts and closing dates.','OOPR'],['activities','Activities','Schedule and complete customer follow-ups.','OCLG']],
 service:[['service-call','Service Calls','Record customer issues and follow resolution.','OSCL'],['equipment','Equipment Cards','Track installed customer equipment.','OINS'],['contracts','Service Contracts','Review service coverage and expiry.','OCTR']],
 'fixed-assets':[['asset-master','Asset Master','Review acquisition and depreciation parameters.','OITM'],['capitalization','Capitalization','Post approved asset acquisition.','Asset transactions'],['depreciation','Depreciation','Review depreciation run and G/L postings.','Asset transactions']],
 'query-manager':[['create-query','Create SQL Query','Write a read-only SELECT and test output.','SQL Server'],['parameters','Query Parameters','Use SAP Query Manager parameters correctly.','[%0] / [%1]'],['permissions','Query Access','Save query and assign access to authorized users.','Query Manager']],
 fms:[['create-fms','Create Formatted Search','Bind a saved query to a field.','Query Manager'],['test-fms','Test Field Mapping','Verify form item IDs and query execution.','System Information']],
 'transaction-notification':[['validation','Validation Logic','Review transaction types and object types.','SBO_SP_TransactionNotification'],['test-validation','Test Safely','Test errors and successful postings in a test database.','SQL Server']],
 'crystal-reports':[['design','Design Layout','Build an approved document layout.','Crystal Reports'],['parameters','Report Parameters','Verify document parameters and data source.','Crystal Reports'],['preview','Preview and Print','Check runtime, preview and assigned layouts.','Report and Layout Manager']],
 'query-library':[['sales-reports','Sales Reports','Validate open sales and invoice queries.','ORDR / OINV'],['purchase-reports','Purchase Reports','Validate PO, GRPO and invoice queries.','OPOR / OPDN / OPCH'],['inventory-reports','Inventory Reports','Compare stock with SAP standard reports.','OITM / OITW']],
 administration:[['company-settings','Company Settings','Review posting periods, localization and document numbering.','OADM / NNM1'],['users','Users and Authorizations','Grant minimum necessary access and test it.','OUSR'],['approvals','Approval Procedures','Review approval stages and triggers.','Approval setup']]
};

const b1ModuleDeepDive={
 inventory:['Inventory control and valuation','Create an inventory item, assign inventory UoM and warehouse, and review valuation method. Check OnHand, IsCommited and OnOrder before creating a transfer or goods issue.','Goods Issue under perpetual inventory: debit expense or adjustment account, credit inventory. Warehouse-to-warehouse transfer normally moves inventory value between warehouse accounts if configured.','OITM: item master; OITW: stock by warehouse; OWTR/WTR1: transfers; OINM: inventory movements.'],
 production:['Manufacturing and WIP','Set up a production BOM, create a planned production order, release it, issue components and receive finished product. Compare planned versus actual quantities and costs.','Issue for Production: debit WIP, credit raw material inventory. Receipt from Production: debit finished goods inventory, credit WIP. Variance treatment depends on configuration.','OITT/ITT1: BOM; OWOR/WOR1: production order; OIGE/IGE1: issue; OIGN/IGN1: receipt.'],
 finance:['General ledger and reconciliation','Inspect chart of accounts, post a balanced journal entry, review posting period and cost centers, then reconcile open BP transactions and compare trial balance.','Example accrued expense: debit expense, credit accrued liability. Settlement: debit accrued liability, credit bank.','OACT: accounts; OJDT/JDT1: journal entries; OITR/ITR1: internal reconciliations.'],
 banking:['Cash, bank and payment allocation','Choose the customer or vendor, select outstanding documents, enter transfer/cash/check details, and verify applied versus unapplied payment.','Incoming payment: debit bank, credit customer. Outgoing payment: debit vendor, credit bank; payment on account may remain unreconciled.','ORCT/RCT2: incoming payment and applied invoices; OVPM/VPM2: outgoing payment and applied invoices.'],
 'business-partners':['Customer and vendor master governance','Create a BP with the correct type, currency, payment terms, tax identifiers, bill-to and ship-to addresses; check duplicates before saving.','Master-data creation normally has no journal entry. Posting arises from invoices, payments or other financial documents.','OCRD: BP master; CRD1: addresses; OCTG: payment terms.'],
 crm:['Lead-to-opportunity management','Create a lead, add a sales opportunity, record stages and expected closing date, and schedule follow-up activities. Convert to customer when appropriate.','Leads, opportunities and activities generally create no journal entries. Sales postings occur later through A/R transactions.','OCRD: leads and customers; OOPR: opportunities; OCLG: activities.'],
 service:['Customer support lifecycle','Register a service call, link customer and equipment card, assign technician, track activities, record resolution and close the call.','Service calls normally create no journal entry; related A/R invoices or inventory issues may create postings.','OSCL: service calls; OINS: equipment cards; OCTR: service contracts.'],
 'fixed-assets':['Asset lifecycle and depreciation','Set up asset master and depreciation areas, capitalize eligible acquisition, calculate depreciation and review retirement/disposal.','Capitalization: debit fixed asset, credit clearing or vendor. Depreciation: debit depreciation expense, credit accumulated depreciation.','Fixed-asset data and postings vary by SAP B1 version/localization; inspect asset transactions and OJDT/JDT1.'],
 'query-manager':['SAP B1 reporting and query parameters','Write SELECT statements with joins, use [%0] and [%1] for SAP Query Manager prompts, validate totals against standard reports and save to an authorized category.','Query execution does not post a journal entry. Avoid direct SQL updates to SAP application tables.','Examples: ORDR/RDR1 sales orders; OINV/INV1 invoices; OPOR/POR1 purchase orders.'],
 fms:['Automated field lookup','Create a saved query, bind it to a target form field, inspect form and item IDs using System Information, and test refresh behavior.','Formatted Search retrieves or populates data; accounting is only affected when a resulting business document is posted.','Common patterns use $[$item.column.type] form references; verify IDs for the specific SAP form.'],
 'transaction-notification':['Transaction validation rules','Review object type and transaction type, add a scoped validation in a test database, return clear error text and verify allowed and blocked scenarios.','A blocked transaction should not post a journal entry. Never alter SAP business tables directly.','SBO_SP_TransactionNotification uses @object_type, @transaction_type, @error and @error_message.'],
 'crystal-reports':['Document layout and report delivery','Select an authorized data source, create a report with parameters, verify grouping and totals, upload the layout and test print preview and export.','A report or layout does not itself create accounting postings. Values must reconcile to source documents.','Common report sources: OINV/INV1, ORDR/RDR1, OCRD and OITM.'],
 'query-library':['Reusable SQL reporting','Group tested queries by Sales, Purchasing, Inventory and Finance; document filters, cancellations, currencies, row duplication and expected output.','Read-only SQL reports do not create accounting entries. Reconcile reported values with SAP standard reports.','Sales: OINV/INV1; Purchasing: OPCH/PCH1; Inventory: OITW; Finance: OJDT/JDT1.'],
 administration:['Company configuration and controls','Review localization, document series, posting periods, authorizations, approval templates and backups. Test changes using a controlled training company.','Configuration changes normally do not post journal entries; subsequent business documents follow configured account determination.','OADM: company; NNM1: series; OUSR: users; OFPR: posting periods.'],
 sales:['Order-to-cash','Create quotation, copy to sales order, deliver inventory, issue invoice and apply customer payment. Review relationship map and partial deliveries.','Delivery: debit COGS, credit inventory. Invoice: debit customer, credit revenue and output tax. Payment: debit bank, credit customer.','OQUT/QUT1; ORDR/RDR1; ODLN/DLN1; OINV/INV1; ORCT/RCT2.'],
 purchase:['Procure-to-pay','Create purchase request and PO, receive goods, invoice the vendor and apply outgoing payment. Check quantity and price differences.','GRPO: debit inventory, credit goods receipt clearing. A/P invoice: debit clearing and input tax, credit vendor. Payment: debit vendor, credit bank.','OPRQ/PRQ1; OPOR/POR1; OPDN/PDN1; OPCH/PCH1; OVPM/VPM2.']
};
const b1DeepDive=slug=>{
 const x=b1ModuleDeepDive[slug];if(!x)return '';
 return '<section class="panel" style="padding:20px;margin:18px 0"><h2>Module guide: '+esc(x[0])+'</h2><h3>Business process and practical example</h3><p>'+esc(x[1])+'</p><h3>Accounting impact (debit / credit)</h3><p>'+esc(x[2])+'</p><h3>SQL Server table reference</h3><p>'+esc(x[3])+'</p><h3>What to verify</h3><ol><li>Open the relevant screen in a test company.</li><li>Check document status, quantities, tax and authorization.</li><li>Inspect linked documents and journal entries when applicable.</li><li>Compare query output with standard SAP B1 reports.</li></ol><p>Exact posting behavior depends on document type, perpetual inventory, localization and account determination.</p></section>';
};

const b1ChapterCards=slug=>(b1Chapters[slug]||[]).map(([id,name,summary])=>'<li style="margin:9px 0"><a href="/learn/sap-b1/'+slug+'/'+id+'/"><strong>'+esc(name)+'</strong></a> — '+esc(summary)+'</li>').join('');

const b1DetailedWorkflows={
sales:[['Sales Quotation','Sales – A/R → Sales Quotation','Choose customer, item, quantity, price, tax and validity date; Add the quotation.','No journal entry.'],['Sales Order','Sales – A/R → Sales Order','Copy From quotation or enter a new order. Check availability, delivery date and approval.','No journal entry.'],['Delivery','Sales – A/R → Delivery','Copy From order; verify shipped quantities, warehouse and batch/serial allocation.','Debit COGS; credit inventory under perpetual inventory.'],['A/R Invoice','Sales – A/R → A/R Invoice','Copy From delivery, confirm tax and due date; add and inspect Journal Entry.','Debit customer; credit revenue and output tax.'],['Incoming Payment','Banking → Incoming Payments','Select customer and open invoice; enter payment means and apply amount.','Debit bank/cash; credit customer.']],
purchase:[['Purchase Request','Purchasing – A/P → Purchase Request','Select requester, items, required dates and approvals.','No journal entry.'],['Purchase Order','Purchasing – A/P → Purchase Order','Copy from request, select vendor, negotiate prices and delivery terms.','No journal entry.'],['Goods Receipt PO','Purchasing – A/P → Goods Receipt PO','Copy from PO; confirm received quantity, warehouse, batches and landed cost applicability.','Debit inventory; credit GR/IR clearing for inventory items under perpetual inventory.'],['A/P Invoice','Purchasing – A/P → A/P Invoice','Copy from GRPO; verify vendor invoice, input tax, due date and variance.','Debit GR/IR clearing and eligible input tax; credit vendor, subject to configuration.'],['Outgoing Payment','Banking → Outgoing Payments','Select vendor open invoice, bank account and payment method.','Debit vendor; credit bank.']],
inventory:[['Item Master','Inventory → Item Master Data','Set item type, UoM group, inventory and sales/purchase flags, valuation and warehouses.','No journal entry.'],['Goods Receipt','Inventory → Inventory Transactions → Goods Receipt','Choose warehouse, item and quantity; review cost before Add.','Debit inventory; credit inventory offset account.'],['Goods Issue','Inventory → Inventory Transactions → Goods Issue','Select item, warehouse, quantity and expense account.','Debit expense/offset; credit inventory.'],['Inventory Transfer','Inventory → Inventory Transactions → Inventory Transfer','Select From and To warehouses, items, batches and quantities.','May move value between warehouse inventory accounts.'],['Inventory Counting','Inventory → Inventory Transactions → Inventory Counting','Count physical quantities and post differences through Inventory Posting.','Variance debits/credits depend on shortage or surplus.']],
production:[['Bill of Materials','Production → Bill of Materials','Create production BOM with parent item, components and quantities.','No journal entry.'],['Production Order','Production → Production Order','Create planned order, review BOM explosion and release order.','Usually no journal entry on creation.'],['Issue for Production','Production → Issue for Production','Issue component quantity against released production order.','Debit WIP; credit raw materials inventory.'],['Receipt from Production','Production → Receipt from Production','Receive finished item against production order and inspect cost.','Debit finished goods inventory; credit WIP.'],['Close Production Order','Production → Production Order','Compare issued versus received quantities and close after reconciliation.','Possible WIP variance postings depending on configuration.']],
finance:[['Chart of Accounts','Financials → Chart of Accounts','Review account type, account determination and posting eligibility.','No journal entry.'],['Journal Entry','Financials → Journal Entry','Enter debit and credit rows, posting date, cost centers and reference.','Total debits must equal total credits.'],['Journal Voucher','Financials → Journal Vouchers','Prepare and review voucher before posting it to journal.','Posting creates the specified debit/credit entry.'],['Internal Reconciliation','Business Partners → Internal Reconciliations','Select BP, match open debit and credit transactions and reconcile.','May create exchange differences or discounts where applicable.'],['Trial Balance','Financials → Financial Reports → Trial Balance','Filter period and compare ledger totals.','Read-only report; no journal entry.']],
banking:[['Incoming Payment','Banking → Incoming Payments','Choose customer and apply receipt to invoice or leave unapplied.','Debit bank/cash; credit customer.'],['Outgoing Payment','Banking → Outgoing Payments','Choose vendor, apply open invoices and choose payment means.','Debit vendor; credit bank/cash.'],['Deposits','Banking → Deposits','Deposit received checks or cash into selected bank account.','Moves value from clearing/cash to bank.'],['Bank Reconciliation','Banking → Bank Statements and Reconciliations','Match bank statement lines to SAP postings and investigate differences.','Matching alone typically creates no journal entry.']],
'business-partners':[['Customer Master','Business Partners → Business Partner Master Data','Create customer, addresses, tax IDs, currency, credit limit and payment terms.','No journal entry.'],['Vendor Master','Business Partners → Business Partner Master Data','Create supplier, bank details, tax information and withholding configuration.','No journal entry.'],['BP Balances','Business Partners → Business Partner Reports','Review aging, open invoices and credit balances.','Reports do not post.']],
crm:[['Lead','Business Partners → Business Partner Master Data','Create a lead with contact information and owner.','No journal entry.'],['Opportunity','Sales Opportunities → Sales Opportunity','Create opportunity, set stage, amount and expected closing.','No journal entry.'],['Activity','Business Partners → Activity','Schedule call, task or meeting and link it to BP/opportunity.','No journal entry.']],
service:[['Service Call','Service → Service Call','Record customer complaint, serial number, technician and priority.','No journal entry.'],['Equipment Card','Service → Customer Equipment Card','Register serial-numbered equipment and warranty.','No journal entry.'],['Resolution','Service → Service Call','Track activities, solution and closing status.','Separate inventory or billing documents can post entries.']],
'fixed-assets':[['Asset Master','Financials → Fixed Assets → Asset Master Data','Set asset class, useful life, depreciation area and start date.','No entry on master creation.'],['Capitalization','Financials → Fixed Assets → Capitalization','Record eligible asset cost and capitalization date.','Debit fixed asset; credit clearing/vendor.'],['Depreciation','Financials → Fixed Assets → Depreciation Run','Preview and execute depreciation for open periods.','Debit depreciation expense; credit accumulated depreciation.'],['Retirement','Financials → Fixed Assets → Retirement','Record disposal or sale and verify gain/loss.','Reverse asset cost and accumulated depreciation; record gain/loss as applicable.']],
'query-manager':[['Create Query','Tools → Queries → Query Generator','Select tables, join by DocEntry and test filters.','Read-only SELECT does not post.'],['Query Manager','Tools → Queries → Query Manager','Save categorized query and assign permissions.','No journal entry.'],['Parameter Query','Tools → Queries → Query Manager','Use [%0] and [%1] prompts, validate date handling and cancellations.','No journal entry.']],
fms:[['Saved Query','Tools → Queries → Query Manager','Create and test SELECT returning the target value.','No journal entry.'],['Bind Formatted Search','Tools → Customization Tools → User-Defined Values','Select target field, query and refresh trigger.','No journal entry.'],['Test Refresh','Relevant document form','Change driving field, verify refreshed result and document behavior.','Posting depends on final business document.']],
'transaction-notification':[['Locate Procedure','SQL Server → company database','Inspect SBO_SP_TransactionNotification in a test database.','No journal entry.'],['Add Validation','SQL Server → stored procedure','Filter object and transaction type; return nonzero error and meaningful message on failure.','Blocked document does not post.'],['Test','SAP Business One client','Test valid, invalid, update, cancel and edge-case scenarios.','Verify no unexpected postings.']],
'crystal-reports':[['Create Layout','Crystal Reports designer','Use SAP B1 data connection, tables, parameters and grouping.','No journal entry.'],['Import Layout','Administration → Setup → General → Report and Layout Manager','Import RPT and assign document layout.','No journal entry.'],['Preview and Export','Document → Layout/Print Preview','Check subreports, totals, runtime and PDF export.','No journal entry.']],
'query-library':[['Sales Queries','Query Manager','Build invoice, delivery and payment reports with cancellation handling.','No journal entry.'],['Purchase Queries','Query Manager','Build PO→GRPO→AP reports with BaseType/BaseEntry/BaseLine joins.','No journal entry.'],['Inventory Queries','Query Manager','Review OITW stock, committed and ordered quantities.','No journal entry.'],['Finance Queries','Query Manager','Review OJDT/JDT1 journal postings and reconcile balances.','No journal entry.']],
administration:[['Company Setup','Administration → System Initialization','Review company details, localization and account settings.','No journal entry.'],['Document Numbering','Administration → System Initialization → Document Numbering','Configure series and authorized numbering ranges.','No journal entry.'],['Authorizations','Administration → System Initialization → Authorizations','Set least-privilege access by user and role.','No journal entry.'],['Posting Periods','Administration → System Initialization → Posting Periods','Configure dates and period status; restrict closed periods.','No journal entry.'],['Approval Procedures','Administration → Approval Process','Create templates and test approval triggers.','No journal entry until approved document posts.']]
};
const b1FullModule=slug=>{
const steps=b1DetailedWorkflows[slug]||[];
return '<section class="b1-full-module" style="margin:24px 0"><h2>Complete module transaction walkthrough</h2><p>Follow each transaction in a SAP B1 training company. Menu paths may differ by localization, authorizations and version.</p>'+steps.map((s,i)=>'<details style="border:1px solid #cbd5e1;border-radius:12px;background:#fff;padding:14px 16px;margin:10px 0" '+(i===0?'open':'')+'><summary style="cursor:pointer;font-weight:700;color:#174b38">'+(i+1)+'. '+esc(s[0])+'</summary><p><strong>Where to open:</strong> '+esc(s[1])+'</p><h3>Practical steps</h3><p>'+esc(s[2])+'</p><h3>Debit / Credit impact</h3><p>'+esc(s[3])+'</p><h3>Verify in SAP</h3><p>Check document status, linked documents, quantities, tax and journal entry where applicable. Use a test company before changing live data.</p></details>').join('')+'</section>';
};

for(const [slug,title,desc,query] of b1Topics){page('learn/sap-b1/'+slug,'SAP B1 '+title,desc,'<p><a href="/learn/sap-b1/">← All SAP modules</a></p><section style="max-width:900px;margin:auto"><p>'+esc(desc)+'</p><h2>Topics</h2><ul style="display:grid;gap:12px;padding-left:24px">'+b1DeepDive(slug)+b1FullModule(slug)+b1ChapterCards(slug)+(b1ExtraLinks[slug]||[]).map(([label,url])=>'<li><a href="'+url+'">'+esc(label)+'</a></li>').join('')+'</ul></section>');}

for(const [moduleSlug,chapters] of Object.entries(b1Chapters)){
 const module=b1Topics.find(t=>t[0]===moduleSlug);
 for(const [id,name,summary,tables] of chapters){
  const path='learn/sap-b1/'+moduleSlug+'/'+id;
  const body='<p><a href="/learn/sap-b1/'+moduleSlug+'/">← '+esc(module[1])+'</a></p><section class="panel" style="padding:20px"><p><strong>Module:</strong> '+esc(module[1])+'</p><h2>What this transaction does</h2><p>'+esc(summary)+'</p><h2>Illustrated walkthrough</h2>'+b1VisualLesson(moduleSlug,name)+'<h2>Where to find it</h2><p>Open the corresponding SAP Business One module from the main menu. Exact navigation and available fields depend on version, permissions and localization.</p><h2>Database reference</h2><p><code>'+esc(tables)+'</code> — use read-only queries and verify actual table structure in your system.</p><h2>Accounting and control checks</h2><p>Review the journal entry preview or posted journal entry when this transaction creates accounting postings. Non-posting documents generally do not create journal entries. Tax and inventory effects depend on configuration.</p><h2>Practice</h2><p>In a training company, create or inspect one example, note its document number, verify linked documents in Relationship Map and compare the result with standard reports.</p></section>';
  page(path,'SAP B1 '+name+' – '+module[1],summary,body);
 }
}

/* End-to-end purchasing functional lesson, with practical document flow and journal entries. */

// Illustrated training screens: explanatory mockups, not screenshots of the SAP client.
const purchaseScreen=(step,heading,menu,fields,action)=>{
 const escAttr=v=>esc(String(v)).replace(/"/g,'&quot;');
 const rows=fields.map(([label,value],i)=>'<rect x="22" y="'+(96+i*39)+'" width="496" height="34" rx="5" fill="'+(i%2?'#f1f5fb':'#ffffff')+'"/><text x="35" y="'+(118+i*39)+'" font-size="12" fill="#40516b">'+escAttr(label)+'</text><text x="250" y="'+(118+i*39)+'" font-size="13" font-weight="600" fill="#142d4c">'+escAttr(value)+'</text>').join('');
 const h=156+fields.length*39;
 return '<figure style="margin:18px 0;max-width:100%;overflow:hidden"><svg role="img" aria-label="'+escAttr('Illustrated step '+step+': '+heading)+'" viewBox="0 0 540 '+h+'" style="display:block;width:100%;height:auto;border:1px solid #cbd5e1;border-radius:12px;background:#f8fafc" xmlns="http://www.w3.org/2000/svg"><rect width="540" height="47" rx="12" fill="#193b70"/><text x="18" y="29" fill="#fff" font-size="16" font-weight="700">STEP '+step+' · '+escAttr(heading)+'</text><text x="20" y="76" fill="#475569" font-size="12">'+escAttr(menu)+'</text>'+rows+'<rect x="345" y="'+(h-48)+'" width="173" height="34" rx="7" fill="#2563eb"/><text x="431" y="'+(h-27)+'" font-size="12" font-weight="700" text-anchor="middle" fill="#fff">'+escAttr(action)+'</text></svg><figcaption style="font-size:12px;color:#64748b;margin:8px 0">Illustrative training diagram (not an actual SAP Business One screenshot). Fields and layout vary by configuration.</figcaption></figure>';
};
const purchaseScreens={
 pr:purchaseScreen(1,'Purchase Request','Purchasing – A/P / Purchase Request',[['Requester','Production Department'],['Item code','RM001'],['Quantity','100 KG'],['Warehouse','01']], 'Add PR'),
 po:purchaseScreen(2,'Purchase Order','Purchasing – A/P / Purchase Order',[['Vendor','V0001 – ABC Chemicals'],['Base document','Purchase Request'],['Quantity','100 KG'],['Basic amount','INR 50,000']], 'Add PO'),
 grpo:purchaseScreen(3,'Goods Receipt PO','Purchasing – A/P / Goods Receipt PO',[['Base document','Purchase Order'],['Item','RM001'],['Received quantity','100 KG'],['Inventory value','INR 50,000']], 'Add GRPO'),
 ap:purchaseScreen(4,'A/P Invoice','Purchasing – A/P / A/P Invoice',[['Base document','Goods Receipt PO'],['Basic amount','INR 50,000'],['Illustrative GST','INR 9,000'],['Vendor payable','INR 59,000']], 'Add Invoice'),
 payment:purchaseScreen(5,'Outgoing Payment','Banking / Outgoing Payments',[['Vendor','V0001 – ABC Chemicals'],['Document','A/P Invoice'],['Applied amount','INR 59,000'],['Payment method','Bank transfer']], 'Add Payment')
};
const purchaseFlowLesson=`
<section class="panel" style="margin:16px 0;padding:20px">
<p><strong>Module:</strong> Purchasing – A/P · <strong>Level:</strong> Beginner to Advanced · <strong>Example:</strong> India, perpetual inventory</p>
<h2>Purchase process at a glance</h2>
<ol style="line-height:2"><li><a href="#pr">Purchase Request (PR)</a> – internal material requirement</li><li><a href="#po">Purchase Order (PO)</a> – order placed with vendor</li><li><a href="#grpo">Goods Receipt PO (GRPO)</a> – material received into stock</li><li><a href="#ap">A/P Invoice</a> – vendor liability recognized</li><li><a href="#payment">Outgoing Payment</a> – invoice settled</li></ol>
<p><strong>Sample transaction:</strong> 100 KG raw material × ₹500 = ₹50,000; illustrative 18% GST = ₹9,000; total ₹59,000. GST accounts and posting timing depend on localization and company configuration.</p>
</section>
<section id="pr"><h2>1. Purchase Request (PR)</h2>${purchaseScreens.pr}<p><strong>Menu:</strong> Purchasing – A/P → Purchase Request</p><p>Production department requests item RM001, 100 KG, warehouse 01. Enter requester, required date, item and quantity; submit for approval if your company uses approvals.</p><p><strong>Journal entry:</strong> None. PR is an internal request, not a financial posting.</p></section>
<section id="po"><h2>2. Purchase Order (PO)</h2>${purchaseScreens.po}<p><strong>Menu:</strong> Purchasing – A/P → Purchase Order</p><p>Copy PR to PO (or use Copy From in PO). Select vendor V0001, quantity 100 KG and price ₹500. The PO basic value is ₹50,000, plus illustrative GST.</p><p><strong>Journal entry:</strong> None for a standard purchase order. It records a purchasing commitment.</p></section>
<section id="grpo"><h2>3. Goods Receipt PO (GRPO)</h2>${purchaseScreens.grpo}<p><strong>Menu:</strong> Purchasing – A/P → Goods Receipt PO</p><p>Copy from PO, check received quantity, warehouse, batch/serial numbers if applicable, and add the GRPO. In perpetual inventory, the inventory value is posted.</p><table style="width:100%;border-collapse:collapse"><caption>Illustrative GRPO accounting</caption><thead><tr><th>Account</th><th>Debit</th><th>Credit</th></tr></thead><tbody><tr><td>Raw Material Inventory</td><td>₹50,000</td><td>—</td></tr><tr><td>GRIR / Goods Clearing</td><td>—</td><td>₹50,000</td></tr></tbody></table><p><strong>Effect:</strong> Stock quantity +100 KG; inventory value +₹50,000. GST timing can differ by configuration.</p></section>
<section id="ap"><h2>4. A/P Invoice</h2>${purchaseScreens.ap}<p><strong>Menu:</strong> Purchasing – A/P → A/P Invoice</p><p>Copy from GRPO, verify vendor invoice number, tax code, invoice date, quantities and total before adding.</p><table style="width:100%;border-collapse:collapse"><caption>Illustrative A/P Invoice accounting (intrastate purchase, GST at invoice)</caption><thead><tr><th>Account</th><th>Debit</th><th>Credit</th></tr></thead><tbody><tr><td>GRIR / Goods Clearing</td><td>₹50,000</td><td>—</td></tr><tr><td>Input CGST</td><td>₹4,500</td><td>—</td></tr><tr><td>Input SGST</td><td>₹4,500</td><td>—</td></tr><tr><td>Vendor Control</td><td>—</td><td>₹59,000</td></tr></tbody></table><p><strong>Effect:</strong> GRIR clears and vendor payable is created. Actual tax posting and accounts depend on SAP B1 configuration.</p></section>
<section id="payment"><h2>5. Outgoing Payment</h2>${purchaseScreens.payment}<p><strong>Menu:</strong> Banking → Outgoing Payments → Outgoing Payments</p><p>Select vendor, apply ₹59,000 to the A/P invoice and pay through bank.</p><table style="width:100%;border-collapse:collapse"><caption>Illustrative outgoing payment accounting</caption><thead><tr><th>Account</th><th>Debit</th><th>Credit</th></tr></thead><tbody><tr><td>Vendor Control</td><td>₹59,000</td><td>—</td></tr><tr><td>Bank</td><td>—</td><td>₹59,000</td></tr></tbody></table></section>
<section><h2>Partial delivery example</h2><p>PO = 100 KG; first GRPO = 60 KG; remaining open PO quantity = 40 KG. First receipt basic value = ₹30,000. A second GRPO can receive the remaining 40 KG if the PO line remains open. The A/P Invoice can be created against the received quantity.</p><h2>Important variations</h2><p><strong>Service PO:</strong> Normally PO → A/P Invoice, without inventory GRPO. <strong>Non-inventory items:</strong> expense/clearing postings differ from perpetual inventory. <strong>Returns and credit notes:</strong> reverse or adjust relevant postings according to the document flow.</p></section>
<section><h2>SAP B1 tables and document relationships</h2><table style="width:100%"><thead><tr><th>Document</th><th>Header</th><th>Rows</th><th>Object type</th></tr></thead><tbody><tr><td>PR</td><td>OPRQ</td><td>PRQ1</td><td>1470000113</td></tr><tr><td>PO</td><td>OPOR</td><td>POR1</td><td>22</td></tr><tr><td>GRPO</td><td>OPDN</td><td>PDN1</td><td>20</td></tr><tr><td>A/P Invoice</td><td>OPCH</td><td>PCH1</td><td>18</td></tr><tr><td>Outgoing Payment</td><td>OVPM</td><td>VPM2</td><td>46</td></tr><tr><td>Journal Entry</td><td>OJDT</td><td>JDT1</td><td>30</td></tr></tbody></table><p>For document lineage, inspect target rows' <code>BaseType</code>, <code>BaseEntry</code> and <code>BaseLine</code>; payment allocations use different linking fields.</p></section>
<section><h2>Hands-on exercise</h2><ol><li>Create a test PR for 100 KG of RM001.</li><li>Copy it to a PO at ₹500 per KG.</li><li>Receive 60 KG in the first GRPO.</li><li>Copy the GRPO to an A/P Invoice and inspect the journal entry.</li><li>Post a partial outgoing payment, then the remaining payment.</li><li>Check document relationship map, open quantity, inventory and vendor balance.</li></ol><p>Use a training company database; never post practice transactions in production.</p></section>`;
page('learn/sap-b1/purchase-cycle','SAP B1 Purchase Cycle: PR to PO to GRPO to A/P Invoice','Step-by-step SAP Business One purchase process, document flow, accounting journal entries, partial receipts, payments and practice.','<div class="lesson-layout"><article><h2>PR → PO → GRPO → A/P Invoice → Payment</h2>'+purchaseFlowLesson+'</article></div>');
page('learn/sap-b1/sql-practice','SAP B1 SQL Practice Playground','Practice SELECT queries with sample SAP Business One tables.',"<div class=\"lesson-layout\"><aside><h2>Practice tables</h2><div style=\"max-height:480px;overflow:auto;font-size:13px\"><p><strong>OCRD</strong> – Business Partner Master Data</p><p><strong>OITM</strong> – Item Master Data</p><p><strong>ORDR</strong> – Sales Order</p><p><strong>RDR1</strong> – Sales Order Rows</p><p><strong>OQUT</strong> – Sales Quotation</p><p><strong>QUT1</strong> – Sales Quotation Rows</p><p><strong>ODLN</strong> – Delivery</p><p><strong>DLN1</strong> – Delivery Rows</p><p><strong>OINV</strong> – A/R Invoice</p><p><strong>INV1</strong> – A/R Invoice Rows</p><p><strong>ORIN</strong> – A/R Credit Memo</p><p><strong>RIN1</strong> – A/R Credit Memo Rows</p><p><strong>OPRQ</strong> – Purchase Request</p><p><strong>PRQ1</strong> – Purchase Request Rows</p><p><strong>OPOR</strong> – Purchase Order</p><p><strong>POR1</strong> – Purchase Order Rows</p><p><strong>OPDN</strong> – Goods Receipt PO</p><p><strong>PDN1</strong> – Goods Receipt PO Rows</p><p><strong>OPCH</strong> – A/P Invoice</p><p><strong>PCH1</strong> – A/P Invoice Rows</p><p><strong>ORPC</strong> – A/P Credit Memo</p><p><strong>RPC1</strong> – A/P Credit Memo Rows</p><p><strong>OIGN</strong> – Goods Receipt</p><p><strong>IGN1</strong> – Goods Receipt Rows</p><p><strong>OIGE</strong> – Goods Issue</p><p><strong>IGE1</strong> – Goods Issue Rows</p><p><strong>OWTR</strong> – Inventory Transfer</p><p><strong>WTR1</strong> – Inventory Transfer Rows</p><p><strong>ODRF</strong> – Document Drafts</p><p><strong>DRF1</strong> – Document Draft Rows</p><p><strong>OWHS</strong> – Warehouses</p><p><strong>OITW</strong> – Item Warehouse Data</p><p><strong>OITB</strong> – Item Groups</p><p><strong>OACT</strong> – Chart of Accounts</p><p><strong>OJDT</strong> – Journal Entry</p><p><strong>JDT1</strong> – Journal Entry Rows</p><p><strong>ORCT</strong> – Incoming Payments</p><p><strong>RCT2</strong> – Incoming Payment Invoices</p><p><strong>OVPM</strong> – Outgoing Payments</p><p><strong>VPM2</strong> – Outgoing Payment Invoices</p><p><strong>OWOR</strong> – Production Order</p><p><strong>WOR1</strong> – Production Order Rows</p><p><strong>OITT</strong> – Bill of Materials</p><p><strong>ITT1</strong> – Bill of Materials Components</p><p><strong>OSLP</strong> – Sales Employees</p><p><strong>OHEM</strong> – Employee Master Data</p><p><strong>OCTG</strong> – Payment Terms</p><p><strong>ORTT</strong> – Exchange Rates</p><p><strong>OITR</strong> – Internal Reconciliation</p><p><strong>ITR1</strong> – Internal Reconciliation Rows</p><p><strong>NNM1</strong> – Document Numbering Series</p><p><strong>OSCL</strong> – Service Calls</p><p><strong>OADM</strong> – Company Details <small>(reference only)</small></p><p><strong>OUSR</strong> – Users <small>(reference only)</small></p><p><strong>OUBR</strong> – Branches <small>(reference only)</small></p><p><strong>CRD1</strong> – Business Partner Addresses <small>(reference only)</small></p><p><strong>OCPR</strong> – Contact Persons <small>(reference only)</small></p><p><strong>OCRG</strong> – Business Partner Groups <small>(reference only)</small></p><p><strong>OPQT</strong> – Purchase Quotation <small>(reference only)</small></p><p><strong>PQT1</strong> – Purchase Quotation Rows <small>(reference only)</small></p><p><strong>OINM</strong> – Inventory Journal <small>(reference only)</small></p><p><strong>OIVL</strong> – Inventory Valuation Log <small>(reference only)</small></p><p><strong>OBTN</strong> – Batch Numbers <small>(reference only)</small></p><p><strong>OBTQ</strong> – Batch Quantities <small>(reference only)</small></p><p><strong>OSRN</strong> – Serial Numbers <small>(reference only)</small></p><p><strong>OSRQ</strong> – Serial Quantities <small>(reference only)</small></p><p><strong>OITL</strong> – Inventory Transaction Log <small>(reference only)</small></p><p><strong>ITL1</strong> – Inventory Transaction Log Details <small>(reference only)</small></p><p><strong>OSTC</strong> – Tax Codes <small>(reference only)</small></p><p><strong>STC1</strong> – Tax Code Details <small>(reference only)</small></p><p><strong>OSTT</strong> – Tax Types <small>(reference only)</small></p><p><strong>INV4</strong> – A/R Invoice Tax Details <small>(reference only)</small></p><p><strong>PCH4</strong> – A/P Invoice Tax Details <small>(reference only)</small></p><p><strong>OACS</strong> – Asset Classes <small>(reference only)</small></p><p><strong>OADT</strong> – Asset Depreciation Types <small>(reference only)</small></p><p><strong>OUDP</strong> – Departments <small>(reference only)</small></p><p><strong>OHPS</strong> – Employee Positions <small>(reference only)</small></p><p><strong>OINS</strong> – Customer Equipment Cards <small>(reference only)</small></p><p><strong>OCTR</strong> – Service Contracts <small>(reference only)</small></p><p><strong>CUFD</strong> – User Defined Fields <small>(reference only)</small></p><p><strong>UFD1</strong> – User Defined Field Values <small>(reference only)</small></p><p><strong>OUTB</strong> – User Defined Tables <small>(reference only)</small></p><p><strong>OUDO</strong> – User Defined Objects <small>(reference only)</small></p><p><strong>OBPL</strong> – Business Places <small>(reference only)</small></p><p><strong>OCRY</strong> – Countries <small>(reference only)</small></p><p><strong>OCST</strong> – States <small>(reference only)</small></p><p><strong>OUOM</strong> – Units of Measure <small>(reference only)</small></p><p><strong>OUGP</strong> – Unit of Measure Groups <small>(reference only)</small></p><p><strong>UGP1</strong> – Unit of Measure Group Rows <small>(reference only)</small></p><p><strong>OOCR</strong> – Distribution Rules <small>(reference only)</small></p><p><strong>OPRC</strong> – Cost Centers <small>(reference only)</small></p><p><strong>OPRJ</strong> – Projects <small>(reference only)</small></p><p><strong>OALT</strong> – Alerts <small>(reference only)</small></p><p><strong>OCLG</strong> – Activities <small>(reference only)</small></p><p><strong>OATC</strong> – Attachments <small>(reference only)</small></p><p><strong>ATC1</strong> – Attachment Rows <small>(reference only)</small></p></div><a href=\"/learn/sap-b1/query-manager/\">Query Manager tutorial</a><h2>Stored procedure reference (SQL Server)</h2><p>Stored procedures require a real SQL Server backend. The browser practice engine cannot execute them.</p><pre>CREATE PROCEDURE dbo.GetSalesOrders\nAS\nBEGIN\n    SELECT * FROM ORDR;\nEND;</pre><pre>EXEC dbo.GetSalesOrders;</pre><p>SBO_SP_TransactionNotification: validate documents before commit. SBO_SP_PostTransactionNotice: post-transaction notification.</p></aside><article><p>Run real SQL against fictional SAP-style sample data. This browser sandbox uses SQLite, not Microsoft SQL Server. T-SQL functions and SAP parameters may not work.</p><label>Browse sample table (Table Code – Full Name)<select id=\"sql-table\" style=\"width:100%;padding:12px\"><option value=\"\">Choose table</option></select></label><label>SQL Editor <span id=\"sql-selected-name\" style=\"display:block;color:#2456a6;font-size:14px;margin:6px 0\">ORDR – Sales Order</span><textarea id=\"sql-editor\" rows=\"9\">SELECT * FROM ORDR;</textarea></label><div style=\"display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;margin-top:10px\"><button type=\"button\" id=\"sql-copy\">Copy SQL query</button><button type=\"button\" id=\"sql-run\" disabled>Run SQL</button></div><p id=\"sql-status\" role=\"status\">Loading practice database...</p><div id=\"sql-output\" style=\"overflow:auto\"></div><h2>Practice exercises</h2><pre>SELECT * FROM OCRD;\\nSELECT ItemCode, OnHand FROM OITM;\\nSELECT H.DocNum,L.ItemCode,L.Quantity FROM ORDR H JOIN RDR1 L ON H.DocEntry=L.DocEntry;\\nSELECT SUM(DocTotal) FROM ORDR;</pre></article></div><script src=\"https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/sql-wasm.js\"></script><script type=\"module\">const status=document.getElementById('sql-status'),editor=document.getElementById('sql-editor'),out=document.getElementById('sql-output'),run=document.getElementById('sql-run');document.getElementById('sql-copy').onclick=async()=>{try{await navigator.clipboard.writeText(editor.value);status.textContent='SQL query copied.'}catch(e){editor.focus();editor.select();status.textContent='Select and copy the query manually.'}};let db;try{const SQL=await initSqlJs({locateFile:f=>'https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/'+f});db=new SQL.Database();db.run(\"CREATE TABLE OCRD(CardCode TEXT,CardName TEXT,CardType TEXT); INSERT INTO OCRD VALUES ('C001','Alpha Labs','C'),('C002','Beta Pharma','C'),('V001','Global Supplies','S'); CREATE TABLE OITM(ItemCode TEXT,ItemName TEXT,OnHand REAL); INSERT INTO OITM VALUES ('I001','Sample A',100),('I002','Sample B',50); CREATE TABLE ORDR(DocEntry INTEGER,DocNum INTEGER,DocDate TEXT,CardCode TEXT,CardName TEXT,DocTotal REAL,CANCELED TEXT); INSERT INTO ORDR VALUES (1,1001,'2026-11-01','C001','Alpha Labs',1500,'N'),(2,1002,'2026-11-02','C002','Beta Pharma',2500,'N'); CREATE TABLE RDR1(DocEntry INTEGER,LineNum INTEGER,ItemCode TEXT,Quantity REAL,LineTotal REAL); INSERT INTO RDR1 VALUES (1,0,'I001',3,1500),(2,0,'I002',5,2500);\");db.run(\"CREATE TABLE OQUT(DocEntry INTEGER PRIMARY KEY,DocNum INTEGER,DocDate TEXT,CardCode TEXT,CardName TEXT,DocTotal REAL,DocStatus TEXT,CANCELED TEXT,ObjType TEXT); INSERT INTO OQUT VALUES(1,2301,'2026-11-03','C001','Alpha Labs',1500,'O','N','23'); CREATE TABLE QUT1(DocEntry INTEGER,LineNum INTEGER,ItemCode TEXT,Dscription TEXT,Quantity REAL,Price REAL,LineTotal REAL,OpenQty REAL,LineStatus TEXT,WhsCode TEXT,BaseType INTEGER,BaseEntry INTEGER,BaseLine INTEGER); INSERT INTO QUT1 VALUES(1,0,'I001','Sample A',3,500,1500,3,'O','01',-1,-1,-1); CREATE TABLE ODLN(DocEntry INTEGER PRIMARY KEY,DocNum INTEGER,DocDate TEXT,CardCode TEXT,CardName TEXT,DocTotal REAL,DocStatus TEXT,CANCELED TEXT,ObjType TEXT); INSERT INTO ODLN VALUES(1,1501,'2026-11-03','C001','Alpha Labs',1500,'O','N','15'); CREATE TABLE DLN1(DocEntry INTEGER,LineNum INTEGER,ItemCode TEXT,Dscription TEXT,Quantity REAL,Price REAL,LineTotal REAL,OpenQty REAL,LineStatus TEXT,WhsCode TEXT,BaseType INTEGER,BaseEntry INTEGER,BaseLine INTEGER); INSERT INTO DLN1 VALUES(1,0,'I001','Sample A',3,500,1500,0,'C','01',17,1,0); CREATE TABLE OINV(DocEntry INTEGER PRIMARY KEY,DocNum INTEGER,DocDate TEXT,CardCode TEXT,CardName TEXT,DocTotal REAL,DocStatus TEXT,CANCELED TEXT,ObjType TEXT); INSERT INTO OINV VALUES(1,1301,'2026-11-03','C001','Alpha Labs',1500,'O','N','13'); CREATE TABLE INV1(DocEntry INTEGER,LineNum INTEGER,ItemCode TEXT,Dscription TEXT,Quantity REAL,Price REAL,LineTotal REAL,OpenQty REAL,LineStatus TEXT,WhsCode TEXT,BaseType INTEGER,BaseEntry INTEGER,BaseLine INTEGER); INSERT INTO INV1 VALUES(1,0,'I001','Sample A',3,500,1500,0,'C','01',15,1,0); CREATE TABLE ORIN(DocEntry INTEGER PRIMARY KEY,DocNum INTEGER,DocDate TEXT,CardCode TEXT,CardName TEXT,DocTotal REAL,DocStatus TEXT,CANCELED TEXT,ObjType TEXT); INSERT INTO ORIN VALUES(1,1401,'2026-11-03','C001','Alpha Labs',1500,'O','N','14'); CREATE TABLE RIN1(DocEntry INTEGER,LineNum INTEGER,ItemCode TEXT,Dscription TEXT,Quantity REAL,Price REAL,LineTotal REAL,OpenQty REAL,LineStatus TEXT,WhsCode TEXT,BaseType INTEGER,BaseEntry INTEGER,BaseLine INTEGER); INSERT INTO RIN1 VALUES(1,0,'I001','Sample A',3,500,1500,0,'C','01',13,1,0); CREATE TABLE OPRQ(DocEntry INTEGER PRIMARY KEY,DocNum INTEGER,DocDate TEXT,CardCode TEXT,CardName TEXT,DocTotal REAL,DocStatus TEXT,CANCELED TEXT,ObjType TEXT); INSERT INTO OPRQ VALUES(1,9001,'2026-11-03','V001','Global Supplies',1500,'O','N','1470000113'); CREATE TABLE PRQ1(DocEntry INTEGER,LineNum INTEGER,ItemCode TEXT,Dscription TEXT,Quantity REAL,Price REAL,LineTotal REAL,OpenQty REAL,LineStatus TEXT,WhsCode TEXT,BaseType INTEGER,BaseEntry INTEGER,BaseLine INTEGER); INSERT INTO PRQ1 VALUES(1,0,'I001','Sample A',3,500,1500,3,'O','01',-1,-1,-1); CREATE TABLE OPOR(DocEntry INTEGER PRIMARY KEY,DocNum INTEGER,DocDate TEXT,CardCode TEXT,CardName TEXT,DocTotal REAL,DocStatus TEXT,CANCELED TEXT,ObjType TEXT); INSERT INTO OPOR VALUES(1,2201,'2026-11-03','V001','Global Supplies',1500,'O','N','22'); CREATE TABLE POR1(DocEntry INTEGER,LineNum INTEGER,ItemCode TEXT,Dscription TEXT,Quantity REAL,Price REAL,LineTotal REAL,OpenQty REAL,LineStatus TEXT,WhsCode TEXT,BaseType INTEGER,BaseEntry INTEGER,BaseLine INTEGER); INSERT INTO POR1 VALUES(1,0,'I001','Sample A',3,500,1500,3,'O','01',1470000113,1,0); CREATE TABLE OPDN(DocEntry INTEGER PRIMARY KEY,DocNum INTEGER,DocDate TEXT,CardCode TEXT,CardName TEXT,DocTotal REAL,DocStatus TEXT,CANCELED TEXT,ObjType TEXT); INSERT INTO OPDN VALUES(1,2001,'2026-11-03','V001','Global Supplies',1500,'O','N','20'); CREATE TABLE PDN1(DocEntry INTEGER,LineNum INTEGER,ItemCode TEXT,Dscription TEXT,Quantity REAL,Price REAL,LineTotal REAL,OpenQty REAL,LineStatus TEXT,WhsCode TEXT,BaseType INTEGER,BaseEntry INTEGER,BaseLine INTEGER); INSERT INTO PDN1 VALUES(1,0,'I001','Sample A',3,500,1500,0,'C','01',22,1,0); CREATE TABLE OPCH(DocEntry INTEGER PRIMARY KEY,DocNum INTEGER,DocDate TEXT,CardCode TEXT,CardName TEXT,DocTotal REAL,DocStatus TEXT,CANCELED TEXT,ObjType TEXT); INSERT INTO OPCH VALUES(1,1801,'2026-11-03','V001','Global Supplies',1500,'O','N','18'); CREATE TABLE PCH1(DocEntry INTEGER,LineNum INTEGER,ItemCode TEXT,Dscription TEXT,Quantity REAL,Price REAL,LineTotal REAL,OpenQty REAL,LineStatus TEXT,WhsCode TEXT,BaseType INTEGER,BaseEntry INTEGER,BaseLine INTEGER); INSERT INTO PCH1 VALUES(1,0,'I001','Sample A',3,500,1500,0,'C','01',20,1,0); CREATE TABLE ORPC(DocEntry INTEGER PRIMARY KEY,DocNum INTEGER,DocDate TEXT,CardCode TEXT,CardName TEXT,DocTotal REAL,DocStatus TEXT,CANCELED TEXT,ObjType TEXT); INSERT INTO ORPC VALUES(1,1901,'2026-11-03','V001','Global Supplies',1500,'O','N','19'); CREATE TABLE RPC1(DocEntry INTEGER,LineNum INTEGER,ItemCode TEXT,Dscription TEXT,Quantity REAL,Price REAL,LineTotal REAL,OpenQty REAL,LineStatus TEXT,WhsCode TEXT,BaseType INTEGER,BaseEntry INTEGER,BaseLine INTEGER); INSERT INTO RPC1 VALUES(1,0,'I001','Sample A',3,500,1500,0,'C','01',18,1,0); CREATE TABLE OIGN(DocEntry INTEGER PRIMARY KEY,DocNum INTEGER,DocDate TEXT,CardCode TEXT,CardName TEXT,DocTotal REAL,DocStatus TEXT,CANCELED TEXT,ObjType TEXT); INSERT INTO OIGN VALUES(1,5901,'2026-11-03','V001','Global Supplies',1500,'O','N','59'); CREATE TABLE IGN1(DocEntry INTEGER,LineNum INTEGER,ItemCode TEXT,Dscription TEXT,Quantity REAL,Price REAL,LineTotal REAL,OpenQty REAL,LineStatus TEXT,WhsCode TEXT,BaseType INTEGER,BaseEntry INTEGER,BaseLine INTEGER); INSERT INTO IGN1 VALUES(1,0,'I001','Sample A',3,500,1500,0,'C','01',-1,-1,-1); CREATE TABLE OIGE(DocEntry INTEGER PRIMARY KEY,DocNum INTEGER,DocDate TEXT,CardCode TEXT,CardName TEXT,DocTotal REAL,DocStatus TEXT,CANCELED TEXT,ObjType TEXT); INSERT INTO OIGE VALUES(1,6001,'2026-11-03','V001','Global Supplies',1500,'O','N','60'); CREATE TABLE IGE1(DocEntry INTEGER,LineNum INTEGER,ItemCode TEXT,Dscription TEXT,Quantity REAL,Price REAL,LineTotal REAL,OpenQty REAL,LineStatus TEXT,WhsCode TEXT,BaseType INTEGER,BaseEntry INTEGER,BaseLine INTEGER); INSERT INTO IGE1 VALUES(1,0,'I001','Sample A',3,500,1500,0,'C','01',-1,-1,-1); CREATE TABLE OWTR(DocEntry INTEGER PRIMARY KEY,DocNum INTEGER,DocDate TEXT,CardCode TEXT,CardName TEXT,DocTotal REAL,DocStatus TEXT,CANCELED TEXT,ObjType TEXT); INSERT INTO OWTR VALUES(1,6701,'2026-11-03','V001','Global Supplies',1500,'O','N','67'); CREATE TABLE WTR1(DocEntry INTEGER,LineNum INTEGER,ItemCode TEXT,Dscription TEXT,Quantity REAL,Price REAL,LineTotal REAL,OpenQty REAL,LineStatus TEXT,WhsCode TEXT,BaseType INTEGER,BaseEntry INTEGER,BaseLine INTEGER); INSERT INTO WTR1 VALUES(1,0,'I001','Sample A',3,500,1500,0,'C','01',-1,-1,-1); CREATE TABLE ODRF(DocEntry INTEGER PRIMARY KEY,DocNum INTEGER,DocDate TEXT,CardCode TEXT,CardName TEXT,DocTotal REAL,DocStatus TEXT,CANCELED TEXT,ObjType TEXT); INSERT INTO ODRF VALUES(1,11201,'2026-11-03','V001','Global Supplies',1500,'O','N','112'); CREATE TABLE DRF1(DocEntry INTEGER,LineNum INTEGER,ItemCode TEXT,Dscription TEXT,Quantity REAL,Price REAL,LineTotal REAL,OpenQty REAL,LineStatus TEXT,WhsCode TEXT,BaseType INTEGER,BaseEntry INTEGER,BaseLine INTEGER); INSERT INTO DRF1 VALUES(1,0,'I001','Sample A',3,500,1500,0,'C','01',-1,-1,-1); CREATE TABLE OWHS(WhsCode TEXT,WhsName TEXT); INSERT INTO OWHS VALUES('01','Main Warehouse'); CREATE TABLE OITW(ItemCode TEXT,WhsCode TEXT,OnHand REAL,IsCommited REAL,OnOrder REAL); INSERT INTO OITW VALUES('I001','01',100,3,10); CREATE TABLE OITB(ItmsGrpCod INTEGER,ItmsGrpNam TEXT); INSERT INTO OITB VALUES(100,'Sample Items'); CREATE TABLE OACT(AcctCode TEXT,AcctName TEXT); INSERT INTO OACT VALUES('110000','Bank'); CREATE TABLE OJDT(TransId INTEGER,RefDate TEXT,Memo TEXT); INSERT INTO OJDT VALUES(1,'2026-11-03','Sample invoice'); CREATE TABLE JDT1(TransId INTEGER,Line_ID INTEGER,Account TEXT,ShortName TEXT,Debit REAL,Credit REAL); INSERT INTO JDT1 VALUES(1,0,'110000','110000',1500,0),(1,1,'400000','400000',0,1500); CREATE TABLE ORCT(DocEntry INTEGER,DocNum INTEGER,CardCode TEXT,DocTotal REAL,Canceled TEXT); INSERT INTO ORCT VALUES(1,5001,'C001',1500,'N'); CREATE TABLE RCT2(DocNum INTEGER,DocEntry INTEGER,InvType INTEGER,SumApplied REAL); INSERT INTO RCT2 VALUES(1,1,13,1500); CREATE TABLE OVPM(DocEntry INTEGER,DocNum INTEGER,CardCode TEXT,DocTotal REAL,Canceled TEXT); INSERT INTO OVPM VALUES(1,6001,'V001',1500,'N'); CREATE TABLE VPM2(DocNum INTEGER,DocEntry INTEGER,InvType INTEGER,SumApplied REAL); INSERT INTO VPM2 VALUES(1,1,18,1500); CREATE TABLE OWOR(DocEntry INTEGER,DocNum INTEGER,ItemCode TEXT,PlannedQty REAL,CmpltQty REAL,Status TEXT); INSERT INTO OWOR VALUES(1,7001,'I002',10,5,'R'); CREATE TABLE WOR1(DocEntry INTEGER,LineNum INTEGER,ItemCode TEXT,PlannedQty REAL,IssuedQty REAL); INSERT INTO WOR1 VALUES(1,0,'I001',20,10); CREATE TABLE OITT(Code TEXT,Name TEXT,Quantity REAL); INSERT INTO OITT VALUES('I002','Sample B',1); CREATE TABLE ITT1(Father TEXT,Code TEXT,Quantity REAL); INSERT INTO ITT1 VALUES('I002','I001',2); CREATE TABLE OSLP(SlpCode INTEGER,SlpName TEXT); INSERT INTO OSLP VALUES(1,'Demo Salesperson'); CREATE TABLE OHEM(empID INTEGER,firstName TEXT,lastName TEXT); INSERT INTO OHEM VALUES(1,'Demo','Employee'); CREATE TABLE OCTG(GroupNum INTEGER,PymntGroup TEXT); INSERT INTO OCTG VALUES(1,'Net 30'); CREATE TABLE ORTT(RateDate TEXT,Currency TEXT,Rate REAL); INSERT INTO ORTT VALUES('2026-11-03','USD',85); CREATE TABLE OITR(ReconNum INTEGER,ReconDate TEXT,Canceled TEXT); INSERT INTO OITR VALUES(1,'2026-11-03','N'); CREATE TABLE ITR1(ReconNum INTEGER,TransId INTEGER,SrcObjTyp INTEGER,SrcObjAbs INTEGER,ReconSum REAL); INSERT INTO ITR1 VALUES(1,1,13,1,1500); CREATE TABLE NNM1(Series INTEGER,SeriesName TEXT,ObjectCode TEXT); INSERT INTO NNM1 VALUES(1,'Demo','17'); CREATE TABLE OSCL(callID INTEGER,customer TEXT,subject TEXT,status INTEGER); INSERT INTO OSCL VALUES(1,'C001','Sample service call',-3); ALTER TABLE OITM ADD COLUMN AssetItem TEXT DEFAULT 'N'; ALTER TABLE ORDR ADD COLUMN DocStatus TEXT DEFAULT 'O'; ALTER TABLE RDR1 ADD COLUMN WhsCode TEXT DEFAULT '01'; ALTER TABLE RDR1 ADD COLUMN Price REAL DEFAULT 500; INSERT INTO OACT VALUES('400000','Revenue');\");db.run(\"INSERT INTO OCRD VALUES ('C003','Delta Research','C'),('V002','Metro Chemicals','S'); INSERT INTO OITM(ItemCode,ItemName,OnHand) VALUES ('I003','Sample C',250),('I004','Sample D',80); INSERT INTO ORDR(DocEntry,DocNum,DocDate,CardCode,CardName,DocTotal,CANCELED,DocStatus) VALUES (3,1003,'2026-11-04','C003','Delta Research',6000,'N','O'),(4,1004,'2026-11-05','C001','Alpha Labs',4000,'N','O'); INSERT INTO RDR1(DocEntry,LineNum,ItemCode,Quantity,LineTotal,WhsCode,Price) VALUES(3,0,'I003',10,6000,'01',600),(4,0,'I004',8,4000,'01',500); INSERT INTO OITW VALUES('I002','01',50,5,20),('I003','01',250,10,0),('I004','01',80,8,0);\");const joinChecks=[['INNER','SELECT T0.DocNum,T1.ItemCode FROM ORDR T0 INNER JOIN RDR1 T1 ON T0.DocEntry=T1.DocEntry'],['LEFT','SELECT T0.ItemCode,T1.OnHand FROM OITM T0 LEFT JOIN OITW T1 ON T0.ItemCode=T1.ItemCode'],['RIGHT','SELECT T0.CardName,T1.DocNum FROM OCRD T0 RIGHT JOIN ORDR T1 ON T0.CardCode=T1.CardCode'],['FULL','SELECT T0.CardName,T1.DocNum FROM OCRD T0 FULL OUTER JOIN ORDR T1 ON T0.CardCode=T1.CardCode'],['CROSS','SELECT T0.ItemCode,T1.WhsCode FROM OITM T0 CROSS JOIN OWHS T1']];const joinResults=joinChecks.map(([name,query])=>{try{db.exec(query);return name+' OK';}catch(e){return name+' FAILED: '+e.message;}});status.textContent='Practice database ready | TOP v2 | '+joinResults.join(' | ');run.disabled=false;const tableNames={OCRD:'Business Partner Master Data',OITM:'Item Master Data',ORDR:'Sales Order',RDR1:'Sales Order Rows',OQUT:'Sales Quotation',QUT1:'Sales Quotation Rows',ODLN:'Delivery',DLN1:'Delivery Rows',OINV:'A/R Invoice',INV1:'A/R Invoice Rows',ORIN:'A/R Credit Memo',RIN1:'A/R Credit Memo Rows',OPRQ:'Purchase Request',PRQ1:'Purchase Request Rows',OPOR:'Purchase Order',POR1:'Purchase Order Rows',OPDN:'Goods Receipt PO',PDN1:'Goods Receipt PO Rows',OPCH:'A/P Invoice',PCH1:'A/P Invoice Rows',ORPC:'A/P Credit Memo',RPC1:'A/P Credit Memo Rows',OIGN:'Goods Receipt',IGN1:'Goods Receipt Rows',OIGE:'Goods Issue',IGE1:'Goods Issue Rows',OWTR:'Inventory Transfer',WTR1:'Inventory Transfer Rows',ODRF:'Document Drafts',DRF1:'Document Draft Rows',OWHS:'Warehouses',OITW:'Item Warehouse Data',OITB:'Item Groups',OACT:'Chart of Accounts',OJDT:'Journal Entry',JDT1:'Journal Entry Rows',ORCT:'Incoming Payments',RCT2:'Incoming Payment Invoices',OVPM:'Outgoing Payments',VPM2:'Outgoing Payment Invoices',OWOR:'Production Order',WOR1:'Production Order Rows',OITT:'Bill of Materials',ITT1:'Bill of Materials Components',OSLP:'Sales Employees',OHEM:'Employee Master Data',OCTG:'Payment Terms',ORTT:'Exchange Rates',OITR:'Internal Reconciliation',ITR1:'Internal Reconciliation Rows',NNM1:'Document Numbering Series',OSCL:'Service Calls'};const picker=document.getElementById('sql-table');for(const row of db.exec(\"SELECT name FROM sqlite_master WHERE type='table' ORDER BY name\")[0].values){const opt=document.createElement('option');opt.value=row[0];opt.textContent=row[0]+' – '+(tableNames[row[0]]||row[0]);picker.append(opt);}picker.value='ORDR';picker.onchange=()=>{if(picker.value){document.getElementById('sql-selected-name').textContent=picker.value+' – '+(tableNames[picker.value]||picker.value);editor.value='SELECT * FROM '+picker.value+';';run.click();}};}catch(e){status.textContent='Unable to load SQL engine: '+e.message;}run.onclick=()=>{out.replaceChildren();try{const q=editor.value.trim();if(!/^SELECT\\b/i.test(q)||q.replace(/;\\s*$/,'').includes(';'))throw Error('Enter one SELECT statement only.');let executable=q;const top=q.match(/^SELECT[ \\t\\r\\n]+(DISTINCT[ \\t\\r\\n]+)?TOP[ \\t\\r\\n]*(?:[(][ \\t\\r\\n]*([0-9]+)[ \\t\\r\\n]*[)]|([0-9]+))[ \\t\\r\\n]+([^]+)$/i);if(top){let body=top[4].trim();if(body.endsWith(';'))body=body.slice(0,-1);executable='SELECT '+(top[1]||'')+body+' LIMIT '+(top[2]||top[3]);}const result=db.exec(executable);for(const set of result){const table=document.createElement('table');table.style.cssText='width:100%;border-collapse:collapse';for(const row of [set.columns,...set.values.slice(0,200)]){const tr=table.insertRow();for(const value of row){const cell=tr.insertCell();cell.textContent=value===null?'NULL':String(value);cell.style.cssText='padding:10px;border:1px solid #cbd5e1';}}out.append(table);}status.textContent=result.length?result[0].values.length+' rows returned (display limit 200)':'No rows returned';}catch(e){status.textContent=e.message+' | SQL practice v2';}};</script>");
fs.writeFileSync(path.join(root,'robots.txt'),'User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: '+base+'/sitemap.xml\n');
fs.writeFileSync(path.join(root,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['','tools','privacy','about','terms','deals','pdf-tools','learn','learn/sap-s4hana',...sapModules.map(t=>'learn/sap-s4hana/'+t[0].toLowerCase()),...lessons.map(t=>'learn/'+t[0]),'learn/sap-b1/sql-practice',...b1Topics.map(t=>'learn/sap-b1/'+t[0]),...[...data,...pdfTools].map(t=>t[0]),'disclaimer','cookie-policy','editorial-policy'].map(s=>'<url><loc>'+base+'/'+(s?s+'/':'')+'</loc></url>').join('')+'</urlset>');


fs.mkdirSync(path.join(root,'ai'),{recursive:true});
let aiHtml=fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/<title>.*?<\/title>/s,'<title>AI Studio | USETOOLBENCH</title>').replace(/<meta name="description"[^>]*>/,'<meta name="description" content="AI assistants for SAP Business One, SQL, Excel, writing and summaries. Service availability depends on configuration.">').replace(/<main>[\s\S]*?<\/main>/,'<main><h1>AI Studio</h1><p>AI assistants for SAP, SQL, Excel, writing and summaries. This section is paused while the AI service is not active, so it is not listed as a working tool.</p><a href="/">All tools</a></main>');
aiHtml=aiHtml.replace(/<meta\b[^>]*name=["']robots["'][^>]*>/gi,'').replace('</head>','<meta name="robots" content="noindex,follow"></head>');fs.writeFileSync(path.join(root,'ai','index.html'),aiHtml);
// AI Studio is paused (service not active): keep /ai/ reachable but noindex and out of the sitemap until it works.
const practicalGuides=[["open-sales-orders","SAP B1 Open Sales Order SQL Query","Find outstanding sales order lines with remaining quantity.","SELECT H.DocNum, H.DocDate, H.CardCode, L.ItemCode, L.Quantity, L.OpenQty FROM ORDR H JOIN RDR1 L ON H.DocEntry=L.DocEntry WHERE H.CANCELED='N' AND H.DocStatus='O' AND L.LineStatus='O' AND L.OpenQty>0 ORDER BY H.DocDate, H.DocNum;","Use OpenQty rather than original Quantity to identify the remaining commitment. A partially delivered order for 10 units with 4 delivered should show 6 open units. Closed lines are excluded."],["open-purchase-orders","SAP B1 Open Purchase Order SQL Query","Identify outstanding purchase order quantities by vendor.","SELECT H.DocNum,H.DocDate,H.CardCode,L.ItemCode,L.Quantity,L.OpenQty FROM OPOR H JOIN POR1 L ON H.DocEntry=L.DocEntry WHERE H.CANCELED='N' AND H.DocStatus='O' AND L.LineStatus='O' AND L.OpenQty>0 ORDER BY H.DocDate,H.DocNum;","An order for 100 units with 60 received has 40 remaining. This measures open purchasing commitments, not unpaid invoices."],["warehouse-stock","SAP B1 Warehouse Stock SQL Query","Report on-hand, committed, ordered and projected inventory.","SELECT W.ItemCode,I.ItemName,W.WhsCode,W.OnHand,W.IsCommited,W.OnOrder,W.OnHand-W.IsCommited+W.OnOrder AS ProjectedQty FROM OITW W JOIN OITM I ON I.ItemCode=W.ItemCode ORDER BY W.ItemCode,W.WhsCode;","For 100 on hand, 30 committed and 20 ordered, projected quantity is 90. Projected quantity includes expected receipts and is not physical stock."],["ap-invoice-balance","SAP B1 Unpaid AP Invoice SQL Query","List open vendor invoices and remaining document balances in local currency.","SELECT DocNum,CardCode,CardName,DocDate,DocDueDate,DocTotal,PaidToDate,DocTotal-PaidToDate AS RemainingLC FROM OPCH WHERE CANCELED='N' AND DocStatus='O' AND DocTotal-PaidToDate>0 ORDER BY DocDueDate;","An invoice of 1000 with 400 applied has a remaining balance of 600. This is a document-level local-currency view, not a complete vendor reconciliation or aging report."],["ar-invoice-balance","SAP B1 Unpaid AR Invoice SQL Query","List open customer invoices and outstanding local-currency balances.","SELECT DocNum,CardCode,CardName,DocDate,DocDueDate,DocTotal,PaidToDate,DocTotal-PaidToDate AS RemainingLC FROM OINV WHERE CANCELED='N' AND DocStatus='O' AND DocTotal-PaidToDate>0 ORDER BY DocDueDate;","An invoice of 5000 with 2000 applied leaves 3000. Review credit memos, installments and internal reconciliation separately for formal aging."],["journal-entry-detail","SAP B1 Journal Entry SQL Query","Retrieve journal entry debit and credit lines with account names.","SELECT H.TransId,H.RefDate,L.Line_ID,L.Account,A.AcctName,L.Debit,L.Credit FROM OJDT H JOIN JDT1 L ON H.TransId=L.TransId LEFT JOIN OACT A ON A.AcctCode=L.Account ORDER BY H.TransId,L.Line_ID;","A journal entry debiting bank 100 and crediting revenue 100 should return two lines. Debit and Credit are local-currency amounts; use appropriate currency fields for foreign currency reporting."]];
const guideEscape=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const guideLinks=practicalGuides.map(g=>'<li><a href="/learn/sap-b1/sql-'+g[0]+'/">'+g[1]+'</a></li>').join('');
for(const [slug,title,desc,sql,example] of practicalGuides){page('learn/sap-b1/sql-'+slug,title,desc,'<h2>SQL Server query</h2><p>Run this read-only query in a test company database first. It assumes standard SAP Business One tables on Microsoft SQL Server.</p><pre style="white-space:pre-wrap;overflow-wrap:anywhere"><code>'+guideEscape(sql)+'</code></pre><h2>Worked example and limitations</h2><p>'+example+'</p><h2>Related SQL reports</h2><ul>'+guideLinks+'</ul><p><a href="/learn/sap-b1/sql-practice/">Explore the sample SQL practice database</a> (SQLite simulation; not all SQL Server fields are available).</p>','learn');}
const guideIndex=path.join(root,'learn','sap-b1','index.html');fs.writeFileSync(guideIndex,fs.readFileSync(guideIndex,'utf8').replace('</main>','<section><h2>Practical SAP B1 SQL reports</h2><ul>'+guideLinks+'</ul></section></main>'));
const guideMap=path.join(root,'sitemap.xml');fs.writeFileSync(guideMap,fs.readFileSync(guideMap,'utf8').replace('</urlset>',practicalGuides.map(g=>'<url><loc>'+base+'/learn/sap-b1/sql-'+g[0]+'/</loc></url>').join('')+'</urlset>'));
const utilitySpecs=[['case-converter','Text Case Converter','Convert text to uppercase, lowercase or title case.'],['remove-duplicate-lines','Remove Duplicate Lines','Remove repeated lines while preserving their original order.'],['url-encoder-decoder','URL Encoder and Decoder','Encode or decode URL components for web development.'],['base64-encoder-decoder','Base64 Encoder and Decoder','Encode and decode UTF-8 text using Base64.']];
for(const [slug,title,desc] of utilitySpecs){const actions=slug==='case-converter'?['Uppercase','Lowercase','Title case']:slug==='remove-duplicate-lines'?['Remove duplicates']:['Encode','Decode'];const script=function(){const input=document.getElementById('utility-input'),out=document.getElementById('utility-output');document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{try{const s=input.value,a=b.dataset.action,k=document.body.dataset.kind;let v;if(k==='case-converter')v=a==='Uppercase'?s.toUpperCase():a==='Lowercase'?s.toLowerCase():s.toLowerCase().replace(/(^|\s)\S/g,x=>x.toUpperCase());else if(k==='remove-duplicate-lines')v=[...new Set(s.split(/\r?\n/))].join('\n');else if(k==='url-encoder-decoder')v=a==='Encode'?encodeURIComponent(s):decodeURIComponent(s);else v=a==='Encode'?btoa(Array.from(new TextEncoder().encode(s),x=>String.fromCharCode(x)).join('')):new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(s),x=>x.charCodeAt(0)));out.value=v;}catch(e){out.value='Error: '+e.message;}});};page(slug,title,desc,'<section class="panel"><label>Input<textarea id="utility-input" rows="8"></textarea></label>'+actions.map(a=>'<button type="button" data-action="'+a+'">'+a+'</button>').join('')+'<label>Result<textarea id="utility-output" rows="8" readonly></textarea></label></section><h2>How to use</h2><p>Paste your text, choose an action and copy the result. Processing takes place in your browser. Base64 and URL encoding are not encryption.</p><script>('+script.toString()+')()</script>',slug);}
const utilityLinks=utilitySpecs.map(g=>'<li><a href="/'+g[0]+'/">'+g[1]+'</a></li>').join('');
const utilityIndex=path.join(root,'tools','index.html');fs.writeFileSync(utilityIndex,fs.readFileSync(utilityIndex,'utf8').replace('</main>','<section><h2>Text and developer utilities</h2><ul>'+utilityLinks+'</ul></section></main>'));
const utilityMap=path.join(root,'sitemap.xml');fs.writeFileSync(utilityMap,fs.readFileSync(utilityMap,'utf8').replace('</urlset>',utilitySpecs.map(g=>'<url><loc>'+base+'/'+g[0]+'/</loc></url>').join('')+'</urlset>'));
const exchangeDir=path.join(root,'exchange-rates');fs.mkdirSync(exchangeDir,{recursive:true});fs.writeFileSync(path.join(exchangeDir,'index.html'),fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/<title>.*?<\/title>/s,'<title>Worldwide Exchange Rates in INR | USETOOLBENCH</title>').replace(/<main\b[^>]*>[\s\S]*?<\/main>/i,'<main><h1>Worldwide Exchange Rates in INR</h1><p>Explore daily reference exchange rates by country and currency.</p><a href="/">Home</a></main>'));const exchangeMap=path.join(root,'sitemap.xml');fs.writeFileSync(exchangeMap,fs.readFileSync(exchangeMap,'utf8').replace('</urlset>','<url><loc>'+base+'/exchange-rates/</loc></url></urlset>'));
page('api-tester','API Tester – REST Client','Test HTTP APIs with methods, headers, bearer authentication and JSON responses directly in your browser.',"<section style=\"display:grid;gap:12px\"><p>Send HTTP requests directly from your browser to APIs you are authorized to use. Browser CORS rules apply. Credentials are not saved.</p><label>Method <select id=\"api-method\"><option>GET</option><option>POST</option><option>PUT</option><option>PATCH</option><option>DELETE</option><option>HEAD</option><option>OPTIONS</option></select></label><label>Request URL <input id=\"api-url\" type=\"url\" placeholder=\"https://api.example.com/resource\" style=\"width:100%\"></label><label>Headers (JSON object)<textarea id=\"api-headers\" rows=\"4\" style=\"width:100%\" placeholder='{\"Content-Type\":\"application/json\"}'></textarea></label><label>Bearer token (optional)<input id=\"api-token\" type=\"password\" autocomplete=\"off\" style=\"width:100%\"></label><label>Request body<textarea id=\"api-body\" rows=\"7\" style=\"width:100%\"></textarea></label><div><button id=\"api-send\">Send request</button> <button id=\"api-copy\">Copy response</button></div><strong id=\"api-status\" role=\"status\">Ready</strong><h2>Response headers</h2><pre id=\"api-response-headers\" style=\"white-space:pre-wrap\"></pre><h2>Response body</h2><pre id=\"api-response\" style=\"white-space:pre-wrap;overflow-wrap:anywhere\"></pre></section><script>(()=>{const el=id=>document.getElementById(id);el('api-send').onclick=async()=>{const button=el('api-send');button.disabled=true;el('api-response').textContent='';el('api-response-headers').textContent='';el('api-status').textContent='Sending…';const start=performance.now();const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),30000);try{const url=new URL(el('api-url').value);if(!['https:','http:'].includes(url.protocol)||url.username||url.password)throw Error('Enter an HTTP(S) URL without embedded credentials');const method=el('api-method').value;const raw=JSON.parse(el('api-headers').value||'{}');if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Headers must be a JSON object');const headers=new Headers(raw);if(el('api-token').value){if(url.protocol!=='https:')throw Error('Use HTTPS for bearer tokens');headers.set('Authorization','Bearer '+el('api-token').value)}const response=await fetch(url,{method,headers,body:['GET','HEAD'].includes(method)?undefined:el('api-body').value||undefined,credentials:'omit',redirect:'error',signal:controller.signal});el('api-status').textContent=response.status+' '+response.statusText+' · '+Math.round(performance.now()-start)+' ms';el('api-response-headers').textContent=Array.from(response.headers).map(x=>x.join(': ')).join(String.fromCharCode(10));const reader=response.body?.getReader();let out='',bytes=0;const decoder=new TextDecoder();if(reader){while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>1000000){await reader.cancel();out+=' [Response truncated at 1 MB]';break}out+=decoder.decode(value,{stream:true})}out+=decoder.decode()}try{out=JSON.stringify(JSON.parse(out),null,2)}catch{}el('api-response').textContent=out}catch(e){el('api-status').textContent='Request failed: '+e.message+' (check URL, CORS, HTTPS or timeout)'}finally{clearTimeout(timer);button.disabled=false}};el('api-copy').onclick=async()=>{try{await navigator.clipboard.writeText(el('api-response').textContent);el('api-status').textContent+=' · Copied'}catch{el('api-status').textContent+=' · Copy unavailable'}}})();</script>");
fs.writeFileSync(utilityMap,fs.readFileSync(utilityMap,'utf8').replace('</urlset>','<url><loc>'+base+'/api-tester/</loc></url></urlset>'));


/* Accessible, crawlable homepage. Keep /deals/ as its own existing experience. */
const homeGroups=[
 ['Financial calculators','Plan, estimate and compare with clear assumptions.','₹',[['GST Calculator','gst-calculator'],['EMI Calculator','emi-calculator'],['SIP Calculator','sip-calculator'],['FD Calculator','fd-calculator'],['Salary Calculator','salary-calculator'],['Percentage Calculator','percentage-calculator']]],
 ['PDF workspace','Edit, convert and organize documents.','▤',[['PDF Edit Online','edit-pdf'],['Merge PDF','merge-pdf'],['Split PDF','split-pdf'],['Compress PDF','compress-pdf'],['PDF to JPG','pdf-to-jpg'],['JPG to PDF','jpg-to-pdf']]],
 ['SAP Business One','Practical workflows, SQL and accounting examples.','◇',[['SAP B1 Learning','learn/sap-b1'],['SAP B1 SQL Practice','learn/sap-b1/sql-practice'],['SAP S/4HANA','learn/sap-s4hana'],['All Tutorials','learn']]],
 ['Developer & everyday tools','Quick browser utilities for daily work.','{ }',[['JSON Formatter','json-formatter'],['Word Counter','word-counter'],['Image Resizer','image-resizer'],['Image Compressor','image-compressor'],['All Tools','tools']]]
];
const homeEscape=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const homeCards=homeGroups.map(([name,description,symbol,items],idx)=>'<section class="category" id="category-'+idx+'"><div class="category-top"><span class="category-icon" aria-hidden="true">'+homeEscape(symbol)+'</span><div><h2>'+homeEscape(name)+'</h2><p>'+homeEscape(description)+'</p></div></div><div class="tool-grid">'+items.map(([label,slug])=>'<a class="tool-link" href="/'+slug+'/"><span>'+homeEscape(label)+'</span><span aria-hidden="true">↗</span></a>').join('')+'</div></section>').join('');
const homeStyle=`*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;font:16px/1.55 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;background:#f5f7fb;color:#17233c}a{color:inherit;text-decoration:none}a:focus-visible,input:focus-visible{outline:3px solid #57b7e8;outline-offset:3px}.wrap{max-width:1180px;margin:auto;padding:0 24px}.site-header{background:#fff;border-bottom:1px solid #e4e9f1;position:sticky;top:0;z-index:10}.header-inner{display:flex;align-items:center;gap:28px;min-height:74px}.brand{font-size:21px;font-weight:850;letter-spacing:-.7px;color:#142a50;white-space:nowrap}.brand b{color:#1c79c8}.nav{display:flex;gap:24px;flex-wrap:wrap;margin-left:auto}.nav a{font-size:14px;font-weight:650;color:#40516c}.nav a:hover,.footer a:hover{color:#0875c7}.hero{background:linear-gradient(125deg,#0d2445,#133c73 65%,#166ca0);color:#fff;padding:82px 0 74px}.eyebrow{display:inline-block;background:#ffffff1a;border:1px solid #ffffff40;border-radius:100px;padding:7px 14px;font-size:12px;font-weight:750;letter-spacing:1px;text-transform:uppercase}.hero h1{font-size:clamp(36px,5.5vw,66px);line-height:1.1;letter-spacing:-2px;max-width:820px;margin:24px 0}.hero p{font-size:18px;color:#d8e7f7;max-width:650px}.search-box{margin-top:30px;max-width:660px;background:#fff;padding:7px;border-radius:13px;display:flex;align-items:center;gap:12px;box-shadow:0 14px 35px #081e3c45}.search-box span{color:#71839a;padding-left:12px}.search-box input{flex:1;min-width:0;border:0;font:inherit;padding:13px 4px;color:#182c49}.search-box button{border:0;border-radius:9px;background:#137ed0;color:white;font-weight:750;padding:14px 22px;cursor:pointer}.hero-shortcuts{display:flex;gap:10px;flex-wrap:wrap;margin-top:24px}.hero-shortcuts a{border:1px solid #ffffff55;border-radius:100px;padding:8px 14px;font-size:13px}.hero-shortcuts a:hover{background:#ffffff20}.main{padding-top:50px;padding-bottom:70px}.section-heading{display:flex;justify-content:space-between;align-items:end;gap:15px;margin-bottom:24px}.section-heading h2{font-size:30px;letter-spacing:-.8px;margin:0}.section-heading p{color:#63738a;margin:6px 0 0}.category{background:#fff;border:1px solid #e2e9f1;border-radius:20px;padding:28px;margin-bottom:22px;box-shadow:0 6px 20px #172f4b07}.category-top{display:flex;align-items:center;gap:16px;margin-bottom:24px}.category-icon{width:56px;height:56px;flex:none;border-radius:15px;background:#e8f3ff;color:#116bb2;display:grid;place-items:center;font-weight:850;font-size:21px}.category h2{font-size:22px;margin:0}.category p{color:#63738a;margin:3px 0 0}.tool-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.tool-link{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:16px 17px;border:1px solid #e2e9f1;border-radius:12px;font-weight:650;font-size:14px;transition:background .15s,border-color .15s}.tool-link span:last-child{color:#2785c7}.tool-link:hover{background:#f1f8ff;border-color:#9ccff4}.info{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;margin-top:32px}.info article{background:#edf3fa;border-radius:16px;padding:23px}.info h3{margin:0 0 8px}.info p{margin:0;color:#5a6d85;font-size:14px}.footer{border-top:1px solid #e0e7ef;background:#fff;padding:30px 0;color:#61718a;font-size:13px}.footer-inner{display:flex;justify-content:space-between;gap:18px;flex-wrap:wrap}.footer-links{display:flex;gap:20px;flex-wrap:wrap}.hidden{display:none!important}.empty{color:#63738a;padding:24px;background:white;border-radius:14px}@media(max-width:760px){.wrap{padding:0 16px}.header-inner{min-height:65px;gap:12px;flex-wrap:wrap;padding-top:12px;padding-bottom:12px}.brand{font-size:19px}.nav{margin-left:0;width:100%;gap:14px}.nav a{font-size:13px}.hero{padding:52px 0}.hero h1{letter-spacing:-1px}.hero p{font-size:16px}.search-box button{padding:13px}.main{padding-top:34px}.category{padding:20px}.tool-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.info{grid-template-columns:1fr}.section-heading h2{font-size:26px}}@media(max-width:430px){.tool-grid{grid-template-columns:1fr}.hero-shortcuts a{font-size:12px}.category-top{align-items:flex-start}}`;
const homeScript=`<script>const input=document.getElementById('tool-search');const cards=[...document.querySelectorAll('.tool-link')];const sections=[...document.querySelectorAll('.category')];function filterTools(){const q=input.value.trim().toLowerCase();let found=0;cards.forEach(a=>{const show=a.textContent.toLowerCase().includes(q);a.classList.toggle('hidden',!show);if(show)found++});sections.forEach(s=>s.classList.toggle('hidden',![...s.querySelectorAll('.tool-link')].some(a=>!a.classList.contains('hidden'))));document.getElementById('empty-result').classList.toggle('hidden',found!==0)}document.getElementById('tool-form').addEventListener('submit',e=>{e.preventDefault();filterTools();document.getElementById('categories').scrollIntoView({behavior:'smooth'})});input.addEventListener('input',filterTools);</script>`;
const homepage='<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="google-adsense-account" content="ca-pub-1634438933230522"><title>Free Online Tools, Calculators, PDF Editor | USETOOLBENCH</title><meta name="description" content="Free GST, EMI and SIP calculators, PDF editing tools, and developer utilities. Find your tool and get started."><meta name="theme-color" content="#102d52"><style>'+homeStyle+'</style></head><body><header class="site-header"><div class="wrap header-inner"><a class="brand" href="/" aria-label="USETOOLBENCH homepage">USE<b>TOOLBENCH</b></a><nav class="nav" aria-label="Main navigation"><a href="/tools/">All tools</a><a href="/pdf-tools/">PDF tools</a><a href="/learn/">Learn</a></nav></div></header><section class="hero"><div class="wrap"><span class="eyebrow">Free online tools</span><h1>Everything you need to calculate and create.</h1><p>Simple online calculators, document utilities and developer tools—all in one place.</p><form id="tool-form" class="search-box" role="search"><span aria-hidden="true">⌕</span><input id="tool-search" type="search" aria-label="Search tools" placeholder="Search calculators, PDF tools..." autocomplete="off"><button type="submit">Find tools</button></form><div class="hero-shortcuts"><a href="/gst-calculator/">GST calculator</a><a href="/emi-calculator/">EMI calculator</a><a href="/edit-pdf/">PDF Edit Online</a></div></div></section><main class="wrap main" id="categories"><div class="section-heading"><div><h2>Explore tools and resources</h2><p>Choose a category or search to find what you need.</p></div><a href="/tools/">View all tools ↗</a></div>'+homeCards+'<p class="empty hidden" id="empty-result" role="status">No matching tools. Try a different search or browse <a href="/tools/">all tools</a>.</p><section class="info" aria-label="About these resources"><article><h3>Clear calculations</h3><p>Understand the assumptions behind financial estimates before making decisions.</p></article><article><h3>Useful browser tools</h3><p>Open a tool and follow its instructions. Review sensitive documents before uploading.</p></article></section></main><footer class="footer"><div class="wrap footer-inner"><span>© USETOOLBENCH · Free online tools</span><div class="footer-links"><a href="/about/">About</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="/tools/">All tools</a></div></div></footer>'+homeScript+'</body></html>';
fs.writeFileSync(path.join(root,'index.html'),homepage);


/* Illustrated SAP B1 sales cycle, original training diagrams rather than product screenshots. */
const salesDiagram=(number,title,menu,rows,button)=>{
 const safe=x=>esc(String(x)).replace(/"/g,'&quot;');
 const height=140+rows.length*38;
 const fields=rows.map(([k,v],i)=>'<rect x="16" y="'+(83+i*38)+'" width="508" height="32" rx="5" fill="'+(i%2?'#edf2f9':'#fff')+'"/><text x="28" y="'+(104+i*38)+'" fill="#475569" font-size="12">'+safe(k)+'</text><text x="230" y="'+(104+i*38)+'" fill="#142d4c" font-size="13" font-weight="600">'+safe(v)+'</text>').join('');
 return '<figure style="margin:18px 0"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 '+height+'" role="img" aria-label="'+safe(title)+' training illustration" style="width:100%;height:auto;border:1px solid #cbd5e1;border-radius:12px"><rect width="540" height="46" fill="#173967"/><text x="18" y="29" fill="#fff" font-size="16" font-weight="700">STEP '+number+' · '+safe(title)+'</text><text x="18" y="70" fill="#475569" font-size="12">'+safe(menu)+'</text>'+fields+'<rect x="355" y="'+(height-40)+'" width="166" height="30" rx="6" fill="#2563eb"/><text x="438" y="'+(height-20)+'" text-anchor="middle" font-size="12" fill="#fff">'+safe(button)+'</text></svg><figcaption style="font-size:12px;color:#64748b">Original illustrative training image, not an actual SAP Business One screenshot. Screen fields vary by localization and setup.</figcaption></figure>';
};
const salesFlow=[
 ['Quotation','Sales – A/R / Sales Quotation',[['Customer','C0001 – ABC Retail'],['Item','FG001 – Finished Product'],['Quantity','10 NOS'],['Unit price','INR 1,000'],['Basic value','INR 10,000']],'Add Quotation'],
 ['Sales Order','Sales – A/R / Sales Order',[['Customer','C0001 – ABC Retail'],['Copy From','Sales Quotation'],['Quantity','10 NOS'],['Basic value','INR 10,000']],'Add Sales Order'],
 ['Delivery','Sales – A/R / Delivery',[['Copy From','Sales Order'],['Warehouse','01'],['Delivered quantity','10 NOS'],['Inventory cost','INR 6,000']],'Add Delivery'],
 ['A/R Invoice','Sales – A/R / A/R Invoice',[['Copy From','Delivery'],['Taxable value','INR 10,000'],['Illustrative GST 18%','INR 1,800'],['Customer receivable','INR 11,800']],'Add A/R Invoice'],
 ['Incoming Payment','Banking / Incoming Payments',[['Customer','C0001 – ABC Retail'],['Against','A/R Invoice'],['Amount received','INR 11,800'],['Payment method','Bank transfer']],'Add Payment']
];
const salesFlowHtml='<section class="panel" style="padding:20px;margin:18px 0"><p><strong>Example:</strong> 10 units at INR 1,000 each, inventory cost INR 600 per unit, illustrative GST 18%. Perpetual inventory enabled; domestic taxable sale.</p><h2>Document flow</h2><p>Sales Quotation → Sales Order → Delivery → A/R Invoice → Incoming Payment</p>'+
 salesFlow.map((s,i)=>'<section id="sales-step-'+(i+1)+'"><h2>'+(i+1)+'. '+esc(s[0])+'</h2><p>'+[
 'Create a non-posting offer for the customer. A quotation normally creates no journal entry.',
 'Copy the accepted quotation to a Sales Order. The order normally creates no journal entry; stock may be committed.',
 'Copy the order to Delivery to issue goods. With perpetual inventory, post the cost of goods sold.',
 'Copy the Delivery to an A/R Invoice. Recognize customer receivable, sales revenue and output tax.',
 'Apply an Incoming Payment to the open A/R Invoice to settle the customer balance.'
 ][i]+'</p>'+salesDiagram(i+1,...s)+'</section>').join('')+
 '<h2>Debit and credit journal entries</h2><table><thead><tr><th>Document</th><th>Debit</th><th>Credit</th></tr></thead><tbody><tr><td>Quotation</td><td>No journal entry</td><td>No journal entry</td></tr><tr><td>Sales Order</td><td>No journal entry</td><td>No journal entry</td></tr><tr><td>Delivery</td><td>Cost of Goods Sold ₹6,000</td><td>Inventory ₹6,000</td></tr><tr><td>A/R Invoice</td><td>Customer ₹11,800</td><td>Sales Revenue ₹10,000; Output GST ₹1,800</td></tr><tr><td>Incoming Payment</td><td>Bank ₹11,800</td><td>Customer ₹11,800</td></tr></tbody></table><p><strong>Important:</strong> Posting depends on perpetual inventory, item/service type, document path, tax configuration and local rules. A direct A/R Invoice without Delivery may post inventory and COGS at invoice time. For Indian GST, output tax may be split into CGST/SGST or IGST as applicable.</p><h2>Hands-on exercise</h2><p>In a test company, create a quotation for 10 units, copy through Sales Order, Delivery and A/R Invoice, receive full payment, then open the Relationship Map and Journal Entry Preview to reconcile the values.</p><p><a href="/learn/sap-b1/">Back to SAP B1 training</a></p></section>';
page('learn/sap-b1/sales-cycle','SAP B1 Sales Cycle: Quotation to Incoming Payment','Illustrated SAP Business One sales process with five step-by-step training images and debit credit accounting entries.',salesFlowHtml);

page('file-size-reduce','File Size Reduce','Compress images or archive any file format with ZIP compression.',"<p>Reduce JPEG, PNG and WebP images in their original format, or compress any file into a ZIP archive. Already compressed files may not shrink.</p><label>Choose files <input id=\"fs-files\" type=\"file\" multiple></label><label>Compression <select id=\"fs-level\"><option value=\"0.85\">Low</option><option value=\"0.65\" selected>Medium</option><option value=\"0.4\">High</option><option value=\"0.2\">Maximum</option></select></label><label>Mode <select id=\"fs-mode\"><option value=\"auto\">Native image compression / ZIP fallback</option><option value=\"zip\">ZIP archive (all formats)</option></select></label><label>Target KB (images, optional) <input id=\"fs-target\" type=\"number\" min=\"1\" placeholder=\"Optional\"></label><button id=\"fs-run\">Reduce file size</button><div id=\"fs-results\" aria-live=\"polite\"></div><script type=\"module\" src=\"/file-size-reduce.mjs\"></script>",'tool');
fs.writeFileSync(path.join(root,'file-size-reduce.mjs'),"const $=id=>document.getElementById(id);const files=$('fs-files'),out=$('fs-results'),run=$('fs-run');let urls=[];const fmt=n=>n.toLocaleString()+' bytes';async function image(f,q,target){const bmp=await createImageBitmap(f);try{const c=document.createElement('canvas');let scale=1,b;for(let i=0;i<12;i++){c.width=Math.max(1,Math.round(bmp.width*scale));c.height=Math.max(1,Math.round(bmp.height*scale));c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);b=await new Promise(resolve=>c.toBlob(resolve,f.type,q));if(!b||b.type!==f.type)throw Error('Native format not supported by browser');if((!target&&b.size<f.size)||(target&&b.size<=target))break;scale*=0.8;q=Math.max(.15,q*.9)}return b.size<f.size?b:f}finally{bmp.close()}}async function zip(f,q){const {zipSync}=await import('https://cdn.jsdelivr.net/npm/fflate@0.8.2/esm/browser.js');return new Blob([zipSync({[f.name]:new Uint8Array(await f.arrayBuffer())},{level:q<.5?9:6})],{type:'application/zip'})}run.onclick=async()=>{if(!files.files.length){out.textContent='Choose files first.';return}run.disabled=true;urls.forEach(URL.revokeObjectURL);urls=[];out.replaceChildren();try{for(const f of files.files){const row=document.createElement('p');out.append(row);row.textContent=f.name+' — processing…';try{if(f.size>100*1024*1024)throw Error('100 MB per file limit');const q=Number($('fs-level').value),target=Number($('fs-target').value)*1024;let b,name=f.name,native=$('fs-mode').value==='auto'&&['image/jpeg','image/png','image/webp'].includes(f.type);if(native){b=await image(f,q,target)}else{b=await zip(f,q);name=f.name+'.zip'}if(b.size>=f.size){row.textContent=f.name+' — no size reduction available. Original retained.';b=f;name=f.name}else row.textContent=f.name+' — '+fmt(f.size)+' → '+fmt(b.size)+' ('+((1-b.size/f.size)*100).toFixed(1)+'% smaller). '+(native&&target&&b.size>target?'Target not reached. ':'');const a=document.createElement('a');a.href=URL.createObjectURL(b);urls.push(a.href);a.download=name;a.textContent=' Download '+name;row.append(a)}catch(e){row.textContent=f.name+' — '+e.message}}}finally{run.disabled=false}};");
page('pdf-to-word','PDF to Word','Convert selectable PDF text into editable DOCX.',"<p>Extract selectable PDF text into an editable Word document. Layout and scanned text are not preserved.</p><input id=\"convert-file\" type=\"file\" accept=\".pdf\"><button id=\"convert-run\">Convert and download</button><p id=\"convert-status\" aria-live=\"polite\"></p><script type=\"module\" src=\"/pdf-to-word.mjs\"></script>",'tool');
page('jpg-to-png','JPG to PNG','Convert JPEG images to PNG.',"<p>Convert a JPEG image into PNG without resizing.</p><input id=\"convert-file\" type=\"file\" accept=\"image/jpeg\"><button id=\"convert-run\">Convert and download</button><p id=\"convert-status\" aria-live=\"polite\"></p><script type=\"module\" src=\"/jpg-to-png.mjs\"></script>",'tool');
fs.writeFileSync(path.join(root,'pdf-to-word.mjs'),"const f=document.getElementById('convert-file'),b=document.getElementById('convert-run'),s=document.getElementById('convert-status');function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.textContent='Download '+name;s.replaceChildren(a);a.click()}b.onclick=async()=>{if(!f.files[0]){s.textContent='Choose a file first';return}b.disabled=true;s.textContent='Converting…';try{const file=f.files[0];const p=await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs');p.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';const d=await p.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;const {Document,Paragraph,Packer}=await import('https://cdn.jsdelivr.net/npm/docx@9.5.1/+esm');const children=[];for(let i=1;i<=d.numPages;i++){const t=await (await d.getPage(i)).getTextContent();children.push(new Paragraph({text:t.items.map(x=>x.str||'').join(' '),pageBreakBefore:i>1}))}if(!children.length)throw Error('No pages');const blob=await Packer.toBlob(new Document({sections:[{children}]}));download(blob,file.name.replace(/\\.[^.]+$/,'')+'.docx');}catch(e){s.textContent=e.message}finally{b.disabled=false}};");
fs.writeFileSync(path.join(root,'jpg-to-png.mjs'),"const f=document.getElementById('convert-file'),b=document.getElementById('convert-run'),s=document.getElementById('convert-status');function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.textContent='Download '+name;s.replaceChildren(a);a.click()}b.onclick=async()=>{if(!f.files[0]){s.textContent='Choose a file first';return}b.disabled=true;s.textContent='Converting…';try{const file=f.files[0];const im=await createImageBitmap(file),c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);im.close();const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob)throw Error('Conversion failed');download(blob,file.name.replace(/\\.[^.]+$/,'')+'.png');}catch(e){s.textContent=e.message}finally{b.disabled=false}};");
fs.rmSync(path.join(root,'deals'),{recursive:true,force:true});

const photoPresets=[['resize-image-to-20kb','Resize Image to 20KB',20,0,0,0],['resize-image-to-50kb','Resize Image to 50KB',50,0,0,0],['resize-image-to-100kb','Resize Image to 100KB',100,0,0,0],['passport-size-photo-maker','Passport Size Photo Maker',100,413,531,0],['signature-resizer','Signature Resizer',20,300,100,0],['ssc-signature-resizer','SSC Signature Resize 10-20KB',20,709,236,10],['ibps-photo-signature-resizer','IBPS Photo and Signature Resizer',50,200,230,20]];
const examPresetButtons='<div aria-label="Exam presets"><strong>Exam presets:</strong> '+[['IBPS Photo 200x230, 20-50KB',200,230,20,50],['IBPS Signature 140x60, 10-20KB',140,60,10,20],['SSC Signature 709x236, 10-20KB',709,236,10,20],['IBPS Thumb 240x240, 20-50KB',240,240,20,50],['IBPS Declaration 800x400, 50-100KB',800,400,50,100]].map(([label,w,h,min,max])=>'<button type="button" class="exam-preset" data-w="'+w+'" data-h="'+h+'" data-min="'+min+'" data-max="'+max+'">'+label+'</button>').join(' ')+'<p>Preset dabane se width, height aur min-max KB set ho jayenge. Apne exam ka official notice hamesha check karo.</p></div>';
for(const [slug,title,kb,w,h,minKb] of photoPresets){page(slug,title,photoGuides[slug].intro,examPresetButtons+'<label>Choose image<input id="photo-input" type="file" accept="image/*"></label><label>Minimum KB (0 = no minimum)<input id="photo-min-kb" type="number" min="0" max="10000" value="'+minKb+'"></label><label>Maximum KB<input id="photo-kb" type="number" min="1" max="10000" value="'+kb+'"></label><label>Width in pixels (0 = automatic)<input id="photo-w" type="number" min="0" max="6000" value="'+w+'"></label><label>Height in pixels (0 = automatic)<input id="photo-h" type="number" min="0" max="6000" value="'+h+'"></label><button id="photo-go">Resize and compress</button><p id="photo-result" role="status"></p><a id="photo-download" hidden>Download JPG</a><img id="photo-preview" alt="Resized photo preview" hidden style="max-width:100%;max-height:300px">'+renderPhotoGuide(slug)+'<script type="module" src="/photo-size-tools.mjs"></script>','tool');}
fs.writeFileSync(path.join(root,'photo-size-tools.mjs'),`const el=id=>document.getElementById(id);let url;
document.querySelectorAll('.exam-preset').forEach(b=>b.onclick=()=>{el('photo-w').value=b.dataset.w;el('photo-h').value=b.dataset.h;el('photo-min-kb').value=b.dataset.min;el('photo-kb').value=b.dataset.max;el('photo-result').textContent='Preset set: '+b.textContent+'. Ab image choose karke Resize dabao.'});
function padJpegToMin(blob,minBytes){return blob.arrayBuffer().then(buf=>{const bytes=new Uint8Array(buf);if(bytes.length>=minBytes||bytes[0]!==0xFF||bytes[1]!==0xD8)return blob;let need=minBytes-bytes.length;const parts=[bytes.slice(0,2)];while(need>0){const seg=Math.min(need,65533);const comment=new Uint8Array(seg+4);comment[0]=0xFF;comment[1]=0xFE;const len=seg+2;comment[2]=(len>>8)&255;comment[3]=len&255;comment.fill(0x20,4);parts.push(comment);need-=seg+4}parts.push(bytes.slice(2));return new Blob(parts,{type:'image/jpeg'})})}
el('photo-go').onclick=async()=>{const f=el('photo-input').files[0],out=el('photo-result'),link=el('photo-download'),preview=el('photo-preview');link.hidden=true;preview.hidden=true;if(!f){out.textContent='Choose an image first';return}const maxBytes=Number(el('photo-kb').value)*1024,minBytes=Math.max(0,Number(el('photo-min-kb').value)||0)*1024,w=Number(el('photo-w').value),h=Number(el('photo-h').value);if(!Number.isFinite(maxBytes)||maxBytes<1024||maxBytes>10240000||minBytes>maxBytes||![w,h].every(n=>Number.isInteger(n)&&n>=0&&n<=6000)){out.textContent='Enter valid min-max KB (minimum maximum se zyada nahi) and dimensions';return}try{out.textContent='Processing…';const img=await createImageBitmap(f);const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');let width=w||Math.round(h?img.width*h/img.height:img.width),height=h||Math.round(w?img.height*w/img.width:img.height);let blob=null,padded=false;for(let j=0;j<16&&!blob;j++){canvas.width=Math.max(1,width);canvas.height=Math.max(1,height);ctx.fillStyle='white';ctx.fillRect(0,0,width,height);const scale=Math.max(width/img.width,height/img.height);ctx.drawImage(img,(width-img.width*scale)/2,(height-img.height*scale)/2,img.width*scale,img.height*scale);let smallest=null;for(let q=.98;q>=.05;q-=.03){const cand=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',q));if(!cand)continue;if(cand.size<=maxBytes&&cand.size>=minBytes){blob=cand;break}if(cand.size<=maxBytes&&(!smallest||cand.size>smallest.size))smallest=cand}if(!blob&&smallest){blob=await padJpegToMin(smallest,minBytes);padded=blob.size>smallest.size}if(!blob&&(w||h))break;width=Math.max(1,Math.floor(width*.8));height=Math.max(1,Math.floor(height*.8))}img.close();if(!blob||blob.size>maxBytes){out.textContent='Cannot reach target with these dimensions. Increase Maximum KB or reduce dimensions.';return}if(blob.size<minBytes){out.textContent='Result minimum KB se kam hai ('+(blob.size/1024).toFixed(2)+' KB). Badi/clear image try karo.';return}if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);link.href=url;link.download=f.name.replace(/\\.[^.]+$/,'')+'.jpg';link.hidden=false;preview.src=url;preview.hidden=false;out.textContent=(blob.size/1024).toFixed(2)+' KB · '+canvas.width+' × '+canvas.height+' pixels'+(minBytes?' · range '+(minBytes/1024)+'-'+(maxBytes/1024)+'KB ke andar ✓':'')+(padded?' (minimum pura karne ke liye JPEG comment metadata joda gaya, image same hai)':'')}catch(e){out.textContent='Unable to process this image. Try a JPG or PNG.'}};`);


page('file-size-guide','Reduce PDF and Image File Size Online','Learn how to reduce PDF and JPG file sizes to 20KB, 50KB, 100KB, 200KB or 500KB for online applications.','<h2>Choose the right file size tool</h2><p>Check the upload limit and required format before resizing a document. A smaller file is useful only if the result remains readable.</p><ul><li><a href="/resize-image-to-20kb/">Resize JPG image to 20KB</a> for small signature uploads.</li><li><a href="/resize-image-to-50kb/">Resize photo to 50KB</a> for application forms.</li><li><a href="/resize-image-to-100kb/">Reduce image to 100KB</a> for larger photo uploads.</li><li><a href="/compress-pdf/">Compress PDF</a> for PDF limits such as 100KB, 200KB, 300KB and 500KB. Check the actual result; a specific limit is not guaranteed.</li><li><a href="/passport-size-photo-maker/">Passport size photo maker</a> with custom dimensions.</li><li><a href="/signature-resizer/">Signature resizer</a> with custom dimensions.</li></ul><h2>How to reduce a PDF file size</h2><p>Choose a compression setting, download the result and inspect every page. Raster compression may remove selectable text. Keep your original document. If the result is too large, try a lower resolution or split the document if the receiving portal permits multiple files.</p><h2>How to reduce JPG size without cropping</h2><p>Leave the width and height at zero to preserve the aspect ratio in the image size tools. Set the file size limit and inspect the resulting preview before downloading.</p><h2>Online application requirements</h2><p>Photo dimensions and file limits vary by exam, agency and year. Always follow the current official application instructions rather than assuming a universal size.</p>','tool');

/* SEO post-build: canonical sitemap inventory, crawlable homepage and page metadata. */
// Rebuild sitemap from pages actually emitted by the build. This avoids stale
// URLs, missing newly added tools and accidentally publishing the admin page.
const discoverPages=(dir,relative='')=>{
 const pages=[];
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  if(entry.isDirectory()){
   if(entry.name==='admin')continue;
   pages.push(...discoverPages(path.join(dir,entry.name),relative+entry.name+'/'));
  }else if(entry.name==='index.html')pages.push(base+'/'+relative);
 }
 return pages;
};
const discoveredUrls=[...new Set(discoverPages(root))].sort((a,b)=>a===base+'/'?-1:b===base+'/'?1:a.localeCompare(b));
fs.writeFileSync(path.join(root,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\\n'+discoveredUrls.map(u=>'  <url><loc>'+u+'</loc><lastmod>'+new Date().toISOString().slice(0,10)+'</lastmod></url>').join('\\n')+'\\n</urlset>\\n');
const seoUrls=[...fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
const seoUnique=[...new Set(seoUrls)];
const seoPages=seoUnique.map(url=>{
 const route=new URL(url).pathname;
 const file=path.join(root,route.replace(/^\//,''),'index.html');
 if(!fs.existsSync(file)) throw new Error('Sitemap target missing: '+url);
 const html=fs.readFileSync(file,'utf8');
 const title=(html.match(/<title>(.*?)<\/title>/s)||[])[1]||route;
 return {url,route,file,title,html};
});
const escSEO=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
for(const p of seoPages){
 let html=p.html;
 const canonical='<link rel="canonical" href="'+p.url+'">';
 html=html.replace(/<link\s+rel="canonical"[^>]*>/gi,'');
 const type=p.route==='/'?'WebSite':p.route.startsWith('/learn/')?'LearningResource':'WebPage';
 if(type==='LearningResource') html=html.replace(/<script type="application\/ld\+json">[^<]*<\/script>/g,'');
 const schema={'@context':'https://schema.org','@type':type,name:p.title.replace(/ \| USETOOLBENCH$/,''),url:p.url,inLanguage:'en-IN'};
 const orgSchema={'@context':'https://schema.org','@type':'Organization','name':'USETOOLBENCH','url':base+'/'};
 const meta=canonical+(['\/ai\/','\/market-pro\/'].includes(p.route)?'<meta name="robots" content="noindex,follow">':'<meta name="robots" content="index,follow,max-image-preview:large">')+(!html.includes('property="og:url"')?'<meta property="og:url" content="'+p.url+'">':'')+(!html.includes('property="og:type"')?'<meta property="og:type" content="website">':'')+'<script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script>'+ (p.route==='/'?'<script type="application/ld+json">'+JSON.stringify(orgSchema).replace(/</g,'\\u003c')+'</script>':'');
 html=html.replace('</head>',meta+'</head>');
 if(p.route==='/'){
 const directory='<section><h2>Explore all calculators, PDF tools and tutorials</h2><ul>'+seoPages.filter(x=>!['/','/ai/','/market-pro/','/about/','/privacy/','/terms/','/contact/','/disclaimer/','/cookie-policy/','/editorial-policy/','/help/','/deals/','/site-map/'].includes(x.route)&&!x.route.startsWith('/blog')).map(x=>'<li><a href="'+x.route+'">'+escSEO(x.title.replace(/ \| USETOOLBENCH$/,''))+'</a></li>').join('')+'</ul></section>';
 html=html.replace('</main>',directory+'</main>');
 }
 fs.writeFileSync(p.file,html);
}
fs.writeFileSync(path.join(root,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+seoUnique.filter(url=>!['/ai/','/market-pro/'].includes(new URL(url).pathname)).map(url=>'<url><loc>'+url+'</loc></url>').join('')+'</urlset>');
console.log('SEO validated '+seoUnique.length+' sitemap targets.');

/* Global language navigation: translation is requested only after visitor selection. */
const languageWidget = function(){
 const codes="af sq am ar hy as ay az bm eu be bn bho bs bg ca ceb zh-CN zh-TW co hr cs da dv doi nl en eo et ee fi fr fy gl ka de el gn gu ht ha haw he hi hmn hu is ig ilo id ga it ja jv kn kk km rw gom ko kri ku ckb ky lo la lv ln lt lg lb mk mai mg ms ml mt mi mr mni-Mtei lus mn my ne no ny or om ps fa pl pt pa qu ro ru sm sa gd nso sr st sn sd si sk sl so es su sw sv tl tg ta tt te th ti ts tr tk ak uk ur ug uz vi cy xh yi yo zu".split(" ");
 const host=document.getElementById("global-language-picker");if(!host)return;
 const select=host.querySelector("select"),names=new Intl.DisplayNames(["en"],{type:"language"});
 for(const code of codes.sort((a,b)=>(names.of(a)||a).localeCompare(names.of(b)||b))){const option=document.createElement("option");option.value=code;option.textContent=(names.of(code)||code)+" ("+code+")";select.append(option);}
 select.value="en";
 host.querySelector("button").addEventListener("click",()=>{if(select.value==="en")return;const url=new URL("https://translate.google.com/translate");url.searchParams.set("sl","en");url.searchParams.set("tl",select.value);url.searchParams.set("u","https://usetoolbench.in"+location.pathname);window.open(url.href,"_blank","noopener,noreferrer");});
};
const languageMarkup='<aside id="global-language-picker" style="background:#fff;color:#12284c;padding:5px 12px;display:flex;gap:6px;align-items:center;justify-content:flex-end;flex-wrap:wrap;font:11px system-ui;border-bottom:1px solid #e2e8f0"><label for="global-language">🌐 Language</label><select id="global-language" style="max-width:130px;padding:3px;color:#12284c;background:white;font:inherit;border:1px solid #dce4ef;border-radius:4px"></select><button type="button" style="padding:4px 7px;background:#12284c;color:white;border:0;border-radius:4px;cursor:pointer;font:inherit">Go</button><small style="display:none">External machine translation · English original</small></aside><script>('+languageWidget.toString()+')()</script>';
for(const p of seoPages){const html=fs.readFileSync(p.file,'utf8');fs.writeFileSync(p.file,html.replace(/<body\b[^>]*>/i,m=>m+languageMarkup));}

/* Shared public navigation highlights, including dynamically rendered headers. */
const navHighlight='<style id="global-nav-highlights">header nav a:not(.ut-logo):not(.logo),header .nav a:not(.logo):not(.ut-logo),header a[href="/exchange-rates/"],header a[href="/deals/"]{display:inline-flex;align-items:center;padding:9px 13px;border-radius:8px;background:#e8efff;color:#163b80!important;font-weight:700;text-decoration:none;transition:background .15s,color .15s}header a[href="/ai/"]{background:#eee7ff!important;color:#6333a6!important}header a[href="/learn/"]{background:#e1f4ed!important;color:#126b50!important}header a[href="/pdf-tools/"]{background:#ffe8e8!important;color:#a52e35!important}header a[href="/tools/"]{background:#e4efff!important;color:#164e9b!important}header a[href="/about/"]{background:#eef0f4!important;color:#334155!important}header a[href="/deals/"]{background:#fff0d5!important;color:#925400!important}header a[href="/exchange-rates/"]{background:#d9f5ef!important;color:#087363!important}header nav a:hover,header .nav a:hover,header a[aria-current="page"]{outline:2px solid currentColor;outline-offset:2px}header a:focus-visible{outline:3px solid #2456a6;outline-offset:3px}</style>';
for(const p of seoPages){const html=fs.readFileSync(p.file,'utf8');fs.writeFileSync(p.file,html.replace('</head>',navHighlight+'</head>'));}

/* Complete searchable public directory derived from validated sitemap. */
const directoryFile=path.join(root,'tools','index.html');
const directoryItems=seoPages.filter(p=>!['/','/tools/','/privacy/','/about/','/terms/','/contact/','/disclaimer/','/cookie-policy/','/editorial-policy/','/help/','/ai/','/market-pro/','/deals/','/site-map/','/blog/'].includes(p.route)&&!p.route.startsWith('/blog/'));
const directoryCards=directoryItems.map(p=>'<a class="all-tool-card" href="'+escSEO(p.route)+'">'+escSEO(p.title.replace(/ \| USETOOLBENCH$/,''))+'</a>').join('');
const directoryScript=function(){const input=document.getElementById('all-tools-search'),cards=[...document.querySelectorAll('.all-tool-card')],count=document.getElementById('all-tools-count');function filter(){const q=input.value.trim().toLowerCase();let n=0;for(const card of cards){card.hidden=!card.textContent.toLowerCase().includes(q);if(!card.hidden)n++;}count.textContent=n+' pages available';}input.addEventListener('input',filter);filter();};
let directoryHtml=fs.readFileSync(directoryFile,'utf8');
directoryHtml=directoryHtml.replace(/<main\b[^>]*>[\s\S]*?<\/main>/i,'<main><h1>All Online Tools and Learning Resources</h1><p>Browse every public tool, calculator, PDF utility and tutorial in one place.</p><label for="all-tools-search">Search all tools</label><input id="all-tools-search" type="search" placeholder="Search GST, PDF, SQL, exchange rates..." style="width:100%;padding:14px;margin:12px 0"><p id="all-tools-count">'+directoryItems.length+' pages available</p><div class="all-tool-grid">'+directoryCards+'</div></main><script>('+directoryScript.toString()+')()</script>');
directoryHtml=directoryHtml.replace('</head>','<style>.all-tool-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}.all-tool-card{display:block;padding:18px;border:1px solid #dce5f2;border-radius:10px;background:#fff;color:#163b80;font-weight:650;text-decoration:none}.all-tool-card[hidden]{display:none!important}.all-tool-card:hover{background:#e8efff}</style></head>');
fs.writeFileSync(directoryFile,directoryHtml);
console.log('Complete tools directory: '+directoryItems.length+' public destinations.');

fs.writeFileSync(path.join(root,'public-directory.json'),JSON.stringify(directoryItems.filter(p=>p.route.replace(/\/$/,"")!=="/deals").map(p=>({title:p.title.replace(/ \| USETOOLBENCH$/,''),route:p.route}))));

/* Normalize public footers and remove obsolete duplicate utility blocks. */
for(const p of seoPages){let html=fs.readFileSync(p.file,'utf8');html=html.replace(/<footer>USETOOLBENCH · Estimates are informational, not financial advice\.<\/footer>/g,'<footer><strong>USETOOLBENCH</strong> · Free online tools and learning resources. <a href="/about/">About</a> · <a href="/privacy/">Privacy</a> · <a href="/terms/">Terms</a></footer>');if(p.route==='/tools/')html=html.replace(/<section><h2>Text and developer utilities<\/h2><ul>[\s\S]*?<\/ul><\/section>/g,'');fs.writeFileSync(p.file,html);}

/* Professional homepage fallback: usable even before React loads or when JS is blocked. */
const landingFile=path.join(root,'index.html');
let landingHtml=fs.readFileSync(landingFile,'utf8');
const priorityRoutes=["/ssc-signature-resizer/","/ibps-photo-signature-resizer/","/edit-pdf/","/pdf-to-word/","/jpg-to-png/","/compress-pdf/","/resize-image-to-20kb/","/resize-image-to-50kb/","/passport-size-photo-maker/","/signature-resizer/","/file-size-guide/"];const visibleLandingTools=[...new Map(directoryItems.map(p=>[p.route.replace(/\/$/,''),p])).values()].sort((a,b)=>(priorityRoutes.includes(a.route)?priorityRoutes.indexOf(a.route):99)-(priorityRoutes.includes(b.route)?priorityRoutes.indexOf(b.route):99)) .filter(p=>!/^\/?learn(?:\/|$)/.test(p.route)&&p.route.replace(/\/$/,"")!=="/deals");const landingCards=visibleLandingTools.map(p=>'<a class="lp-card" href="'+p.route+'">'+escSEO(p.title.replace(/ \| USETOOLBENCH$/,''))+'<span>Open →</span></a>').join('');
const landingMarkup='<main class="lp"><header class="lp-nav"><a class="lp-brand" href="/">USETOOLBENCH</a><nav><a href="/blog/">Guides</a><a href="/learn/">Learn</a><a href="/pdf-tools/">PDF Tools</a><a href="/tools/">All Tools</a><a href="/exchange-rates/">Exchange Rates</a></nav></header><section class="lp-hero"><div class="future-core" aria-hidden="true"></div><small>FREE ONLINE TOOLS FOR INDIA</small><h1>One workspace.<br><span>Practical tools for real tasks.</span></h1><p>Prepare application photos and PDFs, check GST and EMI figures, convert documents and learn SAP Business One — with clear steps, worked examples and honest limitations on every tool page.</p><a class="lp-cta" href="/tools/">Explore all tools →</a><a class="lp-cta lp-secondary" href="/exchange-rates/">Exchange rates</a></section><section class="lp-body"><h2>Who USETOOLBENCH helps</h2><p style="line-height:1.7"><strong>Students and job applicants</strong> use the photo, signature and PDF tools to meet the file-size and format limits that Indian application portals set. Portal rules differ by exam and year, so read the official notification first, then use a tool to hit the exact limit it states. Start with the <a href="/blog/photo-signature-size-govt-forms/">photo and signature size guide</a>, the <a href="/ssc-signature-resizer/">SSC signature resizer</a> or the <a href="/ibps-photo-signature-resizer/">IBPS photo and signature resizer</a>.</p><p style="line-height:1.7"><strong>Office and document users</strong> merge, split, compress and convert PDFs for email and upload limits, then verify page count, orientation and selectable text before sharing. See the <a href="/blog/compress-pdf-for-application-portals/">PDF compression guide</a> and the <a href="/blog/how-to-edit-pdf-online/">PDF editing checklist</a>.</p><p style="line-height:1.7"><strong>Small businesses and households</strong> estimate GST, EMI, SIP and FD figures before talking to a bank or accountant. Calculators state their assumptions — EMI, for example, assumes a fixed rate and equal monthly payments, excluding lender fees — and the <a href="/blog/verify-gst-emi-calculations/">GST and EMI verification guide</a> shows one-minute hand-checks.</p><h2>How privacy works here</h2><p style="line-height:1.7">Many image, text and PDF utilities process your file directly in your browser, so the file is not uploaded to our server. Tools that need live data, such as exchange rates, do contact a data service. The <a href="/privacy/">privacy policy</a>, <a href="/editorial-policy/">editorial policy</a> and <a href="/about/">about page</a> explain who maintains the site and how corrections are handled. Found an error? <a href="/contact/">Report it</a> with the page URL and inputs used, without sharing private documents.</p><h2>Explore your workspace</h2><p>Every card below is a working tool or calculator. Policy pages and guides are linked separately, not counted as tools.</p><label for="lp-search">Search tools</label><input id="lp-search" type="search" placeholder="Find a tool"><p id="lp-count" aria-live="polite">'+visibleLandingTools.length+' tools available</p><div class="lp-grid">'+landingCards+'</div></section><footer class="lp-footer">USETOOLBENCH · <a href="/blog/">Guides</a> · <a href="/about/">About</a> · <a href="/contact/">Contact</a> · <a href="/privacy/">Privacy</a> · <a href="/terms/">Terms</a> · <a href="/disclaimer/">Disclaimer</a> · <a href="/cookie-policy/">Cookie Policy</a> · <a href="/editorial-policy/">Editorial Policy</a></footer></main>';
const landingStyle='<style>.lp{font:16px system-ui,sans-serif;color:#14243b;background:#f8fafc}.lp *{box-sizing:border-box}.lp-nav{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:18px;padding:20px max(20px,5vw);background:white}.lp-brand{font-size:23px;font-weight:900;color:#163b80;text-decoration:none}.lp-nav nav{display:flex;gap:12px;flex-wrap:wrap}.lp-nav nav a{color:#163b80;text-decoration:none;font-weight:650;font-size:14px}.lp-hero{text-align:center;padding:75px 20px;background:radial-gradient(ellipse at 85% 15%,#255b9e,transparent 55%),#12284c;color:white}.lp-hero h1{font-size:clamp(34px,5vw,64px);line-height:1.1;max-width:900px;margin:20px auto}.lp-hero p{color:#d7e6fc;font-size:18px}.lp-hero small{color:#b8dbff;letter-spacing:1.5px}.lp-cta{display:inline-block;margin:12px 5px 0;padding:14px 20px;background:white;color:#12284c;border-radius:9px;text-decoration:none;font-weight:700}.lp-secondary{background:transparent;color:white;border:1px solid #8eb3e7}.lp-body{max-width:1240px;margin:auto;padding:35px 20px}.lp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:15px}.lp-card{background:white;border:1px solid #e0e7f0;border-top:3px solid #6289d8;border-radius:12px;padding:20px;color:#14243b;text-decoration:none;font-weight:650}.lp-card span{display:block;color:#2456a6;font-size:13px;margin-top:12px}.lp-footer{background:#12284c;color:white;padding:24px;text-align:center}.lp-footer a{color:white}@media(max-width:600px){.lp-hero{padding:45px 16px}.lp-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.lp-card{padding:14px}}</style>';
if(!/<main\b[^>]*>[\s\S]*?<\/main>/i.test(landingHtml))throw Error('Homepage fallback main missing');
landingHtml=landingHtml.replace(/<main\b[^>]*>[\s\S]*?<\/main>/i,()=>landingMarkup).replace('</head>',landingStyle+'</head>');
landingHtml=landingHtml.replace(homeScript,'').replace('</body>',`<script>(()=>{const cards=[...document.querySelectorAll('.lp-grid .lp-card')],count=document.getElementById('lp-count'),inputs=[document.getElementById('lp-search'),document.getElementById('tool-search')].filter(Boolean);function filter(q){q=q.trim().toLowerCase();let n=0;for(const card of cards){const show=card.textContent.toLowerCase().includes(q);card.style.display=show?'':'none';if(show)n++}if(count)count.textContent=n+' of '+cards.length+' tools available'}inputs.forEach(input=>input.addEventListener('input',()=>{inputs.forEach(other=>{if(other!==input)other.value=input.value});filter(input.value)}));document.getElementById('tool-form')?.addEventListener('submit',e=>{e.preventDefault();filter(inputs.find(x=>x.id==='tool-search')?.value||'');count?.scrollIntoView()});filter('')})();</script></body>`);
// Visitor counter removed: a public Count/Loading artefact adds no user value.
fs.writeFileSync(landingFile,landingHtml);

/* Search presentation and contextual discovery. */
const seoDescriptions={
 '/':'Free online PDF tools, GST, EMI and SIP calculators, image utilities, SQL practice and SAP Business One tutorials. Explore USETOOLBENCH.',
 '/edit-pdf/':'Edit PDF online for free. Change supported PDF text, add images, signatures, shapes and highlights, then download your edited file. Daily 20-page browser allowance.',
 '/ai/':'Explore AI assistants for SAP Business One, SQL, Excel and writing. AI generation depends on service availability.',
 '/exchange-rates/':'Explore indicative international currency exchange rates in Indian rupees and daily reference rates.',
 '/tools/':'Browse and search free online calculators, PDF utilities, developer tools and practical learning resources.',
 '/learn/javascript/array-methods/':'Learn JavaScript array methods with clear map(), filter(), find() and reduce() examples, practical exercises, common mistakes and browser-ready code.',
 '/learn/sap-b1/fms/':'Learn SAP Business One Formatted Search (FMS) with SQL Server examples, user-defined fields, current-form references, refresh settings and troubleshooting.',
 '/length-converter/':'Convert meters to centimeters, feet, inches and kilometers with a free length calculator. See conversion formulas and worked examples for everyday measurements.',
 '/savings-interest-calculator/':'Estimate savings account interest in India using average daily balance, annual interest rate and days. Includes formula, worked rupee examples and limitations.'
};
const seoTitles={
 '/learn/javascript/array-methods/':'JavaScript Array Methods: map(), filter(), find() and reduce()',
 '/learn/sap-b1/fms/':'SAP Business One Formatted Search (FMS) SQL Examples',
 '/length-converter/':'Length Converter & Calculator: Meters, CM, Feet and Inches',
 '/savings-interest-calculator/':'Savings Account Interest Calculator India – Daily Interest'
};
for(const p of seoPages){
 let html=fs.readFileSync(p.file,'utf8');
 const title=seoTitles[p.route]||(p.route==='/'?'Free Online Tools, PDF Editor & Calculators | USETOOLBENCH':p.title.replace(/&amp;/g,'&'));
 const description=seoDescriptions[p.route]||((html.match(/<meta name="description" content="([^"]*)"/i)||[])[1]||'Explore '+title+' on USETOOLBENCH.');
 const meta='<meta name="description" content="'+escSEO(description.replace(/&amp;/g,'&'))+'"><meta property="og:title" content="'+escSEO(title)+'"><meta property="og:description" content="'+escSEO(description.replace(/&amp;/g,'&'))+'"><meta name="twitter:card" content="summary"><meta name="twitter:title" content="'+escSEO(title)+'"><meta name="twitter:description" content="'+escSEO(description.replace(/&amp;/g,'&'))+'">';
 html=html.replace(/<meta\s+(?:name="(?:description|twitter:card|twitter:title|twitter:description)"|property="(?:og:title|og:description)")[^>]*>/gi,'').replace('</head>',meta+'</head>');
 html=html.replace(/<title>[^<]*<\/title>/i,'<title>'+escSEO(title)+'</title>');
 if(p.route==='/')html=html.replace('Work smarter. Everything you need, in one place.','Free online tools for work and everyday life.');
 if(p.route!=='/'&&p.route!=='/ai/'&&p.route!=='/exchange-rates/'&&p.route!=='/deals/'&&p.route!=='/tools/'&&!['/about/','/privacy/','/terms/'].includes(p.route)){
 const clusters={photo:['/ssc-signature-resizer/','/ibps-photo-signature-resizer/','/resize-image-to-20kb/','/resize-image-to-50kb/','/resize-image-to-100kb/','/signature-resizer/','/passport-size-photo-maker/','/image-resizer/','/image-compressor/','/jpg-to-png/','/blog/photo-signature-size-govt-forms/','/file-size-guide/'],pdf:['/compress-pdf/','/merge-pdf/','/split-pdf/','/jpg-to-pdf/','/pdf-to-jpg/','/edit-pdf/','/pdf-to-word/','/blog/compress-pdf-for-application-portals/','/file-size-guide/']};
 const clusterName=clusters.photo.includes(p.route)?'photo':(clusters.pdf.includes(p.route)||pdfTools.some(t=>'/'+t[0]+'/'===p.route))?'pdf':null;
 const group=clusterName?clusters[clusterName].map(r=>seoPages.find(q=>q.route===r)).filter(Boolean):p.route.startsWith('/learn/')?seoPages.filter(q=>q.route.startsWith('/learn/'+(p.route.split('/')[2]||'')+'/')):seoPages.filter(q=>data.some(t=>'/'+t[0]+'/'===q.route));
 const related=group.filter(q=>q.route!==p.route).slice(0,6);
 if(related.length)html=html.replace('</main>','<section aria-label="Related resources"><h2>Related tools and resources</h2><ul>'+related.map(q=>'<li><a href="'+q.route+'">'+escSEO(q.title.replace(/ \\| USETOOLBENCH$/,''))+'</a></li>').join('')+'</ul><p><a href="/tools/">Browse all tools</a></p></section></main>');
 }
 fs.writeFileSync(p.file,html);
}

// Original search-intent content for the existing PDF editor; no duplicate landing pages.
const pdfSeoPage=seoPages.find(p=>p.route==='/edit-pdf/');
if(pdfSeoPage){
 const html=fs.readFileSync(pdfSeoPage.file,'utf8');
 const guide='<section aria-label="PDF editing guide"><h2>Free PDF editor online: how to edit a PDF</h2><ol><li>Select a PDF, JPG or PNG file from your phone or computer.</li><li>Choose Edit text to replace a supported text run, or Add text to insert new text.</li><li>Add an image, signature, highlight or shape as needed.</li><li>Apply changes and download the edited PDF. Review the result before sharing.</li></ol><h2>Annotate PDF documents online</h2><p>Use highlights to mark important passages, add text notes for feedback, draw lines and rectangles, or move annotations to arrange the page. For a visual signature, insert a signature image; this is not a certified digital signature.</p><h2>Related PDF tools</h2><p><a href="/merge-pdf/">Combine PDF files</a>, <a href="/split-pdf/">split a PDF</a>, <a href="/compress-pdf/">reduce PDF file size</a>, <a href="/rotate-pdf/">rotate PDF pages</a>, <a href="/crop-pdf/">crop PDF pages</a> or <a href="/jpg-to-pdf/">convert JPG to PDF</a>.</p><h2>What can you change in a PDF?</h2><p>Update supported text in documents, add notes to study material, insert an image of your signature or annotate a form. The editor works locally in your browser; the allowance service receives the page count and browser identifier, not your document.</p><h2>Frequently asked questions</h2><h3>Can I edit a PDF on Android or iPhone?</h3><p>Open the editor in a compatible mobile browser and select a file. Complex documents may be easier to edit on a computer.</p><h3>Can I edit a scanned PDF?</h3><p>You can add text and annotations over a scanned page, but scanned image text is not directly editable. This editor does not provide OCR text replacement.</p><h3>Is the PDF editor free?</h3><p>The free editor supports up to 20 pages per browser per UTC day. Upload and preview do not consume the allowance.</p><h3>Can I remove sensitive information?</h3><p>Whiteout is not secure redaction. Use a dedicated redaction tool for confidential information.</p></section>';
 fs.writeFileSync(pdfSeoPage.file,html.replace('</main>',guide+'</main>'));
}
/* Useful search landing content: worked examples, limitations and breadcrumbs. */
const practicalSEO={
 '/gst-calculator/':['How to calculate GST in India','For a taxable value of ₹1,000 at 18%, GST is ₹180 and the invoice total is ₹1,180. For an inclusive price of ₹1,180, divide by 1.18 to obtain the taxable value of ₹1,000.','The applicable rate depends on the goods or services and current tax rules.'],
 '/emi-calculator/':['How monthly loan EMI works','For a ₹5,00,000 loan at 9% annual interest over 60 months, the estimated monthly payment is about ₹10,379. The calculator uses the reducing-balance formula.','Actual lender fees, rounding and floating-rate changes may affect repayment.'],
 '/sip-calculator/':['How to estimate SIP investment growth','Enter a monthly contribution, assumed annual return and investment period. For ₹5,000 per month over 10 years, your total contribution is ₹6,00,000 before investment gains.','Market returns fluctuate and the projected amount is not guaranteed.'],
 '/edit-pdf/':['How to edit text in a PDF online','Open a PDF, select a supported text run, type the replacement and download the edited document. Check the downloaded file before sharing it.','Scanned documents, embedded fonts and complex text layouts may not support native text replacement. The daily page allowance applies.'],
 '/merge-pdf/':['How to combine PDF documents','Select the PDF files in the order you want them to appear, merge them and download the combined file. Review the resulting page order.','Password-protected or damaged documents may require separate handling.'],
 '/jpg-to-pdf/':['How to convert JPG to PDF','Select one or more JPG or PNG images in the order you want the pages to appear, then create and download a single PDF. Each image becomes a page sized to that image.','Very large phone photos make a large PDF. If a portal rejects the file for size, compress the PDF to a target KB size after converting.'],
 '/pdf-to-jpg/':['How to convert PDF pages to JPG','Select a PDF and convert it to get one JPG image for each page, which is handy when a form asks for an image instead of a document.','Scanned pages convert as pictures, so text in the JPG will not be selectable or searchable.'],
 '/pdf-to-word/':['How to convert PDF to Word','Select a PDF with selectable text and download an editable DOCX. Headings and paragraphs come across as text you can edit in Word or Google Docs.','Scanned PDFs have no selectable text, so they need OCR first. Tables, columns and exact layout usually need manual fixing after conversion.'],
 '/json-formatter/':['How to format JSON','Paste a JSON object such as {"name":"Example","active":true} and format it to display readable indentation.','JSON requires double-quoted property names and does not allow trailing commas.'],
 '/loan-calculator/':['Compare a personal loan before you borrow','Use this page to compare total borrowing cost across offers. Illustrative example: ₹3,00,000 at 11% annual interest over 36 months gives a monthly payment of about ₹9,822 and total interest of about ₹53,578, before fees.','Compare the annual percentage cost and fees in the lender sanction letter, not only the monthly payment. A longer tenure lowers the payment but usually raises total interest.'],
 '/mortgage-calculator/':['Estimate a home loan payment over a long tenure','This page is for long-tenure housing loans. Illustrative example: ₹40,00,000 at 8.5% annual interest over 240 months gives a monthly payment of about ₹34,713; total interest over the full term is about ₹43,31,103 if the rate never changes.','It excludes stamp duty, registration, insurance, processing fees and rate resets. Most Indian home loans are floating-rate, so the actual payment or tenure can change.'],
 '/loan-interest-calculator/':['See how much interest a loan really costs','This page focuses on the interest portion. Illustrative example: ₹1,00,000 at 10% annual interest over 36 months gives a monthly payment of about ₹3,227, of which about ₹16,162 in total is interest.','Interest is highest in early instalments under reducing-balance amortisation. Prepayment charges and fees are not included.'],
 '/recurring-deposit-calculator/':['Estimate RD maturity from monthly deposits','Illustrative example: depositing ₹5,000 at each month-end for 24 months at 7% annual interest with monthly compounding matures at about ₹1,28,405, of which ₹1,20,000 is your deposits and about ₹8,405 is interest.','Banks may compound quarterly and apply penalties for missed instalments or premature closure. Interest is taxable as per your slab; TDS rules may apply.'],
 '/percentage-change-calculator/':['Calculate percentage increase or decrease correctly','Percentage change = (new value − original value) ÷ original value × 100. Example: a price rising from ₹80 to ₹100 is a 25% increase, while falling back from ₹100 to ₹80 is a 20% decrease — the base changes.','Do not use this for percentage points. A move from 10% to 12% is 2 percentage points, which is a 20% relative increase.'],
 '/percentage-calculator/':['Find a percentage of an amount','Example: 15% of ₹1,000 is ₹150, so a 15% discount saves ₹150 and you pay ₹850 before any taxes or charges.','For change between two values use the percentage change calculator instead; the formulas and base values differ.'],
 '/simple-interest-calculator/':['When simple interest applies','Simple interest = principal × annual rate × years ÷ 100. Example: ₹1,00,000 at 8% for 5 years earns ₹40,000 simple interest, with no interest on interest.','Savings accounts and most deposits do not stay on a constant balance, so actual credits can differ.'],
 '/compound-interest-calculator/':['How annual compounding grows a deposit','This calculator compounds once a year: amount = principal × (1 + rate)^years. Example: ₹1,00,000 at 8% for 5 years grows to about ₹1,46,933, versus ₹1,40,000 with simple interest.','For quarterly or monthly compounding use the bank interest calculator and choose the frequency; this page fixes annual compounding.'],
 '/fd-calculator/':['FD maturity with quarterly compounding','Indian bank FDs commonly compound quarterly. This page estimates gross maturity before tax; compare the effective yield, not only the headline rate.','Premature withdrawal penalties, TDS and senior-citizen rate differences are not included.'],
 '/bank-interest-calculator/':['Compare compounding frequency on a deposit','Use this generic page when compounding is not quarterly: the same deposit earns slightly more with monthly than annual compounding at the same nominal rate.','For a standard Indian fixed deposit, the FD calculator already assumes quarterly compounding.'],
 '/savings-interest-calculator/':['Savings interest on daily balance','Banks typically calculate savings interest on daily closing balances and credit it periodically. This page estimates interest for a constant balance over the days you enter.','If your balance changes during the month, split the period or use your bank statement interest credit as the check.'],
 '/image-resizer/':['How to resize an image','Choose an image and enter the desired width and height in pixels. For example, resize a 1200 × 800 image to 600 × 400 to preserve its aspect ratio.','Changing the aspect ratio may distort the image.']
};
for(const p of seoPages){
 if(p.route==='/')continue;
 let html=fs.readFileSync(p.file,'utf8');
 const title=p.title.replace(/ &amp; /g,' & ').replace(/ \| USETOOLBENCH$/,'');
 const crumb={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:base+'/'},{'@type':'ListItem',position:2,name:title,item:p.url}]};
 if(!['/ai/','/exchange-rates/','/deals/'].includes(p.route)){
 html=html.replace(/<main\b[^>]*>/i,m=>m+'<nav aria-label="Breadcrumb" style="font-size:13px;margin:0 0 18px"><a href="/">Home</a> / <span aria-current="page">'+escSEO(title)+'</span></nav>');
 html=html.replace('</head>','<script type="application/ld+json">'+JSON.stringify(crumb).replace(/</g,'\\u003c')+'</script></head>');
 }
 const guide=practicalSEO[p.route];
 if(guide)html=html.replace('</main>','<section class="search-guide" style="margin:24px 0;padding:20px;border:1px solid #dce4ef;border-radius:12px"><h2>'+escSEO(guide[0])+'</h2><p>'+escSEO(guide[1])+'</p><p><strong>Important:</strong> '+escSEO(guide[2])+'</p></section></main>');
 fs.writeFileSync(p.file,html);
}

/* Search quality: visible task-specific FAQs with matching structured data. */
const helpfulFAQs={
 '/gst-calculator/':[['What is the difference between inclusive and exclusive GST?','Exclusive GST is added to the taxable price. Inclusive GST is already included in the displayed price.'],['Does this tool choose the correct GST rate?','No. Confirm the applicable GST rate and treatment for your goods or services before using the result.']],
 '/emi-calculator/':[['What affects my EMI?','Principal, annual interest rate and loan tenure determine the estimated monthly payment.'],['Are processing fees included?','No. The estimate excludes lender fees and changes to floating interest rates.']],
 '/sip-calculator/':[['Is the SIP return guaranteed?','No. The projected return is an assumption and actual market performance can differ.'],['What is invested principal?','It is your monthly contribution multiplied by the number of months, before gains or losses.']],
 '/edit-pdf/':[['Can I edit text in any PDF?','No. Native text replacement works only on supported text runs. Scans and complex layouts may need a different workflow.'],['Should I check the downloaded PDF?','Yes. Review the saved document for font and layout changes before sharing it.']],
 '/merge-pdf/':[['Does the order of files matter?','Yes. Arrange the files in your desired page order before merging.'],['Can protected PDFs be merged?','Some protected or damaged files may not be processed successfully.'],['Merged PDF portal par upload nahi ho raha, kya karu?','Merged file aksar badi ho jati hai. Compress PDF tool se 100KB, 200KB ya 500KB target par size kam karo, phir upload karo.'],['Is merging free and private?','Yes. Files are processed in your browser on this page; check the merged page order before submitting anywhere.']],
 '/json-formatter/':[['Why is my JSON invalid?','Common errors include single quotes, trailing commas and unquoted property names.'],['Does formatting change JSON data?','Formatting changes whitespace and indentation, not the intended values.']],
 '/image-resizer/':[['How do I avoid a stretched image?','Keep the same width-to-height ratio when choosing the new dimensions.'],['Will increasing dimensions improve image quality?','No. Upscaling cannot restore detail missing from the original image.']],
 '/compress-pdf/':[['Does compression reduce PDF quality?','Yes, reducing image quality can affect readability. Compare the result before sharing.'],['Can text-based PDFs be compressed?','Text-based PDFs are usually smaller. Compression mainly helps scanned image PDFs.']],
 '/pdf-to-word/':[['Is the Word document identical to the PDF?','No. Layout, fonts and tables may need adjustment after conversion.'],['Are images preserved?','Images are usually included but may need repositioning.'],['Scanned PDF Word mein convert kyun nahi hota?','Scan ek photo hota hai, usme selectable text nahi hota. Pehle Photo to Text (OCR) se text nikalo, phir Word mein paste karke format karo.'],['Can I open the DOCX in Google Docs?','Yes. Upload the downloaded DOCX to Google Docs or open it in Microsoft Word and check headings, tables and page breaks.']],
 '/jpg-to-pdf/':[['How many images can I convert to one PDF?','Select multiple JPG or PNG images at once; each image becomes one page in the order you selected them.'],['Photo ko PDF banana hai form ke liye, size kitna hoga?','PDF ka size photo ke size par depend karta hai. Upload limit se bada ho to Compress PDF se 100KB ya 200KB target par kam kar lo.'],['Will my images be uploaded to a server?','Conversion runs in your browser on this page. Still, download and check every page before submitting a form.']],
 '/pdf-to-jpg/':[['Does each PDF page become a separate JPG?','Yes. Every page is converted into its own JPG image so you can use or share single pages.'],['Form mein PDF nahi, photo manga hai. Kya karu?','PDF ko JPG mein convert karke sahi page ki image upload karo. Agar image size limit hai to pehle image ko 20KB, 50KB ya 100KB par resize kar lo.'],['Will text stay selectable in the JPG?','No. A JPG is a picture, so text cannot be selected or searched. Keep the original PDF if you need the text.']],
 '/word-to-pdf/':[['Will fonts look the same?','Fonts may change if the original font is not available. Use standard fonts for best results.'],['Can I edit the PDF after conversion?','Yes, but text editing depends on how the PDF was created.']],
 '/split-pdf/':[['Can I extract specific pages?','Yes. Enter the page numbers or ranges you want to extract.'],['Does splitting reduce quality?','No. Splitting preserves the original page quality.']],
 '/rotate-pdf/':[['Can I rotate individual pages?','Yes. Select specific pages and choose the rotation angle.'],['Does rotation affect text?','No. Rotation changes page orientation without altering content.']],
 '/watermark-pdf/':[['Can I use an image as watermark?','This tool supports text watermarks. Image watermarks may require a different tool.'],['Is the watermark removable?','Text watermarks embedded in the PDF are difficult to remove without editing software.']],
 '/emi-calculator/':[['What is the EMI formula?','EMI = P × r × (1+r)^n / ((1+r)^n - 1), where P is principal, r is monthly rate, n is tenure in months.'],['Does EMI include processing fees?','No. Processing fees, insurance and other charges are separate.']],
 '/gst-calculator/':[['What is CGST, SGST and IGST?','CGST and SGST apply to intra-state transactions. IGST applies to inter-state transactions.'],['Is GST the same for all products?','No. GST rates vary from 0% to 28% depending on the product or service.']],
 '/sip-calculator/':[['What is step-up SIP?','Step-up SIP increases your monthly contribution by a fixed percentage each year.'],['What is XIRR?','XIRR is the extended internal rate of return for irregular cash flows.']],
 '/fd-calculator/':[['What is the difference between simple and compound interest?','Simple interest is calculated on principal only. Compound interest earns interest on interest.'],['Is TDS deducted from FD interest?','Yes, TDS may be deducted if interest exceeds the threshold. Consult your bank.']],
 '/compound-interest-calculator/':[['What is the compound interest formula?','This calculator uses annual compounding: A = P(1+r)^t. For other frequencies, use the bank interest calculator.'],['How does compounding frequency affect returns?','At the same nominal rate, more frequent compounding yields slightly more. This page fixes annual compounding.']],
 '/loan-calculator/':[['How is this different from the EMI calculator?','Both use reducing-balance maths. This page is for comparing total cost across loan offers; the EMI page focuses on the monthly instalment for Indian loans.'],['Does a lower monthly payment mean a cheaper loan?','Not always. Extending tenure lowers the payment but usually increases total interest paid.']],
 '/mortgage-calculator/':[['Does this include stamp duty and registration?','No. It estimates principal and interest only. Budget separately for stamp duty, registration, insurance and fees.'],['What happens if my home loan rate changes?','Floating-rate loans may change the instalment or tenure after a reset. Re-run the estimate with the new rate and remaining balance.']],
 '/loan-interest-calculator/':[['Why is early interest higher?','Under reducing-balance amortisation, interest is charged on the outstanding principal, which is largest at the start.'],['Does prepayment save interest?','Usually yes, because principal falls sooner, but check prepayment charges in your loan agreement.']],
 '/recurring-deposit-calculator/':[['Is RD interest taxable?','Yes, RD interest is generally taxable at your slab rate and TDS may apply above thresholds. Confirm current rules with your bank.'],['What if I miss an RD instalment?','Banks may charge a penalty or adjust maturity. The estimate assumes every deposit is made on time.']],
 '/percentage-change-calculator/':[['Why is 80 to 100 a 25% rise but 100 to 80 only a 20% fall?','The base value differs: 20 divided by 80 is 25%, while 20 divided by 100 is 20%.'],['Is this the same as percentage points?','No. Percentage points measure the arithmetic difference between two percentages.']],
 '/percentage-calculator/':[['How do I calculate a discount?','Multiply the price by the discount percentage and divide by 100, then subtract that amount from the price.'],['Which page calculates increase between two values?','Use the percentage change calculator for increase or decrease from an original value.']],
 '/simple-interest-calculator/':[['Where is simple interest used?','It is a clear baseline for short-term lending and for checking interest on a constant balance.'],['Why is compound interest higher?','Compound interest also earns interest on previously credited interest.']],
 '/bank-interest-calculator/':[['Which compounding frequency should I choose?','Use the frequency your bank actually applies. Indian FDs commonly compound quarterly.'],['Is the result before tax?','Yes. It is a gross estimate before TDS and income tax.']],
 '/savings-interest-calculator/':[['Why does my bank credit differ?','Daily balances, rate slabs and credit dates differ from a constant-balance estimate.'],['How many days should I enter?','Enter the number of days the balance stayed near the amount you entered.']],
 '/currency-converter/':[['Are exchange rates real-time?','Rates are reference rates updated periodically, not real-time trading rates.'],['Should I use this for large transactions?','For large transactions, consult your bank or foreign exchange provider for actual rates.']]
};
for(const p of seoPages){
 const faq=helpfulFAQs[p.route];
 if(!faq)continue;
 let html=fs.readFileSync(p.file,'utf8');
 const faqHtml='<section class="tool-faq" aria-label="Frequently asked questions" style="margin:24px 0;padding:20px;border:1px solid #dce4ef;border-radius:12px"><h2>Frequently asked questions</h2>'+faq.map(([q,a])=>'<h3>'+escSEO(q)+'</h3><p>'+escSEO(a)+'</p>').join('')+'</section>';
 const faqSchema={'@context':'https://schema.org','@type':'FAQPage',mainEntity:faq.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))};
 html=html.replace('</main>',faqHtml+'</main>').replace('</head>','<script type="application/ld+json">'+JSON.stringify(faqSchema).replace(/</g,'\\u003c')+'</script></head>');
 fs.writeFileSync(p.file,html);
}


/* Flagship PDF tool guides: original Hindi+English help for top-demand tools. */
const flagshipGuides={
 '/jpg-to-pdf/':'<section aria-label="JPG to PDF guide"><h2>JPG to PDF kaise banayein? (Photo ko PDF banana)</h2><ol><li>Apni JPG ya PNG photos select karo — jis order mein select karoge, PDF ke pages usi order mein honge.</li><li>Create PDF dabao aur file download karo.</li><li>Har page khol kar check karo ki photo seedhi aur saaf dikh rahi hai.</li></ol><p>Exam ya job form mein aksar documents ek hi PDF mein mange jate hain — jaise marksheet, certificate aur ID ki photos. Pehle photos ko sahi order mein rakho, phir ek PDF banao. Agar PDF ka size portal ki limit se bada ho jaye, to <a href="/compress-pdf/">Compress PDF</a> se 100KB, 200KB ya 500KB target par size kam kar lo. Sirf photo ya signature upload karna hai to <a href="/ssc-signature-resizer/">SSC signature</a> aur <a href="/ibps-photo-signature-resizer/">IBPS photo/signature</a> pages par exact size mil jayega.</p><h2>Common mistakes</h2><p>Tedhi (rotated) photo seedhi karke upload karo, warna form reject ho sakta hai. Bahut badi phone photo se PDF bhi bada banta hai — pehle photo chhoti kar lo ya baad mein PDF compress kar lo. Original photos alag folder mein rakho taaki dobara banana pade to kaam aaye.</p></section>',
 '/pdf-to-word/':'<section aria-label="PDF to Word guide"><h2>PDF to Word kaise karein? (Editable DOCX banana)</h2><ol><li>Selectable text wali PDF select karo — matlab jisme text mouse se select hota ho.</li><li>Convert dabao, DOCX file download hogi.</li><li>Word ya Google Docs mein khol kar heading, table aur page break check karo.</li></ol><p>Resume, notes ya notice ko edit karna hai to PDF to Word sabse fast tareeka hai. Dhyan do: ye tool text nikalta hai, exact design copy nahi karta — table ki lines, column aur font aksar haath se theek karne padte hain. Scanned PDF (photo wali) mein text select nahi hota, isliye pehle <a href="/photo-to-text/">Photo to Text</a> se OCR karo. Word file ko wapas PDF banana ho to document ko PDF mein save karke <a href="/merge-pdf/">Merge PDF</a> se dusri files ke saath jod sakte ho.</p><h2>Check before you share</h2><p>Naam, date, roll number aur rakam (amount) original PDF se mila kar dekho — conversion mein kabhi-kabhi akshar idhar-udhar ho jate hain. Final file bhejne se pehle ek baar pura padh lo.</p></section>',
 '/pdf-to-jpg/':'<section aria-label="PDF to JPG guide"><h2>PDF to JPG kaise karein? (Page ko photo banana)</h2><ol><li>PDF select karo aur convert karo.</li><li>Har page ki alag JPG image milegi.</li><li>Jo page chahiye, usi image ko form ya WhatsApp par bhejo.</li></ol><p>Kai forms mein document PDF mein nahi, photo (JPG) mein manga jata hai — jaise certificate ki ek page ya admit card. PDF to JPG se sahi page ki image bana lo. Agar image ka size limit se bada hai, to <a href="/resize-image-to-20kb/">20KB</a>, <a href="/resize-image-to-50kb/">50KB</a> ya <a href="/resize-image-to-100kb/">100KB</a> resize tool se size kam kar lo. Ulta kaam karna hai — photos ko ek PDF banana hai — to <a href="/jpg-to-pdf/">JPG to PDF</a> use karo.</p><h2>Quality note</h2><p>JPG ek photo hai, isme text select ya search nahi hota. Chhota text zoom karke padho; dhundla lage to original PDF se dobara convert karo aur image ko zyada compress mat karo.</p></section>',
 '/merge-pdf/':'<section aria-label="Merge PDF guide"><h2>Merge PDF kaise karein? (Kai PDF ek file mein)</h2><ol><li>Sab PDF files usi order mein select karo jis order mein pages chahiye.</li><li>Merge karo aur ek combined PDF download karo.</li><li>Page order aur total pages check karo.</li></ol><p>SSC, IBPS aur dusre job forms mein aksar sab documents ek hi PDF mein upload karne hote hain. Pehle har document ki photo ko <a href="/jpg-to-pdf/">JPG to PDF</a> se PDF banao, phir yahan merge karo. Merged file badi ho jaye to <a href="/compress-pdf/">Compress PDF</a> se portal ki limit (100KB/200KB/500KB) par size kam kar lo. Galat page aa gaya hai to <a href="/remove-pdf-pages/">Remove PDF Pages</a> se hata do, aur order badalna hai to <a href="/organize-pdf/">Organize PDF</a> use karo.</p><h2>Submit karne se pehle</h2><p>Password wali ya kharab (damaged) PDF merge nahi bhi ho sakti. Final file ko phone aur computer dono par khol kar dekho, aur original files alag rakho.</p></section>'
};
for(const [route,guide] of Object.entries(flagshipGuides)){
 const p=seoPages.find(q=>q.route===route); if(!p) throw Error('Flagship guide route missing: '+route);
 let html=fs.readFileSync(p.file,'utf8');
 if(html.includes('aria-label="'+route.slice(1,-1).replace(/-/g,' '))) continue;
 if(!html.includes('</main>')) throw Error('Flagship guide main missing: '+route);
 html=html.replace('</main>',guide+'</main>');
 fs.writeFileSync(p.file,html);
}

// AdSense readiness: site-wide publisher tag and contact page
const adsenseTag='<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1634438933230522" crossorigin="anonymous"></script>';
const contactHtml="<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Contact Us | USETOOLBENCH</title><meta name=\"description\" content=\"Contact USETOOLBENCH for tool support, bug reports and suggestions.\"><link rel=\"canonical\" href=\"https://usetoolbench.in/contact/\"><style>*{box-sizing:border-box}body{margin:0;font:16px system-ui;color:#182b45;background:linear-gradient(135deg,#eef5ff,#f8fafc);min-height:100vh}nav,main,footer{max-width:960px;margin:auto;padding:24px}nav{display:flex;gap:18px;flex-wrap:wrap}a{color:#1756b5}header{background:linear-gradient(120deg,#142a49,#244b79);color:white;padding:32px;border-radius:22px}h1{margin:8px 0;font-size:clamp(28px,5vw,44px)}.layout{display:grid;grid-template-columns:1fr 1.6fr;gap:20px;margin-top:20px}.glass{background:#ffffffd9;border:1px solid #dce6f3;border-radius:20px;padding:24px;box-shadow:0 10px 30px #193b6710}label{display:block;font-weight:600;margin:14px 0 6px}input,select,textarea{width:100%;padding:12px;border:1px solid #aebed2;border-radius:10px;font:inherit;background:white;color:#182b45}button{width:100%;margin-top:18px;padding:14px;border:0;border-radius:10px;background:#205bc4;color:white;font:600 16px system-ui;cursor:pointer}small{display:block;line-height:1.6;margin-top:12px}footer{font-size:14px}a{overflow-wrap:anywhere}@media(max-width:650px){.layout{grid-template-columns:1fr}main,nav{padding:16px}.glass{padding:18px}}</style></head><body><nav><a href=\"/\">USETOOLBENCH</a><a href=\"/about/\">About</a><a href=\"/privacy/\">Privacy</a><a href=\"/terms/\">Terms</a></nav><main><header><div>CONTACT US</div><h1>How can we help you?</h1><p>Questions, bug reports or ideas for new tools? We would love to hear from you.</p></header><div class=\"layout\"><aside class=\"glass\"><h2>General support</h2><p>Get help with calculators, PDF utilities and SAP learning resources.</p><h3>Private support</h3><p>Use the contact form to reach our team.</p><h3>Report a bug</h3><p>Include the tool name and steps to reproduce the issue. Never include confidential files or passwords.</p></aside><section class=\"glass\"><h2>Send us a message</h2><form id=\"contact-form\"><label for=\"name\">Full name</label><input id=\"name\" required maxlength=\"100\" autocomplete=\"name\"><label for=\"email\">Email address</label><input id=\"email\" type=\"email\" required maxlength=\"254\" autocomplete=\"email\"><label for=\"subject\">Subject</label><select id=\"subject\"><option>General support</option><option>Report a bug</option><option>Suggest a tool</option><option>Other enquiry</option></select><label for=\"message\">Message</label><textarea id=\"message\" required maxlength=\"2000\" rows=\"6\"></textarea><button type=\"submit\">Send Message</button><small>Your message is sent privately to our support team.</small><p id=\"contact-status\" role=\"status\"></p></form><small>Privacy: Do not include passwords, payment details or sensitive documents.</small></section></div></main><footer>USETOOLBENCH · Free online tools · <a href=\"/privacy/\">Privacy policy</a></footer><script>document.getElementById('contact-form').addEventListener('submit',async function(e){e.preventDefault();const v=id=>document.getElementById(id).value;const status=document.getElementById('contact-status'),button=this.querySelector('button');button.disabled=true;status.textContent='Sending...';try{const r=await fetch('https://usetoolbench-deals.onrender.com/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:v('name'),email:v('email'),subject:v('subject'),message:v('message')})});if(!r.ok)throw Error();status.textContent='Message sent successfully.';this.reset()}catch{status.textContent='Message could not be sent. Please try again later.'}finally{button.disabled=false}});</script></body></html>";
fs.mkdirSync(path.join(root,'contact'),{recursive:true});
fs.writeFileSync(path.join(root,'contact','index.html'),contactHtml);
fs.writeFileSync(path.join(root,'ads.txt'),'google.com, pub-1634438933230522, DIRECT, f08c47fec0942fa0\n');
const walkAds=(dir)=>{for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const full=path.join(dir,entry.name);if(entry.isDirectory())walkAds(full);else if(entry.name==='index.html'){let html=fs.readFileSync(full,'utf8');const rel=path.relative(root,full).split(path.sep)[0];if(!['admin','ai','market-pro'].includes(rel)&&!html.includes('ca-pub-1634438933230522'))html=html.replace('</head>',adsenseTag+'</head>');if(full===path.join(root,'index.html'))html=html.replace('</footer>','<a href="/contact/">Contact</a></footer>');fs.writeFileSync(full,html);}}};
walkAds(root);
const sitemapPath=path.join(root,'sitemap.xml');
if(fs.existsSync(sitemapPath)){let xml=fs.readFileSync(sitemapPath,'utf8');if(!xml.includes('/contact/'))xml=xml.replace('</urlset>','<url><loc>https://usetoolbench.in/contact/</loc></url></urlset>');fs.writeFileSync(sitemapPath,xml);}

/* Shared site favicon */
const utFavicon='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="#10233e"/><rect x="7" y="7" width="86" height="86" rx="16" fill="none" stroke="#60a5fa" stroke-width="2"/><text x="50" y="65" text-anchor="middle" font-size="43" font-weight="800" fill="white" font-family="Arial,sans-serif">UT</text></svg>';
fs.writeFileSync(path.join(root,'favicon.svg'),utFavicon);
function applyUtFavicon(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())applyUtFavicon(p);else if(e.name==='index.html'){let h=fs.readFileSync(p,'utf8');h=h.replace(/<link\b[^>]*\brel=["'](?:shortcut )?icon["'][^>]*>/gi,'');h=h.replace('</head>','<link rel="icon" type="image/svg+xml" sizes="any" href="/favicon.svg"></head>');fs.writeFileSync(p,h);}}}
applyUtFavicon(root);

// Keep live deal listings paused; publish an original, non-commercial checking guide.
 // Remove old shopping-list entry points before adding explicitly labeled guide links.
 function hideDeals(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory()){if(e.name!=='deals')hideDeals(p)}else if(e.name==='index.html'){let h=fs.readFileSync(p,'utf8');h=h.replace(/<a\b[^>]*href=["']\/deals\/?["'][^>]*>[\s\S]*?<\/a>/gi,'');fs.writeFileSync(p,h)}}}hideDeals(root);
 page('deals','Deal Checking Guide','Compare discounts, delivery charges, unit prices and return conditions before buying. Live shopping offers are currently paused.',`<article id="ut-deal-checking-guide">
 <p><strong>Live offers remain paused.</strong> This educational guide helps you evaluate a price you find yourself. It does not list current offers, recommend sellers or earn commissions from a purchase. All prices below are fictional examples.</p>
 <h2>Compare the final payable amount</h2>
 <p>Start with the same product model, quantity and condition across sellers. Note the listed item price, the discount actually applied, delivery fees, required extras and the final payable amount shown at checkout. A bigger advertised discount is not always a better price. A voucher may have a minimum order amount, a maximum discount, an eligible payment method or an expiry date.</p>
 <h3>Worked example: a capped coupon</h3>
 <p>Imagine two identical items at ₹750 each. Seller A advertises 10% off with a maximum discount of ₹100, so the ₹1,500 subtotal becomes ₹1,400. Adding ₹80 delivery makes ₹1,480. Seller B lists both items for ₹1,450 including delivery. Seller B is ₹30 cheaper in this example, even though Seller A advertises a coupon. Use the <a href="/discount-calculator/">Discount Calculator</a> for the uncapped amount, then apply any actual cap and charges separately.</p>
 <h2>Compare different pack sizes</h2>
 <p>Convert the quantities to a common unit before comparing. A fictional 750 g pack priced at ₹420 costs ₹560 per kilogram (420 ÷ 0.75). A 1 kg pack priced at ₹500 costs ₹500 per kilogram. The smaller pack has a lower total price but a higher unit cost. Check whether a larger pack matches your actual needs; buying more than you will use can erase the apparent saving.</p>
 <h2>Check the product and seller details</h2>
 <ul><li>Confirm the exact model, size, included accessories and whether the item is new, used or refurbished.</li><li>Check the delivery estimate, return window, exclusions, who pays return shipping and the stated warranty.</li><li>Check whether a coupon or reward is conditional, a delayed cashback, or an immediate reduction in the payable amount.</li><li>Read the seller and platform terms before paying, and compare them to the original product listing.</li></ul>
 <h2>Make a simple comparison record</h2>
 <p>For each candidate, write down the product identifier, date checked, item price, discount, delivery charges, total, unit price and return conditions. Keep the same quantity and currency across the comparison. Use the <a href="/percentage-calculator/">Percentage Calculator</a> to check a percentage, and the <a href="/blog/online-calculator-accuracy/">Calculator Result Checklist</a> to verify your arithmetic. Prices, eligibility and availability may change, so revisit the seller's actual checkout before making a decision.</p>
 <p><a href="/editorial-policy/">Editorial policy</a> · <a href="/privacy/">Privacy</a> · <a href="/contact/">Report a correction</a></p>
 </article>`);
 for(const slug of ['tools','discount-calculator']){
 const f=path.join(root,slug,'index.html');let h=fs.readFileSync(f,'utf8');
 if(!/<\/main>/i.test(h))throw Error('Deal guide link target missing: '+slug);
 h=h.replace(/<\/main>/i,'<p><a href="/deals/">Deal checking guide</a></p></main>');fs.writeFileSync(f,h);
 }
 
 const keywordMetadata={"index.html":["Free Online PDF, Image Tools & Calculators","Edit PDFs, convert files, resize photos to KB limits and calculate GST, loans and interest with free online tools."],"resize-image-to-20kb/index.html":["Resize Image to 20KB Online Free","Resize a photo or signature to 20KB or less for Indian exam and job forms. Set pixel dimensions, preview your compressed image and download it as JPG."],"resize-image-to-50kb/index.html":["Resize Image to 50KB Online Free","Compress a photo to 50KB or less for online forms, school admissions and job applications. Set your pixel dimensions, preview and download a JPG file."],"resize-image-to-100kb/index.html":["Resize Image to 100KB Online Free","Reduce image size to 100KB or less for document photos and application forms. Set custom dimensions, check the preview and download a JPG file online."],"signature-resizer/index.html":["Signature Resizer Online Free – KB and Pixels","Resize signature images for exam and job forms. Adjust JPG file size and pixel dimensions, check the preview and save a compact signature file online."],"passport-size-photo-maker/index.html":["Passport Size Photo Maker Online Free","Crop and resize passport-style photos for Indian application forms with custom pixel dimensions and a JPG size limit. Preview the image before saving."],"edit-pdf/index.html":["PDF Edit Online – Free PDF Editor","Edit supported PDF text, add annotations and download the modified PDF. Browser-based editor with a daily page limit."],"pdf-to-word/index.html":["PDF to Word Converter Online Free","Convert PDF to Word online free. Selectable PDF text becomes an editable DOCX for Word and Google Docs. Scanned PDFs need OCR first; layout may need fixing."],
"jpg-to-pdf/index.html":["JPG to PDF Converter Online Free","Convert JPG and PNG photos to one PDF online free, in your browser. Combine multiple images into a single PDF for forms and sharing, then compress if size is big."],
"pdf-to-jpg/index.html":["PDF to JPG Converter Online Free","Convert PDF pages to JPG images online free, one image per page. Useful when a form asks for a photo instead of a PDF. Works in your browser, no sign-up."],
"merge-pdf/index.html":["Merge PDF Online Free – Combine Files","Merge multiple PDF files into one document online free, in the order you select. Combine certificates and documents for SSC, IBPS and job form uploads."],"jpg-to-png/index.html":["JPG to PNG Converter Online Free","Convert JPEG images to PNG in your browser without resizing the original image."],"compress-pdf/index.html":["Compress PDF to 100KB, 200KB or 500KB Online","Compress PDF to a target size (100KB, 200KB, 500KB or 1MB) for portal uploads. PDF size kam karein, then check text, signatures and file size before submitting."],"ssc-signature-resizer/index.html":["SSC Signature Resize 10-20KB Online Free","Resize your SSC signature to a 10-20KB JPG (about 6x2 cm). SSC captures your photo live in the form; only the signature is uploaded. Free, in your browser."],"ibps-photo-signature-resizer/index.html":["IBPS Photo and Signature Resizer Online Free","Resize IBPS photo to 200x230 pixels, 20-50KB JPG and signature to 140x60 pixels, 10-20KB JPG. Min-max range checked in your browser, free."],"file-size-reduce/index.html":["File Size Reducer Online – Images and ZIP","Compress supported images or create ZIP archives locally. Already compressed files may not become smaller."],"file-size-guide/index.html":["How to Reduce PDF and Image Size in KB","Learn how to resize images to 20KB, 50KB and 100KB and reduce PDF size for online forms."]};
for(const [relativeFile,[name,description]] of Object.entries(keywordMetadata)){const destination=path.join(root,relativeFile);if(!fs.existsSync(destination))continue;let html=fs.readFileSync(destination,'utf8');const heading=name+' | USETOOLBENCH';html=html.replace(/<title>[^<]*<\/title>/i,'<title>'+escSEO(heading)+'</title>').replace(/<meta\s+(?:name="(?:description|twitter:title|twitter:description)"|property="og:(?:title|description)")[^>]*>/gi,'').replace('</head>','<meta name="description" content="'+escSEO(description)+'"><meta property="og:title" content="'+escSEO(heading)+'"><meta property="og:description" content="'+escSEO(description)+'"><meta name="twitter:title" content="'+escSEO(heading)+'"><meta name="twitter:description" content="'+escSEO(description)+'"></head>');fs.writeFileSync(destination,html);}

// Final homepage cleanup: preserve translation controls and the single current landing layout.
const cleanHomepageFile=path.join(root,'index.html');let cleanHomepage=fs.readFileSync(cleanHomepageFile,'utf8');cleanHomepage=cleanHomepage.replace(/<header class="site-header">[\s\S]*?<\/header>/i,'').replace(/<section class="hero">[\s\S]*?<\/section>/i,'').replace(/<footer class="footer">[\s\S]*?<\/footer>/i,'');if(!/<link\b[^>]*rel="canonical"/i.test(cleanHomepage))cleanHomepage=cleanHomepage.replace('</head>','<link rel="canonical" href="https://usetoolbench.in/"></head>');fs.writeFileSync(cleanHomepageFile,cleanHomepage);


/* Browser OCR tools */
for(const [slug,title] of [['jpg-to-word','JPG to Word'],['photo-to-text','Photo to Text']]){
 const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="google-adsense-account" content="ca-pub-1634438933230522"><title>${title} | USETOOLBENCH</title><link rel="canonical" href="https://usetoolbench.in/${slug}/"><style>body{font:16px system-ui;max-width:800px;margin:auto;padding:24px;color:#182b45}textarea{width:100%;box-sizing:border-box;min-height:240px}button,input,select{font:inherit;margin:8px 0;padding:10px}button{cursor:pointer}</style></head><body><a href="/">USETOOLBENCH</a><h1>${title}</h1><p>Extract editable text from an image. Review OCR results before downloading. Original layout is not preserved.</p><input id="file" type="file" accept="image/*"><button id="run">Recognize text</button><p id="status" role="status"></p><textarea id="out" aria-label="Recognized text"></textarea><button id="save">Download ${slug==='jpg-to-word'?'Word':'text'}</button><script src="https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js"></script><script src="https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js"></script><script>
 const el=id=>document.getElementById(id);let name='document';el('run').onclick=async()=>{const f=el('file').files[0];if(!f)return;name=f.name.replace(/\\.[^.]+$/,'');el('run').disabled=true;try{el('status').textContent='Recognizing…';const result=await Tesseract.recognize(f,'eng');el('out').value=result.data.text;el('status').textContent='Review the extracted text.'}catch(e){el('status').textContent='OCR failed. Try another image.'}finally{el('run').disabled=false}};el('save').onclick=async()=>{try{const word=${JSON.stringify(slug==='jpg-to-word')};const blob=word?await docx.Packer.toBlob(new docx.Document({sections:[{children:el('out').value.split('\\n').map(t=>new docx.Paragraph(t))}]})):new Blob([el('out').value],{type:'text/plain'});const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name+(word?'.docx':'.txt');a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}catch(e){el('status').textContent='Download failed.'}};
 </script></body></html>`;
 fs.mkdirSync(path.join(root,slug),{recursive:true});fs.writeFileSync(path.join(root,slug,'index.html'),html);
 const home=path.join(root,'index.html');fs.writeFileSync(home,fs.readFileSync(home,'utf8').replace('</main>','<section><h2>'+title+'</h2><a href="/'+slug+'/">Open '+title+'</a></section></main>'));
 const sm=path.join(root,'sitemap.xml');fs.writeFileSync(sm,fs.readFileSync(sm,'utf8').replace('</urlset>','<url><loc>https://usetoolbench.in/'+slug+'/</loc></url></urlset>'));
}

/* Local visiting card and document scanner */
for(const [slug,title,body] of [
['visiting-card-maker','Visiting Card Maker',`<form id="details"><input id="person" placeholder="Full name" required><input id="job" placeholder="Designation"><input id="company" placeholder="Company"><input id="phone" placeholder="Mobile / WhatsApp"><input id="email" placeholder="Email"><input id="website" placeholder="Website"><input id="address" placeholder="Address"><label>Logo <input id="logo" type="file" accept="image/*"></label><button>Choose design</button></form><section id="designs" hidden><select id="category"></select><select id="design"></select><select id="size"><option value="89,51">89 × 51 mm</option><option value="85,55">85 × 55 mm</option><option value="55,55">55 × 55 mm</option><option value="88.9,50.8">US standard</option></select><canvas id="card" style="width:100%;max-width:600px"></canvas><button id="png">PNG</button><button id="jpg">JPG</button><button id="pdf">Actual-size PDF</button></section><script>
const e=id=>document.getElementById(id), cats=['Corporate','Creative','Medical','Retail','Technology','Education','Real Estate','Beauty','Food','Minimal'];let logo=null;cats.forEach((x,i)=>e('category').add(new Option(x,i)));for(let i=0;i<100;i++)e('design').add(new Option('Design '+(i+1),i));function draw(){const [w,h]=e('size').value.split(',').map(Number),c=e('card');c.width=Math.round(w/25.4*300);c.height=Math.round(h/25.4*300);const x=c.getContext('2d'),W=c.width,H=c.height,n=+e('category').value*100+ +e('design').value,hue=n*137.508%360; x.fillStyle='hsl('+hue+',35%,15%)';x.fillRect(0,0,W,H);x.fillStyle='hsl('+hue+',65%,55%)';if(n%3===0)x.fillRect(0,0,W*.045,H);else if(n%3===1)x.fillRect(0,0,W,H*.055);else{x.beginPath();x.moveTo(W*.75,0);x.lineTo(W,0);x.lineTo(W,H*.65);x.fill()}if(logo){const s=Math.min(W*.18/logo.width,H*.22/logo.height);x.drawImage(logo,W*.76,H*.12,logo.width*s,logo.height*s)}x.fillStyle='white';let y=H*.25;for(const [id,f] of [['person',.075],['job',.04],['company',.055],['phone',.038],['email',.038],['website',.038],['address',.038]]){const t=e(id).value;if(!t)continue;x.font=(id==='person'?'bold ':'')+Math.round(H*f)+'px sans-serif';x.fillText(t,W*.08,y,W*.65);y+=H*(f+.035)}}e('details').onsubmit=async ev=>{ev.preventDefault();const f=e('logo').files[0];logo=f?await createImageBitmap(f):null;e('designs').hidden=false;draw()};for(const id of ['category','design','size'])e(id).onchange=draw;function save(url,ext){const a=document.createElement('a');a.href=url;a.download=(e('person').value.trim()||'visiting-card')+'.'+ext;a.click()}e('png').onclick=()=>save(e('card').toDataURL(),'png');e('jpg').onclick=()=>save(e('card').toDataURL('image/jpeg',.95),'jpg');e('pdf').onclick=()=>{const [w,h]=e('size').value.split(',').map(Number),d=new jspdf.jsPDF({orientation:w>=h?'landscape':'portrait',unit:'mm',format:[w,h]});d.addImage(e('card').toDataURL('image/png'),'PNG',0,0,w,h);d.save((e('person').value.trim()||'visiting-card')+'.pdf')};
</script>`],
['document-scanner','Document Scanner',`<input id="photos" type="file" accept="image/*" multiple><label><input id="gray" type="checkbox"> Grayscale</label><button id="scan">Create PDF</button><p id="status" role="status"></p><script>document.getElementById('scan').onclick=async()=>{const files=[...document.getElementById('photos').files],s=document.getElementById('status');if(!files.length){s.textContent='Choose photos first';return}try{const d=new jspdf.jsPDF();for(let i=0;i<files.length;i++){const im=await createImageBitmap(files[i]),c=document.createElement('canvas'),scale=Math.min(1,2400/Math.max(im.width,im.height));c.width=Math.round(im.width*scale);c.height=Math.round(im.height*scale);const x=c.getContext('2d');x.fillStyle='white';x.fillRect(0,0,c.width,c.height);if(document.getElementById('gray').checked)x.filter='grayscale(1)';x.drawImage(im,0,0,c.width,c.height);im.close();if(i)d.addPage();const k=Math.min(190/c.width,277/c.height);d.addImage(c.toDataURL('image/jpeg',.92),'JPEG',(210-c.width*k)/2,(297-c.height*k)/2,c.width*k,c.height*k);s.textContent='Processed '+(i+1)+' of '+files.length}d.save(files[0].name.replace(/\\.[^.]+$/,'')+'.pdf');s.textContent='PDF created. This is an image-based PDF.'}catch(err){s.textContent='Conversion failed. Try smaller images.'}};</script>`]
]){const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="google-adsense-account" content="ca-pub-1634438933230522"><title>'+title+' | USETOOLBENCH</title><link rel="canonical" href="https://usetoolbench.in/'+slug+'/"><script src="https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js"></script><style>body{font:16px system-ui;max-width:800px;margin:auto;padding:20px;color:#182b45}input,select,button{font:inherit;padding:10px;margin:5px;max-width:100%;box-sizing:border-box}form input{display:block;width:95%}canvas{display:block;margin:16px 0}button{cursor:pointer}</style></head><body><a href="/">USETOOLBENCH</a><h1>'+title+'</h1>'+body+'</body></html>';fs.mkdirSync(path.join(root,slug),{recursive:true});fs.writeFileSync(path.join(root,slug,'index.html'),html);const home=path.join(root,'index.html');fs.writeFileSync(home,fs.readFileSync(home,'utf8').replace('</body>','<section style="padding:20px"><a href="/'+slug+'/">'+title+'</a></section></body>'));const sm=path.join(root,'sitemap.xml');fs.writeFileSync(sm,fs.readFileSync(sm,'utf8').replace('</urlset>','<url><loc>https://usetoolbench.in/'+slug+'/</loc></url></urlset>'));}

// Ensure new tools remain visible even when the landing page has no main element.
{const f=path.join(root,'index.html');let h=fs.readFileSync(f,'utf8');const links='<section id="new-conversion-tools" style="max-width:1100px;margin:24px auto;padding:20px"><h2>Image and document tools</h2><div style="display:flex;flex-wrap:wrap;gap:16px"><a href="/jpg-to-word/">JPG to Word</a><a href="/photo-to-text/">Photo to Text</a><a href="/document-scanner/">Document Scanner</a><a href="/visiting-card-maker/">Visiting Card Maker</a></div></section>';h=h.replace(/<\/body>/i,links+'</body>');fs.writeFileSync(f,h);}


// Final SEO normalization after every tool generator has finished.
{
 const origin='https://usetoolbench.in';
 const urls=new Set();
 const descriptions={
 'jpg-to-word':'Extract text from JPG images with browser OCR and download an editable Word document. Review recognition results before saving.',
 'photo-to-text':'Extract editable text from photos using browser OCR and download a text file.',
 'document-scanner':'Combine document photos into an image-based PDF with optional grayscale conversion.',
 'visiting-card-maker':'Create a visiting card with custom contact details, logo and design. Export PNG, JPG or actual-size PDF.'
 };
 const walk=dir=>{for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
 const file=path.join(dir,entry.name);
 if(entry.isDirectory()){walk(file);continue;}
 if(entry.name!=='index.html')continue;
 const slug=path.relative(root,dir).split(path.sep).join('/');
 if(/^(?:admin(?:\/|$)|deals\/)/i.test(slug))continue;
 let html=fs.readFileSync(file,'utf8');
 if(/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html))continue;
 const url=origin+'/'+(slug?slug+'/':'');
 if(!/<\/head>/i.test(html))continue;
 html=html.replace(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi,'').replace(/<\/head>/i,'<link rel="canonical" href="'+url+'"></head>');
 if(descriptions[slug]){
 html=html.replace(/<meta\b[^>]*name=["']description["'][^>]*>/gi,'').replace(/<\/head>/i,'<meta name="description" content="'+descriptions[slug]+'"></head>');
 }
 fs.writeFileSync(file,html);
 urls.add(url);
 }};
 walk(root);
 const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...urls].sort().map(u=>'<url><loc>'+u.replace(/&/g,'&amp;')+'</loc></url>').join('\n')+'\n</urlset>\n';
 fs.writeFileSync(path.join(root,'sitemap.xml'),xml);
 fs.writeFileSync(path.join(root,'robots.txt'),'User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: '+origin+'/sitemap.xml\n');
}


// Final public-page metadata coverage and build-time SEO audit.
{
 const origin='https://usetoolbench.in';
 const report=[];
 const clean=s=>s.replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
 const escapeAttr=s=>s.replace(/&(?!(?:amp|quot|lt|gt|#\d+);)/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
 const walk=dir=>{for(const e of fs.readdirSync(dir,{withFileTypes:true})){
 const f=path.join(dir,e.name);
 if(e.isDirectory()){walk(f);continue;}
 if(e.name!=='index.html')continue;
 const slug=path.relative(root,dir).split(path.sep).join('/');
 let h=fs.readFileSync(f,'utf8');
 if(/^(?:admin(?:\/|$)|deals\/)/i.test(slug)||/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(h))continue;
 if(!/<\/head>/i.test(h))continue;
 const url=origin+'/'+(slug?slug+'/':'');
 const heading=clean(h.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||'');
 const title=clean(h.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]||((heading||slug.split('/').pop()?.replace(/-/g,' ')||'Free online tools')+' | USETOOLBENCH'));
 if(!/<title\b/i.test(h))h=h.replace(/<\/head>/i,'<title>'+escapeAttr(title)+'</title></head>');
 const existing=h.match(/<meta\b[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i)?.[1];
 const paragraph=clean(h.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1]||'');
 const description=existing||((paragraph.length>=40?paragraph:(heading||title.replace(/\s*\|\s*USETOOLBENCH/i,''))+' — explore this resource on USETOOLBENCH.')).slice(0,160);
 const meta=(key,value,property=false)=>{const attr=property?'property':'name';const re=new RegExp('<meta\\b[^>]*'+attr+'=["\\x27]'+key+'["\\x27][^>]*>','gi');h=h.replace(re,'').replace(/<\/head>/i,'<meta '+attr+'="'+key+'" content="'+escapeAttr(value)+'"></head>');};
 meta('description',description);meta('og:title',title,true);meta('og:description',description,true);meta('og:url',url,true);meta('og:type',slug.startsWith('blog/')&&slug!=='blog'?'article':'website',true);meta('twitter:card','summary');meta('twitter:title',title);meta('twitter:description',description);
 if(!/application\/ld\+json/i.test(h)){const schema={'@context':'https://schema.org','@type':'WebPage',name:title,url,description,isPartOf:{'@type':'WebSite',name:'USETOOLBENCH',url:origin+'/'}};h=h.replace(/<\/head>/i,'<script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script></head>');}
 fs.writeFileSync(f,h);
 report.push({url,title,description,missingH1:!heading,imagesMissingAlt:(h.match(/<img\b(?![^>]*\balt\s*=)[^>]*>/gi)||[]).length});
 }};
 walk(root);
 const duplicates=key=>Object.entries(report.reduce((a,p)=>{(a[p[key]]??=[]).push(p.url);return a},Object.create(null))).filter(([,v])=>v.length>1);
 console.log('SEO audit:',JSON.stringify({pages:report.length,duplicateTitles:duplicates('title'),duplicateDescriptions:duplicates('description'),missingH1:report.filter(p=>p.missingH1).map(p=>p.url),missingImageAlt:report.filter(p=>p.imagesMissingAlt).map(p=>({url:p.url,count:p.imagesMissingAlt}))}));
}


// Validate generated sitemap destinations and local navigation at build time.
{
 const origin='https://usetoolbench.in';
 const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
 const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
 const errors=[],broken=[];
 const exists=u=>{const p=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(p!==path.resolve(root)&&!p.startsWith(path.resolve(root)+path.sep))return false;return fs.existsSync(p)&&(fs.statSync(p).isFile()||fs.existsSync(path.join(p,'index.html')));};
 if(!urls.length||new Set(urls).size!==urls.length)errors.push('Empty or duplicate sitemap');
 for(const loc of urls){
 const u=new URL(loc);
 if(u.origin!==origin||!exists(u)){errors.push('Invalid sitemap destination: '+loc);continue;}
 const f=path.join(root,decodeURIComponent(u.pathname),'index.html');
 if(!fs.existsSync(f)){errors.push('Missing index: '+loc);continue;}
 const h=fs.readFileSync(f,'utf8');
 const canon=[...h.matchAll(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/gi)];
 if(canon.length!==1||canon[0][1]!==loc)errors.push('Canonical mismatch: '+loc);
 for(const m of h.matchAll(/<a\b[^>]*href=["']([^"']+)["']/gi)){
 try{const dest=new URL(m[1],loc);if(dest.origin===origin&&!exists(dest))broken.push({page:loc,link:m[1]});}catch{}
 }
 }
 console.log('SEO link audit:',JSON.stringify({sitemapPages:urls.length,errors,brokenLinks:broken}));
 if(errors.length)throw new Error('SEO sitemap validation failed: '+errors.join('; '));
}

{
const f=path.join(root,'index.html');let h=fs.readFileSync(f,'utf8');
h=h.replace('<small>FREE ONLINE TOOLS · GLOBAL ACCESS</small><h1>Work smarter. Everything you need, in one place.</h1>','<div class="future-core" aria-hidden="true"></div><small>FREE ONLINE TOOLS FOR INDIA</small><h1>One workspace.<br><span>Practical tools for real tasks.</span></h1>');
h=h.replace('</head>','<style>body{margin:0;background:#080f20;color:#e8f2ff}.lp{background:#080f20;color:#e8f2ff}.lp-nav,.lp-footer{background:#101b30;color:#e8f2ff}.lp-brand,.lp-nav nav a{color:#a9c9ff}.lp-hero{position:relative;overflow:hidden;isolation:isolate;background:radial-gradient(ellipse at 20% 10%,#263c86,transparent 60%),radial-gradient(ellipse at 90% 90%,#075b60,transparent 55%),#080f20}.lp-hero:before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse at 30% 30%,#7759d766,transparent 60%);animation:futureAurora 9s ease-in-out infinite alternate;pointer-events:none}@keyframes futureAurora{to{transform:translateX(15%) scale(1.15)}}.future-core{width:68px;height:68px;margin:0 auto 24px;border-radius:50%;background:radial-gradient(circle at 35% 28%,white,#8afaff 15%,#626cff 45%,#151d50 72%);box-shadow:0 0 36px #657bff99;animation:futureFloat 3s ease-in-out infinite}@keyframes futureFloat{50%{transform:translateY(-5px)}}.lp-hero h1 span{color:#a9c5ff}.lp-card{background:linear-gradient(145deg,#1b2943,#101b30);color:#e8f2ff;border:1px solid #354768;border-radius:15px;transition:transform .2s,border-color .2s}.lp-card span,.lp a:not(.lp-cta){color:#b5cfff}.lp-card:hover{transform:translateY(-4px);border-color:#8aaaff;box-shadow:0 8px 28px #657bff33}#lp-search{width:100%;max-width:650px;padding:15px;border-radius:12px;background:#15233b;color:white;border:1px solid #6885bd;font:inherit}#lp-search::placeholder{color:#aabbd6}#nova-static{position:fixed;left:40px;top:100px;width:32px;height:38px;pointer-events:none;z-index:40;transform:translate(-50%,-50%);transition:none}#nova-static svg{animation:none}@media(prefers-reduced-motion:reduce){.future-core,.lp-hero:before{animation:none}#nova-static{display:none}.lp-card{transition:none}}</style></head>');
h=h.replace('</body>','<button id="nova-toggle" type="button" hidden aria-pressed="false" style="margin:12px;padding:8px;background:#15233b;color:white;border:1px solid #6885bd;border-radius:8px">Show NOVA</button><div id="nova-static" hidden aria-hidden="true"><svg viewBox="0 0 64 76" width="32" height="38"><path d="M32 15V6" stroke="#a9d9ff" stroke-width="3"/><circle cx="32" cy="5" r="4" fill="#72ffe5"/><rect x="17" y="45" width="30" height="22" rx="12" fill="#b8d5ef"/><rect x="3" y="14" width="58" height="36" rx="17" fill="#e4f2ff"/><rect x="9" y="20" width="46" height="25" rx="12" fill="#101e38"/><rect x="17" y="26" width="9" height="11" rx="4" fill="#70ffe7"/><rect x="38" y="26" width="9" height="11" rx="4" fill="#70ffe7"/></svg></div><script>(()=>{const n=document.getElementById("nova-static"),b=document.getElementById("nova-toggle");b.addEventListener("click",()=>{n.hidden=!n.hidden;b.textContent=n.hidden?"Show NOVA":"Hide NOVA";b.setAttribute("aria-pressed",String(!n.hidden))});})();</script></body>');

const extraTools=[['jpg-to-word','JPG to Word'],['photo-to-text','Photo to Text'],['visiting-card-maker','Visiting Card Maker'],['document-scanner','Document Scanner']];
h=h.replace(/<section id="new-conversion-tools"[^>]*>[\s\S]*?<\/section>/gi,'');
for(const [slug,title] of extraTools){
 h=h.replace(new RegExp('<section>\\s*<h2>'+title+'</h2>\\s*<a href="/'+slug+'/">[^<]*</a>\\s*</section>','gi'),'');
 h=h.replace(new RegExp('<a\\b(?![^>]*class="lp-card")[^>]*href="/'+slug+'/"[^>]*>\\s*'+title+'\\s*</a>','gi'),'');
 if(!new RegExp('<a class="lp-card" href="/'+slug+'/"').test(h))h=h.replace('<div class="lp-grid">','<div class="lp-grid"><a class="lp-card" href="/'+slug+'/">'+title+'<span>Open →</span></a>');
}
h=h.replace(/Terms<\/a>\s*<a/gi,'Terms</a> · <a');
h=h.replace('</head>','<style>.lp-footer{line-height:1.8}.lp-footer a{display:inline-block;margin:0 4px}.lp-grid{gap:12px}.lp-card{min-width:0;overflow-wrap:anywhere}#nova-toggle,#nova-static{display:none!important}#nova-toggle{margin:12px auto!important}#nova-static{width:24px;height:29px}#nova-static svg{width:100%;height:100%}@media(max-width:600px){.lp-body{padding:24px 16px}.lp-card{padding:14px;font-size:14px}.lp-footer{padding:18px 12px}}</style></head>');
if(!h.includes('FREE ONLINE TOOLS FOR INDIA'))throw Error('Homepage hero missing');fs.writeFileSync(f,h);
}

{
const f=path.join(root,'photo-to-text','index.html');let h=fs.readFileSync(f,'utf8');
h=h.replace('<textarea id="out"', '<div id="live-stage" style="position:relative;width:100%;margin:16px 0;line-height:0"><img id="live-image" alt="Uploaded photo preview" style="display:block;width:100%;height:auto"><div id="live-layer" style="position:absolute;inset:0;user-select:text"></div></div><button id="copy-selection" type="button">Copy selected text</button><button id="copy-all" type="button">Copy all text</button><p id="live-status" role="status">Select recognized words directly on the photo.</p><textarea id="out"');
h=h.replace('</head>','<style>#live-layer span{position:absolute;white-space:nowrap;color:transparent;background:#66bfff25;line-height:1;cursor:text;user-select:text;overflow:hidden}#live-layer span::selection{background:#258affaa;color:white}#live-layer span:hover{outline:1px solid #258aff}#live-stage:has(img:not([src])){display:none}</style></head>');
h=h.replace('</body>', '<script>(()=>{const $=id=>document.getElementById(id),img=$("live-image"),layer=$("live-layer"),file=$("file"),status=$("live-status");let url="",words=[],generation=0,selected="";function render(){layer.replaceChildren();const w=img.naturalWidth,h=img.naturalHeight;if(!w||!h)return;const scale=img.clientWidth/w;const rows=[];for(const word of words){const b=word.bbox;if(!b||!word.text.trim())continue;let row=rows.find(r=>Math.abs(r.y-(b.y0+b.y1)/2)<Math.max(3,(b.y1-b.y0)*.45));if(!row){row={y:(b.y0+b.y1)/2,words:[]};rows.push(row)}row.words.push(word)}rows.sort((a,b)=>a.y-b.y);for(const row of rows){row.words.sort((a,b)=>a.bbox.x0-b.bbox.x0);const line=document.createElement("div");line.style.display="contents";layer.append(line);for(const word of row.words){const b=word.bbox,span=document.createElement("span");span.textContent=word.text+" ";span.style.left=100*b.x0/w+"%";span.style.top=100*b.y0/h+"%";span.style.height=100*(b.y1-b.y0)/h+"%";span.style.fontSize=Math.max(1,(b.y1-b.y0)*scale)+"px";span.style.width="max-content";span.style.lineHeight="1";span.style.transformOrigin="left top";line.append(span);const actual=span.getBoundingClientRect().width;if(actual>0)span.style.transform="scaleX("+((b.x1-b.x0)*scale/actual)+")"}line.append(document.createTextNode(" "))}}file.addEventListener("change",()=>{generation++;words=[];selected="";layer.replaceChildren();if(url)URL.revokeObjectURL(url);if(file.files[0]){url=URL.createObjectURL(file.files[0]);img.src=url}else img.removeAttribute("src")});img.addEventListener("load",render);$("run").onclick=async()=>{const f=file.files[0];if(!f)return;const g=++generation;$("run").disabled=true;status.textContent="Recognizing text on photo…";try{const worker=await Tesseract.createWorker("eng",1,{logger:m=>{if(g===generation&&m.status==="recognizing text")status.textContent="Recognizing text: "+Math.round(m.progress*100)+"%"}});let result;try{await worker.setParameters({tessedit_pageseg_mode:"3"});result=await worker.recognize(f,{}, {text:true,blocks:true})}finally{await worker.terminate()}if(g!==generation)return;words=result.data.words||[];if(!words.length)words=(result.data.blocks||[]).flatMap(b=>(b.paragraphs||[]).flatMap(p=>(p.lines||[]).flatMap(l=>l.words||[])));$("out").value=result.data.text;render();status.textContent=words.length?"Long press or drag to select text on the image.":"No text detected. Try a clearer photo."}catch(e){status.textContent="Recognition failed: "+(e.message||String(e))}finally{$("run").disabled=false}};document.addEventListener("selectionchange",()=>{const s=getSelection();if(s&&s.anchorNode&&layer.contains(s.anchorNode)&&s.toString().trim())selected=s.toString().trim()});async function copy(t){if(!t){status.textContent="Select text first.";return}try{await navigator.clipboard.writeText(t);status.textContent="Copied to clipboard."}catch(e){status.textContent="Clipboard unavailable. Select text and use your device copy menu."}}$("copy-selection").onclick=()=>copy(selected);$("copy-all").onclick=()=>copy($("out").value);$("save").onclick=()=>{const f=file.files[0],name=f?f.name.replace(/\.[^.]+$/,""):"document",u=URL.createObjectURL(new Blob([$("out").value],{type:"text/plain"})),a=document.createElement("a");a.href=u;a.download=name+".txt";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}})();</script></body>');
fs.writeFileSync(f,h);
}

{
const f=path.join(root,'photo-to-text','index.html');let h=fs.readFileSync(f,'utf8');
h=h.replace('</head>','<style>#run,#out,#save,#copy-selection,#copy-all,#status{display:none!important}#live-layer,#live-layer span{-webkit-user-select:text!important;user-select:text!important;touch-action:auto}#live-layer span{background:transparent!important;overflow:visible;pointer-events:auto;-webkit-touch-callout:default;cursor:text}#live-layer span::selection{background:#1689ef66;color:transparent}#live-image{user-select:none;-webkit-user-drag:none}</style></head>');
h=h.replace('</body>','<script>(()=>{const file=document.getElementById("file"),run=document.getElementById("run"),img=document.getElementById("live-image");img.draggable=false;file.addEventListener("change",()=>{if(file.files.length){run.disabled=false;run.click()}});document.getElementById("live-status").textContent="Upload a photo, then touch and hold text directly on the image to select and copy using your device menu.";})();</script></body>');
fs.writeFileSync(f,h);
}

{
const f=path.join(root,'index.html');let h=fs.readFileSync(f,'utf8');
h=h.replace('</head>','<style>.lp{background:#060b17!important;color:#eaf4ff!important}.lp .lp-nav{background:#091323ed!important;border-bottom:1px solid #284565;backdrop-filter:blur(16px)}.lp .lp-brand{color:#eaf4ff!important;letter-spacing:1.4px}.lp .lp-nav nav a{color:#b9d4ee!important}.lp .lp-hero{position:relative;isolation:isolate;overflow:hidden;background:radial-gradient(ellipse at 50% 15%,#2446a755,transparent 60%),radial-gradient(ellipse at 85% 80%,#6d28d944,transparent 55%),#060b17!important;padding:64px 20px 70px}.lp .lp-hero:before{content:"";position:absolute;inset:0;z-index:-1;background-image:linear-gradient(#4ba9ff14 1px,transparent 1px),linear-gradient(90deg,#4ba9ff14 1px,transparent 1px);background-size:38px 38px;mask-image:linear-gradient(transparent,#000 45%,transparent)}.lp .lp-hero h1 span{background:linear-gradient(90deg,#63e5ff,#a5a4ff,#d1a5ff);background-clip:text;color:transparent}.lp .lp-cta{background:linear-gradient(110deg,#72e5ff,#a5a4ff)!important;color:#071226!important;border:0;border-radius:12px}.lp .lp-secondary{background:#14223c!important;color:#dceaff!important;border:1px solid #385275}.lp .lp-body{padding-top:42px}.lp #lp-search{width:100%;max-width:680px;padding:15px 18px;background:#101d31;color:#eef7ff;border:1px solid #345173;border-radius:14px;font-size:16px}.lp .lp-grid{gap:16px}.lp .lp-card{background:linear-gradient(145deg,#14243b,#0b1426)!important;color:#edf6ff!important;border:1px solid #29435e!important;border-radius:16px;min-height:94px;transition:transform .2s,border-color .2s}.lp .lp-card:hover,.lp .lp-card:focus-visible{transform:translateY(-3px);border-color:#63e5ff!important}.lp .lp-card span{color:#92c9ff!important}.lp .lp-footer{background:#091323!important;border-top:1px solid #243a54}.digital-kicker{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin:20px auto 0}.digital-kicker span{border:1px solid #385473;border-radius:99px;padding:6px 12px;font-size:12px;color:#b9d4ee;background:#101d31}.lp a:focus-visible,.lp input:focus-visible{outline:2px solid #63e5ff;outline-offset:3px}@media(max-width:600px){.lp .lp-hero{padding:36px 16px 44px}.lp .lp-nav{padding:16px}.lp .lp-grid{gap:10px}.lp .lp-card{min-height:86px;padding:14px}.lp .lp-body{padding:26px 16px}}@media(prefers-reduced-motion:reduce){.lp *{animation:none!important;transition:none!important}}</style></head>');
h=h.replace('<p>Calculate, convert and manage PDFs with free online tools.</p>','<p>Your digital workspace for everyday calculations, document tools and productivity.</p><div class="digital-kicker"><span>PDF &amp; Documents</span><span>Calculators</span><span>Practical Guides</span></div>');
fs.writeFileSync(f,h);
}

{
const f=path.join(root,'index.html');let h=fs.readFileSync(f,'utf8');
const globe='<div class="ai-world" aria-hidden="true"><svg viewBox="0 0 320 240" width="320" height="240"><defs><radialGradient id="worldGlow"><stop stop-color="#235c9b"/><stop offset="1" stop-color="#07152b"/></radialGradient><clipPath id="worldClip"><circle cx="160" cy="120" r="87"/></clipPath></defs><ellipse class="world-orbit" cx="160" cy="120" rx="145" ry="49" transform="rotate(-24 160 120)" fill="none" stroke="#64dfff" stroke-opacity=".6"/><circle cx="160" cy="120" r="87" fill="url(#worldGlow)" stroke="#70e4ff" stroke-width="1.5"/><g clip-path="url(#worldClip)" stroke="#6ddcff" stroke-opacity=".32" fill="none"><ellipse cx="160" cy="120" rx="30" ry="87"/><ellipse cx="160" cy="120" rx="62" ry="87"/><ellipse cx="160" cy="120" rx="87" ry="30"/><ellipse cx="160" cy="120" rx="87" ry="62"/><path d="M73 120H247M160 33V207"/></g><g clip-path="url(#worldClip)" fill="#62e4ff" fill-opacity=".72"><path d="M89 74l22-18 26 4 13 15-13 12-9 18-16-5-9-17zM130 111l21 9 11 18-13 30-12 13-7-28-9-24zM166 66l18-11 22 8 25 16-5 17-21-4-12 15-19-12-12-13zM168 109l24-5 15 17-12 31-16 14-12-26zM214 153l20-8 13 16-13 14-22-5z"/></g><g fill="#d9fbff"><circle cx="120" cy="80" r="3"/><circle cx="180" cy="95" r="3"/><circle cx="195" cy="139" r="3"/><circle cx="140" cy="148" r="3"/></g><path d="M120 80Q155 45 180 95T195 139Q165 110 140 148" stroke="#c5a5ff" fill="none" stroke-width="1.5"/><circle class="world-pulse" cx="180" cy="95" r="9" stroke="#b8f5ff" fill="none"/></svg><span>AI WORLD · CONNECTED WORKSPACE</span></div>';
h=h.replace(/<div class="future-core"[^>]*><\/div>/,globe);
h=h.replace('</head>','<style>.ai-world{position:relative;margin:0 auto 18px;width:min(320px,90%);filter:drop-shadow(0 0 25px #269cff66)}.ai-world svg{display:block;width:100%;height:auto}.ai-world span{font-size:10px;letter-spacing:2px;color:#9ddfff}.world-pulse{transform-origin:180px 95px;animation:worldpulse 2.8s infinite}.world-orbit{stroke-dasharray:8 5;animation:worldflow 14s linear infinite}@keyframes worldpulse{0%{transform:scale(.6);opacity:1}100%{transform:scale(2.5);opacity:0}}@keyframes worldflow{to{stroke-dashoffset:-130}}@media(prefers-reduced-motion:reduce){.world-pulse,.world-orbit{animation:none}}</style></head>');
if(!h.includes('class="ai-world"'))throw Error('AI world hero missing');
fs.writeFileSync(f,h);
}

{
const f=path.join(root,'index.html');let h=fs.readFileSync(f,'utf8');
h=h.replace('</head>','<style>.ai-world{width:min(220px,65%)!important;filter:none!important}.ai-world canvas{display:block;max-width:100%;touch-action:pan-y}.world-map-stage{position:relative;width:100%;height:clamp(150px,42vw,220px);overflow:hidden;border-radius:20px}.world-map-stage canvas{width:100%!important;height:100%!important}.world-map-caption{font-size:12px;color:#a9d9ff}</style></head>');
h=h.replace('</body>','<script type="module">const host=document.querySelector(".ai-world");if(host){try{const {default:Globe}=await import("https://esm.sh/globe.gl@2.41.12");let response=await fetch("https://cdn.jsdelivr.net/gh/datasets/geo-countries@master/data/countries.geojson");if(!response.ok)response=await fetch("https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson");if(!response.ok)throw Error("Map unavailable");const geo=await response.json();const stage=document.createElement("div");stage.className="world-map-stage";const caption=document.createElement("p");caption.className="world-map-caption";caption.textContent="";const fallback=host.innerHTML;host.replaceChildren(stage,caption);try{let instance;try{instance=new Globe(stage)}catch(e){instance=Globe()(stage)}const globe=instance.backgroundColor("rgba(0,0,0,0)").width(stage.clientWidth).height(stage.clientHeight).globeImageUrl("https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg").polygonsData(geo.features).polygonCapColor(()=>"rgba(36,105,160,0.12)").polygonSideColor(()=>"rgba(0,0,0,0)").polygonStrokeColor(()=>"#6bd8ff").polygonAltitude(.006).polygonLabel(d=>d.properties.name||d.properties.ADMIN||"").atmosphereColor("#63baff").atmosphereAltitude(.19);const countries=geo.features.flatMap(d=>{const p=d.properties||{},name=p.name||p.ADMIN||p.NAME;const g=d.geometry;if(!name||!g||!["Polygon","MultiPolygon"].includes(g.type))return [];const polys=g.type==="Polygon"?[g.coordinates]:g.coordinates;const ring=polys.map(p=>p[0]).filter(r=>r&&r.length).sort((a,b)=>b.length-a.length)[0];if(!ring)return [];return [{name,lat:ring.reduce((a,p)=>a+p[1],0)/ring.length,lng:Math.atan2(ring.reduce((a,p)=>a+Math.sin(p[0]*Math.PI/180),0),ring.reduce((a,p)=>a+Math.cos(p[0]*Math.PI/180),0))*180/Math.PI}]});globe.labelsData(countries).labelText("name").labelSize(.65).labelDotRadius(.08).labelColor(()=>"#e1f8ff").labelResolution(2).onPolygonClick(d=>{const name=d.properties.name||d.properties.ADMIN||d.properties.NAME||"";caption.textContent=name;caption.style.setProperty("display","block","important")});globe.pointOfView({lat:20,lng:75,altitude:1.65},0);try{const trace=await fetch("/cdn-cgi/trace",{cache:"no-store"});if(trace.ok){const code=(await trace.text()).split(String.fromCharCode(10)).find(line=>line.startsWith("loc="))?.slice(4).trim();if(code&&/^[A-Z]{2}$/.test(code)&&code!=="XX"&&code!=="T1"){const name=new Intl.DisplayNames(["en"],{type:"region"}).of(code);const feature=geo.features.find(d=>{const p=d.properties||{};return [p["ISO3166-1-Alpha-2"],p.ISO_A2,p.iso_a2].includes(code)||p.name===name||p.ADMIN===name});if(feature){const g=feature.geometry;const polys=g.type==="Polygon"?[g.coordinates]:g.coordinates;const ring=polys.map(p=>p[0]).sort((a,b)=>b.length-a.length)[0];const lng=ring.reduce((a,p)=>a+p[0],0)/ring.length,lat=ring.reduce((a,p)=>a+p[1],0)/ring.length;globe.pointsData([{lat,lng,name}]).pointColor(()=>"#ff334f").pointAltitude(.025).pointRadius(.8).pointLabel(d=>d.name+" · Your connection country");globe.ringsData([{lat,lng}]).ringColor(()=>t=>"rgba(255,51,79,"+(1-t)+")").ringMaxRadius(5).ringPropagationSpeed(2).ringRepeatPeriod(1200);globe.pointOfView({lat,lng,altitude:1.65},900);caption.textContent="Your connection country: "+name;caption.style.setProperty("display","block","important")}}}}catch(e){console.warn("Country indicator unavailable")}const controls=globe.controls();controls.autoRotate=!matchMedia("(prefers-reduced-motion: reduce)").matches;controls.autoRotateSpeed=1.1;controls.enablePan=false;new ResizeObserver(()=>{globe.width(stage.clientWidth).height(stage.clientHeight)}).observe(stage)}catch(e){host.innerHTML=fallback;host.classList.add("world-fallback");console.error("Globe initialization failed",e)}}catch(e){host.classList.add("world-fallback");console.warn("Interactive globe unavailable",e)}}</script></body>');
fs.writeFileSync(f,h);
}

{
const f=path.join(root,'index.html');let h=fs.readFileSync(f,'utf8');
h=h.replace('</head>','<style>.lp-hero .future-core{display:none!important}.lp-hero .ai-world{width:min(220px,65%)!important;margin:0 auto 18px!important}.ai-world>span,.world-map-caption{display:none!important}.world-map-stage{border-radius:50%;height:auto!important;aspect-ratio:1}.ai-world svg{max-height:220px}</style></head>');
if(!h.includes('class="ai-world"'))throw Error('Earth replacement missing');
fs.writeFileSync(f,h);
}

{
const f=path.join(root,'index.html');let h=fs.readFileSync(f,'utf8');
h=h.replace('</head>','<style>.world-map-stage{width:100%;height:220px!important;aspect-ratio:1}.world-fallback svg g[fill="#62e4ff"]{transform-origin:160px 120px;animation:earthFallbackSpin 12s linear infinite}@keyframes earthFallbackSpin{0%{transform:scaleX(1)}50%{transform:scaleX(-1)}100%{transform:scaleX(1)}}@media(prefers-reduced-motion:reduce){.world-fallback svg g{animation:none!important}}</style></head>');
fs.writeFileSync(f,h);
}

{
const f=path.join(root,'index.html');let h=fs.readFileSync(f,'utf8');
h=h.replace('</body>','<script type="module">const host=document.querySelector(".ai-world");if(host){try{const d3=await import("https://cdn.jsdelivr.net/npm/d3@7/+esm");const world=await fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json").then(r=>{if(!r.ok)throw Error("Map download failed");return r.json()});const topo=await import("https://cdn.jsdelivr.net/npm/topojson-client@3/+esm");const features=topo.feature(world,world.objects.countries).features;const canvas=document.createElement("canvas");canvas.width=440;canvas.height=440;canvas.style.cssText="width:100%;height:auto;display:block";canvas.setAttribute("aria-label","Rotating Earth with country boundaries");const ctx=canvas.getContext("2d");const projection=d3.geoOrthographic().translate([220,220]).scale(201).clipAngle(90);const path=d3.geoPath(projection,ctx);const dayTexture=new Image(),nightTexture=new Image();dayTexture.crossOrigin=nightTexture.crossOrigin="anonymous";dayTexture.src="https://eoimages.gsfc.nasa.gov/images/imagerecords/57000/57730/land_ocean_ice_2048.png";nightTexture.src="https://eoimages.gsfc.nasa.gov/images/imagerecords/144000/144898/BlackMarble_2016_01deg.jpg";const textureCanvas=document.createElement("canvas");textureCanvas.width=720;textureCanvas.height=360;const tc=textureCanvas.getContext("2d",{willReadFrequently:true});function pixels(img){try{tc.drawImage(img,0,0,720,360);return tc.getImageData(0,0,720,360).data}catch(e){return null}}let dp=null,np=null;dayTexture.onload=()=>{dp=pixels(dayTexture)};nightTexture.onload=()=>{np=pixels(nightTexture)};const raster=document.createElement("canvas");raster.width=raster.height=220;const rc=raster.getContext("2d");let selected=null,places=[];const isCapital=f=>Number(f.properties.adm0cap??f.properties.ADM0CAP)===1||/Admin-0 capital/i.test(f.properties.featurecla||f.properties.FEATURECLA||"");const cityName=f=>f.properties.name||f.properties.NAME||f.properties.nameascii||f.properties.NAMEASCII||"";const capitalsFor=c=>places.filter(f=>isCapital(f)&&f.geometry?.type==="Point"&&d3.geoContains(c,f.geometry.coordinates));fetch("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_populated_places_simple.geojson").then(r=>{if(!r.ok)throw Error("Cities unavailable");return r.json()}).then(g=>{places=g.features}).catch(e=>console.error("City dataset",e));let regionHits=[];let angle=-75,tilt=-15,drag=null,manual=false,skipClick=false;const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;function draw(){ctx.clearRect(0,0,440,440);projection.rotate([angle,tilt]);ctx.beginPath();path({type:"Sphere"});ctx.fillStyle="#12385e";ctx.fill();ctx.strokeStyle="#76dfff";ctx.stroke();for(const feature of features){ctx.beginPath();path(feature);ctx.fillStyle="#438d92";ctx.fill();ctx.strokeStyle="#bcecff";ctx.lineWidth=1.1;ctx.stroke()}const now=new Date(),day=(now.getTime()-Date.UTC(now.getUTCFullYear(),0,1))/86400000,sunLng=180-(now.getUTCHours()+now.getUTCMinutes()/60)*15,sunLat=23.44*Math.sin(2*Math.PI*(day-80)/365.2422);if(dp&&np){const im=rc.createImageData(220,220);for(let y=0;y<220;y++)for(let x=0;x<220;x++){if(Math.hypot(x-110,y-110)>projection.scale()/2)continue;const p=projection.invert([x*2,y*2]);if(!p)continue;const u=Math.min(719,Math.max(0,Math.floor((p[0]+180)/360*720))),v=Math.min(359,Math.max(0,Math.floor((90-p[1])/180*360))),i=(v*720+u)*4,j=(y*220+x)*4,t=Math.max(0,Math.min(1,(Math.cos(d3.geoDistance([sunLng,sunLat],p))+.08)/.16));for(let k=0;k<3;k++)im.data[j+k]=dp[i+k]*t+np[i+k]*(1-t);im.data[j+3]=255}rc.putImageData(im,0,0);ctx.drawImage(raster,0,0,440,440);for(const feature of features){ctx.beginPath();path(feature);ctx.strokeStyle="#bcecff";ctx.lineWidth=.8;ctx.stroke()}}ctx.save();ctx.beginPath();path({type:"Sphere"});ctx.clip();ctx.beginPath();path(d3.geoCircle().center([sunLng+180,-sunLat]).radius(90)());ctx.fillStyle="rgba(2,8,25,.84)";if(!(dp&&np))ctx.fill();const cities=[[77.2,28.6],[72.88,19.08],[88.36,22.57],[77.59,12.97],[80.27,13.08],[78.49,17.39],[72.57,23.02],[85.82,20.3],[73.86,18.52],[75.79,26.91],[-74,40.7],[-118.24,34.05],[-87.63,41.88],[-95.37,29.76],[-122.42,37.77],[-80.19,25.76],[-77.04,38.91],[-122.33,47.61],[-.12,51.5],[2.35,48.86],[139.69,35.68],[121.47,31.23],[116.4,39.9],[113.26,23.13],[114.17,22.32],[103.85,1.35],[100.5,13.75],[106.85,-6.21],[120.98,14.6],[151.2,-33.87],[144.96,-37.81],[115.86,-31.95],[55.27,25.2],[46.68,24.71],[51.53,25.29],[37.62,55.75],[30.31,59.94],[-46.63,-23.55],[-43.17,-22.91],[-58.38,-34.6],[-70.67,-33.45],[-77.04,-12.05],[-99.13,19.43],[31.24,30.04],[28.04,-26.2],[18.42,-33.92],[3.38,6.52],[36.82,-1.29],[38.74,9.03],[-7.59,33.57],[-79.38,43.65],[-123.12,49.28],[-73.57,45.5],[13.4,52.52],[11.58,48.14],[126.98,37.56],[90.4,23.8],[67.01,24.86],[74.35,31.52],[85.32,27.72],[79.86,6.93],[12.5,41.9],[9.19,45.46],[-3.7,40.42],[4.9,52.37],[16.37,48.21],[23.73,37.98],[28.98,41.01],[34.78,32.08],[51.39,35.69],[69.24,41.3],[174.76,-36.85]];const view=projection.invert([220,220]);for(const p of (dp&&np?[]:cities)){if(d3.geoDistance(view,p)>1.56||d3.geoDistance([sunLng,sunLat],p)<Math.PI/2)continue;const xy=projection(p);ctx.beginPath();ctx.arc(xy[0],xy[1],1.35,0,Math.PI*2);ctx.shadowColor="#ffc45c";ctx.shadowBlur=7;ctx.fillStyle="#ffe1a0";ctx.fill()}ctx.restore();ctx.font="bold 10px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";const center=projection.invert([220,220]),placed=[];for(const feature of features){const p=d3.geoCentroid(feature);if(d3.geoDistance(center,p)>1.18)continue;const xy=projection(p),name=feature.properties.name;if(!xy||!name)continue;const width=ctx.measureText(name).width;if(placed.some(q=>Math.abs(q.x-xy[0])<(q.w+width)/2+4&&Math.abs(q.y-xy[1])<13))continue;placed.push({x:xy[0],y:xy[1],w:width});ctx.lineWidth=2.5;ctx.strokeStyle="#09213d";ctx.strokeText(name,xy[0],xy[1]);ctx.fillStyle="#ffffff";ctx.fillText(name,xy[0],xy[1])}if(selected){ctx.beginPath();path(selected);ctx.strokeStyle="#ffd35c";ctx.lineWidth=2.8;ctx.stroke();const center=projection.invert([220,220]);const local=capitalsFor(selected);label.textContent=selected.properties.name+(local.length?" · ★ "+local.map(cityName).join(", "):" · Capital data unavailable or loading");for(const f of local){const p=f.geometry.coordinates;if(d3.geoDistance(center,p)>1.5)continue;const xy=projection(p),capital=isCapital(f);ctx.fillStyle=capital?"#ffd35c":"#ff785f";ctx.font=capital?"bold 17px system-ui":"bold 12px system-ui";ctx.fillText(capital?"★":"●",xy[0],xy[1]);ctx.font="bold 11px system-ui";const name=cityName(f);ctx.strokeStyle="#06152b";ctx.lineWidth=3;ctx.strokeText(name,xy[0],xy[1]+12);ctx.fillText(name,xy[0],xy[1]+12)}}const palette={"Asia":"#ffb84d","Europe":"#49c9ff","Africa":"#ffd95a","North America":"#54e6a1","South America":"#f77dbb","Oceania":"#b79aff","Antarctica":"#e2f4ff"};const pulse=reduced?.8:.65+.25*Math.sin(performance.now()/850);for(const [name,p] of Object.entries(regions)){if(name==="Worldwide")continue;const group=features.filter(f=>{const c=d3.geoCentroid(f);return Object.entries(regions).filter(([k])=>k!=="Worldwide").sort((a,b)=>d3.geoDistance(c,a[1].slice(0,2))-d3.geoDistance(c,b[1].slice(0,2)))[0]?.[0]===name});ctx.save();ctx.globalAlpha=pulse;ctx.strokeStyle=palette[name];ctx.shadowColor=palette[name];ctx.shadowBlur=5;ctx.lineWidth=1.4;for(const f of group){ctx.beginPath();path(f);ctx.stroke()}ctx.restore()}regionHits=[];if(region.value==="Worldwide"&&!selected){const center=projection.invert([220,220]);for(const [name,p] of Object.entries(regions)){if(name==="Worldwide"||d3.geoDistance(center,p.slice(0,2))>1.25)continue;const xy=projection(p.slice(0,2));ctx.font="bold 13px system-ui";const w=ctx.measureText(name).width;ctx.fillStyle="rgba(5,20,40,.85)";ctx.fillRect(xy[0]-w/2-5,xy[1]-10,w+10,20);ctx.strokeStyle=palette[name];ctx.lineWidth=1.5;ctx.strokeRect(xy[0]-w/2-5,xy[1]-10,w+10,20);ctx.fillStyle=palette[name];ctx.fillText(name,xy[0],xy[1]);regionHits.push({name,x:xy[0],y:xy[1],w:w+10})}}if(!drag&&resumeAt&&performance.now()>resumeAt){resumeAt=0;manual=false;region.value="Worldwide";projection.scale(201);if(!selected)label.textContent=""}if(!reduced&&!drag&&!resumeAt)angle+=.64;requestAnimationFrame(draw)}const stage=document.createElement("div");stage.style.cssText="width:100%;aspect-ratio:1";stage.append(canvas);const label=document.createElement("p");label.style.cssText="font-size:12px;color:#a9d9ff";label.className="globe-selection-caption";label.textContent="";const region=document.createElement("select");region.setAttribute("aria-label","Choose continent");region.style.cssText="max-width:100%;border-radius:12px;padding:6px;background:#10243c;color:#e0f2fe";const regions={"Worldwide":[75,15,201],"Asia":[90,35,290],"Europe":[15,50,440],"Africa":[20,5,320],"North America":[-100,40,290],"South America":[-60,-15,310],"Oceania":[145,-25,340],"Antarctica":[0,-85,310]};for(const name of Object.keys(regions)){const opt=document.createElement("option");opt.value=name;opt.textContent=name;region.append(opt)}region.hidden=true;region.onchange=()=>{const p=regions[region.value];selected=null;manual=region.value!=="Worldwide";angle=-p[0];tilt=-p[1];projection.scale(p[2]);label.textContent=region.value==="Worldwide"?"":region.value+" · Tap a country"};host.replaceChildren(stage,label,region);let resumeAt=0;const scheduleResume=()=>{resumeAt=performance.now()+1000};canvas.addEventListener("pointerup",scheduleResume);canvas.addEventListener("pointercancel",scheduleResume);canvas.style.touchAction="none";canvas.style.cursor="grab";canvas.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,a:angle,t:tilt,moved:false};skipClick=false;canvas.setPointerCapture(e.pointerId)});canvas.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>5)drag.moved=true;if(drag.moved){manual=true;selected=null;angle=drag.a+dx*.65;tilt=Math.max(-85,Math.min(85,drag.t-dy*.65));label.textContent="Tap a country to see its capital";canvas.style.cursor="grabbing"}});const endDrag=()=>{skipClick=!!drag?.moved;drag=null;canvas.style.cursor="grab"};canvas.addEventListener("pointerup",endDrag);canvas.addEventListener("pointercancel",endDrag);canvas.addEventListener("click",e=>{if(skipClick){skipClick=false;return}const b=canvas.getBoundingClientRect(),hit=regionHits.find(q=>Math.abs(q.x-(e.clientX-b.left)*440/b.width)<q.w/2&&Math.abs(q.y-(e.clientY-b.top)*440/b.height)<12);if(hit){region.value=hit.name;region.onchange();return}const p=projection.invert([(e.clientX-b.left)*440/b.width,(e.clientY-b.top)*440/b.height]);if(p&&Math.hypot((e.clientX-b.left)*440/b.width-220,(e.clientY-b.top)*440/b.height-220)<=projection.scale()){const country=features.find(f=>d3.geoContains(f,p));if(country){selected=country;const capitals=capitalsFor(country).map(cityName);label.textContent=country.properties.name+(capitals.length?" · ★ Capital: "+capitals.join(", "):" · Select country to explore");}else{selected=null;label.textContent=""}}});draw()}catch(e){console.error("Country map fallback failed",e)}}</script></body>');
// Remove the competing WebGL module so it cannot overwrite the canvas.
h=h.replace(/<script type="module">const host=document\.querySelector\("\.ai-world"\);if\(host\)\{try\{const \{default:Globe\}[\s\S]*?<\/script>/,'');
fs.writeFileSync(f,h);
}

{
const f=path.join(root,'index.html');let h=fs.readFileSync(f,'utf8');
h=h.replace('</head>','<style>.ai-world{position:relative;border-radius:24px;padding:12px;background:radial-gradient(ellipse at 50% 40%,#234e7444,transparent 70%);color:#dbeafe}.ai-world canvas{filter:drop-shadow(0 0 14px #38bdf855);border-radius:50%}.ai-world button{border:1px solid #789ac655;border-radius:20px;background:#10243c;color:#e0f2fe;padding:7px 13px!important;cursor:pointer}.ai-world p{color:inherit!important;font-weight:600;letter-spacing:.02em}html[data-theme="light"] .ai-world,body.light .ai-world{background:radial-gradient(ellipse,#dbeafe,transparent 75%);color:#173b60}html[data-theme="light"] .ai-world button,body.light .ai-world button{background:#f0f7ff;color:#173b60}@media(prefers-color-scheme:light){html:not([data-theme="dark"]) .ai-world{background:radial-gradient(ellipse,#a9c9ed33,transparent 75%)}}</style></head>');
fs.writeFileSync(f,h);
}

{const f=path.join(root,'index.html');let h=fs.readFileSync(f,'utf8');h=h.replace('</head>','<style>.globe-selection-caption:empty{display:none!important}.ai-world button{display:none!important}</style></head>');fs.writeFileSync(f,h);}

 // Ensure late-generated public tools have the same robots preview policy as other public tools.
 for (const slug of ['contact','document-scanner','jpg-to-word','photo-to-text','visiting-card-maker']) {
   const file=path.join(root,slug,'index.html');
   let html=fs.readFileSync(file,'utf8');
   if (!/<meta\s+name=["']robots["']/i.test(html)) html=html.replace('</head>','<meta name="robots" content="index,follow,max-image-preview:large"></head>');
   fs.writeFileSync(file,html);
 }

/* Targeted search-intent metadata v1 */
{
 const targets={"gst-calculator":["GST Calculator India – Calculate GST Online","Calculate inclusive and exclusive GST amounts in India using a free online GST calculator."],"emi-calculator":["EMI Calculator India – Loan EMI Online","Estimate monthly loan EMI using principal, annual interest rate and loan tenure."],"sip-calculator":["SIP Calculator India – Mutual Fund SIP Returns","Estimate future SIP investment value using monthly investment, assumed returns and duration."],"learn/sap-b1":["SAP Business One Tutorial – SAP B1 Training","Learn SAP Business One 10.0, purchasing, sales, inventory, production, accounting entries and SQL Server queries."],"learn/sap-b1/sql-practice":["SAP B1 SQL Queries – Online SQL Practice Playground","Practice read-only SQL SELECT queries using sample SAP Business One tables and practical business examples."],"learn/sap-b1/purchase-cycle":["SAP B1 Purchase Cycle – PR, PO, GRPO and AP Invoice","Learn SAP Business One purchasing document flow and debit and credit accounting entries from purchase request to payment."],"learn/sap-b1/sales-cycle":["SAP B1 Sales Cycle – Quotation to Incoming Payment","Learn SAP Business One sales order, delivery, AR invoice and incoming payment with accounting entries."]};
 for(const [slug,[title,description]] of Object.entries(targets)){
 const file=path.join(root,slug,'index.html');if(!fs.existsSync(file))continue;
 let html=fs.readFileSync(file,'utf8');const name=title+' | USETOOLBENCH';
 html=html.replace(/<title>[^<]*<\/title>/i,'<title>'+escSEO(name)+'</title>').replace(/<meta\s+(?:name="(?:description|twitter:title|twitter:description)"|property="og:(?:title|description)")[^>]*>/gi,'').replace(/<\/head>/i,'<meta name="description" content="'+escSEO(description)+'"><meta property="og:title" content="'+escSEO(name)+'"><meta property="og:description" content="'+escSEO(description)+'"><meta name="twitter:title" content="'+escSEO(name)+'"><meta name="twitter:description" content="'+escSEO(description)+'"></head>');
 fs.writeFileSync(file,html);
 }
}

/* Restore large image preview directives on late-generated public pages. */
for(const slug of ['contact','document-scanner','jpg-to-word','photo-to-text','visiting-card-maker']){
 const file=path.join(root,slug,'index.html');if(!fs.existsSync(file))continue;
 let html=fs.readFileSync(file,'utf8');if(/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html))continue;
 html=html.replace(/<meta\b[^>]*name=["']robots["'][^>]*>/gi,'').replace(/<\/head>/i,'<meta name="robots" content="index,follow,max-image-preview:large"></head>');fs.writeFileSync(file,html);
}


 // Improve public information pages without changing tool behavior or contact submission.
 {
 const info = {
 about: '<h2>Our purpose</h2><p>USETOOLBENCH is an online resource for everyday document work, image processing, financial estimates and technical learning. We aim to make common tasks easier without requiring specialist software.</p><h2>What you can do</h2><p>Explore PDF and image utilities, GST and loan calculators, developer tools and practical SAP Business One learning resources. Each tool has its own instructions and limitations.</p><h2>Accuracy and feedback</h2><p>Financial estimates and learning examples are informational. Verify important results independently. Report errors or suggest improvements through our <a href="/contact/">contact page</a>.</p>',
 privacy: '<h2>Information and processing</h2><p>Many calculator, image and PDF operations run in your browser. Features that require a server may transmit inputs to our backend or service providers. AI requests are sent to configured AI providers when you generate a response. Do not submit confidential or sensitive information.</p><h2>Contact and technical data</h2><p>When you submit the contact form, your name, email, subject and message are sent to our backend for support and may be handled by email service providers. Hosting and security services may process IP addresses, browser information and request logs for operation, security and usage measurement.</p><h2>Google Analytics</h2><p>We use Google Analytics 4 to measure page visits and understand how visitors use the site. Google Analytics may use cookies and process browser, device and interaction information. See <a href="https://policies.google.com/technologies/partner-sites">how Google uses information from partner sites</a>.</p><h2>Advertising and cookies</h2><p>Google and other third-party vendors may use cookies to serve ads based on prior visits to this or other websites. Google advertising cookies enable Google and its partners to serve ads based on visits to this site and other sites. Users can manage personalized advertising at <a href="https://myadcenter.google.com/">Google My Ad Center</a> and learn about <a href="https://policies.google.com/technologies/partner-sites">how Google uses information from partner sites</a>. Browser settings can also restrict cookies.</p><h2>Retention and choices</h2><p>Retention depends on the feature and service provider. We do not promise a universal deletion period. You may contact us to ask about access, correction or deletion of personal information, subject to applicable law and legitimate operational needs.</p><h2>Questions</h2><p>For privacy questions use our <a href="/contact/">contact page</a>.</p>',
 terms: '<h2>Use of the service</h2><p>Use the website lawfully and only process content you have permission to use. Do not attempt to disrupt services, bypass usage limits or access restricted areas.</p><h2>Accuracy and availability</h2><p>Tools, AI outputs and learning materials are provided for informational purposes. Results may contain errors. Financial and tax estimates are not professional advice; verify results before relying on them. Features and limits may change.</p><h2>Your files and content</h2><p>You are responsible for your inputs, permissions and backups. Avoid uploading confidential information to features that require external processing.</p><h2>Third-party services</h2><p>External links, advertisements and services may have separate terms and privacy policies. SAP product names belong to their respective owners; learning materials are independent resources.</p><h2>Liability and questions</h2><p>To the extent permitted by applicable law, the service is provided without warranties of accuracy or uninterrupted availability. Nothing in these terms excludes rights that cannot lawfully be excluded. Contact us through our <a href="/contact/">contact page</a>.</p>'
 };
 for(const [slug,body] of Object.entries(info)){
 const f=path.join(root,slug,'index.html'); let h=fs.readFileSync(f,'utf8');
 h=h.replace(/(<main\b[^>]*>[\s\S]*?<\/h1>)[\s\S]*?<\/main>/i,(_,heading)=>heading+'<article style="max-width:780px;line-height:1.7;overflow-wrap:anywhere">'+body+'</article></main>');
 fs.writeFileSync(f,h);
 }
 const publicFooter='<div class="ut-info-links" style="display:flex;flex-wrap:wrap;gap:16px;margin-top:12px"><a style="color:inherit" href="/about/">About</a><a style="color:inherit" href="/contact/">Contact</a><a style="color:inherit" href="/privacy/">Privacy Policy</a><a style="color:inherit" href="/terms/">Terms</a></div>';
 function addInfoLinks(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){if(e.name==='admin')continue;const f=path.join(dir,e.name);if(e.isDirectory())addInfoLinks(f);else if(e.name==='index.html'){let h=fs.readFileSync(f,'utf8');if(!h.includes('ut-info-links')&&/<\/footer>/i.test(h)&&!['about','contact','privacy','terms'].every(slug=>{const footer=h.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/i)?.[0]||'';return footer.includes('href="/'+slug+'/"');}))h=h.replace(/<\/footer>/i,publicFooter+'</footer>');fs.writeFileSync(f,h);}}}
 addInfoLinks(root);
 }

// Install the Google Analytics tag on public pages after all generators finish.
const analyticsId = 'G-SZRVYQ9673';
const analyticsTag = `<script async src="https://www.googletagmanager.com/gtag/js?id=${analyticsId}"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){window.dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', '${analyticsId}');
</script>`;
for (const file of fs.readdirSync(root, { recursive: true })) {
  if (!/(^|[/\\])index\.html$/.test(file) || ['admin','ai','market-pro'].includes(file.split(path.sep)[0])) continue;
  const target = path.join(root, file);
  const html = fs.readFileSync(target, 'utf8');
  fs.writeFileSync(target, html.replace(/<head(?:\s[^>]*)?>/i, head => head + analyticsTag));
}

// Final search-intent metadata for existing public pages.
{
 const targets={"gst-calculator":["GST Calculator India – Inclusive & Exclusive GST","Calculate GST included in a price or added to a taxable amount using Indian GST rates."],"emi-calculator":["EMI Calculator India – Loan Monthly Payments","Estimate monthly loan instalments using principal, annual interest rate and loan tenure."],"sip-calculator":["SIP Calculator India – Investment Returns","Estimate the future value of monthly mutual fund SIP investments using an assumed annual return."],"fd-calculator":["FD Calculator – Fixed Deposit Maturity","Estimate fixed deposit maturity value and interest using deposit amount, rate and tenure."],"cagr-calculator":["CAGR Calculator – Annual Growth Rate","Calculate compound annual growth rate from starting value, ending value and investment period."],"percentage-calculator":["Percentage Calculator Online","Calculate percentages and percentage changes with an online calculator."],"photo-to-text":["Photo to Text Converter – Online OCR","Extract English text from an image in your browser, review recognition results and download a text file."],"jpg-to-word":["JPG to Word Converter – Image OCR","Extract English text from JPG images and download an editable Word document. Original layout is not preserved."],"document-scanner":["Document Scanner Online – Photos to PDF","Create a PDF from document photos using your browser."],"visiting-card-maker":["Visiting Card Maker Online – Business Card Designs","Create a business card with your contact details and logo, then export PNG, JPG or actual-size PDF."],"learn/sap-b1":["SAP Business One Tutorial – Modules and SQL Examples","Explore SAP Business One sales, purchasing, inventory, accounting, production and practical SQL learning resources."]};
 for(const [slug,[title,description]] of Object.entries(targets)){
 const f=path.join(root,slug,'index.html');if(!fs.existsSync(f))continue;
 let h=fs.readFileSync(f,'utf8');const fullTitle=title+' | USETOOLBENCH';
 h=h.replace(/<title>[^<]*<\/title>/i,'<title>'+escSEO(fullTitle)+'</title>').replace(/<meta\s+(?:name="(?:description|twitter:title|twitter:description)"|property="og:(?:title|description)")[^>]*>/gi,'').replace('</head>','<meta name="description" content="'+escSEO(description)+'"><meta property="og:title" content="'+escSEO(fullTitle)+'"><meta property="og:description" content="'+escSEO(description)+'"><meta name="twitter:title" content="'+escSEO(fullTitle)+'"><meta name="twitter:description" content="'+escSEO(description)+'"></head>');fs.writeFileSync(f,h);
 }
}


 // Apply ad placements to public generated pages, excluding private/admin and error pages.
 const adPageFiles=[];
 function collectAdPages(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,e.name);if(e.isDirectory()){if(!['admin','assets','api','auth','account','login','about','privacy','terms','contact','disclaimer','cookie-policy','editorial-policy','help','404','ai','market-pro'].includes(e.name.toLowerCase()))collectAdPages(f);}else if(e.name==='index.html')adPageFiles.push(f);}}
 collectAdPages(root);
 // Final social metadata normalization for canonical public pages.
 {
 const escapeMeta=v=>String(v).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const decodeMeta=v=>v.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const socialImage='https://usetoolbench.in/seo-share.png';
 {const W=1200,H=630,raw=Buffer.alloc(H*(1+W*3));for(let y=0;y<H;y++){const o=y*(1+W*3);for(let x=0;x<W;x++){const i=o+1+x*3;const inner=x>=80&&x<1120&&y>=80&&y<550;const bar=inner&&y>=240&&y<300&&x>=120&&x<760;const bar2=inner&&y>=340&&y<375&&x>=120&&x<900;raw[i]=bar?255:bar2?184:inner?25:16;raw[i+1]=bar?255:bar2?228:inner?57:36;raw[i+2]=bar?255:bar2?255:inner?85:61;}}const crcTable=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;crcTable[n]=c>>>0;}const crc32=b=>{let c=0xffffffff;for(const v of b)c=crcTable[(c^v)&0xff]^(c>>>8);return (c^0xffffffff)>>>0;};const chunk=(type,data)=>{const len=Buffer.alloc(4);len.writeUInt32BE(data.length);const body=Buffer.concat([Buffer.from(type),data]);const crc=Buffer.alloc(4);crc.writeUInt32BE(crc32(body));return Buffer.concat([len,body,crc]);};const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(W,0);ihdr.writeUInt32BE(H,4);ihdr[8]=8;ihdr[9]=2;const png=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('IDAT',zlib.deflateSync(raw,{level:6})),chunk('IEND',Buffer.alloc(0))]);fs.writeFileSync(path.join(root,'seo-share.png'),png);}
 fs.writeFileSync(path.join(root,'seo-share.svg'),'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="#10243d"/><rect x="80" y="80" width="1040" height="470" rx="32" fill="#193955"/><text x="120" y="270" fill="white" font-family="Arial,sans-serif" font-size="76" font-weight="bold">USETOOLBENCH</text><text x="120" y="365" fill="#b8e4ff" font-family="Arial,sans-serif" font-size="38">PDF tools, converters and calculators</text><text x="120" y="450" fill="white" font-family="Arial,sans-serif" font-size="28">usetoolbench.in</text></svg>');
 for(const f of adPageFiles){
 let h=fs.readFileSync(f,'utf8');
 const canonical=h.match(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/i)?.[1];
 if(!canonical||!canonical.startsWith('https://usetoolbench.in/'))continue;
 let title=decodeMeta(h.match(/<title>([^<]*)<\/title>/i)?.[1]||'');
 let desc=decodeMeta(h.match(/<meta\b[^>]*name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i)?.[1]||'');
 if(canonical==='https://usetoolbench.in/'){title='Free Online PDF Tools & Calculators | USETOOLBENCH';desc='Use free online PDF editors, image converters, file compression tools, financial calculators and SAP Business One learning resources at USETOOLBENCH.';}
 else if(/\/pdf-editor\/?$/.test(canonical)){title='PDF Editor Online – Edit PDF | USETOOLBENCH';desc='Edit PDF documents online with USETOOLBENCH. Review your changes and export your edited PDF file.';}
 if(!title)continue;
 if(!desc)desc='Explore '+title.replace(/\s*\|\s*USETOOLBENCH$/i,'')+' on USETOOLBENCH. Find tool instructions and related online utilities.';
 h=h.replace(/<title>[^<]*<\/title>/i,'<title>'+escapeMeta(title)+'</title>');
 h=h.replace(/<meta\b[^>]*(?:name|property)=["'](?:description|og:[^"']+|twitter:[^"']+)["'][^>]*>/gi,'');
 const tags=[['name','description',desc],['property','og:title',title],['property','og:description',desc],['property','og:type',/\/blog\/[^/]+\/$/.test(canonical)?'article':'website'],['property','og:url',canonical],['property','og:site_name','USETOOLBENCH'],['property','og:image',socialImage],['name','twitter:card','summary_large_image'],['name','twitter:title',title],['name','twitter:description',desc],['name','twitter:image',socialImage],['name','twitter:url',canonical]];
 h=h.replace(/<\/head>/i,()=>tags.map(([k,n,v])=>'<meta '+k+'="'+n+'" content="'+escapeMeta(v)+'">').join('')+'</head>');
 fs.writeFileSync(f,h);
 }
 }

 // Final crawl directives and a compact, tool-first homepage.
 fs.writeFileSync(path.join(root,'robots.txt'),'User-agent: *\nDisallow: /admin/\nSitemap: https://usetoolbench.in/sitemap.xml\n','utf8');
 {
 const f=path.join(root,'index.html');let h=fs.readFileSync(f,'utf8');
 if(!/<h1\b/i.test(h))h=h.replace(/<body\b[^>]*>/i,m=>m+'<h1 style="text-align:center">Free Online PDF Tools, Converters and Calculators</h1>');
 h=h.replace(/<section\b[^>]*\bid=["']ut-tool-guide["'][^>]*>[\s\S]*?<\/section>/gi,'');
 fs.writeFileSync(f,h);
 }

 // Final indexability and canonical consistency for public pages.
 {
 const origin='https://usetoolbench.in';
 const urls=[];
 const esc=v=>v.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
 function normalize(dir){
 for(const e of fs.readdirSync(dir,{withFileTypes:true})){
 const f=path.join(dir,e.name);
 if(e.isDirectory()){if(dir===path.join(root,'deals'))continue;if((dir===root&&e.name==='deals')||!['admin','deals','auth','account','login','api','assets','404','private'].includes(e.name.toLowerCase()))normalize(f);continue;}
 if(e.name!=='index.html')continue;
 let h=fs.readFileSync(f,'utf8');
 const slug=path.relative(root,dir).split(path.sep).join('/');
 const url=origin+'/'+(slug?slug+'/':'');
 if(!/<\/head>/i.test(h))continue;
 if(/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(h))continue;
 h=h.replace(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi,'').replace(/<meta\b[^>]*name=["'](?:robots|googlebot|bingbot|viewport)["'][^>]*>/gi,'');
 h=h.replace(/<\/head>/i,()=>'<link rel="canonical" href="'+esc(url)+'"><meta name="robots" content="index,follow,max-image-preview:large"><meta name="viewport" content="width=device-width,initial-scale=1"></head>');
 h=h.replace(/<title>([^<]*)<\/title>/i,(m,t)=>{if(t.length<=60)return m;const suffix=' | USETOOLBENCH';let core=t.replace(/\s*\|\s*USETOOLBENCH$/i,'');if(core.length>60-suffix.length)core=core.slice(0,60-suffix.length+1).replace(/\s+\S*$/,'').trim();return '<title>'+core+suffix+'</title>';});
 const title=h.match(/<title>([^<]*)<\/title>/i)?.[1];
 if(title){h=h.replace(/(<meta\b[^>]*(?:property|name)=["'](?:og:title|twitter:title)["'][^>]*content=["'])[^"']*(["'][^>]*>)/gi,(_,a,b)=>a+title+b);}
 h=h.replace(/(<meta\b[^>]*(?:property|name)=["'](?:og:url|twitter:url)["'][^>]*content=["'])[^"']*(["'][^>]*>)/gi,(_,a,b)=>a+esc(url)+b);
 h=h.replace(/<\/head>/i,'<style>img,video,canvas{max-width:100%}input,select,textarea,button{max-width:100%}@media(max-width:600px){input,select,textarea{font-size:16px}#ut-content-ad,#ut-native-ad{max-width:100%;overflow:hidden}}</style></head>');
 fs.writeFileSync(f,h);urls.push(url);
 }}
 normalize(root);
 fs.writeFileSync(path.join(root,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...new Set(urls)].sort().map(u=>'<url><loc>'+esc(u)+'</loc></url>').join('\n')+'\n</urlset>\n');
 }

// Non-intrusive third-party display advertising on public tool discovery pages.
 // Preserve normal link navigation; never intercept tool operations.
 // One responsive display banner, above content, only on tool discovery pages.
 {
 const banner='<div id="ut-responsive-ad" aria-label="Advertisement" style="max-width:100%;margin:8px auto;text-align:center;overflow:hidden"><span style="display:block;font:12px system-ui;color:inherit;margin-bottom:4px">Advertisement</span><script>(function(){var w=document.documentElement.clientWidth;var size=w>=768?[728,90,"79aac15eab41934cac3785eacc9370d0"]:w>=500?[468,60,"f0bcc9f3adcef65da32d5c24da559a50"]:[320,50,"11b59ab3c1bea459e39ad23022618f24"];var key=size[2];window.atOptions={key:key,format:"iframe",height:size[1],width:size[0],params:{}};document.write("<script data-cfasync=\\"false\\" src=\\"https://bauval.org/22/"+key+"\\"><"+"/"+"script>");})();</script></div>';
 for(const file of [path.join(root,'index.html'),path.join(root,'tools','index.html')]){
   let html=fs.readFileSync(file,'utf8');
   if(!html.includes('id="ut-responsive-ad"')){
     if(!/<\/header>/i.test(html))throw Error('Missing discovery header in '+file);
     html=html.replace(/<\/header>/i,()=>'</header>'+banner);
     fs.writeFileSync(file,html);
   }
 }
 }

 // AdSense readiness: retain the responsive third-party display banner, never load popunder scripts.
 {
 const f=path.join(root,'index.html');let h=fs.readFileSync(f,'utf8');

 if(!/<h1>One workspace\.<br><span>Practical tools for real tasks\.<\/span><\/h1>/i.test(h))throw Error('Homepage heading changed');
 h=h.replace(/<h1>One workspace\.<br><span>Practical tools for real tasks\.<\/span><\/h1>/i,'<h1>Free Online PDF Tools<br><span>Image Tools &amp; Calculators</span></h1>');
 if(!/<footer\b/i.test(h))throw Error('Homepage footer missing');

 fs.writeFileSync(f,h);
 // Fail the build if the known popunder returns, or if the existing display banner disappears.
 for(const name of ['index.html','tools/index.html']){
 const html=fs.readFileSync(path.join(root,name),'utf8');
 if(/abscloud\.org\/1\/9a29ca491af1bd78d17866c1ab8c523a/i.test(html))throw Error('Popunder detected: '+name);
 if(!html.includes('id="ut-responsive-ad"')||!html.includes('bauval.org/22/'))throw Error('Display banner missing: '+name);
 }
 }

 // Infolinks: use the publisher ID across eligible content and discovery pages.
 // Keep third-party ad scripts away from file uploads, editing and download controls.
 {
 const publisherId=3450236, websiteId=0;
 const scriptUrl='https://resources.infolinks.com/js/infolinks_main.js';
 const markup=`<script>(function(){var allowed=false;try{allowed=localStorage.getItem('ut-infolinks-consent-v1')==='yes'}catch(e){}if(!allowed||document.getElementById('ut-infolinks-script'))return;window.infolinks_pid=${publisherId};window.infolinks_wsid=${websiteId};var s=document.createElement('script');s.id='ut-infolinks-script';s.async=true;s.src='${scriptUrl}';document.body.appendChild(s)})();</script>`;
 const eligible=new Set(['index.html','tools/index.html','pdf-tools/index.html']);
 // Static educational articles and general-purpose converters are eligible, but exclude pages with private or user-supplied content.
 for(const entry of fs.readdirSync(root,{recursive:true})){
 const name=String(entry).split(path.sep).join('/');
 if(!/^learn\/(?:[^/]+\/)*index\.html$/.test(name))continue;
 const h=fs.readFileSync(path.join(root,name),'utf8');
 if(/noindex|sql-practice|<textarea\b|<input\b[^>]*type=["']?file|<form\b/i.test(h))continue;
 eligible.add(name);
 }
 for(const slug of ['temperature-converter','length-converter','weight-converter','speed-converter','area-converter','volume-converter','time-converter','percentage-calculator','average-calculator','percentage-change-calculator']){
 eligible.add(slug+'/index.html');
 }
 let count=0;
 for(const name of eligible){
 const file=path.join(root,name);if(!fs.existsSync(file))continue;let h=fs.readFileSync(file,'utf8');
 if(!/<\/body>/i.test(h))throw Error('Missing page body: '+name);
 if(!h.includes('ut-infolinks-consent-v1'))h=h.replace(/<\/body>/i,()=>markup+'</body>');
 if(['index.html','tools/index.html'].includes(name)&&(!h.includes('ut-responsive-ad')||!h.includes('ca-pub-1634438933230522')))throw Error('Existing ad integration missing: '+name);
 h=h.replace(/<(nav|header|form|pre)\b[^>]*>[\s\S]*?<\/\1>/gi,m=>'<!--INFOLINKS_OFF-->'+m+'<!--INFOLINKS_ON-->');
 h=h.replace(/<footer\b/i,m=>'<!--INFOLINKS_OFF-->'+m);
 fs.writeFileSync(file,h);count++;
 }
 if(count<3)throw Error('Infolinks scope unexpectedly small');
 console.log('Infolinks integrated on '+count+' eligible public pages');
 const privacyFile=path.join(root,'privacy','index.html');let privacy=fs.readFileSync(privacyFile,'utf8');
 const disclosure='<h2>Infolinks advertising</h2><p>On eligible public tool directories, general calculators, converters and educational pages, visitors may choose to enable Infolinks advertising. Infolinks may process device, browser and advertising information using cookies or similar technologies. The preference can be changed on this privacy page. File editing, uploads, sensitive forms and account pages are excluded. Disabling the preference prevents new Infolinks script loads on those pages; browser settings can be used to clear existing cookies. See the <a href="https://www.infolinks.com/privacy-policy/">Infolinks privacy policy</a> for details.</p>';
 if(!privacy.includes('Infolinks advertising'))privacy=privacy.replace(/<\/article>/i,()=>disclosure+'</article>');
 if(!privacy.includes('Infolinks advertising'))throw Error('Infolinks privacy disclosure missing');
 const settings='<section id="ut-ad-preferences"><h2>Advertising preferences</h2><p>Choose whether Infolinks may load on eligible pages. You can change this choice at any time.</p><button type="button" id="ut-ad-allow">Allow advertising</button> <button type="button" id="ut-ad-decline">Decline advertising</button><p role="status" id="ut-ad-choice"></p></section><script>(function(){var key="ut-infolinks-consent-v1",status=document.getElementById("ut-ad-choice");function render(){try{status.textContent=localStorage.getItem(key)==="yes"?"Infolinks advertising allowed.":"Infolinks advertising not allowed."}catch(e){status.textContent="Browser storage unavailable."}}function set(allow){try{localStorage.setItem(key,allow?"yes":"no");render()}catch(e){status.textContent="Could not save your preference."}}document.getElementById("ut-ad-allow").onclick=function(){set(true)};document.getElementById("ut-ad-decline").onclick=function(){set(false)};render()})();</script>';
 privacy=privacy.replace(/<\/article>/i,()=>settings+'</article>');
 if(!privacy.includes('id="ut-ad-preferences"'))throw Error('Advertising preferences missing');
 fs.writeFileSync(privacyFile,privacy);
 }

 // Extend display banners to eligible public pages without giving third-party scripts access to tool inputs.
 {
 const excluded=new Set(['admin','api','auth','account','login','about','privacy','terms','contact','disclaimer','cookie-policy','editorial-policy','help','404','private','assets','deals','ai','market-pro']);
 const escAttr=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const doc='<html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;padding:0;text-align:center;overflow:hidden}</style></head><body><script>(function(){var w=document.documentElement.clientWidth;var size=w>=728?[728,90,"79aac15eab41934cac3785eacc9370d0"]:w>=468?[468,60,"f0bcc9f3adcef65da32d5c24da559a50"]:w>=320?[320,50,"11b59ab3c1bea459e39ad23022618f24"]:null;if(!size)return;window.atOptions={key:size[2],format:"iframe",height:size[1],width:size[0],params:{}};document.write("<script data-cfasync=\"false\" src=\"https://bauval.org/22/"+size[2]+"\"><"+"/"+"script>");})();</script></body></html>';
 const banner='<aside id="ut-tool-display-ad" aria-label="Advertisement" style="max-width:100%;margin:16px auto;text-align:center;overflow:hidden"><span style="display:block;font:12px system-ui;margin-bottom:4px">Advertisement</span><iframe title="Display advertisement" loading="lazy" sandbox="allow-scripts" referrerpolicy="strict-origin-when-cross-origin" style="border:0;display:block;width:100%;max-width:728px;height:90px;margin:0 auto" srcdoc="'+escAttr(doc)+'"></iframe></aside>';
 let n=0;
 for(const entry of fs.readdirSync(root,{recursive:true})){
 const name=String(entry).split(path.sep).join('/');
 if(!/(^|\/)index\.html$/.test(name)||name==='index.html'||name==='tools/index.html'||name.split('/').some(x=>excluded.has(x.toLowerCase())))continue;
 const file=path.join(root,name);let h=fs.readFileSync(file,'utf8');
 if(/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(h)||h.includes('id="ut-tool-display-ad"')||h.includes('id="ut-responsive-ad"'))continue;
 if(/<\/main>/i.test(h))h=h.replace(/<\/main>/i,()=>banner+'</main>');
 else if(/<\/body>/i.test(h))h=h.replace(/<\/body>/i,()=>banner+'</body>');
 else continue;
 fs.writeFileSync(file,h);n++;
 }
 if(n<10)throw Error('Unexpectedly few eligible display placements: '+n);
 console.log('Isolated display banners added to '+n+' eligible pages');
 }

 // Keep functional clicks free of popunder advertising on every generated page.
 {
 for(const entry of fs.readdirSync(root,{recursive:true})){
 const name=String(entry).split(path.sep).join('/');
 if(!/(^|\/)index\.html$/.test(name))continue;
 const html=fs.readFileSync(path.join(root,name),'utf8');
 if(html.includes('abscloud.org/1/9a29ca491af1bd78d17866c1ab8c523a')||html.includes('id="ut-adsterra-popunder"'))throw Error('Click-triggered popunder detected: '+name);
 }
 }

 // Separate publisher-supplied 300x250 placement below the homepage tool grid.
 {
 const file=path.join(root,'index.html');let h=fs.readFileSync(file,'utf8');
 const key='62bafa1eb87b8cc86937c0f8bb63cd79';
 const doc='<html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;padding:0;width:300px;height:250px;overflow:hidden}</style></head><body><script>window.atOptions={key:"'+key+'",format:"iframe",height:250,width:300,params:{}};</script><script data-cfasync="false" src="https://bauval.org/22/'+key+'"></script></body></html>';
 const attr=doc.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const block='<aside id="ut-home-secondary-ad" aria-label="Advertisement" style="max-width:100%;margin:24px auto;text-align:center;overflow:hidden"><span style="display:block;font:12px system-ui;margin-bottom:6px">Advertisement</span><iframe title="Additional display advertisement" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" width="300" height="250" style="max-width:100%;border:0;display:block;margin:auto" srcdoc="'+attr+'"></iframe></aside>';
 if(!/<footer\b/i.test(h)||!h.includes('id="ut-responsive-ad"'))throw Error('Homepage ad or footer anchor missing');
 h=h.replace(/<footer\b/i,m=>block+m);
 if((h.match(/id="ut-home-secondary-ad"/g)||[]).length!==1)throw Error('Secondary ad placement missing or duplicated');
 fs.writeFileSync(file,h);
 }

 // Homepage cleanup regression guard.
 {
 const h=fs.readFileSync(path.join(root,'index.html'),'utf8');
 if(h.includes('How to choose the right online tool')||h.includes('Allow Infolinks ads')||h.includes('id="ut-home-guide"'))throw Error('Removed homepage content returned');
 if(!h.includes('id="ut-home-secondary-ad"')||!h.includes('id="ut-responsive-ad"')||!h.includes('href="/privacy/"'))throw Error('Homepage ads or privacy link missing');
 }

 // Final public footer deduplication: one consistent set of policy links.
 {
 const footer='USETOOLBENCH · <a href="/about/">About</a> · <a href="/privacy/">Privacy</a> · <a href="/terms/">Terms</a> · <a href="/contact/">Contact</a>';
 for(const entry of fs.readdirSync(root,{recursive:true})){
 const name=String(entry).split(path.sep).join('/');
 if(!/(^|\/)index\.html$/.test(name)||name.split('/').some(x=>['admin','auth','account','login','private'].includes(x)))continue;
 const file=path.join(root,name);
 let h=fs.readFileSync(file,'utf8');
 if(!/<footer\b[^>]*>[\s\S]*?<\/footer>/i.test(h))continue;
 h=h.replace(/(<footer\b[^>]*>)[\s\S]*?(<\/footer>)/gi,(_,a,b)=>a+footer+b);
 fs.writeFileSync(file,h);
 }
 }

 // Consent is opt-in. Keep optional scripts inert until a recorded acceptance.
 {
 const key='ut-cookie-consent-v1';
 const escapeAttr=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const gate='<script>(function(){var allowed=false;try{allowed=localStorage.getItem("ut-cookie-consent-v1")==="accept"}catch(e){}window.utOptionalConsent=allowed})();</script>';
 const popup='<section id="ut-cookie-consent-popup" hidden aria-labelledby="ut-consent-title" style="position:fixed;z-index:2147483000;left:12px;right:12px;bottom:12px;max-width:560px;margin:auto;padding:16px;background:#fff;color:#172033;border:1px solid #cbd5e1;border-radius:12px;box-shadow:0 8px 36px #0004;font:14px/1.5 system-ui;box-sizing:border-box"><strong id="ut-consent-title" style="font-size:17px">Cookies</strong><p style="margin:8px 0 12px">We use optional cookies for analytics and advertising. Accept or reject optional cookies. Essential website functions remain available. <a href="/privacy/" style="color:#174ea6">Privacy Policy</a>.</p><div style="display:flex;flex-wrap:wrap;gap:8px"><button type="button" id="ut-cookie-accept" style="flex:1;min-width:100px;background:#183b65;color:white;border:1px solid #183b65;border-radius:6px;padding:10px;font:inherit;cursor:pointer">Accept</button><button type="button" id="ut-cookie-reject" style="flex:1;min-width:100px;background:#183b65;color:white;border:1px solid #183b65;border-radius:6px;padding:10px;font:inherit;cursor:pointer">Reject</button></div></section>';
 const runner='<script>(function(){var key="ut-cookie-consent-v1",popup=document.getElementById("ut-cookie-consent-popup"),choice=null;try{choice=localStorage.getItem(key)}catch(e){}function start(){if(window.utOptionalStarted)return;window.utOptionalStarted=true;document.querySelectorAll("script[data-ut-optional-src]").forEach(function(old){var s=document.createElement("script");s.src=old.dataset.utOptionalSrc;s.async=true;if(old.id)s.id=old.id;if(old.dataset.utCrossorigin)s.crossOrigin=old.dataset.utCrossorigin;s.setAttribute("data-cfasync","false");old.remove();document.head.appendChild(s)});document.querySelectorAll("iframe[data-ut-optional-srcdoc]").forEach(function(f){f.srcdoc=f.getAttribute("data-ut-optional-srcdoc");f.removeAttribute("data-ut-optional-srcdoc")});document.querySelectorAll("[data-ut-optional-ad]").forEach(function(el){el.hidden=false});if(window.utInitAnalytics)window.utInitAnalytics();if(window.utInitInfolinks)window.utInitInfolinks()}function choose(value){try{localStorage.setItem(key,value);localStorage.setItem("ut-infolinks-consent-v1",value==="accept"?"yes":"no")}catch(e){}popup.hidden=true;if(value==="accept"){window.utOptionalConsent=true;start()}else if(window.utOptionalStarted){window.utOptionalConsent=false;location.reload()}}document.getElementById("ut-cookie-accept").onclick=function(){choose("accept")};document.getElementById("ut-cookie-reject").onclick=function(){choose("reject")};var privacyAccept=document.getElementById("ut-privacy-accept"),privacyReject=document.getElementById("ut-privacy-reject");if(privacyAccept)privacyAccept.onclick=function(){choose("accept")};if(privacyReject)privacyReject.onclick=function(){choose("reject")};if(choice==="accept")start();else if(choice!=="reject")popup.hidden=false})();</script>';
 let n=0;
 for(const entry of fs.readdirSync(root,{recursive:true})){
 const name=String(entry).split(path.sep).join('/');
 if(!/(^|\/)index\.html$/.test(name))continue;
 const file=path.join(root,name);let h=fs.readFileSync(file,'utf8');
 if(!/<\/head>/i.test(h)||!/<\/body>/i.test(h))continue;
 // Defer known remote advertising and analytics scripts, including private pages.
 h=h.replace(/<script\b([^>]*?)\bsrc="(https:\/\/(?:pagead2\.googlesyndication\.com|www\.googletagmanager\.com|abscloud\.org)\/[^"]+)"([^>]*)>\s*<\/script>/gi,(_,a,url,b)=>{
 const id=(a+' '+b).match(/\bid="([^"]+)"/)?.[1];
 return '<script type="text/plain" data-ut-optional-src="'+escapeAttr(url)+'"'+(id?' id="'+id+'"':'')+(/crossorigin=/i.test(a+b)?' data-ut-crossorigin="anonymous"':'')+'></script>';
 });
 h=h.replace(/<script>\s*window\.dataLayer\s*=\s*window\.dataLayer\s*\|\|\s*\[\];[\s\S]*?gtag\('config',\s*'[^']+'\);\s*<\/script>/g,m=>'<script>window.utInitAnalytics=function(){'+m.slice(8,-9)+'};</script>');
 h=h.replace(/<script>\(function\(\)\{var allowed=false;try\{allowed=localStorage\.getItem\('ut-infolinks-consent-v1'\)[\s\S]*?<\/script>/g,m=>'<script>window.utInitInfolinks=function(){'+m.slice(8,-9)+'};</script>');
 // Move the parser-dependent top banner into a deferred isolated frame.
 h=h.replace(/(<div id="ut-responsive-ad"[^>]*>)([\s\S]*?)<script>([\s\S]*?)<\/script><\/div>/g,(_,open,label,code)=>{
 const frame='<html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;padding:0;text-align:center;overflow:hidden}</style></head><body><script>'+code.replace('w>=768','w>=728').replace('w>=500','w>=468')+'</script></body></html>';
 return open.replace('>',' hidden data-ut-optional-ad>')+label+'<iframe title="Responsive display advertisement" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" style="width:100%;max-width:728px;height:90px;border:0;display:block;margin:auto" data-ut-optional-srcdoc="'+escapeAttr(frame)+'"></iframe></div>';
 });
 h=h.replace(/(<aside id="ut-(?:tool-display|home-secondary)-ad"[^>]*>)([\s\S]*?<\/aside>)/g,(_,a,body)=>a.replace('>',' hidden data-ut-optional-ad>')+body.replace(/\bsrcdoc="/g,'data-ut-optional-srcdoc="'));
 // Old privacy-only controls must use the same global choice.
 h=h.replace(/<section id="ut-ad-preferences">[\s\S]*?<\/section><script>[\s\S]*?<\/script>/g,'<section id="ut-ad-preferences"><h2>Advertising and analytics preferences</h2><p>You can change your consent here at any time. Rejecting stops optional advertising and analytics on subsequent page loads.</p><button type="button" id="ut-privacy-accept">Accept</button> <button type="button" id="ut-privacy-reject">Reject</button></section>');
 h=h.replace(/<\/head>/i,()=>gate+'</head>').replace(/<\/body>/i,()=>popup+runner+'</body>');
 if(!h.includes('id="ut-cookie-consent-popup"'))throw Error('Cookie popup missing: '+name);
 fs.writeFileSync(file,h);n++;
 }
 if(n<10)throw Error('Cookie popup coverage too small');
 }


 // Expand high-potential pages identified by Search Console with practical original examples.
 {
 const guides={
 'loan-calculator/':{title:'Loan Calculator – Compare Total Borrowing Cost',desc:'Compare personal loan offers by monthly payment and total interest with worked rupee examples, tenure trade-offs and fee limitations.',body:'<h2>Compare offers on total cost, not only instalment</h2><p>Enter the amount, annual interest rate and tenure in months. Illustrative example: ₹3,00,000 at 11% over 36 months costs about ₹9,822 a month and about ₹53,578 in interest before fees. Extending the same loan to 60 months lowers the instalment but increases total interest, so compare both numbers.</p><h2>Checklist before signing</h2><p>Confirm whether the rate is fixed or floating, processing and documentation fees, prepayment or foreclosure charges, insurance bundled into the loan, and the exact repayment schedule in the sanction letter. This estimate assumes equal monthly payments and no fees.</p>'},
 'mortgage-calculator/':{title:'Home Loan Calculator – Long-Tenure Mortgage Estimate',desc:'Estimate home loan monthly payment and lifetime interest for long tenures, with Indian cost exclusions such as stamp duty, registration and insurance.',body:'<h2>Long tenure means interest can exceed principal</h2><p>Illustrative example: ₹40,00,000 at 8.5% over 240 months gives a monthly payment of about ₹34,713. If the rate stayed unchanged for 20 years, total interest would be about ₹43,31,103 — more than the amount borrowed. Part-prepayment early in the tenure usually saves more interest than the same payment later.</p><h2>Costs this estimate excludes</h2><p>Stamp duty, registration, legal and valuation charges, home and loan insurance, processing fees and floating-rate resets are not included. Keep an emergency fund instead of using every rupee for a larger down payment, and verify the bank amortisation schedule.</p>'},
 'loan-interest-calculator/':{title:'Loan Interest Calculator – Total Interest Explained',desc:'See total interest, monthly payment and reducing-balance amortisation with a worked example and prepayment limitations.',body:'<h2>Where the interest goes</h2><p>Illustrative example: ₹1,00,000 at 10% over 36 months has a monthly payment of about ₹3,227 and total interest of about ₹16,162. In the first month roughly ₹833 of the payment is interest; by the final months most of the payment is principal, because interest is charged on the falling balance.</p><h2>Reducing interest</h2><p>A shorter tenure, lower rate or part-prepayment reduces total interest. Check prepayment charges and whether the lender reduces tenure or instalment after a part payment; reducing tenure usually saves more interest.</p>'},
 'recurring-deposit-calculator/':{title:'RD Calculator – Recurring Deposit Maturity India',desc:'Estimate recurring deposit maturity from monthly deposits with worked example, compounding, tax and missed-instalment limitations.',body:'<h2>Worked RD example</h2><p>Depositing ₹5,000 at each month-end for 24 months at 7% annual interest with monthly compounding matures at about ₹1,28,405. You deposit ₹1,20,000 and earn about ₹8,405 interest before tax.</p><h2>Bank rules to confirm</h2><p>Many banks compound RD interest quarterly, penalise missed instalments and apply a lower rate on premature closure. RD interest is taxable at your slab rate and TDS may apply. Confirm the exact compounding and penalty rules with your bank.</p>'},
 'percentage-change-calculator/':{title:'Percentage Change Calculator – Increase and Decrease',desc:'Calculate percentage increase or decrease between two values, understand why rises and falls are asymmetric, and avoid percentage-point mistakes.',body:'<h2>Formula and asymmetry</h2><p>Percentage change = (new − original) ÷ original × 100. A salary rising from ₹40,000 to ₹46,000 is a 15% increase. A price falling from ₹500 to ₹425 is a 15% decrease. Returning from ₹425 to ₹500 needs about a 17.6% increase, because the base is smaller.</p><h2>Percentage points are different</h2><p>If an interest rate moves from 8% to 9%, that is 1 percentage point and a 12.5% relative increase. Use the base value that the question actually asks about.</p>'},
 'learn/sap-b1/transaction-notification/':{

 title:'SAP B1 Transaction Notification SQL Examples',
 desc:'Learn SAP Business One Transaction Notification on SQL Server with object types, validation examples, error handling and a safe test checklist.',
 body:'<h2>How SBO_SP_TransactionNotification works</h2><p>SAP Business One calls this company-database procedure for supported business object transactions. A nonzero error returned by the procedure prevents the transaction from completing. On SQL Server, review the existing procedure and preserve its parameters, existing validations and final return statement. The examples here are learning snippets, not replacements for the complete procedure.</p><h3>Object and transaction types</h3><table><thead><tr><th>Object</th><th>Object type</th><th>Header table</th><th>Row table</th></tr></thead><tbody><tr><td>Sales order</td><td>17</td><td>ORDR</td><td>RDR1</td></tr><tr><td>Purchase order</td><td>22</td><td>OPOR</td><td>POR1</td></tr><tr><td>A/R invoice</td><td>13</td><td>OINV</td><td>INV1</td></tr><tr><td>A/P invoice</td><td>18</td><td>OPCH</td><td>PCH1</td></tr><tr><td>Business partner</td><td>2</td><td>OCRD</td><td>Not applicable</td></tr></tbody></table><p>Common transaction types include A for add and U for update. Cancellation, closing and other operations have different transaction types. Scope each rule deliberately so it does not unintentionally prevent legitimate cancellations or corrections.</p><h2>Example: require a customer reference on a sales order</h2><p>This example assumes SQL Server and a sales order with a single numeric DocEntry key. Insert a reviewed rule before the existing final return in a test company only. It checks the header customer reference without updating any business table. Confirm whether your business actually requires references for every customer before applying the rule.</p><pre style="overflow:auto"><code>IF @error = 0 AND @object_type = N&#39;17&#39; AND @transaction_type IN (N&#39;A&#39;, N&#39;U&#39;)&#10;BEGIN&#10;    IF EXISTS (&#10;        SELECT 1 FROM ORDR&#10;        WHERE DocEntry = TRY_CONVERT(int, @list_of_cols_val_tab_del)&#10;          AND ISNULL(LTRIM(RTRIM(NumAtCard)), N&#39;&#39;) = N&#39;&#39;&#10;    )&#10;    BEGIN&#10;        SET @error = -5001;&#10;        SET @error_message = N&#39;Enter customer reference before saving.&#39;;&#10;    END&#10;END</code></pre><p>TRY_CONVERT requires an appropriate SQL Server version and database compatibility level. This example is not intended for SAP HANA. Composite keys require different parsing; do not apply this DocEntry conversion to every object type.</p><h2>Test checklist before release</h2><ol><li>Back up the existing procedure definition and identify custom rules.</li><li>In a test company, save an order with a customer reference and verify normal behavior.</li><li>Try a blank reference and confirm the expected error appears.</li><li>Repeat with an update and verify unrelated documents, cancellation and closing are unaffected.</li><li>Review execution time and obtain business approval before production deployment.</li></ol><h2>Common troubleshooting</h2><p>If an error never appears, check the object type, transaction type and key value. If unrelated documents are blocked, look for missing conditions or overwritten error variables. If saving becomes slow, review query execution plans and avoid unnecessary full-table scans. Transaction Notification is not a substitute for authorization settings or approval workflows.</p><h2>Continue learning</h2><p><a href="/learn/sap-b1/fms/">Formatted Search examples</a> · <a href="/learn/sap-b1/sql-open-sales-orders/">Open sales order SQL report</a> · <a href="/learn/sap-b1/query-manager/">Query Manager</a></p><p>Examples are illustrative and have not been executed against your SAP company database. Verify your version and test company before use.</p>'
 },
 'learn/sap-b1/fms/':{
 title:'SAP B1 Formatted Search (FMS) SQL Examples',
 desc:'Learn SAP Business One formatted search on SQL Server with saved queries, item references, refresh settings, practical examples and troubleshooting.',
 body:'<h2>What is Formatted Search in SAP Business One?</h2><p>Formatted Search, also called user-defined values, can populate an editable field from a saved query. It is useful when a user needs a related value at the point of entering a business document. It is different from a report: the query result is assigned to a field on the current form. It does not independently post accounting entries or replace validation rules.</p><h2>Set up a formatted search</h2><ol><li>Open a test company and identify the target editable field, preferably a user-defined field.</li><li>Use View → System Information to inspect the source field or matrix item and column IDs. Actual IDs vary by form.</li><li>In Query Manager, create a saved read-only SELECT query and test it with a sample value.</li><li>With the target field selected, open User-Defined Values through Customization Tools. Select the saved query and configure automatic refresh only if appropriate.</li><li>Test new documents, existing documents and changes to the source field.</li></ol><p>Menu names and shortcuts vary by version and localization. Avoid assigning an automatic refresh rule to a field that will overwrite manually approved values.</p><h2>Example: look up a business partner group</h2><p>First test the following SQL Server query with a fictional business partner code in Query Manager. It returns the business partner group from the master data.</p><pre style="overflow:auto"><code>SELECT G.GroupName&#10;FROM OCRD AS C&#10;INNER JOIN OCRG AS G ON G.GroupCode = C.GroupCode&#10;WHERE C.CardCode = N&#39;C0001&#39;;</code></pre><p>For a formatted search on a document form, replace the fixed test code with the appropriate current-form value. One commonly used SQL Server form reference pattern is shown below. The item ID 4 is illustrative; confirm the actual field using System Information rather than assuming it works on every screen.</p><pre style="overflow:auto"><code>SELECT G.GroupName&#10;FROM OCRD AS C&#10;INNER JOIN OCRG AS G ON G.GroupCode = C.GroupCode&#10;WHERE C.CardCode = $[$4.0.0];</code></pre><p>Bind the result to a text user-defined field. If the customer changes, decide whether the target should refresh or retain its original value. Do not use automatic refresh when historical values should remain unchanged.</p><h2>Example: check an item master value</h2><p>A read-only query such as SELECT ItemName FROM OITM WHERE ItemCode = N&#39;I0001&#39; can be tested independently before replacing the example item code with the appropriate matrix field reference. Row-level references require the correct matrix item and column IDs; a header reference is not equivalent to the current row.</p><h2>Why a formatted search may fail</h2><table><thead><tr><th>Symptom</th><th>Check</th></tr></thead><tbody><tr><td>Empty result</td><td>Source field is populated and query returns a row.</td></tr><tr><td>Wrong value</td><td>Correct form item, matrix column and current row.</td></tr><tr><td>Multiple results</td><td>Filter by a unique business key; do not hide ambiguous data with arbitrary TOP 1.</td></tr><tr><td>Value resets on update</td><td>Review automatic refresh settings and business requirements.</td></tr><tr><td>SQL error</td><td>Check database platform, data types and field references.</td></tr></tbody></table><h2>Practice exercise</h2><p>Create a text UDF in a test sales order, populate the business partner group, then change the business partner and observe the result. Verify that posting is still controlled by normal SAP document validation. Keep screenshots and test results for your deployment record.</p><p><a href="/learn/sap-b1/transaction-notification/">Transaction Notification validation</a> · <a href="/learn/sap-b1/query-manager/">Query Manager</a> · <a href="/learn/sap-b1/sql-practice/">SQL Practice</a></p><p>These are illustrative SQL Server examples, not certified production configurations. Test on your SAP B1 version before implementation.</p>'
 },
 'salary-calculator/':{
 title:'In Hand Salary Calculator India – Monthly Take Home Pay',
 desc:'Estimate monthly take-home salary from gross pay and actual deductions. Understand CTC, payslip deductions and annual versus monthly amounts with examples.',
 body:'<h2>Calculate take-home salary from your payslip</h2><p>Enter monthly gross salary before employee deductions and the total actual monthly deductions. The result is gross salary minus deductions. Do not enter annual CTC in the monthly gross field.</p><h2>Worked salary example</h2><table><thead><tr><th>Payslip component</th><th>Illustrative monthly amount</th></tr></thead><tbody><tr><td>Gross salary</td><td>₹60,000</td></tr><tr><td>Employee PF</td><td>₹1,800</td></tr><tr><td>Tax withheld</td><td>₹3,000</td></tr><tr><td>Other deductions</td><td>₹200</td></tr><tr><td>Estimated take-home</td><td>₹55,000</td></tr></tbody></table><p>Enter ₹60,000 and ₹5,000 in the calculator. These deductions are fictional examples, not statutory rates. Actual PF, professional tax and income tax depend on applicable rules and individual circumstances.</p><h2>Why CTC differs from take-home salary</h2><p>Annual cost to company may include employer contributions, gratuity provisions, insurance and variable compensation. Dividing CTC by twelve does not necessarily give monthly gross pay. Use the monthly earnings and deductions shown on your offer breakdown or payslip. Reimbursements, bonuses and arrears can make a particular month different.</p><p>This estimator does not calculate tax or statutory contributions automatically. Use your payroll figures. For percentage-based comparisons, try the <a href="/percentage-calculator/">Percentage Calculator</a>.</p>'
 },
 'profit-margin-calculator/':{
 title:'Profit Margin Calculator – Gross Margin and Markup',
 desc:'Calculate gross profit margin from selling price and cost. Learn the difference between margin and markup with practical retail pricing examples.',
 body:'<h2>Gross profit margin formula</h2><p>Gross profit is selling price minus cost. Gross margin is gross profit divided by selling price, multiplied by 100. Use comparable amounts, such as prices excluding recoverable GST, when calculating a business margin.</p><h2>Retail pricing example</h2><p>A product costs ₹800 and sells for ₹1,000. Gross profit is ₹200 and gross margin is 20%. Markup is different: ₹200 divided by ₹800 equals 25%. A 25% markup does not produce a 25% margin.</p><h2>Work backward from a target margin</h2><p>For a target gross margin of 20%, divide cost by 0.80. A cost of ₹800 therefore requires a selling price of ₹1,000 before any additional costs not included in the input. If selling price is zero, percentage margin is undefined.</p><h2>Gross profit is not net profit</h2><p>Rent, salaries, delivery charges, payment fees and other expenses can reduce net profit. Decide which costs belong in your calculation and use the same basis for comparisons. Use the <a href="/gst-calculator/">GST Calculator</a> to separate tax-inclusive and exclusive amounts.</p>'
 },
 'fd-calculator/':{
 title:'FD Calculator India – Quarterly Compounding Examples',
 desc:'Estimate fixed deposit maturity with quarterly compounding. Understand annual interest rates, gross interest, tax exclusions and early withdrawal limitations.',
 body:'<h2>How fixed deposit maturity is estimated</h2><p>This calculator assumes a constant annual rate and quarterly compounding. For principal P, annual decimal rate r and duration t in years, maturity is P × (1 + r/4) raised to the power 4 × t. Gross interest is maturity minus principal.</p><h2>One-year worked example</h2><p>For ₹1,00,000 at an illustrative annual rate of 8%, quarterly compounding applies 2% per quarter. After four quarters the estimated maturity is ₹1,08,243.22, including ₹8,243.22 gross interest. The rate is an example, not a current bank offer.</p><h2>Cumulative versus periodic payout deposits</h2><p>A cumulative deposit reinvests interest under its terms. A periodic payout deposit pays interest out instead, so its cash flows differ from this estimate. Tax withholding, premature withdrawal penalties, bank-specific rounding and partial-period conventions are not modeled. Compare actual deposit terms before relying on the result.</p><p>For other compounding frequencies use the <a href="/bank-interest-calculator/">Bank Interest Calculator</a>. For ordinary account balances use the <a href="/savings-interest-calculator/">Savings Interest Calculator</a>.</p>'
 },
 'gst-calculator/':{
 title:'GST Calculator India – Inclusive and Exclusive Tax',
 desc:'Calculate GST on a taxable amount or extract GST from an inclusive price. Learn invoice calculations and rounding with practical Indian GST examples.',
 body:'<h2>Adding GST to a taxable price</h2><p>For an illustrative taxable value of ₹2,500 and a GST rate of 18%, tax is ₹450 and the total is ₹2,950. Multiply taxable value by rate divided by 100. Confirm the actual applicable rate for your goods or services.</p><h2>Extracting GST from an inclusive price</h2><p>If ₹2,950 already includes 18% GST, divide by 1.18 to obtain ₹2,500 taxable value. Subtract this from the inclusive total to obtain ₹450 tax. Multiplying the inclusive amount by 18% would overstate the tax.</p><h2>Invoice reconciliation example</h2><p>For an eligible intra-state supply at 18%, the illustrative ₹450 tax may be split into ₹225 CGST and ₹225 SGST. An applicable inter-state supply instead uses IGST. The place of supply and tax treatment must be determined separately; this calculator does not classify transactions.</p><p>Invoice-level and line-level rounding can produce small differences. Exempt supplies, reverse charge and input tax credit eligibility require separate assessment. See the <a href="https://www.gst.gov.in/">official GST portal</a> for applicable rules and use the <a href="/profit-margin-calculator/">Profit Margin Calculator</a> for pricing comparisons.</p>'
 },
 'emi-calculator/':{
 title:'EMI Calculator – Monthly Loan Payment Examples',
 desc:'Estimate fixed-rate monthly loan instalments and understand principal, interest, repayment duration and fees with practical examples.',
 body:'<h2>How a monthly loan instalment works</h2><p>A standard reducing-balance EMI includes interest on the outstanding principal and repayment of part of that principal. With a fixed rate and equal instalments, the interest portion normally falls as the balance reduces.</p><h2>Worked example</h2><p>A ₹1,20,000 loan at an illustrative annual rate of 12% for 12 months has a monthly rate of 1%. The estimated EMI is ₹10,661.85. First-month interest is ₹1,200 and approximately ₹9,461.85 reduces principal. Actual lender rounding may differ.</p><h2>Comparing repayment periods</h2><p>A longer term generally reduces the monthly payment at the same rate but increases total interest. Compare both the instalment and total repayment, not just affordability in the first month. A zero-interest loan has equal principal instalments if there are no fees.</p><p>Processing charges, insurance, floating-rate changes, irregular first periods and prepayments are excluded. Use your lender repayment schedule for contractual figures. Compare deposit growth separately with the <a href="/fd-calculator/">FD Calculator</a>.</p>'
 },
 'percentage-calculator/':{
 title:'Percentage Calculator – Discounts and Percentage Change',
 desc:'Calculate a percentage of a number and understand percentage change, percentage points and reverse calculations through worked examples.',
 body:'<h2>Find a percentage of a number</h2><p>Multiply the number by the percentage and divide by 100. For example, 15% of ₹2,400 is ₹360. If this is a discount, subtract ₹360 to obtain ₹2,040.</p><h2>Percentage change uses a different formula</h2><p>If a price rises from ₹800 to ₹1,000, the change is ₹200 divided by the original ₹800, multiplied by 100, or 25%. A fall from ₹1,000 back to ₹800 is 20%, not 25%. The starting value matters. Percentage change from zero is undefined.</p><h2>Percentage points and reverse calculations</h2><p>A rate rising from 10% to 15% increases by five percentage points, or 50% relative to the original rate. To recover the original price after a 20% discount, divide the final price by 0.80. These are separate calculations from the percentage-of-number tool above.</p><p>For business pricing use the <a href="/profit-margin-calculator/">Profit Margin Calculator</a>; for tax-inclusive prices use the <a href="/gst-calculator/">GST Calculator</a>.</p>'
 },
 'simple-interest-calculator/':{
 title:'Simple Interest Calculator – Principal, Rate and Time',
 desc:'Calculate simple interest without compounding and compare borrowing costs using worked examples with annual rates and fractional years.',
 body:'<h2>Calculate interest without compounding</h2><p>Simple interest equals principal multiplied by the annual percentage rate and duration in years, divided by 100. For ₹50,000 at 8% for three years, interest is ₹12,000 and the combined amount is ₹62,000.</p><h2>Convert months into years</h2><p>For six months use 0.5 years. At the same principal and rate, six months produces ₹2,000 interest. Do not enter six as the duration if the input expects years.</p><h2>When this calculation is unsuitable</h2><p>Reducing-balance loans charge interest on outstanding principal, while compound deposits reinvest interest. Neither is equivalent to simple interest on an unchanged principal. Fees and day-count conventions are excluded. Compare with the <a href="/compound-interest-calculator/">Compound Interest Calculator</a> and <a href="/emi-calculator/">EMI Calculator</a>.</p>'
 },
 'compound-interest-calculator/':{
 title:'Compound Interest Calculator – Annual Growth Examples',
 desc:'Estimate annual compound interest and understand reinvestment, time horizons and the difference between simple and compound interest.',
 body:'<h2>How annual compounding works</h2><p>Interest is added to principal after each annual period, so subsequent interest is calculated on the increased balance. For ₹10,000 at 10% annually, the first year ends at ₹11,000 and the second at ₹12,100. Total interest is ₹2,100.</p><h2>Compare with simple interest</h2><p>At the same rate and duration simple interest is ₹2,000. The ₹100 difference is interest earned on previously credited interest. The formula for annual compounding is principal multiplied by (1 + annual decimal rate) raised to the number of years.</p><h2>Understand the assumptions</h2><p>This tool assumes a constant rate, annual compounding and no additional deposits or withdrawals. Actual investments may fluctuate and taxes may reduce returns. For quarterly deposit compounding use the <a href="/fd-calculator/">FD Calculator</a>.</p>'
 },
 'discount-calculator/':{
 title:'Discount Calculator – Sale Price and Stacked Discounts',
 desc:'Calculate a sale price after a percentage discount and learn how successive discounts and reverse price calculations work.',
 body:'<h2>Calculate the sale price</h2><p>For an original price of ₹2,500 and a 20% discount, savings are ₹500 and the sale price is ₹2,000. Multiply the original price by the discount percentage divided by 100, then subtract the savings.</p><h2>Two discounts are not always additive</h2><p>A 20% discount followed by a further 10% discount reduces ₹2,500 to ₹2,000 and then ₹1,800. The combined discount is 28%, not 30%. Apply each discount to the price remaining after the previous one.</p><h2>Check the actual checkout total</h2><p>Shipping, tax, minimum purchase conditions and coupon limits may change the payable amount. To reverse a 20% discount, divide the discounted price by 0.80. For tax calculations use the <a href="/gst-calculator/">GST Calculator</a>.</p>'
 },
 'average-calculator/':{
 title:'Average Calculator – Arithmetic Mean with Examples',
 desc:'Calculate the arithmetic mean of a list of numbers. Learn the sum divided by count formula, marks examples, zero values and weighted average limitations.',
 body:'<h2>How to calculate an average</h2><p>Add all the numbers and divide their sum by the number of values. For example, 12, 18 and 24 have a sum of 54 and a count of 3, giving an average of 18.</p><h2>Average marks example</h2><p>Five equally weighted marks of 65, 72, 80, 75 and 88 total 380. The average is 76. If every subject is out of 100, this also equals 76%. For different maximum marks, use total marks obtained divided by total possible marks to calculate the overall percentage.</p><h2>Common mistakes</h2><p>Include zero when it is a genuine observation. Do not treat missing data as zero unless your calculation explicitly requires it. An arithmetic mean gives every observation equal weight; a weighted mean instead multiplies each value by its weight and divides by the sum of weights.</p><p>For marks and discounts, use the <a href="/percentage-calculator/">Percentage Calculator</a>.</p>'
 },
 'bank-interest-calculator/':{
 title:'Bank Interest Calculator – Compound Deposit Interest',
 desc:'Estimate deposit interest using annual rate, years and compounding frequency. Compare annual and quarterly compounding with practical rupee examples.',
 body:'<h2>How bank deposit compounding works</h2><p>For a fixed principal P, annual decimal rate r, n compounding periods per year and t years, the estimated maturity amount is P × (1 + r/n) raised to the power n × t. Interest is the maturity amount minus the original deposit.</p><h2>Worked example in rupees</h2><p>For a deposit of ₹1,00,000 at an illustrative annual rate of 7% for one year, annual compounding gives ₹7,000 interest. Quarterly compounding gives approximately ₹7,185.90 interest. These examples assume no withdrawals, fees or tax deductions.</p><h2>Simple interest versus compound interest</h2><p>Simple interest is calculated on the original principal. Compound interest also includes previously accumulated interest. Actual bank products may use different day-count conventions, payout schedules and premature withdrawal rules. Enter the applicable rate from your bank rather than treating the example as a current offer.</p><p>For daily balance estimates use the <a href="/savings-interest-calculator/">Savings Account Interest Calculator</a>, or compare a term deposit with the <a href="/fd-calculator/">FD Calculator</a>.</p>'
 },
 'savings-interest-calculator/':{
 title:'Savings Account Interest Calculator India',
 desc:'Estimate daily, monthly or yearly savings account interest using balance, annual interest rate and days. Includes worked examples and calculation limitations.',
 body:'<h2>How to calculate savings account interest</h2><p>Enter the average balance in your account, the annual interest rate as a percentage, and the number of days. This calculator estimates simple interest for a constant balance using a 365-day year. It does not fetch bank rates or compound periodic interest credits.</p><p><strong>Formula:</strong> Interest = average balance × annual interest rate ÷ 100 × days ÷ 365.</p><h3>Monthly savings interest example</h3><p>Suppose you maintain a balance of ₹50,000 at an illustrative annual rate of 3%. For 30 days, estimated interest is ₹50,000 × 0.03 × 30 ÷ 365 = ₹123.29. For a full 365-day year at the same balance and rate, the simple interest is ₹1,500.</p><table><thead><tr><th>Balance</th><th>Illustrative rate</th><th>30-day interest</th><th>365-day interest</th></tr></thead><tbody><tr><td>₹10,000</td><td>3%</td><td>₹24.66</td><td>₹300</td></tr><tr><td>₹50,000</td><td>3%</td><td>₹123.29</td><td>₹1,500</td></tr><tr><td>₹1,00,000</td><td>4%</td><td>₹328.77</td><td>₹4,000</td></tr></tbody></table><h2>When your balance changes</h2><p>If the interest rate is constant, calculate the average daily balance for the selected period or calculate each balance interval separately and add the results. For example, 10 days at ₹20,000 and 20 days at ₹50,000 give an average balance of ₹40,000 over 30 days. At 3%, estimated interest is ₹98.63. If the bank applies tiered rates or changes the rate during the period, calculate the applicable intervals separately.</p><h2>Frequently asked questions</h2><h3>Is 3% interest per month or per year?</h3><p>The calculator expects an annual percentage. A 3% annual rate is not 3% every month.</p><h3>Does the calculator include tax?</h3><p>No. The estimate is gross interest before tax or other adjustments. Check your bank statement and applicable tax rules for your situation.</p><h3>Why is the actual credit different?</h3><p>Daily balance changes, rate tiers, rounding, leap-year conventions and the interest credit schedule may cause differences. Confirm the applicable terms with your bank. Example rates on this page are illustrative, not current bank offers.</p><p>For compounding estimates, try the <a href="/bank-interest-calculator/">Bank Interest Calculator</a> or the <a href="/fd-calculator/">Fixed Deposit Calculator</a>.</p>'
 }
 };
 for(const [slug,v] of Object.entries(guides)){
 const f=path.join(root,slug,'index.html');let h=fs.readFileSync(f,'utf8');
 const block='<section id="ut-practical-guide" style="max-width:900px;margin:24px auto;line-height:1.65;overflow-wrap:anywhere"><style>#ut-practical-guide table{width:100%;border-collapse:collapse;font-size:14px}#ut-practical-guide th,#ut-practical-guide td{border:1px solid #94a3b8;padding:7px;text-align:left}#ut-practical-guide pre{white-space:pre;overflow:auto;max-width:100%}</style>'+v.body+'</section>';
 const guideAnchor=slug.startsWith('learn/')?'<h2>Continue learning</h2>':'<h2>Explore more tools</h2>';
 if(!h.includes(guideAnchor))throw Error('Guide anchor missing '+slug);
 h=h.replace(guideAnchor,()=>block+guideAnchor);
 const title=v.title+' | USETOOLBENCH';
 h=h.replace(/<title>[^<]*<\/title>/i,()=>'<title>'+title+'</title>');
 h=h.replace(/(<meta\b[^>]*(?:name|property)="(?:og:title|twitter:title)"[^>]*content=")[^"]*(")/gi,(_,a,b)=>a+title+b);
 h=h.replace(/(<meta\b[^>]*(?:name|property)="(?:description|og:description|twitter:description)"[^>]*content=")[^"]*(")/gi,(_,a,b)=>a+v.desc+b);
 if(!h.includes('id="ut-practical-guide"'))throw Error('Guide missing '+slug);
 fs.writeFileSync(f,h);
 }
 }

 // Final normalization after all HTML transformations.
 {
 const f=path.join(root,'learn','index.html');let h=fs.readFileSync(f,'utf8');
 const menu='<nav class="ut-lesson-nav" aria-label="Tutorials">'+[['sap-s4hana','SAP S/4HANA Modules'],...lessons.map(([slug,title])=>[slug,title+' Tutorial'])].map(([slug,title])=>'<a style="display:flex;align-items:center;box-sizing:border-box;width:100%;min-height:56px;margin:0;padding:10px 12px;font-size:15px;font-weight:600;line-height:1.35;text-align:left;border:1px solid #dbe6f5;border-radius:8px;background:#fff;color:#244b7b;text-decoration:none" href="/learn/'+slug+'/">'+title+'</a>').join('')+'</nav>';
 const panel=/<section class="panel">[\s\S]*?<\/section>/i;
 if(!panel.test(h))throw Error('Learning directory panel missing');
 h=h.replace(panel,()=>'<section class="panel">'+menu+'</section>');
 fs.writeFileSync(f,h);
 }

 // Remove redundant automatic navigation from learning pages only.
 {
 const walkLearn=(dir)=>{for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,entry.name);if(entry.isDirectory()){walkLearn(f);continue;}if(entry.name!=='index.html')continue;let h=fs.readFileSync(f,'utf8');h=h.replace(/<h2>Continue learning<\/h2>\s*<nav\b[^>]*>[\s\S]*?<\/nav>/gi,'');h=h.replace(/<section\b[^>]*aria-label="Related resources"[^>]*>[\s\S]*?<\/section>/gi,'');fs.writeFileSync(f,h);}};
 walkLearn(path.join(root,'learn'));
 }

// Final learning design rules, after shared SEO and theme transformations.
{
 const finalLearningCss="body[data-kind=learn] main{width:100%;box-sizing:border-box;max-width:1320px;margin-inline:auto}body[data-kind=learn] .lesson-layout{display:grid;grid-template-columns:260px minmax(0,1fr);gap:24px;align-items:start}body[data-kind=learn] .lesson-layout>article,body[data-kind=learn] .lesson-layout>aside{min-width:0;box-sizing:border-box}body[data-kind=learn] .lesson-layout>article:only-child{grid-column:1/-1}body[data-kind=learn] .ut-lesson-nav{display:grid!important;grid-template-columns:minmax(0,1fr);gap:8px!important;margin:0;padding:0}body[data-kind=learn] .ut-lesson-nav>a{display:flex!important;align-items:center;min-height:56px;width:100%;box-sizing:border-box;margin:0!important;padding:10px 12px!important;font-size:15px!important;font-weight:600!important;line-height:1.35!important;text-align:left;white-space:normal;overflow-wrap:anywhere;border:1px solid #dbe6f5!important;border-radius:8px;background:#fff;color:#244b7b;text-decoration:none}body[data-kind=learn] article textarea{display:block;width:100%;min-height:150px;box-sizing:border-box;padding:12px;font:14px/1.6 monospace;resize:vertical;border:1px solid #a8bdd5;border-radius:8px;background:#fff;color:#173e62}body[data-kind=learn] article label{display:block;margin:12px 0 8px;font-weight:600}body[data-kind=learn] article iframe{display:block;max-width:100%;box-sizing:border-box;border-radius:8px}body[data-kind=learn] article pre{max-width:100%;box-sizing:border-box;overflow:auto}body[data-kind=learn] article section{min-width:0;overflow-wrap:anywhere}body[data-kind=learn] .coursebar{display:flex;flex-wrap:wrap;gap:8px}body[data-kind=learn] .coursebar a{font-size:14px;line-height:1.4;padding:10px 12px;white-space:nowrap}@media(max-width:760px){body[data-kind=learn] .lesson-layout{grid-template-columns:minmax(0,1fr);gap:16px}body[data-kind=learn] main{padding:14px}body[data-kind=learn] .coursebar{flex-wrap:nowrap;overflow-x:auto}body[data-kind=learn] .lesson-layout>aside{padding:12px}}";
 const normalizeLearnDesign=(dir)=>{for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,entry.name);if(entry.isDirectory()){normalizeLearnDesign(f);continue;}if(entry.name!=='index.html')continue;let h=fs.readFileSync(f,'utf8');if(!h.includes('</head>'))throw Error('Missing learning head: '+f);h=h.replace('</head>',()=>'<style id="ut-final-learning-design">'+finalLearningCss+'</style></head>');h=h.replace(/<h2\b[^>]*>\s*Continue learning\s*<\/h2>\s*<nav\b[^>]*>[\s\S]*?<\/nav>/gi,'').replace(/<section\b[^>]*aria-label="Related resources"[^>]*>[\s\S]*?<\/section>/gi,'');fs.writeFileSync(f,h);}};
 normalizeLearnDesign(path.join(root,'learn'));
}

// Learning-only editorial theme and chapter navigation.
{const theme="body[data-kind=learn]{background:#fff;color:#20252b;font-family:Arial,sans-serif}body[data-kind=learn] header{background:#fff;position:static;box-shadow:none;border-bottom:1px solid #ddd}body[data-kind=learn] .coursebar{background:#282a35;display:flex;flex-wrap:nowrap;overflow-x:auto;gap:0;padding:0}body[data-kind=learn] .coursebar a{color:white;border-radius:0;padding:14px 20px;text-decoration:none}body[data-kind=learn] .coursebar a[aria-current=page]{background:#087d56}body[data-kind=learn] main{max-width:1440px;padding:24px}body[data-kind=learn] h1{color:#20252b;letter-spacing:normal}body[data-kind=learn] .lesson-layout{grid-template-columns:250px minmax(0,1fr);gap:32px}body[data-kind=learn] .lesson-layout>aside{background:#e7e9eb;border:0;border-radius:0;box-shadow:none;padding:16px 0;position:sticky;top:12px;max-height:85vh;overflow:auto}body[data-kind=learn] aside h2{padding:0 16px;font-size:21px}body[data-kind=learn] aside .ut-lesson-nav{gap:0!important}body[data-kind=learn] aside .ut-lesson-nav>a{border:0!important;border-radius:0;background:transparent;color:#20252b;min-height:42px;padding:9px 16px!important;font-weight:400!important}body[data-kind=learn] aside .ut-lesson-nav>a:hover{background:#cdd2d5}body[data-kind=learn] aside .ut-lesson-nav>a[aria-current=location]{background:#087d56;color:#fff}body[data-kind=learn] article{line-height:1.7}body[data-kind=learn] article section{border-bottom:1px solid #ddd;padding-bottom:24px}body[data-kind=learn] article pre,body[data-kind=learn] article textarea{background:#f5f6f7;border-left:4px solid #087d56;color:#20252b}body[data-kind=learn] button,body[data-kind=learn] .ut-chapter-step{background:#087d56;color:white;border-radius:5px;padding:10px 18px;font-weight:600;text-decoration:none;display:inline-block}body[data-kind=learn] .ut-chapter-controls{display:flex;justify-content:space-between;gap:12px;margin:16px 0}body[data-kind=learn] .panel{background:#f5f6f7;border-color:#ddd;box-shadow:none;border-radius:6px}@media(max-width:760px){body[data-kind=learn] main{padding:14px}body[data-kind=learn] .lesson-layout{grid-template-columns:minmax(0,1fr);gap:16px}body[data-kind=learn] .lesson-layout>aside{position:static;max-height:280px}body[data-kind=learn] .coursebar a{padding:12px 15px}}",script="(()=>{const path=location.pathname;document.querySelectorAll('.coursebar a').forEach(a=>{if(path.startsWith(a.getAttribute('href')))a.setAttribute('aria-current','page')});const links=[...document.querySelectorAll('aside .ut-lesson-nav a[href^=\"#\"]')];const sections=links.map(a=>document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);sections.forEach((section,i)=>{const nav=document.createElement('nav');nav.className='ut-chapter-controls';nav.setAttribute('aria-label','Chapter navigation');for(const [j,label] of [[i-1,'‹ Previous'],[i+1,'Next ›']]){if(sections[j]){const a=document.createElement('a');a.className='ut-chapter-step';a.href='#'+sections[j].id;a.textContent=label;nav.append(a)}else nav.append(document.createElement('span'))}section.append(nav)});function active(){const hash=location.hash||links[0]?.getAttribute('href');links.forEach(a=>{if(a.getAttribute('href')===hash)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}addEventListener('hashchange',active);active()})();";const apply=(dir)=>{for(const e of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,e.name);if(e.isDirectory()){apply(f);continue}if(e.name!=='index.html')continue;let h=fs.readFileSync(f,'utf8');h=h.replace('</head>',()=>'<style id="ut-editorial-learning">'+theme+'</style></head>').replace('</body>',()=>'<script>'+script+'</script></body>');fs.writeFileSync(f,h)}};apply(path.join(root,'learn'));}

 
 // Single authoritative learning template for general courses.
 {
 const slugify=t=>t.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 const courses=[...Object.entries(utCourses).map(([id,chapters])=>({id,chapters:chapters.map(c=>({id:slugify(c[0]),title:c[0],desc:c[1],code:c[2],practice:c[3]}))})),{id:'excel',chapters:excelChapters.map(c=>({id:c[0],title:c[1],desc:c[2],code:c[3],result:c[4],practice:c[5]}))}];
 const subjects=[['html','HTML'],['css','CSS'],['javascript','JavaScript'],['sql','SQL'],['python','Python'],['excel','Excel'],['sap-b1','SAP B1'],['sap-s4hana','SAP S/4HANA']];
 const css='*{box-sizing:border-box}body{margin:0;font:16px/1.65 Arial,sans-serif;color:#20252b;background:white}header{padding:12px 24px;display:flex;gap:24px;align-items:center}a{color:inherit}header a{text-decoration:none}.brand{font-weight:800;color:#087d56}.subjects{display:flex;background:#282a35;overflow:auto;white-space:nowrap}.subjects a{padding:12px 20px;color:white;text-decoration:none}.subjects a.active,.chapters a.active{background:#087d56;color:white}.layout{display:grid;grid-template-columns:250px minmax(0,1fr);min-height:80vh}aside{background:#e7e9eb;padding:20px 0}aside h2{font-size:20px;padding:0 16px;margin:0 0 12px}.chapters a{display:block;padding:9px 16px;text-decoration:none}.chapters a:hover{background:#cdd2d5;color:#20252b}main{max-width:1000px;width:100%;padding:28px 40px}h1{font-size:36px;line-height:1.2;margin:0 0 20px}.steps{display:flex;justify-content:space-between;gap:12px;margin:20px 0}.steps a,button{background:#087d56;color:white;padding:10px 18px;border:0;border-radius:5px;text-decoration:none;font:inherit;cursor:pointer}.example{background:#e7e9eb;padding:20px;border-radius:6px}pre,textarea{white-space:pre-wrap;overflow-wrap:anywhere;width:100%;background:white;border:0;border-left:4px solid #087d56;padding:14px;font:15px/1.5 monospace;color:#20252b}iframe{width:100%;height:150px;background:white;border:1px solid #bbb}footer{padding:20px;text-align:center;border-top:1px solid #ddd}@media(max-width:760px){header{padding:12px;gap:12px;flex-wrap:wrap}.layout{grid-template-columns:1fr}aside{max-height:220px;overflow:auto}main{padding:20px}h1{font-size:28px}}';
 const urls=new Set();
 for(const course of courses){
 const {id,chapters}=course,label=subjects.find(x=>x[0]===id)[1],home='/learn/'+id+'/';
 const routes=chapters.map(c=>home+c.id+'/');
 for(let i=0;i<chapters.length;i++){
 const c=chapters[i],run=['html','css','javascript'].includes(id);
 const steps='<nav class="steps" aria-label="Chapter navigation">'+(i?'<a href="'+routes[i-1]+'">‹ Previous</a>':'<a href="/learn/">‹ Tutorials</a>')+(i+1<routes.length?'<a href="'+routes[i+1]+'">Next ›</a>':'<a href="/learn/">All tutorials ›</a>')+'</nav>';
 const example=run?'<label for="editor">Edit example</label><textarea id="editor" rows="8">'+esc(c.code)+'</textarea><button id="run" type="button">Run example</button><iframe id="output" title="Example output" sandbox="allow-scripts"></iframe><script>document.getElementById("run").onclick=()=>{document.getElementById("output").srcdoc=document.getElementById("editor").value};</script>':'<pre><code>'+esc(c.code)+'</code></pre><p>Practice in '+(id==='excel'?'a blank Excel workbook':'your local '+label+' environment')+'.</p>';
 const render=route=>{const isHome=route===home;const pageTitle=isHome?label+' Tutorial':label+' '+c.title;const description=isHome?'Learn '+label+' through '+chapters.length+' practical chapters, worked examples and exercises. Choose a topic to begin.':c.desc;const schema={'@context':'https://schema.org','@type':isHome?'CollectionPage':'WebPage','name':pageTitle,'description':description,'url':base+route,'inLanguage':'en','isPartOf':{'@type':'WebSite','name':'USETOOLBENCH','url':base+'/'}};return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="google-adsense-account" content="ca-pub-1634438933230522"><title>'+esc(pageTitle)+' | USETOOLBENCH</title><meta name="description" content="'+esc(description)+'"><link rel="canonical" href="'+esc(base+route)+'"><meta name="robots" content="index,follow,max-image-preview:large"><script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script><style>'+css+'</style></head><body><header><a class="brand" href="/">USETOOLBENCH</a><a href="/tools/">All tools</a><a href="/learn/">Learn</a></header><nav class="subjects" aria-label="Subjects">'+subjects.map(([key,name])=>'<a '+(key===id?'class="active" aria-current="true" ':'')+'href="/learn/'+key+'/">'+name+'</a>').join('')+'</nav><div class="layout"><aside><h2>'+label+' Tutorial</h2><nav class="chapters" aria-label="Chapters">'+chapters.map((x,j)=>'<a '+(!isHome&&j===i?'class="active" aria-current="page" ':'')+'href="'+routes[j]+'">'+esc(x.title)+'</a>').join('')+'</nav></aside><main><h1>'+esc(pageTitle)+'</h1>'+(isHome?'<p>'+esc(description)+'</p><h2>Choose a chapter</h2><ol>'+chapters.map((chapter,j)=>'<li><a href="'+esc(routes[j])+'">'+esc(chapter.title)+'</a><p>'+esc(chapter.desc)+'</p></li>').join('')+'</ol><p><a href="'+esc(routes[0])+'">Start the first lesson</a></p>':steps+'<p>'+esc(c.desc)+'</p><section class="example"><h2>Example</h2>'+example+'</section>'+(c.result?'<p><strong>Expected result:</strong> '+esc(c.result)+'</p>':'')+'<h2>Practice exercise</h2><p>'+esc(c.practice)+'</p>'+steps)+'</main></div><footer><a href="/about/">About</a> · <a href="/privacy/">Privacy</a> · <a href="/terms/">Terms</a> · <a href="/contact/">Contact</a></footer></body></html>';};
 for(const route of i===0?[home,routes[i]]:[routes[i]]){const dir=path.join(root,route.slice(1));fs.mkdirSync(dir,{recursive:true});const html=render(route);if((html.match(/<h1>/g)||[]).length!==1||(html.match(/class="chapters"/g)||[]).length!==1)throw Error('Learning template invalid '+route);fs.writeFileSync(path.join(dir,'index.html'),html);urls.add(base+route);}
 }
 }
 const sm=path.join(root,'sitemap.xml');let xml=fs.readFileSync(sm,'utf8');for(const url of urls)if(!xml.includes('<loc>'+url+'</loc>'))xml=xml.replace('</urlset>','<url><loc>'+url+'</loc></url></urlset>');fs.writeFileSync(sm,xml);
 }

 // Learning-only header: keep brand, move utility and policy navigation out of header.
 {
 const clean=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=path.join(d,e.name);if(e.isDirectory()){clean(f);continue}if(e.name!=='index.html')continue;let h=fs.readFileSync(f,'utf8');h=h.replace(/<header\b[^>]*>[\s\S]*?<\/header>/i,()=>'<header style="padding:12px 24px;background:white"><a href="/" style="font-weight:800;color:#087d56;text-decoration:none">USETOOLBENCH</a></header>');fs.writeFileSync(f,h)}};clean(path.join(root,'learn'));
 }

 // Site-wide compact generated-page header; retain functional navigation and footer policies.
 {
 const walk=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=path.join(d,e.name);if(e.isDirectory()){walk(f);continue}if(e.name!=='index.html')continue;let h=fs.readFileSync(f,'utf8');if(!/<header\b/i.test(h))continue;h=h.replace(/(<header\b[^>]*>)([\s\S]*?)(<\/header>)/i,(_,a,b,c)=>a+b.replace(/<a\b[^>]*href=["'](?:https:\/\/usetoolbench\.in)?\/(?:privacy|about|terms)\/?["'][^>]*>[\s\S]*?<\/a>/gi,'').replace(/(?:·\s*){2,}/g,'· ').replace(/·\s*(?=<\/nav>|$)/g,'')+c);fs.writeFileSync(f,h)}};walk(root);
 }

 // Publisher transparency pages and universal footer.
 {
 const info=[
 ['about','About Us','<h2>Our purpose</h2><p>USETOOLBENCH provides online document, image, calculation and educational utilities for everyday work and study.</p><h2>How to use our services</h2><p>Choose a tool, review its instructions and verify the result. Learning examples are intended for practice, not official certification.</p><h2>Funding and feedback</h2><p>The website may display advertising to support operations. Report errors through our contact page.</p>'],
 ['privacy','Privacy Policy','<h2>Information and processing</h2><p>Some tools process files locally; others may require server processing. Do not submit confidential documents unless you understand the tool’s processing method. Hosting services may process IP addresses and access logs.</p><h2>Analytics and advertising</h2><p>Analytics and advertising providers may use cookies, device identifiers and IP addresses to measure usage, prevent fraud and serve ads. Google and its partners may use cookies to personalize advertising. See <a href="https://policies.google.com/technologies/partner-sites">how Google uses information from partner sites</a> and <a href="https://myadcenter.google.com/">Google ad settings</a>.</p><h2>Choices and requests</h2><p>Manage cookies through browser settings and any consent controls presented on the site. Contact us for privacy questions or requests concerning your information.</p><h2>Retention</h2><p>Retention depends on the tool and service provider. We do not promise a specific deletion period unless stated for that service.</p>'],
 ['terms','Terms of Service','<h2>Acceptable use</h2><p>Use the services lawfully and only with files and data you are authorized to process. Do not interfere with service availability or attempt to bypass security controls.</p><h2>Results and availability</h2><p>Tools and educational material are provided as available. Results may contain errors or differ from professional software. Keep originals and independently verify important outputs.</p><h2>Third-party services</h2><p>External links and advertisements are subject to their providers’ terms. Nothing on this site overrides rights provided by applicable law.</p>'],
 ['disclaimer','Disclaimer','<h2>Financial estimates</h2><p>Calculators provide illustrative estimates, not financial, tax or legal advice. Actual rates, fees and obligations may differ.</p><h2>Documents and education</h2><p>Review converted files before relying on them. SAP and programming examples are educational and should be tested in an authorized environment. USETOOLBENCH is not an official SAP training provider.</p>'],
 ['cookie-policy','Cookie Policy','<h2>Types of cookies</h2><p>Cookies and similar technologies may support essential functionality, analytics and advertising. Third-party providers may use their own identifiers.</p><h2>Managing preferences</h2><p>Use available site consent controls and browser settings to manage cookies. Blocking some cookies may affect functionality. For Google advertising preferences visit <a href="https://myadcenter.google.com/">My Ad Center</a>.</p>'],
 ['editorial-policy','Editorial Policy','<h2>Content standards</h2><p>Our goal is to provide useful explanations, worked examples and clear limitations. Educational content should distinguish examples from real-world results and avoid unsupported claims.</p><h2>Corrections</h2><p>Readers can report errors through the contact page. Content may be revised as tools, standards and software change.</p><h2>Advertising</h2><p>Advertisements are separate from educational explanations and tool results.</p>'],
 ['help','Help and FAQ','<h2>How do I use a tool?</h2><p>Select a tool, follow its instructions, enter supported inputs and review the output before saving.</p><h2>Why is my PDF not opening?</h2><p>Check that it is a valid PDF and not a renamed file. Password protection and damaged files can prevent processing.</p><h2>Are calculations exact?</h2><p>Results depend on your inputs and the assumptions stated by the calculator.</p><h2>How do I report an issue?</h2><p>Use the contact page and describe the tool, error and browser. Do not include passwords or confidential files.</p>']
 ];
 for(const [id,title,body] of info){if(['about','privacy','terms'].includes(id))continue;const f=path.join(root,id,'index.html');if(fs.existsSync(f)){let h=fs.readFileSync(f,'utf8');h=h.replace(/<h1[^>]*>[\s\S]*?<\/h1>/i,m=>m+'<section class="publisher-information">'+body+'</section>');fs.writeFileSync(f,h)}else page(id,title,title+' information for USETOOLBENCH users.',body);}
 const links=[['about','About'],['privacy','Privacy'],['terms','Terms'],['contact','Contact'],['disclaimer','Disclaimer'],['cookie-policy','Cookie Policy'],['editorial-policy','Editorial Policy'],['help','Help & FAQ']];
 const footer='<footer style="padding:24px;text-align:center;border-top:1px solid #ddd"><nav aria-label="Website information" style="display:flex;flex-wrap:wrap;justify-content:center;gap:12px">'+links.map(([id,title])=>'<a href="/'+id+'/">'+esc(title)+'</a>').join('')+'</nav><p>© USETOOLBENCH</p></footer>';
 const walk=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=path.join(d,e.name);if(e.isDirectory()){walk(f);continue}if(e.name!=='index.html')continue;let h=fs.readFileSync(f,'utf8');h=/<footer\b/i.test(h)?h.replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/i,()=>footer):h.replace('</body>',()=>footer+'</body>');fs.writeFileSync(f,h)}};walk(root);
 const sm=path.join(root,'sitemap.xml');let xml=fs.readFileSync(sm,'utf8');for(const [id] of links){const url=base+'/'+id+'/';if(fs.existsSync(path.join(root,id,'index.html'))&&!xml.includes('<loc>'+url+'</loc>'))xml=xml.replace('</urlset>','<url><loc>'+url+'</loc></url></urlset>');}fs.writeFileSync(sm,xml);
 }

 // Information pages: no unrelated tool directories, preserve consent scripts and controls.
 {
 for(const id of ['about','privacy','terms','contact','disclaimer','cookie-policy','editorial-policy','help']){
 const f=path.join(root,id,'index.html');if(!fs.existsSync(f))continue;
 let h=fs.readFileSync(f,'utf8');
 h=h.replace(/<h2\b[^>]*>\s*Explore more tools\s*<\/h2>\s*<nav\b[^>]*>[\s\S]*?<\/nav>/gi,'').replace(/<section\b[^>]*aria-label="Related resources"[^>]*>[\s\S]*?<\/section>/gi,'');
 h=h.replace('</head>','<style id="ut-policy-layout">main{max-width:850px!important;margin:32px auto!important;padding:24px!important;line-height:1.75}main h1{font-size:clamp(26px,4vw,38px)}main h2{font-size:22px;margin-top:28px}main p{max-width:75ch}footer nav a{padding:6px 8px;display:inline-block} @media(max-width:600px){main{margin:12px auto!important;padding:16px!important}}</style></head>');
 fs.writeFileSync(f,h);
 }
 }

 // Final policy normalization: keep original established policies, preserve consent and contact functionality.
 {
 for(const id of ['about','privacy','terms','contact','disclaimer','cookie-policy','editorial-policy','help']){
 const f=path.join(root,id,'index.html');if(!fs.existsSync(f))continue;
 let h=fs.readFileSync(f,'utf8');
 if(['about','privacy','terms'].includes(id))h=h.replace(/<section class="publisher-information">[\s\S]*?<\/section>/gi,'');
 if(id==='contact'){h=h.replace(/<body([^>]*)>\s*<nav\b[^>]*>[\s\S]*?<\/nav>/i,'<body$1><nav aria-label="Main navigation"><a href="/">USETOOLBENCH</a></nav>');}else h=h.replace(/<header\b[^>]*>[\s\S]*?<\/header>/i,'<header><a href="/">USETOOLBENCH</a></header>');
 h=h.replace(/<title>([\s\S]*?) \| USETOOLBENCH \| USETOOLBENCH<\/title>/i,'<title>$1 | USETOOLBENCH</title>');
 h=h.replace(/<h1>([^<]+) \| USETOOLBENCH<\/h1>/i,'<h1>$1</h1>');
 h=h.replace('</head>','<style>body #ut-tool-display-ad,body #ut-responsive-ad,body #ut-home-secondary-ad{display:none!important}</style></head>');
 fs.writeFileSync(f,h);
 }
 }

 // Fail the build if any information page contains the generic tool directory.
 for(const id of ['about','privacy','terms','contact','disclaimer','cookie-policy','editorial-policy','help']){
 const f=path.join(root,id,'index.html');if(!fs.existsSync(f))continue;
 let h=fs.readFileSync(f,'utf8');
 h=h.replace(/<h2\b[^>]*>\s*Explore more tools\s*<\/h2>[\s\S]*?(?=<\/main>)/gi,'');
 if(/<h2\b[^>]*>\s*Explore more tools\s*<\/h2>/i.test(h))throw Error('Unexpected tool directory: '+id);
 fs.writeFileSync(f,h);
 }

 // Validate the finished publisher documents, not merely the intermediate templates.
 {
 const ids=['about','privacy','terms','contact','disclaimer','cookie-policy','editorial-policy','help'];
 for(const id of ids){
 const f=path.join(root,id,'index.html');
 if(!fs.existsSync(f))throw Error('Missing publisher page: '+id);
 const h=fs.readFileSync(f,'utf8');
 const main=h.match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0]||'';
 const footer=h.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/i)?.[0]||'';
 const headings=[...main.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map(m=>m[1].replace(/<[^>]*>/g,'').trim().toLowerCase());
 if(!main||!/<h1\b/i.test(main)||headings.length!==new Set(headings).size||ids.some(x=>!footer.includes('href="/'+x+'/"'))||/Explore more tools/.test(main))throw Error('Invalid publisher layout: '+id);
 if(id==='privacy'&&(!h.includes('id="ut-privacy-accept"')||!h.includes('id="ut-privacy-reject"')))throw Error('Missing privacy preference controls');
 if(id==='contact'&&!h.includes('id="contact-form"'))throw Error('Missing contact form');
 console.log('Publisher page validated: '+id);
 }
 }

 // Learning pages use the subject menu instead of redundant Home breadcrumbs.
 {
 const dir=path.join(root,'learn');
 const clean=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=path.join(d,e.name);if(e.isDirectory()){clean(f);continue}if(e.name!=='index.html')continue;let h=fs.readFileSync(f,'utf8');h=h.replace(/<nav\b[^>]*aria-label=["']Breadcrumb["'][^>]*>[\s\S]*?<\/nav>/gi,'');fs.writeFileSync(f,h);}};
 clean(dir);
 }

 // Search quality and publisher audit: substantive guidance, safe outbound links and route inventory.
 {
 const home=path.join(root,'index.html');
 let h=fs.readFileSync(home,'utf8');
 if(!h.includes('id="ut-practical-guide"'))h=h;
 fs.writeFileSync(home,h);
 const additions={
 'sip-calculator':['SIP calculations in practice','<p>A monthly investment of ₹5,000 over 10 years contributes ₹6,00,000 before investment returns. Enter a hypothetical annual return and compare multiple scenarios; even a modest change in assumed returns can substantially alter the result. Actual mutual fund returns fluctuate and the investment can lose value.</p><p>Check whether the calculator assumes contributions at the beginning or end of each month. Beginning-of-month contributions earn one extra month of modeled returns. Expense ratios, taxes and exit loads can reduce realized proceeds. Review scheme documents and investor guidance from <a href="https://www.sebi.gov.in/">SEBI</a>.</p>'],
 'cagr-calculator':['Understand annualized growth','<p>If an investment grows from ₹100,000 to ₹150,000 in three years, CAGR equals (150000/100000) raised to 1/3 minus one, or approximately 14.47% annually. This describes equivalent smooth growth, not the actual return earned each year.</p><p>CAGR is not appropriate for comparing accounts with irregular additional deposits or withdrawals; consider a money-weighted return calculation instead. Compare investments over the same dates and account for costs and taxes.</p>'],
 'loan-calculator':['Compare borrowing scenarios','<p>Before comparing loans, record the principal, annual interest rate, term and repayment frequency. A longer term generally reduces the monthly payment but increases total interest for the same positive interest rate. For a ₹500,000 loan, compare the same rate over 36 and 60 months, then compare total payments as well as the monthly instalment.</p><p>The model may exclude processing fees, insurance, floating-rate resets and prepayment charges. Ask the lender for its repayment schedule and key facts statement. See <a href="https://www.rbi.org.in/">RBI</a> for official banking information.</p>'],
 'edit-pdf':['Check edited PDF output','<p>Open the original file and identify the page containing the change. A native PDF may have selectable text, but a scanned page can contain only an image. Text overlays and image-based edits are different from changing the original text objects. Save the exported result as a separate copy and compare page count, text selection, searchability and formatting with the original.</p><p>For a form, check whether editable fields remain usable. Do not use a visual cover-up as secure redaction: concealed underlying text may still be recoverable. If a document must be permanently redacted, use a dedicated redaction workflow and verify that the sensitive data is absent.</p>'],
 'json-formatter':['Validate JSON before sharing','<p>JSON property names and string values require double quotes. Trailing commas and comments are not permitted in standard JSON. For example, {"quantity": 2, "price": 50} is valid, while a trailing comma after 50 is not. Formatting makes a valid document easier to read but does not validate its business meaning.</p><p>Check required properties, value types and expected ranges against the API contract. Remove access tokens, credentials and confidential customer data before sharing sample JSON. The format is specified by <a href="https://www.rfc-editor.org/rfc/rfc8259">RFC 8259</a>.</p>'],
 'image-resizer':['Choose suitable image dimensions','<p>For a photograph measuring 1600 by 1200 pixels, resizing to 800 by 600 preserves its 4:3 aspect ratio. Resizing to 800 by 800 without cropping or padding changes the proportions. Check the destination requirements before choosing dimensions.</p><p>Pixel dimensions and file size are different: file format, compression quality and image complexity affect the number of bytes. Review the exported image at normal viewing size to make sure text and details remain legible.</p>']
 };
 for(const [id,[title,body]] of Object.entries(additions)){
 const f=path.join(root,id,'index.html');if(!fs.existsSync(f))continue;
 let html=fs.readFileSync(f,'utf8');
 if(!html.includes('id="ut-task-guide"'))html=html.replace('</main>',()=>'<section id="ut-task-guide"><h2>'+esc(title)+'</h2>'+body+'<p>Published by USETOOLBENCH · <a href="/editorial-policy/">Editorial policy</a></p></section></main>');
 fs.writeFileSync(f,html);
 }
 const inventory=[],missing=new Set();
 const files=fs.readdirSync(root,{recursive:true}).filter(f=>/(^|[/\\])index\.html$/.test(f)&&!f.startsWith('admin/'));
 for(const f of files){
 const full=path.join(root,f);let html=fs.readFileSync(full,'utf8');
 const route='/'+f.replace(/index\.html$/,'').split(path.sep).join('/');
 const markup=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'');
 for(const m of markup.matchAll(/<a\b[^>]*href=["'](\/(?!\/)[^"'#?]*)["']/gi)){
 const target=m[1];if(!fs.existsSync(path.join(root,target))&&!fs.existsSync(path.join(root,target,'index.html')))missing.add(route+' -> '+target);
 }
 html=html.replace(/<a\b([^>]*\bhref=["']https?:\/\/(?!usetoolbench\.in\/)[^"']+["'][^>]*)>/gi,(m,attrs)=>'<a'+attrs.replace(/\s(?:target|rel)=["'][^"']*["']/gi,'')+' target="_blank" rel="noopener noreferrer">');
 fs.writeFileSync(full,html);inventory.push(route);
 }
 console.log('Publisher SEO inventory: '+inventory.length+' generated pages; '+missing.size+' potential broken link references');
 for(const item of missing)console.warn('CHECK INTERNAL LINK '+item);
 }

 // Distinct worked scenarios for ERP learners, and advertising-free publisher documents.
 {
 const scenarios={
 'sales': ['Partial delivery and invoice reconciliation','<p>Training scenario: a customer orders 10 units at ₹200 each before tax. The warehouse delivers 6 units, and the invoice is created from that delivery. The remaining 4 units stay open on the order unless the order is closed manually. The delivered value before tax is ₹1,200; the outstanding order value before tax is ₹800.</p><p>Assume perpetual inventory, a cost of ₹120 per unit and an illustrative 18% GST rate. Delivery posts ₹720 debit to cost of goods sold and ₹720 credit to inventory. The invoice posts ₹1,416 debit to the customer, ₹1,200 credit to revenue and ₹216 credit to output tax. A full payment posts ₹1,416 debit to bank and credit to the customer. Actual accounts depend on configuration.</p><h3>Verification exercise</h3><p>Compare the open sales order quantity, inventory audit report, invoice and customer balance. If the six units appear twice in a joined report, check that the query links document line base entries and base lines, not just customer or item codes. Do not sum the header total after joining multiple rows.</p>'],
 'purchase':['Receive part of a purchase order and verify liability','<p>Training scenario: a purchase order requests 20 units at ₹150 each before tax. Only 12 arrive. Under perpetual inventory, assuming unchanged unit cost, the goods receipt PO debits inventory ₹1,800 and credits the goods receipt clearing account ₹1,800. Eight units remain open on the order.</p><p>With an illustrative fully recoverable 18% GST on the invoice, debit the clearing account ₹1,800 and input tax ₹324; credit the vendor ₹2,124. A bank payment of ₹1,000 reduces the vendor liability to ₹1,124 if allocated to this invoice. Freight, price differences, nonrecoverable tax and configuration can alter postings.</p><h3>Verification exercise</h3><p>Review open quantity and document relationship links. Distinguish physical receipt from invoice posting and payment allocation. A purchase order line can have several receipts, and a receipt can be partially invoiced. Reconcile by document line rather than assuming one invoice per order.</p>'],
 'inventory':['Investigate a warehouse availability mismatch','<p>Training scenario: warehouse A holds 50 units, with 30 committed to customer orders and 15 on purchase orders. Physical stock is 50; a simple projected availability calculation gives 50 minus 30 plus 15, or 35. Warehouse B holds another 10 units, but these may not be immediately available for fulfilment from warehouse A.</p><p>Check the item and warehouse combination, inventory unit of measure, allocations and open documents. A batch or bin report can contain several rows for one warehouse balance. Summing the warehouse-level OnHand field after joining batch rows overstates stock. Aggregate at the appropriate level before joining. On-order quantity is not physical stock and should not be promised as an immediate dispatch.</p><h3>Verification exercise</h3><p>In a training database, compare the item warehouse balance with the inventory report and list the documents creating the commitments. Record the report date and distinguish current balances from historical stock movements. Never change inventory tables directly to correct a discrepancy.</p>'],
 'finance':['Diagnose a ledger report that doubles balances','<p>Training scenario: one journal entry debits an expense account ₹500 and credits a liability account ₹500. A subsequent payment debits the liability ₹300 and credits bank ₹300. The liability remaining from these two entries is ₹200 credit. A report should reconcile to the general ledger for the same accounts and dates.</p><p>Join OJDT and JDT1 on TransId and use journal line amounts when reporting account balances. For a report grouped by account, sum Debit minus Credit and document the sign convention. Do not sum header values once per journal line. For business partner balances, distinguish the control account from the ShortName value on the journal line.</p><h3>Verification exercise</h3><p>Compare the report to the standard trial balance using the same posting date filters. Investigate opening balances, reversals and local versus foreign currency columns before attributing a difference to a missing posting. Use read-only SQL in a test company.</p>']
 };
 for(const [id,[heading,body]] of Object.entries(scenarios)){
 const f=path.join(root,'learn','sap-b1',id,'index.html');
 if(!fs.existsSync(f))throw Error('Missing scenario target: '+id);
 let h=fs.readFileSync(f,'utf8');
 const block='<article id="ut-original-case" style="margin:24px 0;line-height:1.75"><h2>'+heading+'</h2><p><strong>Original illustrative practice case</strong> · USETOOLBENCH learning resources. Values are fictional and are not company records.</p>'+body+'<p>Reference: <a href="https://help.sap.com/docs/SAP_BUSINESS_ONE" target="_blank" rel="noopener noreferrer">SAP Business One documentation</a>. Menu names and postings vary by version and localization. <a href="/editorial-policy/">Editorial policy</a> · <a href="/contact/">Report an error</a>.</p></article>';
 h=h.replace('</main>',()=>block+'</main>');
 if(!h.includes('id="ut-original-case"'))throw Error('Scenario insertion failed: '+id);
 fs.writeFileSync(f,h);
 }
 const policyIds=['about','privacy','terms','contact','disclaimer','cookie-policy','editorial-policy','help'];
 for(const id of policyIds){
 const f=path.join(root,id,'index.html');let h=fs.readFileSync(f,'utf8');
 h=h.replace(/<script\b[^>]*(?:src|data-ut-optional-src)=["'][^"']*(?:pagead2\.googlesyndication\.com|resources\.infolinks\.com|abscloud\.org)[^"']*["'][^>]*>[\s\S]*?<\/script>/gi,'');
 h=h.replace(/<(aside|div)\b[^>]*id=["']ut-(?:tool-display|responsive|home-secondary)-ad["'][^>]*>[\s\S]*?<\/\1>/gi,'');
 if(id==='editorial-policy'){
 const details='<section id="ut-editorial-process"><h2>How examples are prepared</h2><p>Learning examples use fictional practice data and explain assumptions, expected outcomes and limitations. External documentation is linked for reference rather than reproduced as a substitute for original instruction. Calculator examples can be checked by changing the inputs and comparing the arithmetic.</p><h2>Review and attribution</h2><p>USETOOLBENCH may use software and AI-assisted drafting to prepare educational material. A publication label does not imply professional certification or independent review. Readers should verify consequential results with authoritative documentation or a qualified professional. Corrections can be submitted through our contact page with the relevant URL and a description of the error.</p><h2>Content and intellectual property</h2><p>We aim to publish useful, independently prepared material, respect third-party rights and avoid republishing material without authorization. If you believe a page infringes rights or contains misleading information, contact us so that the issue can be investigated.</p></section>';
 h=h.replace('</main>',()=>details+'</main>');
 }
 fs.writeFileSync(f,h);
 }
 console.log('Original worked ERP scenarios added: '+Object.keys(scenarios).length+'; publisher ad placements removed from '+policyIds.length+' information pages');
 }

 // Generate an accessible HTML directory from actual published sitemap routes.
 {
 const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
 const routes=[...new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>{try{const u=new URL(m[1]);return u.origin===new URL(base).origin?u.pathname:null}catch{return null}}).filter(p=>p&&p!=='/site-map/'&&fs.existsSync(path.join(root,p,'index.html'))))].sort();
 const links=routes.map(p=>'<li><a href="'+esc(p)+'">'+esc(p==='/'?'Home':p.split('/').filter(Boolean).map(x=>x.replace(/-/g,' ')).join(' / '))+'</a></li>').join('');
 page('site-map','Website Sitemap','Browse published USETOOLBENCH tools, learning resources and information pages.','<p>Find a published page by topic using this directory.</p><ul>'+links+'</ul>');
 const walk=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=path.join(d,e.name);if(e.isDirectory()){walk(f);continue}if(e.name!=='index.html')continue;let h=fs.readFileSync(f,'utf8');if(!h.includes('href="/site-map/"'))h=h.replace(/<\/footer>/i,'<p><a href="/site-map/">Website sitemap</a></p></footer>');fs.writeFileSync(f,h)}};
 walk(root);
 const url=base+'/site-map/';
 if(!sitemap.includes('<loc>'+url+'</loc>'))fs.writeFileSync(path.join(root,'sitemap.xml'),sitemap.replace('</urlset>','<url><loc>'+url+'</loc></url></urlset>'));
 }


 // Final published HTML accessibility and internal navigation repair.
 {
 const origin=new URL(base).origin, files=[], unresolved=[], missingAlt=[];
 const walk=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=path.join(d,e.name);if(e.isDirectory())walk(f);else if(e.name.endsWith('.html'))files.push(f)}};
 walk(root);
 const valid=u=>{try{const p=path.resolve(root,'.'+decodeURIComponent(u.pathname));return (p===path.resolve(root)||p.startsWith(path.resolve(root)+path.sep))&&fs.existsSync(p)&&(fs.statSync(p).isFile()||fs.existsSync(path.join(p,'index.html')))}catch{return false}};
 let repaired=0,alts=0;
 for(const f of files){
 let h=fs.readFileSync(f,'utf8');
 const route='/'+path.relative(root,f).split(path.sep).join('/').replace(/index\.html$/,'');
 const pageUrl=new URL(route,origin);
 h=h.replace(/<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1>|<a\b[^>]*>|<img\b[^>]*>/gi,(tag)=>{
 if(/^<a\b/i.test(tag)){
 const m=tag.match(/\bhref\s*=\s*(["'])(.*?)\1/i);if(!m||!m[2]||m[2].startsWith('#'))return tag;
 try{const u=new URL(m[2],pageUrl);if(u.origin!==origin||valid(u))return tag;
 const candidates=[u.pathname.replace(/\/index\.html$/,'/'),u.pathname.replace(/\.html$/,'/'),u.pathname.replace(/^\/docs\//,'/'),u.pathname.replace(/\/?$/,'/')];
 for(const p of candidates){const v=new URL(p,origin);if(valid(v)){repaired++;return tag.replace(m[0],'href='+m[1]+esc(v.pathname+u.search+u.hash)+m[1])}}
 unresolved.push({page:route,href:m[2]});
 }catch{}return tag;
 }
 if(/^<img\b/i.test(tag)&&!/\balt\s*=/i.test(tag)){
 const label=tag.match(/\b(?:aria-label|title)\s*=\s*(["'])(.*?)\1/i);
 if(label&&label[2].trim()){alts++;return tag.replace(/^<img\b/i,'<img alt="'+esc(label[2])+'"')}
 if(/\b(?:aria-hidden\s*=\s*["']true["']|role\s*=\s*["']presentation["'])/i.test(tag)){alts++;return tag.replace(/^<img\b/i,'<img alt=""')}
 missingAlt.push({page:route,tag:tag.slice(0,200)});
 }
 return tag;
 });
 fs.writeFileSync(f,h);
 }
 const report={pages:files.length,repairedLinks:repaired,addedAlt:alts,unresolvedLinks:unresolved,missingAlt};
 fs.writeFileSync(path.join(root,'seo-accessibility-audit.json'),JSON.stringify(report,null,2));
 console.log('Final accessibility and link audit: '+JSON.stringify(report));
 }


 // Final sitemap discovery consistency: include only existing, indexable canonical pages.
 {
 const origin='https://usetoolbench.in', f=path.join(root,'sitemap.xml');
 const xml=fs.readFileSync(f,'utf8'), seen=new Set(), excluded=[];
 const clean=xml.replace(/<url>[\s\S]*?<\/url>/g,entry=>{
 const loc=entry.match(/<loc>([^<]+)<\/loc>/);if(!loc)return '';
 try{const u=new URL(loc[1]);const p=path.resolve(root,'.'+decodeURIComponent(u.pathname),'index.html');
 if(u.origin!==origin||!p.startsWith(path.resolve(root)+path.sep)||!fs.existsSync(p)||seen.has(u.href)){excluded.push(loc[1]);return ''}
 const h=fs.readFileSync(p,'utf8');
 if(/<meta\b[^>]*name=["'](?:robots|googlebot)["'][^>]*content=["'][^"']*\bnoindex\b/i.test(h)||/<meta\b[^>]*content=["'][^"']*\bnoindex\b[^"']*["'][^>]*name=["'](?:robots|googlebot)["']/i.test(h)){excluded.push(loc[1]);return ''}
 seen.add(u.href);return entry;
 }catch{excluded.push(loc[1]);return ''}
 });
 if(!seen.size)throw Error('Final sitemap has no indexable destinations');
 fs.writeFileSync(f,clean);
 fs.writeFileSync(path.join(root,'robots.txt'),'User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: '+origin+'/sitemap.xml\n');
 console.log('Final sitemap discovery audit: '+JSON.stringify({included:seen.size,excluded}));
 }


 // Original practical guides with explicit limitations and publisher attribution.
 {
 const guides=[
 ['pdf-editing-checklist','How to check an edited PDF before sharing','PDF editing',[
 ['Keep the original','Save a separate copy before making changes. A signed PDF may lose signature validity after editing; ask the issuer for a corrected document when authenticity matters.'],
 ['Check text and layout','Open the edited file in a second PDF reader. Select a sentence, copy it into a text editor and compare it with the intended text. A scanned page may require OCR, and a flattened annotation may not be selectable.'],
 ['Check privacy','Covering text with a white rectangle is not secure redaction. Sensitive information may remain in the underlying file. Use a verified redaction workflow and inspect the result before disclosure.'],
 ['Practical exercise','Use a fictional two-page document. Add a note on page one, leave page two unchanged, export a copy, compare page count and orientation, and print a preview. If any check fails, retain the original and repeat the edit.']]],
 ['calculator-result-checklist','How to verify online calculator results','Calculator accuracy',[
 ['Check units','Convert inputs to consistent units before calculating. For example, 175 centimeters is 1.75 meters. Mixing units can produce a result that looks plausible but is incorrect.'],
 ['Work a simple example','For an amount of 1,000 and a rate of 18 percent, the added amount is 180 and the total is 1,180. If 1,180 already includes the tax, divide by 1.18 to recover 1,000.'],
 ['Check assumptions','Loan examples may assume fixed interest, monthly payments and no additional fees. Actual lender terms can differ. Tax and health calculators are educational and do not replace professional advice.'],
 ['Practical exercise','Test a zero rate, a typical rate and a decimal input. Compare the results with manual arithmetic and check rounding. Report discrepancies with the inputs and expected result, without sharing private information.']]]
 ];
 const sitemapFile=path.join(root,'sitemap.xml');let sitemap=fs.readFileSync(sitemapFile,'utf8');
 for(const [id,title,topic,sections] of guides){
 const body='<article><p>USETOOLBENCH editorial team · Original practical guide · '+esc(topic)+'</p>'+sections.map(([h,p])=>'<h2>'+esc(h)+'</h2><p>'+esc(p)+'</p>').join('')+'<p><a href="/editorial-policy/">Editorial policy</a> · <a href="/contact/">Report a correction</a> · <a href="/tools/">Browse tools</a></p></article>';
 page(id,title,'Practical steps, examples and limitations for '+topic.toLowerCase()+'.',body);
 const url=base+'/'+id+'/';if(!sitemap.includes('<loc>'+url+'</loc>'))sitemap=sitemap.replace('</urlset>','<url><loc>'+url+'</loc></url></urlset>');
 }
 fs.writeFileSync(sitemapFile,sitemap);
 const home=path.join(root,'index.html');let h=fs.readFileSync(home,'utf8');
 fs.writeFileSync(home,h);
 }


 // Original blog articles for content depth and AdSense readiness.
 const articles=[
 ['how-to-edit-pdf-online','How to Edit PDFs Online Safely','Edit PDF','A practical guide to editing PDF documents in your browser without uploading them to a server.',
 '<h2>Why edit PDFs in the browser?</h2><p>Browser-based PDF editing keeps your documents on your device. No files are uploaded to a remote server, which reduces privacy risks. This is especially important for contracts, invoices and identity documents.</p><h2>Steps to edit a PDF</h2><p>Upload your PDF, select a text run, type the replacement and download the edited document. Check the result in a second PDF reader before sharing it.</p><h2>Limitations</h2><p>Native text replacement works only on supported text runs. Scanned documents require OCR. Complex fonts may not match exactly. Always verify the downloaded file.</p><h2>Privacy reminder</h2><p>Covering text with a white rectangle is not secure redaction. Use a verified redaction workflow for sensitive information.</p>'],
 ['understanding-gst-calculations','Understanding GST Calculations for Indian Businesses','GST Guide','Learn how GST works in India with practical examples and calculation methods.',
 '<h2>What is GST?</h2><p>Goods and Services Tax is a consumption tax applied to the supply of goods and services in India. It replaced multiple indirect taxes with a single unified system.</p><h2>Exclusive vs inclusive GST</h2><p>Exclusive GST is added to the taxable price. If a product costs 1,000 rupees and GST is 18 percent, the tax is 180 rupees and the total is 1,180 rupees. Inclusive GST means the price already includes tax. To find the original price, divide by 1.18.</p><h2>CGST, SGST and IGST</h2><p>CGST and SGST apply to transactions within the same state. IGST applies to inter-state transactions. The total rate is the same; only the distribution differs.</p><h2>Important caveat</h2><p>GST rates vary from 0 to 28 percent depending on the product or service. Always verify the applicable rate with the GST portal before filing returns.</p>'],
 ['sap-business-one-beginners','SAP Business One for Beginners','SAP B1','A beginner-friendly introduction to SAP Business One modules and document flows.',
 '<h2>What is SAP Business One?</h2><p>SAP Business One is an enterprise resource planning system designed for small and medium businesses. It integrates finance, sales, purchasing, inventory and production in a single system.</p><h2>Key modules</h2><p>Administration manages users and permissions. Financials handles accounting and reporting. Sales and purchasing manage customer and vendor transactions. Inventory tracks stock movements. Production manages manufacturing workflows.</p><h2>Document flow example</h2><p>A typical sales cycle starts with a quotation, followed by a sales order, delivery and A/R invoice. Under perpetual inventory, delivery debits cost of goods sold and credits inventory. The invoice debits the customer and credits revenue.</p><h2>Practice safely</h2><p>Always practice in a test company database. Never execute destructive SQL against production data. Validate results against standard reports.</p>'],
 ['online-calculator-accuracy','How to Verify Online Calculator Results','Calculator Guide','Practical steps to check whether an online calculator result is correct.',
 '<h2>Why verification matters</h2><p>Online calculators are convenient but can contain errors or use different assumptions. Always verify important results before making financial decisions.</p><h2>Step-by-step verification</h2><p>First, check that all inputs use consistent units. Second, work a simple example by hand. Third, test edge cases such as zero values and large inputs. Fourth, compare with an independent source such as a bank statement or tax portal.</p><h2>Common pitfalls</h2><p>Loan calculators may not include processing fees. Tax calculators may use simplified assumptions. Currency converters use reference rates that differ from bank rates. Always read the assumptions stated on the page.</p><h2>When to seek professional advice</h2><p>For tax filing, loan agreements and investment decisions, consult a qualified professional. Calculators are educational tools, not substitutes for expert advice.</p>'],
 ['image-optimization-web','Image Optimization for the Web','Image Guide','How to prepare images for websites without losing quality.',
 '<h2>Why optimize images?</h2><p>Large images slow down page loading, which affects user experience and search rankings. Optimizing images reduces file size while maintaining acceptable visual quality.</p><h2>Key techniques</h2><p>Resize images to the display dimensions. Compress using appropriate quality settings. Use modern formats such as WebP when supported. Remove unnecessary metadata. Lazy-load images below the fold.</p><h2>Practical example</h2><p>A 4000 by 3000 pixel photograph may be 8 MB. Resizing to 1200 by 900 and compressing to 80 percent quality can reduce it to under 200 KB with minimal visible difference.</p><h2>Trade-offs</h2><p>Aggressive compression can introduce artifacts. Very small targets may require lower resolution. Always preview the result at normal viewing size before publishing.</p>'],
 ['emi-loan-guide','Understanding EMI Calculations for Loans','Loan Guide','How EMI works and what factors affect your monthly payments.',
 '<h2>What is EMI?</h2><p>Equated Monthly Installment is the fixed amount you pay each month to repay a loan. It includes both principal and interest components.</p><h2>Factors affecting EMI</h2><p>Three factors determine your EMI: loan amount, interest rate and tenure. Higher principal or rate increases EMI. Longer tenure reduces EMI but increases total interest paid.</p><h2>Example calculation</h2><p>For a loan of 1,00,000 rupees at 10 percent annual interest over 12 months, the monthly EMI is approximately 8,792 rupees. Total repayment is 1,05,504 rupees with 5,504 rupees as interest.</p><h2>Tips for borrowers</h2><p>Compare rates across lenders. Consider prepayment options. Check processing fees. Read the fine print on floating rate changes.</p>'],
 ['currency-exchange-guide','Currency Exchange: What You Need to Know','Finance Guide','Understanding exchange rates and currency conversion for travelers and businesses.',
 '<h2>How exchange rates work</h2><p>Exchange rates determine how much one currency is worth in another. They fluctuate based on economic conditions, interest rates and market demand.</p><h2>Types of rates</h2><p>Spot rates are for immediate delivery. Forward rates are for future delivery. Reference rates are published by central banks. Bank rates include a margin over reference rates.</p><h2>Practical tips</h2><p>For small amounts, use currency exchange services. For large transactions, compare bank rates and online providers. Avoid airport exchanges for better rates. Always check the total cost including fees.</p><h2>Important note</h2><p>Exchange rates shown on websites are reference rates. Actual transaction rates may differ. Consult your bank or foreign exchange provider for exact rates.</p>'],
 ['pdf-merge-guide','How to Merge PDF Files Effectively','PDF Guide','Best practices for combining multiple PDF documents.',
 '<h2>When to merge PDFs</h2><p>Merging is useful when you need to submit multiple documents as one file, create a complete report or organize related materials.</p><h2>Steps to merge</h2><p>Select your PDF files in the desired order. Review the page count. Merge and download the combined file. Check the result in a PDF reader.</p><h2>Common issues</h2><p>Password-protected files may not merge. Large files may take longer. Some PDFs have restrictions that prevent modification.</p><h2>Best practices</h2><p>Keep a copy of originals. Name files descriptively. Check page order before merging. Verify the output file size is reasonable.</p>'],
 ['sip-investment-guide','SIP Investment: A Beginner Guide','Investment Guide','Understanding Systematic Investment Plans and how to calculate returns.',
 '<h2>What is a SIP?</h2><p>A Systematic Investment Plan allows you to invest a fixed amount regularly in a mutual fund. It helps build wealth through disciplined investing.</p><h2>How SIP works</h2><p>You choose an amount and frequency. The fund house purchases units at the current NAV. Over time, you accumulate units at different prices, averaging your cost.</p><h2>Example calculation</h2><p>Investing 5,000 rupees monthly for 10 years at 12 percent annual return yields approximately 11.6 lakh rupees from a principal of 6 lakh rupees.</p><h2>Important considerations</h2><p>Returns are not guaranteed. Expense ratios reduce net returns. Tax implications vary. Review scheme documents before investing.</p>'],
['photo-signature-size-govt-forms','Photo and Signature Size for Government Application Forms','Application Guide','How to prepare a photo and signature that meet Indian application portal limits, with worked examples and checks before you submit.',
'<h2>Start with the official notice, not a guess</h2><p>Every portal sets its own rules. Before touching any tool, note four things from the official notification or the upload screen itself: the accepted format (usually JPG or JPEG), the minimum and maximum file size in KB, the required pixel dimensions if any, and the background and recency rules for the photograph. A file can be under the size limit and still be rejected because the dimensions are wrong, the format is PNG instead of JPG, or the photo is too old. Rules also change between recruitment cycles, so a screenshot from last year is not evidence for this year.</p><h2>SSC and IBPS: what the current notices say</h2><p><strong>SSC (2026 CGL/CHSL/GD notices):</strong> the photograph is captured live through webcam or mobile inside the application form — there is no photo file to upload. Only the signature is uploaded: JPG/JPEG, 10 to 20 KB, about 6.0 cm wide x 2.0 cm high (an annexure in some notices says about 4.0 x 2.0 cm; the portal upload screen is final). Use the <a href="/ssc-signature-resizer/">SSC Signature Resizer 10-20KB</a> preset, which checks the minimum as well as the maximum.</p><p><strong>IBPS (CRP notification, Annexure III):</strong> photograph JPG 200 x 230 pixels preferred, 20-50 KB; signature JPG 140 x 60 pixels preferred, 10-20 KB, black ink on white paper and not in capital letters; left thumb impression 240 x 240 pixels, 20-50 KB; hand-written declaration 800 x 400 pixels, 50-100 KB. Use the <a href="/ibps-photo-signature-resizer/">IBPS Photo and Signature Resizer</a> presets. Note the minimum sizes: a photo below 20 KB can be rejected even though it is under the maximum.</p><table><thead><tr><th>Exam</th><th>Photo</th><th>Signature</th></tr></thead><tbody><tr><td>SSC 2026</td><td>Live capture in form, no upload</td><td>JPG 10-20 KB, about 6.0 x 2.0 cm</td></tr><tr><td>IBPS CRP</td><td>JPG 200x230 px, 20-50 KB</td><td>JPG 140x60 px, 10-20 KB, black ink, not capital letters</td></tr></tbody></table><p>These are summaries of the notices named above, not a substitute for them. Always confirm your own exam notification before submitting.</p><h2>Prepare the photograph</h2><p>Use the clearest original you have and keep an untouched copy. Crop to the aspect ratio the portal expects before resizing; stretching a face to fit a square looks distorted and can fail manual verification at the exam centre. If the portal asks for passport-style dimensions, the <a href="/passport-size-photo-maker/">Passport Size Photo Maker</a> sets both dimensions and a size ceiling together. For a plain size ceiling, use <a href="/resize-image-to-20kb/">Resize Image to 20KB</a>, <a href="/resize-image-to-50kb/">Resize Image to 50KB</a> or <a href="/resize-image-to-100kb/">Resize Image to 100KB</a> to match the stated maximum. These tools process the image in your browser and aim for a file at or below the target, not an exact size.</p><h2>Worked example: 240 KB down to a 50 KB limit</h2><p>Suppose your phone photo is 240 KB and the portal accepts at most 50 KB. That is roughly a 79 percent reduction. First reduce pixel dimensions toward the size the portal will display, keeping the original width-to-height ratio. Then let quality reduction do the rest in small steps. After each attempt, view the result at 100 percent zoom: eyes, ears and the edge of the face should still be clear, and the background should not show heavy blocks. If the face turns blurry before you reach 50 KB, go back to the original and reduce dimensions a little more instead of repeatedly compressing an already degraded copy.</p><h2>Prepare the signature</h2><p>Sign with a dark pen on plain white paper, photograph or scan it straight-on in even light, and crop tightly so the signature fills the frame without touching the edges. Shadows and ruled lines waste file size and can look like extra strokes. The <a href="/signature-resizer/">Signature Resizer</a> combines a small size ceiling with wide, short dimensions suited to signature boxes. Check that thin strokes survive compression; if the signature fades, start again from a darker original rather than raising contrast on a grey copy.</p><h2>Verify before you submit</h2><ul><li>Open the downloaded file and confirm the format and actual KB in file properties, not just the tool message.</li><li>Preview at normal size and confirm the face or signature is recognisable and not stretched.</li><li>Confirm the file name has no spaces or special characters if the portal is strict about names.</li><li>Keep the original and the final version in separate folders so you never upload the wrong one.</li></ul><h2>Limitations</h2><p>Compression cannot restore detail that was never captured, and upscaling a small image does not make it sharper. Very small targets may require lower resolution, and a fixed dimension plus a very small KB ceiling may not both be achievable with a detailed photo. The portal decision is final: if the official notice and this guide ever differ, follow the notice. For general file-size help, see the <a href="/file-size-guide/">file size guide</a>.</p>'],
['compress-pdf-for-application-portals','Compress a PDF for an Application Portal Without Losing Readability','PDF Guide','How to shrink a PDF to a portal upload limit, check signatures and text afterwards, and decide when splitting is better than compressing.',
'<h2>Know the exact limit first</h2><p>Portals usually state a maximum size such as 1 MB or 2 MB, sometimes with a page limit or a rule that each document must be a separate file. Write the limit down and check your current file size in file properties before changing anything. Keep the original untouched; every compression attempt should start from that original, not from the previous compressed copy, because quality loss compounds.</p><h2>Text PDFs and scanned PDFs behave differently</h2><p>A text-based PDF stores characters and fonts, so ten pages can be surprisingly small and the text stays selectable. A scanned PDF stores a picture of every page, so the same ten pages can be several megabytes. Compression mainly reduces those page images. That is why two files with the same page count can shrink by very different amounts, and why converting a text PDF into page screenshots just to save space is a step backwards: you lose selectable text and search.</p><h2>Step by step</h2><ol><li>Confirm the portal limit, accepted format and whether multiple files are allowed.</li><li>Open the original and note the page count, orientation of each page and any signatures, stamps or form fields.</li><li>Run the file through <a href="/compress-pdf/">Compress PDF</a> and download the result with a new name.</li><li>Compare the new size with the limit. If it is still too large, repeat from the original with stronger reduction rather than compressing the compressed file.</li><li>Open the result in a second PDF reader and read the smallest text on the page, not just the heading.</li></ol><h2>Worked example</h2><p>A scanned ten-page certificate bundle is 4.8 MB and the portal limit is 1 MB, so the file must lose about 79 percent of its size. Reducing scan resolution usually gets most of the way because each page image dominates the file. After compression, zoom to 100 percent on the page with the smallest print and on any signature or seal. If the seal text is unreadable, the file may pass the size check and still fail document verification, so a slightly larger but readable file within the limit is the better submission.</p><h2>Checks that catch silent damage</h2><ul><li>Page count and order are unchanged, and no page is rotated or cropped at the edges.</li><li>Text that was selectable before is still selectable, if the original had selectable text.</li><li>Signatures, stamps and photographs are still legible at normal zoom.</li><li>Form fields still show the values you filled, and hyperlinks still work if they matter.</li><li>The final size in file properties is below the limit, with a small margin for portal rounding.</li></ul><h2>When splitting beats compressing</h2><p>If the portal allows separate uploads, splitting a bundle into individual documents with <a href="/split-pdf/">Split PDF</a> often preserves quality better than aggressive compression. If only one file is allowed and quality collapses before you reach the limit, re-scan at a moderate resolution in grayscale for text documents instead of colour; colour scans of black text carry far more data than needed. Password-protected files may need the password removed by the issuer first, and a digitally signed PDF can lose signature validity when modified, so ask the issuer for a corrected copy when authenticity matters. Covering text with a white box is not redaction; sensitive content can remain in the file. The <a href="/blog/how-to-edit-pdf-online/">PDF editing checklist</a> covers verification before sharing in more detail.</p>'],
['verify-gst-emi-calculations','Verify GST and EMI Calculations by Hand in One Minute','Finance Guide','Worked GST and EMI examples with hand-checks, common mistakes, and what online calculators leave out.',
'<h2>Why a hand-check is worth a minute</h2><p>Online calculators are fast, but a single wrong input — an inclusive price entered as exclusive, or a tenure in years typed where months were expected — produces a confident, wrong answer. Two short hand-checks catch most of these mistakes before you quote a customer or sign a loan paper.</p><h2>GST: exclusive price</h2><p>If the taxable value is 10,000 rupees and the GST rate is 18 percent, the tax is 10,000 multiplied by 18 divided by 100, which is 1,800 rupees. The invoice total is 11,800 rupees. For a supply within the same state, that 1,800 is generally split as 900 CGST plus 900 SGST; inter-state supplies generally use IGST instead. The split does not change the total the customer pays, which makes it a useful cross-check on an invoice: CGST plus SGST should equal the full tax amount.</p><h2>GST: inclusive price</h2><p>If a price tag says 11,800 rupees including 18 percent GST, do not subtract 18 percent of 11,800; that gives 2,124 and understates the taxable value. Divide by 1.18 instead: 11,800 divided by 1.18 is exactly 10,000, so the tax inside the price is 1,800. This is the single most common GST mistake in small invoices. The <a href="/gst-calculator/">GST Calculator</a> handles both directions; test it with this example and confirm it returns 10,000 and 1,800 before trusting it with real figures. Confirm the rate that actually applies to your goods or services from an official source, because rates differ by category and change over time.</p><h2>EMI: a worked example</h2><p>For a loan of 5,00,000 rupees at 9 percent annual interest over 60 months, the monthly rate is 0.75 percent. The EMI formula gives approximately 10,379 rupees per month. Total repayment is about 6,22,754 rupees, so total interest is about 1,22,754 rupees. A quick sanity check: interest in the first month is 5,00,000 multiplied by 0.75 percent, which is 3,750 rupees, so about 6,629 rupees of the first payment reduces principal. If a calculator shows a first-month interest far from 3,750 for these inputs, an input is wrong.</p><h2>What EMI calculators leave out</h2><ul><li>Processing fees, insurance premiums and documentation charges, which raise the effective cost.</li><li>Floating rates: if the rate changes, the bank may change the EMI or extend the tenure.</li><li>Part-prepayments and foreclosure charges, which change total interest.</li><li>Rounding and the exact disbursement date, which shift the first instalment slightly.</li></ul><p>The <a href="/emi-calculator/">EMI Calculator</a> assumes a fixed rate and equal monthly payments, excluding lender fees. Compare its output with the bank amortisation schedule, especially the first row and the total interest, before signing. For a general method, see <a href="/blog/online-calculator-accuracy/">how to verify online calculator results</a>. These examples are educational estimates, not tax or lending advice; confirm figures with your accountant or lender.</p>'],
 ];
 for(const [slug,title,category,desc,body] of articles){
  page('blog/'+slug,title,desc,'<article style="max-width:800px;margin:auto;line-height:1.7"><p class="article-meta" style="color:#64748b;font-size:14px;margin-bottom:24px">Published by USETOOLBENCH Editorial Team · Category: '+esc(category)+'</p>'+body+'<section style="margin-top:32px;padding:16px;border:1px solid #dce4ef;border-radius:12px"><h2>About the author</h2><p>USETOOLBENCH Editorial Team creates practical guides on PDF tools, calculators, SAP Business One and web development. Content is reviewed for accuracy before publication. <a href="/editorial-policy/">Read our editorial policy</a>.</p></section><nav style="margin-top:24px"><a href="/blog/">← All articles</a></nav></article>','learn');
 }
 // Blog index page
 page('blog','USETOOLBENCH Blog and Practical Guides','Original tutorials on PDF editing, calculator accuracy, SAP Business One and image optimization.','<p>Practical, original articles written by the USETOOLBENCH editorial team.</p><ul>'+articles.map(([slug,title])=>'<li><a href="/blog/'+slug+'/">'+esc(title)+'</a></li>').join('')+'</ul><p><a href="/editorial-policy/">Editorial policy</a> · <a href="/contact/">Contact us</a></p>');
 const sm=path.join(root,'sitemap.xml');let xml=fs.readFileSync(sm,'utf8');
 for(const [slug] of articles){const url='https://usetoolbench.in/blog/'+slug+'/';if(!xml.includes('<loc>'+url+'</loc>'))xml=xml.replace('</urlset>','<url><loc>'+url+'</loc></url></urlset>');}
 if(!xml.includes('<loc>https://usetoolbench.in/blog/</loc>'))xml=xml.replace('</urlset>','<url><loc>https://usetoolbench.in/blog/</loc></url></urlset>');
 fs.writeFileSync(sm,xml);
 const home=path.join(root,'index.html');let h=fs.readFileSync(home,'utf8');
 if(!h.includes('href="/blog/"'))h=h.replace(/<\/body>/i,()=>'<nav aria-label="Articles"><a href="/blog/">Blog and practical guides</a></nav></body>');
 fs.writeFileSync(home,h);
 console.log('Published '+articles.length+' original blog articles');

 // Final policy discovery and homepage structured data verification.
 {
 const origin='https://usetoolbench.in', home=path.join(root,'index.html');
 const policies=['terms','disclaimer','privacy','about','contact'];
 for(const id of policies)if(!fs.existsSync(path.join(root,id,'index.html')))throw Error('Missing policy: '+id);
 let h=fs.readFileSync(home,'utf8');
 const schema={'@context':'https://schema.org','@graph':[{'@type':'Organization','@id':origin+'/#organization',name:'USETOOLBENCH',url:origin+'/'},{'@type':'WebSite','@id':origin+'/#website',name:'USETOOLBENCH',url:origin+'/',inLanguage:'en',publisher:{'@id':origin+'/#organization'}}]};
 if(!h.includes(origin+'/#website'))h=h.replace(/<\/head>/i,()=>'<script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script></head>');
 const links='<nav aria-label="Website policies"><a href="/terms/">Terms of Service</a> · <a href="/disclaimer/">Disclaimer</a> · <a href="/privacy/">Privacy Policy</a> · <a href="/about/">About</a> · <a href="/contact/">Contact</a></nav>';
 if(!h.includes('aria-label="Website policies"'))h=/<\/footer>/i.test(h)?h.replace(/<\/footer>/i,()=>links+'</footer>'):h.replace(/<\/body>/i,()=>'<footer>'+links+'</footer></body>');
 fs.writeFileSync(home,h);
 const f=path.join(root,'sitemap.xml');let xml=fs.readFileSync(f,'utf8');
 for(const id of policies){const url=origin+'/'+id+'/';if(!xml.includes('<loc>'+url+'</loc>')&&!xml.includes('<loc>'+origin+'/'+id+'</loc>')){const p=fs.readFileSync(path.join(root,id,'index.html'),'utf8');if(!/<meta\b[^>]*content=["'][^"']*\bnoindex\b/i.test(p))xml=xml.replace('</urlset>','<url><loc>'+url+'</loc></url></urlset>');}}
 fs.writeFileSync(f,xml);
 console.log('Verified policy files and homepage discovery markup');
 }


 // Dedicated editorial index: list every published guide, not only the checklists.
 {
 const entries=[['pdf-editing-checklist','How to check an edited PDF before sharing','Verify text, layout, signatures and privacy before you share an edited PDF.'],['calculator-result-checklist','How to verify online calculator results','Units, simple examples and assumption checks for any online calculator.']].filter(([id])=>fs.existsSync(path.join(root,id,'index.html')));
 if(entries.length){
 page('blog','USETOOLBENCH Blog and Practical Guides','Practical tutorials on PDF editing, calculator accuracy, application photo and signature sizes, and safe document workflows.','<p>Original, practical guides written for Indian students, job applicants, office users and small businesses. Each guide states its limitations and links to the relevant tool.</p><h2>Guides and tutorials</h2><ul>'+articles.map(([slug,title,category,desc])=>'<li><a href="/blog/'+slug+'/">'+esc(title)+'</a> — '+esc(desc)+'</li>').join('')+'</ul><p><a href="/editorial-policy/">Editorial policy</a> · <a href="/contact/">Report a correction</a></p>');
 const f=path.join(root,'sitemap.xml');let xml=fs.readFileSync(f,'utf8');if(!xml.includes('<loc>https://usetoolbench.in/blog/</loc>'))xml=xml.replace('</urlset>','<url><loc>https://usetoolbench.in/blog/</loc></url></urlset>');fs.writeFileSync(f,xml);
 }
 }


 // Expand specifically flagged landing pages with task-specific visible guidance.
 {
 const sections={
 'file-size-guide':[
 ['Choose a target before compressing','Read the upload instructions carefully. A portal may specify both a maximum file size and a required format, such as JPEG or PDF. A file that is smaller than the limit can still be rejected if its dimensions, extension or page count are wrong. Keep an untouched copy of the source.'],
 ['Image compression example','Suppose a photograph is 240 KB and the portal accepts at most 50 KB. Start by reducing unnecessary pixel dimensions while keeping the original aspect ratio. Then reduce JPEG quality gradually and inspect the face, signature or text at normal viewing size. A target of 50 KB requires roughly a 79 percent reduction from 240 KB. Do not stretch the image to fit a square unless the portal requires that crop.'],
 ['PDF compression example','A scanned PDF containing ten pages may be large because every page is stored as an image. A text-based PDF of the same length may be much smaller. For scans, reduce image resolution carefully; for text PDFs, preserve selectable text where possible. Avoid converting every page into a screenshot merely to reduce size. Check signatures, hyperlinks and form fields after conversion.'],
 ['Troubleshooting and verification','If the result is still too large, reduce image dimensions or quality in small steps. If text becomes blurry, return to the original rather than repeatedly compressing an already degraded copy. Open the exported document, check all pages, verify its actual byte size in file properties and confirm the required format. Never upload confidential identity documents to an unfamiliar service without reviewing its privacy practices.']],
 'ai':[
 ['Use AI for a defined task','Start with a clear objective and the format you need. For example, ask for a short explanation of a spreadsheet formula, a draft checklist or a SQL query using fictional table names. State the software version and constraints. Do not assume an answer is correct simply because it sounds confident.'],
 ['Practical SAP example','For a purchase order report, describe whether you need open quantities, delivery status or invoice matching. In SAP Business One on SQL Server, OPOR contains purchase order headers and POR1 contains rows. Ask for a read-only SELECT using DocEntry as the join key. Verify column names in your own database, test in a nonproduction environment and compare a known purchase order with the application. Never execute generated UPDATE or DELETE statements against production without an approved change process.'],
 ['Protect private information','Replace customer names, account numbers, credentials, employee records and confidential prices with fictional examples. Do not paste API keys or passwords. If a task involves personal, legal, medical or financial decisions, treat generated information as a starting point and consult appropriate qualified sources.'],
 ['Verify and improve the answer','Check calculations manually with small inputs. For code, run a minimal test and inspect error messages. For factual answers, consult the relevant primary documentation. If the assistant cannot access a current source or a live system, do not interpret its response as verified live information. Ask for assumptions and limitations explicitly.']],
 'learn':[
 ['Choose a learning path','Start with the skill that matches your work. Excel is useful for reconciliation and tabular reporting; SQL helps retrieve structured data; HTML and CSS describe web content and presentation; JavaScript adds behavior; Python can automate repeatable calculations. SAP Business One learning combines business documents, inventory controls and accounting.'],
 ['Practice Excel and SQL together','Create a fictional sales table with three columns: product, quantity and unit price. Enter Pen, 12 and 15 in the first row. In Excel multiply quantity by price to obtain 180. In SQL use SELECT Quantity * UnitPrice AS LineTotal FROM SalesPractice. Add a second row and compare totals using SUM. This exercise teaches both row-level calculations and aggregation without requiring real customer data.'],
 ['Understand SAP Business One document flow','A purchase request and purchase order generally do not post a financial journal entry. Under perpetual inventory, a goods receipt PO generally debits inventory and credits a goods received clearing account. An A/P invoice clears the receipt liability and credits the vendor, subject to configuration, tax and price differences. An outgoing payment debits the vendor and credits bank. Practice with a test company and inspect the actual journal entries.'],
 ['Build a repeatable study routine','Read one concept, reproduce a small example, change an input and explain why the output changes. Record mistakes and repeat the exercise without copying the answer. For SAP and SQL practice use test data and read-only queries. Progress to more complex reports only after you can reconcile a simple result with the original document.']]
 };
 for(const [id,items] of Object.entries(sections)){
 const f=path.join(root,id,'index.html');if(!fs.existsSync(f)){console.warn('Content target missing: '+id);continue}
 let h=fs.readFileSync(f,'utf8');if(h.includes('id="ut-practical-depth"'))continue;
 const block='<section id="ut-practical-depth" style="max-width:960px;margin:24px auto;padding:20px;line-height:1.7"><h2>Practical guidance and worked examples</h2>'+items.map(([t,p])=>'<h3>'+esc(t)+'</h3><p>'+esc(p)+'</p>').join('')+'<p><a href="/editorial-policy/">Editorial policy</a> · <a href="/blog/">More practical guides</a></p></section>';
 h=/<\/main>/i.test(h)?h.replace(/<\/main>/i,()=>block+'</main>'):h.replace(/<\/body>/i,()=>block+'</body>');fs.writeFileSync(f,h);
 }
 }


 // Final readiness pass: remove the redundant homepage ad and its embedded script.
 {
 const f=path.join(root,'index.html');let h=fs.readFileSync(f,'utf8');
 h=h.replace(/<aside\b(?=[^>]*\bid="ut-home-secondary-ad")[^>]*>[\s\S]*?<\/aside>/gi,'');
 if(h.includes('id="ut-home-secondary-ad"'))throw Error('Redundant homepage ad remains');
 fs.writeFileSync(f,h);
 // Optimize only static, noncritical images; never change upload previews or editor canvases.
 for(const entry of fs.readdirSync(root,{recursive:true})){
 const name=String(entry);if(!name.endsWith('.html'))continue;
 const file=path.join(root,name);let html=fs.readFileSync(file,'utf8');
 html=html.replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>|<img\b[^>]*>/gi,tag=>{
 if(!/^<img\b/i.test(tag)||/\b(?:hidden|loading|fetchpriority)\b/i.test(tag)||/\bid\s*=/i.test(tag)||!/\bsrc\s*=\s*["'][^"']+\.(?:png|jpe?g|webp|avif)(?:\?[^"']*)?["']/i.test(tag))return tag;
 return tag.replace(/\s*\/?>$/,end=>' decoding="async"'+end);
 });
 fs.writeFileSync(file,html);
 }
 }


 // Publish a transparent content inventory for editorial review, excluding scripts and navigation.
 {
 const rows=[];
 for(const entry of fs.readdirSync(root,{recursive:true})){
 const name=String(entry).split(path.sep).join('/');
 if(!/(^|\/)index\.html$/.test(name)||/^(admin|auth|account|login|private)\//.test(name))continue;
 const h=fs.readFileSync(path.join(root,name),'utf8');
 if(/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(h))continue;
 const body=(h.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)||[])[1]||h;
 const visible=body.replace(/<(script|style|nav|footer|head)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<!--[\s\S]*?-->/g,' ').replace(/<[^>]+>/g,' ').replace(/&(?:nbsp|amp|lt|gt|quot);/g,' ');
 const words=(visible.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)||[]).length;
 rows.push({url:'/'+name.replace(/index\.html$/,''),approximateWords:words,review:words<300});
 }
 rows.sort((a,b)=>a.approximateWords-b.approximateWords);
 fs.writeFileSync(path.join(root,'content-inventory.json'),JSON.stringify({method:'Static HTML text estimate; not rendered visibility or AdSense eligibility',pages:rows},null,2));
 console.log('Editorial review candidates: '+rows.filter(x=>x.review).length+' of '+rows.length);
 }


 // AdSense review mode: disable legacy advertising placements and network loaders.
 {
 let removed=0;
 for(const entry of fs.readdirSync(root,{recursive:true})){
 const name=String(entry);if(!name.endsWith('.html'))continue;
 const f=path.join(root,name);let h=fs.readFileSync(f,'utf8');
 h=h.replace(/<(div|aside)\b(?=[^>]*\bid="ut-(?:responsive|home-secondary|tool-display|content|native)-ad")[^>]*>[\s\S]*?<\/\1>/gi,()=>{removed++;return ''});
 h=h.replace(/<script\b[^>]*(?:src|data-ut-optional-src)=["']https?:\/\/(?:[^/"']+\.)?(?:bauval\.org|abscloud\.org|infolinks\.com|highperformanceformat\.com|profitablecpmrate\.com)\/[^"']*["'][^>]*>[\s\S]*?<\/script>/gi,'');
 h=h.replace(/<script>\s*window\.utInitInfolinks=function\(\)\{[\s\S]*?<\/script>/gi,'');
 h=h.replace(/<h2>Infolinks advertising<\/h2><p>[\s\S]*?<\/p>/gi,'');
 h=h.replace(/<!--INFOLINKS_(?:OFF|ON)-->/g,'');
 // Lazy-load static images located after the first main section; keep first image eager.
 let seen=0;
 h=h.replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>|<img\b[^>]*>/gi,tag=>{
 if(!/^<img\b/i.test(tag)||!/\bsrc=["'][^"']+\.(?:png|jpe?g|webp|avif)(?:\?[^"']*)?["']/i.test(tag)||/\b(?:hidden|id|fetchpriority|loading)\s*=/i.test(tag))return tag;
 if(++seen===1)return tag;
 return tag.replace(/\s*\/?>$/,end=>' loading="lazy"'+end);
 });
 fs.writeFileSync(f,h);
 }
 console.log('Legacy advertising placements removed for review: '+removed);
 }


 // Original worked examples for core utility landing pages, not generic word-count padding.
 {
 const examples={
 'gst-calculator':['Check inclusive and exclusive GST','For a taxable value of ₹2,500 at an illustrative 18% rate, GST is ₹450 and the invoice total is ₹2,950. If ₹2,950 already includes GST, divide by 1.18 to recover ₹2,500. For an eligible intrastate supply, the illustrative tax splits into ₹225 CGST and ₹225 SGST; an interstate supply generally uses IGST. Confirm classification, place of supply and applicable rates before filing.','Reconcile the invoice','Calculate each line using its applicable rate rather than applying one rate to mixed goods. Compare taxable value, discounts and tax with the original invoice. A rounding difference should be investigated using the invoicing system’s rounding policy.'],
 'emi-calculator':['Compare loan terms','For a ₹100,000 loan at 12% nominal annual interest with monthly reducing-balance payments over 12 months, the approximate EMI is ₹8,885. Over 24 months it is approximately ₹4,707. The longer term lowers the monthly payment but increases total interest. These estimates exclude fees and insurance.','Check the lender schedule','Compare the first month’s interest of ₹1,000 with the lender’s amortization table. Subtract interest from the installment to obtain principal repaid. Check processing fees, floating rates, prepayment conditions and the actual annual percentage rate separately.'],
 'percentage-calculator':['Distinguish percentage change from percentage points','A rate rising from 20% to 25% increases by five percentage points, or 25% relative to the original rate. A price falling from ₹800 to ₹600 falls by 25%; returning to ₹800 requires a 33.33% increase.','Verify the denominator','For a percentage change, use the original value as the denominator. For a share of a total, use the total instead. A zero original value makes ordinary relative percentage change undefined.'],
 'file-size-guide':['Plan an upload size budget','A portal with a 2 MB limit may reject a file that another application reports as 2 MB because of rounding or decimal versus binary units. Aim below the limit and verify the exact byte count in file properties. For a ten-page scan, inspect whether one unusually detailed page accounts for most of the size.','Preserve readable evidence','For scanned documents, test a lower image resolution on a copy. Check small text, signatures and stamps at normal viewing size. For text PDFs, preserve searchable text rather than converting every page to a bitmap. Keep the original document for future use.'],
 'ai':['Practice with a fictional reconciliation','Ask the assistant to compare fictional invoice amounts of 1200, 800 and 450 with receipts of 1200 and 800. The expected unpaid amount is 450. Ask it to explain the matching assumptions and how duplicate receipt references would change the procedure.','Check output independently','Use synthetic identifiers instead of customer names or confidential records. If the assistant suggests SQL, inspect joins for duplicate rows and run read-only queries against a test database. A plausible explanation is not evidence that a live system was checked.']
 };
 for(const [slug,e] of Object.entries(examples)){
 const f=path.join(root,slug,'index.html');if(!fs.existsSync(f)){console.warn('Editorial target absent: '+slug);continue}
 let h=fs.readFileSync(f,'utf8');if(h.includes('id="ut-worked-example-review"'))continue;
 const section='<section id="ut-worked-example-review" style="max-width:900px;margin:24px auto;padding:16px;line-height:1.7"><h2>'+esc(e[0])+'</h2><p>'+esc(e[1])+'</p><h3>'+esc(e[2])+'</h3><p>'+esc(e[3])+'</p><p><a href="/blog/">Practical guides</a> · <a href="/editorial-policy/">Editorial standards</a></p></section>';
 h=h.replace(/<\/body>/i,()=>section+'</body>');fs.writeFileSync(f,h);
 }
 }


 // Additional original editorial material for document and learning utilities.
 {
 const guides={
 'pdf-editor':['Verify a PDF edit before submission','Use a copy of a two-page document. Add a correction to page two, export it, reopen the result in a separate viewer and compare both pages with the original. Search for a sentence that was not edited to check whether existing text remains searchable.','Understand redaction limitations','Covering text with a white rectangle is not secure redaction. Underlying text or metadata may remain recoverable. Use a dedicated verified redaction workflow for confidential information. Editing a digitally signed document can invalidate its signature.'],
 'pdf-to-word':['Check conversion accuracy','Convert a sample containing a heading, a three-column table and a numbered list. Compare the converted document with the source, checking column alignment, merged cells and page breaks. A scanned PDF may require OCR before its text becomes editable.','Review before distribution','Check names, decimal points and dates against the original. Recreate complex tables manually if necessary. Keep the source PDF and avoid treating a converted file as an exact reproduction.'],
 'jpg-to-png':['Choose the right image format','JPEG is often compact for photographs; PNG uses lossless compression and supports transparency. Converting an existing JPEG to PNG does not restore detail already lost through JPEG compression.','Test the output','Convert a sample screenshot and compare its dimensions with the source. Inspect text edges at full size and compare file sizes. A PNG may be larger than the original JPEG, so choose the format required by the receiving application.'],
 'learn':['Practice a purchase reconciliation','Create fictional purchase order quantities of 10 and 15 units. Record receipts of 8 and 15 units and calculate outstanding quantities of 2 and 0. In a spreadsheet, subtract received quantity from ordered quantity. In SQL, aggregate receipt lines by their base document and line before joining to purchase order lines.','Check exceptions','Test partial receipts, canceled receipts and multiple receipts against one order line. Compare results with the document flow in a test company. Do not update production database tables directly.']
 };
 for(const [slug,e] of Object.entries(guides)){
 const f=path.join(root,slug,'index.html');if(!fs.existsSync(f)){console.warn('Editorial target absent: '+slug);continue}
 let h=fs.readFileSync(f,'utf8');if(h.includes('id="ut-editorial-practice"'))continue;
 const block='<section id="ut-editorial-practice" style="max-width:900px;margin:24px auto;padding:16px;line-height:1.7"><h2>'+esc(e[0])+'</h2><p>'+esc(e[1])+'</p><h3>'+esc(e[2])+'</h3><p>'+esc(e[3])+'</p></section>';
 h=h.replace(/<\/body>/i,()=>block+'</body>');fs.writeFileSync(f,h);
 }
 }


 // Final metadata normalization after all page generation.
 {
 const urls=[...fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
 for(const url of new Set(urls)){
 const u=new URL(url);if(u.origin!=='https://usetoolbench.in'||!u.pathname.endsWith('/')||u.pathname.startsWith('/admin'))continue;
 const f=path.join(root,decodeURIComponent(u.pathname.slice(1)),'index.html');if(!fs.existsSync(f))continue;
 let h=fs.readFileSync(f,'utf8');if(!/<\/head>/i.test(h))continue;
 h=h.replace(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi,'');
 let meta='<link rel="canonical" href="'+esc(url)+'">';
 if(!/max-image-preview:large/i.test(h)&&!/<meta\b[^>]*name=["']robots["'][^>]*noindex/i.test(h)){
 h=h.replace(/<meta\b[^>]*name=["']robots["'][^>]*>/gi,tag=>tag.replace(/(content=["'])([^"']*)(["'])/i,(_,a,b,c)=>a+b+',max-image-preview:large'+c));
 if(!/max-image-preview:large/i.test(h))meta+='<meta name="robots" content="index,follow,max-image-preview:large">';
 }
 if(!/application\/ld\+json/i.test(h)){
 const title=h.match(/<title>([^<]+)<\/title>/i)?.[1]?.trim();
 if(title)meta+='<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@type':'WebPage',name:title,url}).replace(/</g,'\\u003c')+'</script>';
 }
 h=h.replace(/<\/head>/i,()=>meta+'</head>');fs.writeFileSync(f,h);
 }
 }


 // Add original worked examples to specific low-depth lessons, preserving interactive editors.
 {
 const guides = {"learn/python/dictionaries":["Look up product quantities","A dictionary maps a unique key to a value. Use it when you need to retrieve a quantity by SKU instead of scanning a list. Keys must be hashable; strings and integers work well. Assigning the same key again replaces its value.","stock = {'A100': 12, 'B200': 4}\nstock['A100'] += 3\nprint(stock.get('A100'))\nprint(stock.get('C300', 0))","15, then 0 on separate lines. The missing key is handled without a KeyError.","Do not use a default of zero if missing stock data and actual zero stock must be distinguished. Check membership with 'C300' in stock. Try adding a third SKU and calculating the sum of all quantities."],"learn/python/variables":["Track an order balance","A variable is a name bound to an object. Python does not require a separate declaration of its type. Choose descriptive names and keep related values in consistent units. Reassignment changes which value the name refers to.","ordered_qty = 12\nreceived_qty = 7\npending_qty = ordered_qty - received_qty\nprint(pending_qty)","5 units remain pending.","Inputs from input() are strings until converted. Use int() for whole quantities and validate conversion errors. Try changing received_qty to 12 and explain why a negative balance would require investigating over-receipt."],"learn/python/functions":["Reuse a net-price calculation","Functions collect a task under a name. Parameters receive values from the caller; return sends a result back. Printing a value is different from returning it. Keep calculations separate from user interaction when possible.","def net_price(price, discount_pct):\n    return price * (1 - discount_pct / 100)\n\nprint(net_price(1000, 10))","900.0, before any tax or other charges.","For production financial calculations use Decimal and explicit rounding rules instead of relying on binary floats. Test zero and 100 percent discounts, and reject percentages outside the permitted range."],"learn/sql/sorting":["Sort outstanding orders","ORDER BY changes the result order, not the stored table. Sort by a business column and then a unique identifier to break ties. Without ORDER BY, a database does not guarantee row order.","SELECT OrderID, PendingQty\nFROM Orders\nORDER BY PendingQty DESC, OrderID ASC;","Orders with the largest pending quantity appear first; tied quantities are ordered by OrderID.","This example assumes a practice table Orders with the two named columns. NULL ordering varies by database. Add a second sort column and compare the results. Avoid relying on a row's insertion order."],"learn/sql/select-and-where":["Find open practice orders","SELECT chooses the columns returned, while WHERE filters individual rows before grouping. Use explicit column names instead of SELECT * in reports whose layout should stay stable.","SELECT OrderID, PendingQty\nFROM Orders\nWHERE PendingQty > 0;","Only rows with a positive pending quantity are returned.","Create a practice table with quantities 0, 5 and NULL; only 5 qualifies. NULL is unknown, not zero; use IS NULL to identify missing values. Parameterize values supplied by users rather than concatenating SQL."],"learn/sql/having":["Filter grouped results","WHERE filters input rows before aggregation; HAVING filters the resulting groups. Use SUM or COUNT when reporting totals across several rows.","SELECT CustomerID, SUM(PendingQty) AS TotalPending\nFROM Orders\nGROUP BY CustomerID\nHAVING SUM(PendingQty) > 10;","Customers whose total pending quantity exceeds 10 are returned.","In a practice table, customer A with quantities 6 and 7 qualifies while customer B with 8 does not. A WHERE PendingQty > 10 filter would incorrectly remove both of A's rows before summing."],"learn/css/selectors":["Style a status without changing every element","A selector identifies which elements receive declarations. A class selector starts with a dot. Keep styles scoped to meaningful classes rather than applying them globally to all paragraphs.","<p class=\"pending\">Pending: 5 units</p>\n<p>Completed: 7 units</p>\n<style>.pending { color: #8a4200; font-weight: bold; }</style>","Only the pending paragraph is emphasized.","Use meaningful text as well as color so the status is not conveyed by color alone. Add a third paragraph with the same class and observe that both matching elements receive the rule."],"learn/css/box-model":["Calculate the space a card uses","The CSS box model consists of content, padding, border and margin. The default content-box width excludes padding and border. Border-box width includes both, but still excludes margin.","<style>.card { width: 200px; padding: 20px; border: 2px solid; box-sizing: border-box; }</style>\n<div class=\"card\">Order summary</div>","The outer border width is 200px; content width is 156px.","With content-box the same declaration produces 244px before margins. Inspect the element in browser developer tools. Add max-width: 100% to avoid overflow when the available space is smaller."],"learn/css/flexbox":["Lay out responsive action buttons","Flexbox lays items along a main axis and controls alignment on the cross axis. Gap adds space between items; flex-wrap lets items move to another line when space is limited.","<style>.actions { display: flex; gap: 12px; flex-wrap: wrap; }</style>\n<div class=\"actions\"><button>Preview</button><button>Save</button></div>","The buttons appear side by side when space allows and can wrap on a narrow screen.","Avoid fixed widths that cause overflow. Test a longer label and a narrow viewport; the buttons should remain usable. Flexbox is especially suitable for one-dimensional groups of actions."],"learn/javascript/operators":["Compare numeric form inputs","JavaScript supports arithmetic, comparison and logical operators. Form values are usually strings, so convert and validate them before arithmetic. Strict equality compares type as well as value.","const ordered = Number('12');\nconst received = Number('7');\nif (Number.isFinite(ordered) && Number.isFinite(received)) {\n  console.log(ordered - received);\n}","5, in the developer console.","The expression '12' + '7' produces '127', not 19. Empty strings convert to zero; reject blank inputs first when a quantity is required. Test an invalid value and ensure the application does not display NaN as a result."]};
 for(const [slug,g] of Object.entries(guides)){
   const f=path.join(root,slug,'index.html');
   if(!fs.existsSync(f))throw Error('Editorial lesson target missing: '+slug);
   let h=fs.readFileSync(f,'utf8');
   if(!/<\/main>/i.test(h))throw Error('Editorial lesson main missing: '+slug);
   if(h.includes('id="ut-deep-practice"'))continue;
   const section='<section id="ut-deep-practice" style="margin:24px 0;line-height:1.7"><h2>'+esc(g[0])+'</h2><p>'+esc(g[1])+'</p><pre style="white-space:pre-wrap;overflow-wrap:anywhere"><code>'+esc(g[2])+'</code></pre><p><strong>Expected result:</strong> '+esc(g[3])+'</p><h3>Common mistakes and further practice</h3><p>'+esc(g[4])+'</p><p>Illustrative practice example using fictional data. <a href="/editorial-policy/">Editorial policy</a></p></section>';
   h=h.replace(/<\/main>/i,()=>section+'</main>');
   fs.writeFileSync(f,h);
 }
 console.log('Targeted editorial lessons improved: '+Object.keys(guides).length);
 }

 // Task-specific utility guidance and scanner file input accessibility.
 {
 const guides={"exchange-rates":[["How to read an INR reference rate","When a table quotes Indian rupees per unit of foreign currency, multiply the foreign amount by that rate to estimate rupees. To convert rupees back into the foreign currency, divide by the same positive rate. Check the direction and unit of the quote first; some rates are quoted per 100 currency units."],["Worked example using an illustrative rate","Assume one unit of a foreign currency equals ₹85. A purchase of 120 units would be approximately ₹10,200 before any charges. With ₹10,200, the reverse calculation gives 120 units at the same assumed rate. The ₹85 example is deliberately hypothetical, not a live quote."],["Reference rates versus the amount charged","Look for the displayed source and effective date when using reference data. Weekends, market holidays and provider update times can make a quote older than the current moment. Banks, cards and remittance providers may apply a spread, conversion fee or other charges. Confirm the final payable amount before transferring money."],["Troubleshooting","If the rate table does not load, refresh the page or try again later. Do not interpret missing or stale data as zero, and do not treat a daily reference rate as an executable trading price."]],"document-scanner":[["Create a readable PDF from document photos","Place the document on a flat surface with even lighting. Capture the entire page, avoiding fingers, shadows and reflections. Select the photos in the intended page order. Use grayscale only if color information is unnecessary, then create the PDF."],["Check a two-page sample","Choose two photos of a fictional order form, first page before second page. Create the PDF and open it in another viewer. Confirm the order, orientation and readability of small text. If a page is sideways, rotate the source image before repeating the scan."],["Image-based PDF limitations","This tool combines photographs into a PDF; it does not automatically detect borders, correct perspective or create searchable text. For searchable content, an OCR workflow is required. Grayscale can remove information conveyed by color, such as annotations. Keep originals when you need the best image quality."],["If a conversion fails","Try fewer or smaller images, make sure the file opens in an image viewer, and check that your browser supports the selected image format. Very large images can exhaust browser memory. Review the final PDF before submitting it."]],"jpg-to-png":[["When converting JPG to PNG helps","PNG stores pixels losslessly and is useful for screenshots, text-heavy graphics or further editing. JPG is often smaller for photographic images because it uses lossy compression. Saving a JPG as PNG does not recover detail discarded by the original compression."],["A practical comparison","Convert a copy of a 1200 by 800 pixel JPG. Open both images and compare the dimensions and text edges at 100 percent zoom. The PNG should preserve the decoded pixels, but the file may become larger. An increase in file size is not proof of improved visual quality."],["Transparency and color","PNG can store an alpha channel, but a JPG has no transparent pixels. Conversion alone cannot remove a white background. Color profiles and metadata may change in browser-based conversion, so check critical artwork before publishing."],["If the result is too large","Consider keeping the JPG for photographs, or resize a copy if lower dimensions are acceptable. Retain the original to avoid repeated compression. Check the destination's file type and size limits before uploading."]],"pdf-tools":[["Choose a PDF tool by the task","Use merge for combining files, split for extracting pages, rotate for orientation, compress for reducing size and edit for supported text or annotations. A PDF conversion tool creates a different format; it cannot guarantee an identical layout."],["A practical document workflow","For a fictional five-page order packet, merge the relevant documents first and inspect their order. Extract the pages needed for a recipient, rotate any sideways scans and apply page numbers if required. Compress a copy only after checking readability. Open the final file in an independent PDF viewer."],["Editing and security limitations","Scanned pages are images and generally require OCR for searchable text. White rectangles or visual overlays are not secure redaction. Editing can invalidate existing digital signatures. Preserve originals and use a dedicated verified redaction process when handling sensitive material."],["Check before sending","Confirm page count, order, orientation, file size and that essential text remains readable. Where searchability matters, search for an unchanged sentence and try selecting text. Avoid sending confidential files to any unfamiliar service without reviewing how it handles data."]]};
 for(const [slug,sections] of Object.entries(guides)){
 const f=path.join(root,slug,'index.html');if(!fs.existsSync(f))throw Error('Utility guidance target missing: '+slug);
 let h=fs.readFileSync(f,'utf8');
 if(!/<\/(main|body)>/i.test(h))throw Error('Utility guidance insertion target missing: '+slug);
 if(!h.includes('id="ut-utility-guidance"')){
 const section='<section id="ut-utility-guidance" style="max-width:960px;margin:24px auto;padding:16px;line-height:1.7;overflow-wrap:anywhere"><h2>Practical guidance</h2>'+sections.map(([title,body])=>'<h3>'+esc(title)+'</h3><p>'+esc(body)+'</p>').join('')+'<p><a href="/editorial-policy/">Editorial policy</a> · <a href="/contact/">Report a correction</a></p></section>';
 if(/<\/main>/i.test(h))h=h.replace(/<\/main>/i,()=>section+'</main>');
 else if(/<footer\b/i.test(h))h=h.replace(/<footer\b/i,m=>section+m);
 else h=h.replace(/<\/body>/i,()=>section+'</body>');
 }
 if(slug==='document-scanner'&&!/<label\b[^>]*for=["']photos["']/i.test(h)){
 h=h.replace(/<input\b[^>]*\bid=["']photos["'][^>]*>/i,m=>'<label for="photos">Select document photos</label>'+m);
 if(!/<label\b[^>]*for=["']photos["']/i.test(h))throw Error('Scanner file input label target missing');
 }
 fs.writeFileSync(f,h);
 }
 console.log('Utility guidance added: '+Object.keys(guides).length+' pages; scanner input label checked');
 }


 // Targeted editorial improvements for Search Console follow-up (#50).
 // Keep tools and chapter routes intact; these sections are static, original learning material.
 {
 const improvements={
 'learn/sql':{title:'Start SQL with questions, not syntax',paragraphs:[['Who this course helps','This path is for beginners who need to read business data safely: filtering orders, joining customers to invoices and summarising totals. You need basic computer skills; no programming background is assumed. Practice only on sample or training data.'],['A first useful query','To list recent orders for one customer, filter before you sort: SELECT DocNum, DocDate, DocTotal FROM ORDR WHERE CardCode = \'C1001\' ORDER BY DocDate DESC. The WHERE clause chooses rows, ORDER BY only arranges the result.'],['Learning path','Work through selection and filtering first, then sorting, joins, grouping and having. After each chapter, change one condition and predict the result before running it in a training environment.'],['Safety limits','These are read-only SELECT examples. Never run UPDATE or DELETE on production data to practise, and confirm table and column names in your own system documentation.']],links:[['/learn/sap-b1/sql-practice/','SAP B1 SQL Practice'],['/learn/python/','Python course']]},
 'learn/sap-s4hana':{title:'Choose an S/4HANA module by business process',paragraphs:[['How to use this section','SAP S/4HANA modules follow business processes: FI records financial postings, MM handles procurement and inventory, SD handles sales, and CO analyses cost and profitability. Start with the process you work in, then learn the module that posts or reports it.'],['Prerequisites','Basic accounting vocabulary helps for FI and CO; purchasing and sales document flow helps for MM and SD. Exact apps, fields and authorisations vary by edition, release and licence.'],['Worked orientation example','A supplier invoice in MM can create a goods receipt and an accounting document in FI. Tracing one document across modules teaches integration faster than memorising transaction codes alone.'],['Limits','These are original introductory lessons, not official SAP training or certification material. Practise only in an authorised training system with fictional data.']],links:[['/learn/sap-b1/','SAP Business One Training'],['/learn/sql/','SQL course']]},
 'learn/sap-b1':{title:'A practical SAP Business One learning path',paragraphs:[['Who this training helps','This section is for SAP Business One users, support staff and consultants working with SQL Server who need document flows, accounting impact and safe reporting queries. Start with sales and purchase cycles if you are new to business documents.'],['Suggested order','Learn business partners and items first, then sales, purchasing, inventory and banking. After that, study administration, formatted search and transaction notification, which need more care because they change system behaviour.'],['Practice safely','Use a training company with fictional customers and items. For SQL, begin with read-only SELECT queries, verify joins against known documents, and never test validations or updates on production data.'],['What varies','Menu paths, authorisations, localisation and version change what you see. Treat examples as a map, then confirm in your own system and official documentation.']],links:[['/learn/sap-b1/sales-cycle/','Sales Cycle'],['/learn/sap-b1/purchase-cycle/','Purchase Cycle'],['/learn/sap-b1/sql-practice/','SQL Practice']]},
 'base64-encoder-decoder':{
 title:'Verify a Base64 round trip',
 paragraphs:[
 ['What Base64 is for','Base64 represents bytes with printable characters. It is useful when a text-only format needs to carry byte sequences, such as small data fields in a developer test. It usually increases size and is neither compression nor encryption. Anyone who receives the encoded text can decode it.'],
 ['Try known results','Enter Hello, choose Encode, and compare the result with SGVsbG8=. Then use that result as input and choose Decode; the original Hello should return. For a Unicode check, café encodes to Y2Fmw6k=. The tool converts text to UTF-8 bytes before encoding, so non-ASCII text does not need to be transliterated.'],
 ['Diagnose an unexpected result','A trailing equals sign can be valid Base64 padding. Do not add arbitrary padding or mix the standard alphabet with Base64url variants. Invalid input or bytes that are not valid UTF-8 may produce an error; this tool is for text, not arbitrary binary-file recovery. An empty input has an empty output.'],
 ['Protect sensitive data','The conversion runs in the browser, but encoded text is still readable information. Use synthetic values when testing credentials, identifiers or records. Do not paste secrets into a shared browser, copy them to a public report or confuse Base64 with password protection.']
 ], links:[['/url-encoder-decoder/','URL Encoder and Decoder'],['/json-formatter/','JSON Formatter']]},
 'learn/sap-b1/administration':{
 title:'Practice a controlled access change',
 paragraphs:[
 ['Start with a test company','Suppose a fictional purchasing clerk needs to create purchase requests but must not post supplier invoices or edit account determination. Record the intended responsibilities and the business approval first. Use a test company and a non-production test user; do not experiment with live authorizations or shared administrator accounts.'],
 ['Verify the permission boundary','Check the clerk can create a permitted request and view its status. Next attempt a restricted posting using fictional records and confirm it is denied. Check whether the role includes access beyond its stated duties, including reports and exports. Have a separate authorized reviewer validate the resulting permissions.'],
 ['Review approvals and document numbering','Create a fictional purchase request within the normal limit, then one above the approval threshold in a test configuration. Confirm the expected approval decision and that rejection or cancellation does not accidentally permit posting. Confirm the intended numbering series and posting period before a document is added; do not change live numbering to repair a test.'],
 ['Capture evidence','Record the test user role, permitted action, prohibited action, expected result, observed result and reviewer. If a permission fails, compare the effective authorization and the business rule before broadening access. Restore any temporary test changes. Actual menus and approval behavior depend on the SAP version, localization and configuration.']
 ],links:[['/learn/sap-b1/administration/users/','Users and Authorizations'],['/learn/sap-b1/administration/approvals/','Approval Procedures'],['/learn/sap-b1/administration/company-settings/','Company Settings'],['https://help.sap.com/docs/SAP_BUSINESS_ONE','Official SAP Business One documentation']]},
 'learn/sap-b1/crm':{
 title:'Follow an opportunity from prospect to decision',
 paragraphs:[
 ['Build a fictional pipeline','Assume a prospect requests a quote for 25 units at an illustrative price of ₹400 each. Record a potential value of ₹10,000, a planned decision date and a responsible salesperson. Keep this potential value distinct from an actual quotation, confirmed order or recognized revenue.'],
 ['Set a follow-up action','Record the next activity: confirm delivery requirements and clarify who approves the purchase. Give the task an owner and a due date. After the call, record what was agreed and what remains open; mark the activity complete only when the described work has actually occurred.'],
 ['Review opportunity stages','Move the fictional opportunity from enquiry to a qualified stage only after the qualification criteria are met. If a 40% likelihood is used for a forecast illustration, the weighted value is ₹4,000. This is a planning measure, not a receivable, cash balance or guaranteed sale. Update the estimate when evidence changes rather than inflating probabilities.'],
 ['Reconcile the outcome','For a successful opportunity, check the related sales documents and quantities separately. For a lost opportunity, document the reason and close outstanding follow-ups. Compare weekly open opportunities by stage, overdue activities and closed outcomes; avoid counting the same potential sale twice. SAP configuration determines the available fields and stages.']
 ],links:[['/learn/sap-b1/crm/leads/','Leads'],['/learn/sap-b1/crm/opportunities/','Opportunities'],['/learn/sap-b1/crm/activities/','Activities'],['https://help.sap.com/docs/SAP_BUSINESS_ONE','Official SAP Business One documentation']]},
 'learn/python':{
 title:'Start a practical Python learning project',
 paragraphs:[
 ['Who this course is for','Use these lessons if you work with spreadsheets, reports or business records and want to understand basic scripting. No programming experience is assumed. Install a supported Python 3 interpreter from the official Python website and use a local editor or interpreter. The site provides examples to study and run locally; it does not need your company data.'],
 ['A small starter project','Imagine three fictional purchase lines. The ordered quantities are 8, 12 and 5, and the received quantities are 8, 10 and 4. Add the two lists to find the remaining total. The example below should print 3. This illustrates the goal of the course rather than replacing the individual lessons.'],
 ['Plan your learning','Begin with variables to store values. Use conditions to decide which records need attention. Learn loops for repeated rows and functions for reusable checks. Finally use dictionaries to associate a product identifier with its quantity. Try changing one received quantity and predicting the output before running the code.'],
 ['Check results before using them','The starter example only compares totals. In a real reconciliation, match lines by identifier first and check missing, duplicate and over-received lines separately; totals can hide offsetting errors. Keep practice inputs fictional and independently check expected results.']
 ], code:'ordered = [8, 12, 5]\nreceived = [8, 10, 4]\nremaining = sum(ordered) - sum(received)\nprint(remaining)  # expected: 3',
 links:[['/learn/python/variables/','Variables'],['/learn/python/conditions/','Conditions'],['/learn/python/lists-and-loops/','Lists and loops'],['/learn/python/functions/','Functions'],['/learn/python/dictionaries/','Dictionaries'],['https://docs.python.org/3/','Official Python documentation']]},
 'pdf-editing-checklist':{
 title:'Record an independent export verification',
 paragraphs:[
 ['Prepare a reproducible test file','Use a fictional two-page PDF. On page one write Sample order A123 with an amount of 125.50; on page two write Approved example and a different amount. Save this source separately. Correct one value or add a note on page two without changing page one. Track the exact intended change so that an accidental change is not mistaken for success.'],
 ['Inspect the exported copy','Open the downloaded output separately from the editor. Verify both pages are present, in order and upright. Compare the unchanged page to the original and zoom into the edited area to check the note, decimal point, text size and alignment. Test a search and copy of unchanged text in a separate reader. Searchability is different from visual correctness, and OCR can produce recognition errors.'],
 ['Check the file and sharing boundary','Confirm the download is a PDF, opens without errors and meets the receiver’s file-size limit. Preview printing and inspect margins. If the source is password-protected, digitally signed or confidential, use an authorized workflow rather than assuming a visually correct output is safe. A white overlay cannot be relied on as redaction; original text, images and metadata may remain.'],
 ['Decide pass or fail','Record page count, intended change, unchanged content, selectable text, output opening and print preview as separate pass/fail checks. Stop if any required property fails. Repeat from the source rather than overwriting it. For a real delivery, use the approved secure channel and keep the reviewed output separate from the original.']
 ],links:[['/edit-pdf/','PDF Edit Online'],['/pdf-tools/','PDF tools'],['/blog/','Practical guides']]},
 'calculator-result-checklist':{
 title:'Prepare reference inputs and compare expected results',
 paragraphs:[
 ['Choose a test case with a known answer','Begin with simple inputs rather than a complex real transaction. For a discount on ₹800 at 25%, expected savings are ₹200 and the final price is ₹600. For a reverse percentage question, write down the denominator: a rise from ₹600 to ₹800 is approximately 33.33%, not 25%.'],
 ['Test the calculation boundaries','For interest or installment examples, a hypothetical ₹12,000 principal at zero interest over 12 equal monthly payments gives ₹1,000 per payment before other fees. Check zero, decimals and the permitted ranges. A zero denominator in a relative percentage calculation is undefined; an error is preferable to a misleading number.'],
 ['Compare using the same assumptions','Write the currency, units, period, interest convention and rounding policy next to the input. A monthly rate is not an annual percentage, and an inclusive tax calculation must use a different formula from an exclusive one. Compare the displayed figures against independently calculated reference values, allowing only the precision explicitly used by the tool.'],
 ['Document a discrepancy','Record the tool URL, synthetic input, expected output, actual output, display precision and whether the result can be reproduced. Keep personal, banking and customer records out of screenshots. For consequential financial decisions, confirm figures with the appropriate qualified source rather than treating an online estimate as authoritative.']
 ],links:[['/discount-calculator/','Discount Calculator'],['/percentage-change-calculator/','Percentage Change Calculator'],['/emi-calculator/','EMI Calculator'],['/gst-calculator/','GST Calculator']]}
 };
 const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
 const indexedUrls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
 const targets=[...Object.keys(improvements),'learn/sap-b1/finance','learn/sap-b1/purchase'];
 for(const slug of targets){
 const url=base+'/'+slug+'/';
 if(indexedUrls.filter(u=>u===url).length!==1)throw Error('Search Console target must appear once in sitemap: '+url);
 const f=path.join(root,slug,'index.html');if(!fs.existsSync(f))throw Error('Search Console target missing: '+slug);
 const h=fs.readFileSync(f,'utf8');
 const canon=[...h.matchAll(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)/gi)].map(m=>m[1]);
 if(canon.length!==1||canon[0]!==url||/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(h))throw Error('Search Console target must be self-canonical and indexable: '+slug);
 }
 if(indexedUrls.some(u=>/\.mjs(?:[?#]|$)/i.test(u)))throw Error('JavaScript module present in public sitemap');
 for(const [slug,g] of Object.entries(improvements)){
 const f=path.join(root,slug,'index.html');let h=fs.readFileSync(f,'utf8');
 if(h.includes('id="ut-search-console-guide"'))continue;
 for(const [href] of g.links)if(href.startsWith('/')&&!fs.existsSync(path.join(root,href.slice(1),'index.html')))throw Error('Editorial link target missing: '+href);
 const block='<section id="ut-search-console-guide" style="max-width:960px;margin:24px auto;padding:12px;line-height:1.7;overflow-wrap:anywhere"><h2>'+esc(g.title)+'</h2>'+g.paragraphs.map(([head,body],i)=>'<h3>'+esc(head)+'</h3><p>'+esc(body)+'</p>'+(g.code&&i===1?'<pre><code>'+esc(g.code)+'</code></pre>':'')).join('')+'<p>Related resources: '+g.links.map(([href,text])=>'<a href="'+esc(href)+'">'+esc(text)+'</a>').join(' · ')+'</p></section>';
 if(!/<\/main>/i.test(h))throw Error('Editorial main missing: '+slug);
 h=h.replace(/<\/main>/i,()=>block+'</main>');fs.writeFileSync(f,h);
 }
 for(const [slug,href,label] of [['edit-pdf','/blog/how-to-edit-pdf-online/','Checklist: verify an edited PDF before sharing'],['gst-calculator','/blog/online-calculator-accuracy/','Checklist: verify calculator results'],['emi-calculator','/blog/online-calculator-accuracy/','Checklist: verify calculator results']]){
 const f=path.join(root,slug,'index.html');let h=fs.readFileSync(f,'utf8');
 if(!h.includes('id="ut-checklist-link"')){
 if(!/<\/main>/i.test(h))throw Error('Checklist link insertion target missing: '+slug);
 h=h.replace(/<\/main>/i,()=>'<p id="ut-checklist-link"><a href="'+esc(href)+'">'+esc(label)+'</a></p></main>');fs.writeFileSync(f,h);
 }
 }
 console.log('Search Console editorial guidance added: '+Object.keys(improvements).length+' pages; '+targets.length+' canonical sitemap targets checked');
 }


 // Ensure the restored guide is public, but live listings and malformed script URLs are not.
 {
 const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
 const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
 const dealUrl=base+'/deals/';
 if(urls.filter(u=>u===dealUrl).length!==1||urls.some(u=>u.startsWith(dealUrl)&&u!==dealUrl))throw Error('Deal guide sitemap scope invalid');
 if(urls.some(u=>/\/script(?:%3e|>)/i.test(u)))throw Error('Malformed script URL in sitemap');
 const h=fs.readFileSync(path.join(root,'deals','index.html'),'utf8');
 if(!h.includes('id="ut-deal-checking-guide"')||!h.includes('Live offers remain paused.')||!h.includes('rel="canonical" href="'+dealUrl+'"')||!h.includes('max-image-preview:large')||/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(h))throw Error('Deal guide content or indexability invalid');
 if(!fs.readFileSync(path.join(root,'tools','index.html'),'utf8').includes('href="/deals/"'))throw Error('Deal guide missing normal internal link');
 }

 
// Phase 3 (AdSense low-value-content): deepen the thinnest indexed pages found in
// content-inventory.json (converters, PDF tools, remaining calculators, S/4HANA
// module pages and trust pages) with distinct, task-specific guidance.
{
 const phase3 = {
 "temperature-converter": {
  "title": "Convert temperature without mixing up the scales",
  "paragraphs": [
   [
    "When this converter helps",
    "Use it when a recipe, weather report, device manual or lab note gives a temperature in a scale you do not normally read. Indian weather and cooking references usually use Celsius, while many imported appliances and US recipes use Fahrenheit. Converting first avoids guessing whether a setting is mild or dangerously hot."
   ],
   [
    "Worked example",
    "To convert 30 degrees Celsius to Fahrenheit, multiply by 9, divide by 5, then add 32: 30 x 9 / 5 + 32 = 86 degrees Fahrenheit. In the other direction, subtract 32 first: (86 - 32) x 5 / 9 = 30 degrees Celsius. The order matters, so check which scale you started from."
   ],
   [
    "Common mistakes",
    "A temperature difference is not converted the same way as a temperature reading. A rise of 10 Celsius degrees equals a rise of 18 Fahrenheit degrees, with no 32 added. Also remember that -40 is the one point where Celsius and Fahrenheit readings match, which is a useful sanity check."
   ],
   [
    "Limits and safety",
    "This tool converts numbers only; it cannot tell you whether food, medicine or equipment is safe at that temperature. For fever, refrigeration or industrial settings, follow the thermometer instructions and the official guidance for that situation rather than relying on a converted value alone."
   ]
  ],
  "links": [
   [
    "/length-converter/",
    "Length Converter"
   ],
   [
    "/weight-converter/",
    "Weight Converter"
   ],
   [
    "/blog/online-calculator-accuracy/",
    "Verify calculator results"
   ]
  ]
 },
 "length-converter": {
  "title": "Convert length for forms, rooms and parcels",
  "paragraphs": [
   [
    "When this converter helps",
    "Length conversion comes up in application forms that ask height in centimetres, furniture listings in feet and inches, and courier parcels measured in inches. Converting into the unit the form expects prevents rejection or a wrong size estimate."
   ],
   [
    "Worked example",
    "A height of 5 feet 7 inches is 67 inches in total. One inch is exactly 2.54 centimetres, so 67 x 2.54 = 170.18 centimetres, about 1.70 metres. If a form asks for whole centimetres, enter 170 rather than rounding up to 171."
   ],
   [
    "Common mistakes",
    "Do not convert feet and inches separately and then add rounded values, because small rounding errors stack up. Convert the total inches once. Also keep area separate: a room that is 10 feet by 12 feet is 120 square feet, which needs an area conversion, not a length conversion."
   ],
   [
    "Limits",
    "The converter assumes exact unit definitions, but your measurement may not be exact. Tape position, posture and rounding on a parcel label can change the real value, so measure carefully and keep a small margin where a limit applies."
   ]
  ],
  "links": [
   [
    "/area-converter/",
    "Area Converter"
   ],
   [
    "/temperature-converter/",
    "Temperature Converter"
   ],
   [
    "/weight-converter/",
    "Weight Converter"
   ]
  ]
 },
 "time-converter": {
  "title": "Convert time units for work, study and travel",
  "paragraphs": [
   [
    "When this converter helps",
    "Use it to turn minutes into hours for timesheets, seconds into minutes for video or audio length, and days into hours for deadlines. It is also handy when a course or machine cycle is quoted in a unit that does not match your schedule."
   ],
   [
    "Worked example",
    "A task lasting 150 minutes is 150 / 60 = 2.5 hours, which is 2 hours 30 minutes, not 2 hours 50 minutes. The decimal part is a fraction of an hour: 0.5 hour is 30 minutes. The same logic applies to 1.75 hours, which is 1 hour 45 minutes."
   ],
   [
    "Common mistakes",
    "Decimal time is the biggest trap. 2.30 hours does not mean 2 hours 30 minutes; it means 2 hours plus 0.30 x 60 = 18 minutes. When a payroll or billing system uses decimal hours, convert deliberately instead of copying the digits after the decimal point."
   ],
   [
    "Limits",
    "This converter handles durations, not clock times or time zones. It will not account for daylight saving changes, leap seconds or calendar months of different lengths, so use a calendar or time-zone tool for meeting times across countries."
   ]
  ],
  "links": [
   [
    "/speed-converter/",
    "Speed Converter"
   ],
   [
    "/length-converter/",
    "Length Converter"
   ],
   [
    "/blog/online-calculator-accuracy/",
    "Verify calculator results"
   ]
  ]
 },
 "volume-converter": {
  "title": "Convert volume for cooking, fuel and storage",
  "paragraphs": [
   [
    "When this converter helps",
    "Volume conversion helps when a recipe uses cups, a fuel tank is quoted in gallons, or a storage box is listed in litres. Indian kitchens usually work in millilitres and litres, while imported recipes and equipment often use cups, pints or gallons."
   ],
   [
    "Worked example",
    "One litre is 1,000 millilitres, so a 1.5 litre bottle holds 1,500 millilitres. A US cup is about 237 millilitres, so 2 cups of water are roughly 474 millilitres, close to half a litre but not exactly. For baking, that small difference can matter."
   ],
   [
    "Common mistakes",
    "Gallons are not the same everywhere: a US gallon is about 3.785 litres, while an imperial gallon is about 4.546 litres. Check which gallon a manual means before converting fuel or chemical quantities. Also remember volume is not weight; a litre of oil weighs less than a litre of water."
   ],
   [
    "Limits",
    "This tool converts capacity, not density or concentration. For medicines, chemicals and fuel mixtures, follow the product label and measuring equipment rather than a general conversion, and never estimate doses from kitchen measures."
   ]
  ],
  "links": [
   [
    "/weight-converter/",
    "Weight Converter"
   ],
   [
    "/length-converter/",
    "Length Converter"
   ],
   [
    "/temperature-converter/",
    "Temperature Converter"
   ]
  ]
 },
 "weight-converter": {
  "title": "Convert weight for parcels, luggage and recipes",
  "paragraphs": [
   [
    "When this converter helps",
    "Weight conversion is useful for courier charges quoted per pound, airline baggage limits in kilograms, and recipes that mix grams with ounces. Converting before you pack or post avoids surprise charges at the counter."
   ],
   [
    "Worked example",
    "One kilogram is about 2.205 pounds, so a 20 kilogram suitcase weighs about 44.1 pounds. In reverse, a 10 pound parcel is 10 / 2.205 = about 4.54 kilograms. If a courier rounds up to the next half kilogram, budget for 5 kilograms rather than 4.54."
   ],
   [
    "Common mistakes",
    "Mass and weight are treated the same in everyday conversion, but the unit on a label matters: grams and kilograms measure mass, while ounces can also mean fluid ounces for volume. Check whether a recipe means weight ounces or fluid ounces before converting."
   ],
   [
    "Limits",
    "A converter cannot fix an inaccurate scale. Weigh luggage on a hard floor, subtract the bag's own weight where needed, and leave margin under airline or courier limits because their scales and rounding rules decide the final charge."
   ]
  ],
  "links": [
   [
    "/volume-converter/",
    "Volume Converter"
   ],
   [
    "/length-converter/",
    "Length Converter"
   ],
   [
    "/area-converter/",
    "Area Converter"
   ]
  ]
 },
 "area-converter": {
  "title": "Convert area for rooms, plots and flooring",
  "paragraphs": [
   [
    "When this converter helps",
    "Area conversion matters when a flat is listed in square feet, a plot in square yards or acres, and flooring is sold per square metre. Using one consistent unit lets you compare prices fairly instead of comparing unlike numbers."
   ],
   [
    "Worked example",
    "A room 12 feet by 10 feet has an area of 120 square feet. One square metre is about 10.764 square feet, so the room is 120 / 10.764 = about 11.15 square metres. If flooring costs an illustrative 900 rupees per square metre, material alone is roughly 10,000 rupees before wastage."
   ],
   [
    "Common mistakes",
    "Never convert area with a length factor. One metre is about 3.28 feet, but one square metre is about 10.76 square feet because the factor is squared. The same trap applies to square inches and square centimetres."
   ],
   [
    "Limits",
    "Carpet area, built-up area and super built-up area are property definitions, not just unit conversions. This tool converts the number you enter; it cannot tell you which definition a builder or seller used, so check the document wording."
   ]
  ],
  "links": [
   [
    "/length-converter/",
    "Length Converter"
   ],
   [
    "/volume-converter/",
    "Volume Converter"
   ],
   [
    "/blog/online-calculator-accuracy/",
    "Verify calculator results"
   ]
  ]
 },
 "speed-converter": {
  "title": "Convert speed between km/h, mph and m/s",
  "paragraphs": [
   [
    "When this converter helps",
    "Speed conversion helps when a vehicle or map shows miles per hour but Indian road signs use kilometres per hour, and when science or sports data uses metres per second. Converting first keeps comparisons honest."
   ],
   [
    "Worked example",
    "To convert 60 kilometres per hour to metres per second, divide by 3.6: 60 / 3.6 = about 16.7 metres per second. To convert 60 mph to km/h, multiply by about 1.609, giving roughly 96.5 km/h, which is much faster than 60 km/h."
   ],
   [
    "Common mistakes",
    "The numbers 60 mph and 60 km/h look equal but are not; mph is the faster speed. Also, average speed is total distance divided by total time, not the average of two speeds, unless both legs take the same time."
   ],
   [
    "Limits",
    "This tool converts a speed value only. It does not estimate journey time, braking distance or safe speed for road conditions, and it should never be used while driving. Follow posted limits and local traffic rules."
   ]
  ],
  "links": [
   [
    "/time-converter/",
    "Time Converter"
   ],
   [
    "/length-converter/",
    "Length Converter"
   ],
   [
    "/fuel-economy-calculator/",
    "Fuel Economy Calculator"
   ]
  ]
 },
 "sales-tax-calculator": {
  "title": "Sales tax, GST and the inclusive-price trap",
  "paragraphs": [
   [
    "Why this page exists separately from GST",
    "India replaced most indirect taxes on goods and services with GST, so a generic sales tax calculator is mainly useful for foreign invoices, imported software bills or checking a quoted tax percentage. For an Indian invoice, use the GST calculator and confirm the rate that applies to that supply."
   ],
   [
    "Worked example",
    "If a taxable amount is an illustrative 2,000 rupees and tax is 10 percent, tax is 200 rupees and the total is 2,200 rupees. If 2,200 rupees already includes 10 percent tax, divide by 1.10 to recover the 2,000 rupee base; do not subtract 10 percent of 2,200, which would give the wrong base."
   ],
   [
    "Common mistakes",
    "Adding tax and removing tax are not mirror operations on the same number. Also check whether tax is charged on the discounted price or the original price, and whether shipping or other charges are taxable in that jurisdiction."
   ],
   [
    "Limits",
    "Tax rates, exemptions and place-of-supply rules change and differ by country and product. This calculator only applies the percentage you enter; it is not tax advice and cannot decide the correct rate for a real transaction."
   ]
  ],
  "links": [
   [
    "/gst-calculator/",
    "GST Calculator"
   ],
   [
    "/discount-calculator/",
    "Discount Calculator"
   ],
   [
    "/blog/verify-gst-emi-calculations/",
    "Verify GST and EMI calculations"
   ]
  ]
 },
 "tip-calculator": {
  "title": "Split a bill and tip without awkward maths",
  "paragraphs": [
   [
    "When this calculator helps",
    "Use it after a group meal to divide the bill fairly, especially when a service charge is already included or when some people ordered much more than others. Agreeing the split method before calculating avoids arguments at the table."
   ],
   [
    "Worked example",
    "For an illustrative bill of 2,400 rupees with a 10 percent tip, the tip is 240 rupees and the total is 2,640 rupees. Split equally among four people, each pays 660 rupees. If the restaurant already added a service charge, decide whether an extra tip is intended before adding one."
   ],
   [
    "Common mistakes",
    "Check whether the bill total already includes taxes and service charge; tipping on a tax-inclusive total is a choice, not a rule. Equal splits are simple but can be unfair when orders differ widely, in which case split items first and share common dishes separately."
   ],
   [
    "Limits",
    "Tipping customs vary by place and situation, and this tool cannot decide what is appropriate or whether a service charge is mandatory. Check the bill and local practice, and round cash payments in a way the group accepts."
   ]
  ],
  "links": [
   [
    "/percentage-calculator/",
    "Percentage Calculator"
   ],
   [
    "/discount-calculator/",
    "Discount Calculator"
   ],
   [
    "/average-calculator/",
    "Average Calculator"
   ]
  ]
 },
 "bmi-calculator": {
  "title": "Understand BMI and what it cannot tell you",
  "paragraphs": [
   [
    "What BMI means",
    "Body mass index compares weight with height: weight in kilograms divided by height in metres squared. It is a screening number used for populations, not a diagnosis for an individual, and it does not measure body fat directly."
   ],
   [
    "Worked example",
    "For an illustrative adult weighing 70 kilograms at 1.70 metres tall, BMI is 70 / (1.70 x 1.70) = 70 / 2.89 = about 24.2. Small measurement errors matter: recording height as 1.68 metres instead would raise the result noticeably, so measure height and weight carefully."
   ],
   [
    "Common mistakes",
    "BMI can misclassify muscular athletes, older adults who have lost muscle, pregnant people and children, for whom age-and-sex percentiles are used instead. Waist size, fitness, blood pressure and medical history give information BMI alone cannot."
   ],
   [
    "Limits",
    "This calculator is educational and does not provide medical advice. If a result worries you, or you are planning weight change, discuss it with a qualified clinician who can consider your full health picture."
   ]
  ],
  "links": [
   [
    "/percentage-calculator/",
    "Percentage Calculator"
   ],
   [
    "/blog/online-calculator-accuracy/",
    "Verify calculator results"
   ],
   [
    "/blog/",
    "Practical guides"
   ]
  ]
 },
 "fuel-economy-calculator": {
  "title": "Measure real fuel economy instead of trusting the brochure",
  "paragraphs": [
   [
    "When this calculator helps",
    "Use it to track what your vehicle actually consumes in city traffic, on highways, or after a service. A falling average can point to tyre pressure, driving pattern, load or a maintenance issue worth checking."
   ],
   [
    "Worked example",
    "Fill the tank, note the odometer, drive normally, then refill to the same level. If you travelled an illustrative 420 kilometres and the refill took 28 litres, economy is 420 / 28 = 15 kilometres per litre. Repeat over several fills because one short trip gives a noisy result."
   ],
   [
    "Common mistakes",
    "Do not calculate from the fuel gauge needle, which is approximate, and do not mix a partial fill with a full-tank distance. Air conditioning, passengers, luggage, idling and short trips all change consumption, so compare similar driving conditions."
   ],
   [
    "Limits",
    "This estimate assumes accurate odometer and pump readings. It cannot diagnose engine problems or guarantee savings from any product or driving trick; persistent drops or warning lights need a mechanic's inspection."
   ]
  ],
  "links": [
   [
    "/speed-converter/",
    "Speed Converter"
   ],
   [
    "/percentage-change-calculator/",
    "Percentage Change Calculator"
   ],
   [
    "/blog/online-calculator-accuracy/",
    "Verify calculator results"
   ]
  ]
 },
 "cagr-calculator": {
  "title": "CAGR: the smoothed growth rate, explained honestly",
  "paragraphs": [
   [
    "What CAGR means",
    "Compound annual growth rate is the constant yearly rate that would take a starting value to an ending value over a period. It smooths out ups and downs, which makes it useful for comparing growth over different periods but hides the journey in between."
   ],
   [
    "Worked example",
    "If an illustrative investment grew from 100,000 rupees to 161,051 rupees in five years, CAGR is (161051 / 100000) raised to 1/5, minus 1, which is about 10 percent a year. That matches 100,000 growing at a steady 10 percent annually, even if real yearly returns varied."
   ],
   [
    "Common mistakes",
    "CAGR ignores money added or withdrawn during the period, so it misleads for SIPs or accounts with deposits; those need XIRR-style calculations. It also says nothing about risk, volatility, taxes, fees or inflation, all of which affect what you actually keep."
   ],
   [
    "Limits",
    "Past CAGR does not predict future returns. Use it to describe history consistently, not as a promise, and read fund or product documents for charges and risk before making investment decisions."
   ]
  ],
  "links": [
   [
    "/sip-calculator/",
    "SIP Calculator"
   ],
   [
    "/compound-interest-calculator/",
    "Compound Interest Calculator"
   ],
   [
    "/percentage-change-calculator/",
    "Percentage Change Calculator"
   ]
  ]
 },
 "word-counter": {
  "title": "Count words the way editors and forms expect",
  "paragraphs": [
   [
    "When this tool helps",
    "Use it for essays, application answers, abstracts and social posts with word or character limits. Counting before submission avoids last-minute cuts and helps you see whether a draft is far over or under a target."
   ],
   [
    "How counting works",
    "Words are separated by whitespace, so hyphenated compounds usually count as one word and numbers count as words too. Character counts may or may not include spaces depending on the platform, so check whether your limit is words, characters with spaces, or characters without spaces."
   ],
   [
    "Worked example",
    "The sentence 'SAP Business One helps small companies' contains six words. If a form allows 100 words and your draft shows 130, you must cut about a quarter; removing filler phrases and repeated points usually works better than deleting whole ideas at random."
   ],
   [
    "Limits",
    "Different systems count differently: some split hyphenated words, treat URLs specially or count line breaks as characters. For strict limits, paste the final text into the destination form and trust its counter over any external tool, including this one."
   ]
  ],
  "links": [
   [
    "/case-converter/",
    "Case Converter"
   ],
   [
    "/remove-duplicate-lines/",
    "Remove Duplicate Lines"
   ],
   [
    "/json-formatter/",
    "JSON Formatter"
   ]
  ]
 },
 "image-compressor": {
  "title": "Compress images without ruining the details that matter",
  "paragraphs": [
   [
    "When this tool helps",
    "Compression reduces photo file size for uploads, email and web pages. It is most useful when a portal rejects a large JPEG or a page loads slowly because images are far bigger than their display size."
   ],
   [
    "Choose settings by purpose",
    "For a document photo, readability of text and faces matters more than perfect colour, so moderate quality is usually enough. For a product or portfolio image, keep quality higher and reduce pixel dimensions to the size actually displayed instead of crushing quality."
   ],
   [
    "Worked example",
    "A 4000 x 3000 phone photo displayed at 800 pixels wide carries far more data than needed. Resizing to about 1200 pixels wide and saving as JPEG at moderate quality often cuts several megabytes to a few hundred kilobytes while looking the same on screen."
   ],
   [
    "Limits",
    "JPEG compression is lossy: detail removed cannot be restored, and repeated re-saving degrades the image further. Always keep the original, compress a copy, and zoom in to check text, edges and faces before submitting or publishing."
   ]
  ],
  "links": [
   [
    "/image-resizer/",
    "Image Resizer"
   ],
   [
    "/resize-image-to-20kb/",
    "Resize Image to 20KB"
   ],
   [
    "/blog/photo-signature-size-govt-forms/",
    "Photo and signature size guide"
   ]
  ]
 },
 "jpg-to-word": {
  "title": "Turn a photo of a page into editable text, carefully",
  "paragraphs": [
   [
    "When this tool helps",
    "It extracts text from a JPG image of a printed page, notice or document so you can edit or search it instead of retyping. Clear, straight, well-lit images with sharp focus give the best recognition results."
   ],
   [
    "Prepare the image first",
    "Crop to the page, straighten it, and avoid shadows, glare and fingers covering text. Higher resolution helps small print, but a blurry high-resolution photo is still blurry; retaking the photo usually beats any setting change."
   ],
   [
    "Check the output like a proofreader",
    "Optical character recognition confuses similar characters, drops punctuation and mangles tables, columns and handwriting. Compare names, numbers, dates and amounts against the original line by line before using the text anywhere important."
   ],
   [
    "Limits",
    "This tool cannot guarantee accurate conversion of handwriting, stamps, signatures, complex layouts or low-quality scans, and the result is not a certified copy. Do not upload confidential documents to any tool unless you understand how the file is processed."
   ]
  ],
  "links": [
   [
    "/photo-to-text/",
    "Photo to Text"
   ],
   [
    "/pdf-to-word/",
    "PDF to Word"
   ],
   [
    "/document-scanner/",
    "Document Scanner"
   ]
  ]
 },
 "photo-to-text": {
  "title": "Extract text from photos and screenshots",
  "paragraphs": [
   [
    "When this tool helps",
    "Use it to copy text from a screenshot, whiteboard photo, receipt or printed notice without retyping. It works best on printed text with strong contrast between letters and background."
   ],
   [
    "Get a cleaner result",
    "Fill the frame with the text, keep the camera parallel to the page to avoid skew, and avoid reflections on screens. If one line keeps failing, crop tightly around that line and try again rather than processing the whole image repeatedly."
   ],
   [
    "Worked example",
    "A photo of a delivery notice may extract the address correctly but read a phone number's 8 as a B or drop a digit. Always verify numbers, codes, URLs and names character by character before dialling, paying or submitting anything based on extracted text."
   ],
   [
    "Limits",
    "Handwriting, decorative fonts, curved labels and mixed-language text reduce accuracy, and layout such as tables may be lost. Treat the output as a draft to correct, not as a faithful reproduction of the original document."
   ]
  ],
  "links": [
   [
    "/jpg-to-word/",
    "JPG to Word"
   ],
   [
    "/document-scanner/",
    "Document Scanner"
   ],
   [
    "/word-counter/",
    "Word Counter"
   ]
  ]
 },
 "visiting-card-maker": {
  "title": "Make a simple visiting card that stays readable",
  "paragraphs": [
   [
    "When this tool helps",
    "A basic card is useful for a small shop, freelancer or job seeker who needs contact details in a clean layout without design software. Keep the information short: name, role or business, phone, email and city are usually enough."
   ],
   [
    "Design for legibility",
    "Use large enough text, strong contrast and generous spacing; a card is read at arm's length, often in poor light. Avoid long addresses, multiple phone numbers and decorative fonts that make digits hard to distinguish, especially 0 and O or 1 and l."
   ],
   [
    "Check before printing",
    "Proofread every digit of the phone number and every letter of the email address, then print one test copy at actual size. Check margins so nothing is trimmed, and confirm colours remain readable in a black-and-white photocopy if customers may copy it."
   ],
   [
    "Limits",
    "This maker produces a simple layout, not a print-shop proof. Professional printing needs correct bleed, resolution and colour settings, so confirm specifications with your printer before ordering a large batch."
   ]
  ],
  "links": [
   [
    "/image-resizer/",
    "Image Resizer"
   ],
   [
    "/jpg-to-pdf/",
    "JPG to PDF"
   ],
   [
    "/word-counter/",
    "Word Counter"
   ]
  ]
 },
 "url-encoder-decoder": {
  "title": "Encode URLs safely and decode them back",
  "paragraphs": [
   [
    "What URL encoding does",
    "URLs can only carry certain characters directly, so spaces, symbols and non-English text are percent-encoded, for example a space becomes %20. Encoding a query value prevents characters like & and = from being mistaken for separators between parameters."
   ],
   [
    "Worked example",
    "A search value of 'sap b1 & sql' encoded as a query parameter becomes sap%20b1%20%26%20sql. Without encoding, the & would start a new parameter and the search would silently lose part of its meaning. Decoding reverses the process exactly."
   ],
   [
    "Common mistakes",
    "Encode each component, not the whole URL, or you will encode the :// and slashes that give the URL its structure. Also avoid double encoding: encoding an already encoded %20 gives %2520, which decodes back to %20, not to a space."
   ],
   [
    "Limits",
    "Encoding is not encryption; encoded text is trivially readable and gives no privacy. Never put passwords or secrets in URLs, because they are stored in browser history, logs and analytics even when encoded."
   ]
  ],
  "links": [
   [
    "/base64-encoder-decoder/",
    "Base64 Encoder and Decoder"
   ],
   [
    "/json-formatter/",
    "JSON Formatter"
   ],
   [
    "/case-converter/",
    "Case Converter"
   ]
  ]
 },
 "case-converter": {
  "title": "Fix text case for titles, code and data",
  "paragraphs": [
   [
    "When this tool helps",
    "Use it to turn shouted uppercase text into readable sentences, format headings in title case, or convert names into consistent case for spreadsheets and databases. Consistent case makes searching, sorting and duplicate detection more reliable."
   ],
   [
    "Choose the right case",
    "Sentence case suits normal writing, title case suits headings, and uppercase suits short labels or codes. For programming identifiers, camelCase and snake_case follow language conventions; converting blindly can break code that expects exact names."
   ],
   [
    "Worked example",
    "Converting 'SAP BUSINESS ONE' to title case gives 'Sap Business One', which is wrong for the acronym SAP. Automated casing cannot know proper nouns, acronyms or brand spellings, so scan the result for names like SAP, GST, India and product names before using it."
   ],
   [
    "Limits",
    "Case conversion does not fix spelling, grammar or spacing, and some languages handle letters such as German ß or Turkish i specially. For legal names and official documents, copy the exact spelling from the source instead of converting."
   ]
  ],
  "links": [
   [
    "/word-counter/",
    "Word Counter"
   ],
   [
    "/remove-duplicate-lines/",
    "Remove Duplicate Lines"
   ],
   [
    "/url-encoder-decoder/",
    "URL Encoder and Decoder"
   ]
  ]
 },
 "remove-duplicate-lines": {
  "title": "Clean lists by removing repeated lines",
  "paragraphs": [
   [
    "When this tool helps",
    "Use it on copied lists of emails, SKUs, keywords, names or log lines where the same entry appears many times. Removing exact duplicates makes counts, imports and comparisons trustworthy."
   ],
   [
    "What counts as a duplicate",
    "Only lines that match exactly are duplicates. 'Apple', 'apple' and 'Apple ' with a trailing space are three different lines to a strict comparison, so trim spaces and normalise case first if your list needs that level of cleaning."
   ],
   [
    "Worked example",
    "A list of 1,000 email addresses might contain 940 unique lines after deduplication, meaning 60 repeats were inflating the count. Keep a copy of the original list so you can audit what was removed if a total is questioned later."
   ],
   [
    "Limits",
    "Deduplication cannot tell whether two similar lines refer to the same person or product with different spellings, and it will not merge near-duplicates. For customer or inventory data, review similar entries manually before deleting records."
   ]
  ],
  "links": [
   [
    "/word-counter/",
    "Word Counter"
   ],
   [
    "/case-converter/",
    "Case Converter"
   ],
   [
    "/json-formatter/",
    "JSON Formatter"
   ]
  ]
 },
 "compress-pdf": {
  "title": "Compress a PDF for upload limits, without losing readability",
  "paragraphs": [
   [
    "When this tool helps",
    "Use it when an application portal, email or form rejects a PDF for exceeding a size limit. Scanned PDFs are usually the largest because every page is stored as an image; text-based PDFs are often small already and compress less."
   ],
   [
    "How this compression behaves",
    "This tool reduces size by rasterising pages, which means text may become part of an image and may no longer be selectable or searchable. That is acceptable for many uploads, but check the output if the receiver needs to copy text or use a screen reader."
   ],
   [
    "Worked example",
    "A ten-page scanned PDF of 8 MB with a 2 MB portal limit needs roughly a fourfold reduction. Compress once, then open the result and zoom into the smallest text and any stamp or signature. If text turns blurry, re-scan at a sensible resolution instead of compressing the same file repeatedly."
   ],
   [
    "Limits",
    "Compression cannot restore detail from a poor scan, and digitally signed PDFs may lose signature validity when modified. Keep the original, verify page count and readability, and confirm the final byte size before submitting."
   ]
  ],
  "links": [
   [
    "/blog/compress-pdf-for-application-portals/",
    "Compress PDF for application portals"
   ],
   [
    "/merge-pdf/",
    "Merge PDF"
   ],
   [
    "/file-size-reduce/",
    "Reduce File Size"
   ]
  ]
 },
 "merge-pdf": {
  "title": "Merge PDFs in the right order for submission",
  "paragraphs": [
   [
    "When this tool helps",
    "Merging combines certificates, ID copies, statements or chapters into one file when a portal accepts a single upload. One ordered file is easier for a reviewer than several attachments with unclear names."
   ],
   [
    "Prepare before merging",
    "Rename files in submission order, for example 01-id, 02-certificate, 03-statement, and open each one to confirm it is the correct, legible version. Remove blank or duplicate pages first, because merging faithfully preserves mistakes too."
   ],
   [
    "Worked example",
    "If a form asks for a photo ID, marksheet and address proof in one PDF under 5 MB, merge the three files in that order, check the page count equals the sum of the parts, then compress only if the merged file exceeds the limit."
   ],
   [
    "Limits",
    "Merging password-protected or digitally signed PDFs may fail or invalidate signatures, and very large files can exceed browser memory. Verify the merged output page by page and keep the originals until the submission is accepted."
   ]
  ],
  "links": [
   [
    "/split-pdf/",
    "Split PDF"
   ],
   [
    "/compress-pdf/",
    "Compress PDF"
   ],
   [
    "/blog/pdf-merge-guide/",
    "PDF merge guide"
   ]
  ]
 },
 "split-pdf": {
  "title": "Split a PDF to extract only the pages you need",
  "paragraphs": [
   [
    "When this tool helps",
    "Splitting extracts selected pages from a long statement, report or scanned bundle so you share only what is relevant. It also helps meet per-file size limits and keeps unrelated private pages out of an upload."
   ],
   [
    "Choose pages deliberately",
    "Note the exact page numbers from the document viewer, remembering that printed page numbers may differ from PDF page positions when covers or indexes are included. Extract, then open the result and confirm the first and last pages are the ones you intended."
   ],
   [
    "Worked example",
    "From a 40-page bank statement bundle, extracting pages 12 to 14 for one month's proof gives a small, focused file. Check that running balances or headers on those pages still make sense without the earlier pages."
   ],
   [
    "Limits",
    "Splitting does not remove hidden metadata or text layers from extracted pages, and signed documents may lose validity. Review extracted pages for personal data you did not mean to share before sending."
   ]
  ],
  "links": [
   [
    "/merge-pdf/",
    "Merge PDF"
   ],
   [
    "/extract-pdf-pages/",
    "Extract PDF Pages"
   ],
   [
    "/compress-pdf/",
    "Compress PDF"
   ]
  ]
 },
 "jpg-to-pdf": {
  "title": "Convert JPG images into a clean PDF document",
  "paragraphs": [
   [
    "When this tool helps",
    "Use it to turn photos of certificates, receipts or handwritten pages into one PDF for upload. Portals that reject JPG files usually accept PDF, and a single document keeps pages in order."
   ],
   [
    "Photograph for readability",
    "Place the page flat, fill the frame, keep the camera parallel and use even light without flash glare. Crop out the table and background, and retake any page where small text is blurred; conversion cannot sharpen a bad photo."
   ],
   [
    "Worked example",
    "Three certificate photos converted in order become a three-page PDF. Before uploading, open it at full size and read the smallest line on each page, confirm no page is rotated, and check the file size against the portal limit."
   ],
   [
    "Limits",
    "The result is an image-based PDF, so text is not selectable and file size can be large. Compress afterwards if needed, and remember that a converted photo is not an officially certified copy of the original document."
   ]
  ],
  "links": [
   [
    "/pdf-to-jpg/",
    "PDF to JPG"
   ],
   [
    "/document-scanner/",
    "Document Scanner"
   ],
   [
    "/compress-pdf/",
    "Compress PDF"
   ]
  ]
 },
 "pdf-to-jpg": {
  "title": "Convert PDF pages to JPG images",
  "paragraphs": [
   [
    "When this tool helps",
    "Use it when a form accepts only JPG, when you need a page as an image for a presentation, or when a preview thumbnail is required. Each PDF page becomes a separate image you can rename and upload individually."
   ],
   [
    "Choose resolution with the destination in mind",
    "Higher resolution keeps small text sharp but creates larger files that may exceed upload limits. For a photo-style upload, moderate resolution is enough; for a document page that must be read, prioritise legibility and check the result at full zoom."
   ],
   [
    "Worked example",
    "Converting page one of a certificate PDF to JPG for a portal that caps images at 200 KB may still produce a larger file. Resize or compress the JPG afterwards, then verify that names, dates and seal details remain readable."
   ],
   [
    "Limits",
    "JPG conversion flattens the page: links, form fields, selectable text and digital signatures do not carry over. Keep the original PDF as the authoritative copy and share images only where an image is genuinely required."
   ]
  ],
  "links": [
   [
    "/jpg-to-pdf/",
    "JPG to PDF"
   ],
   [
    "/image-compressor/",
    "Image Compressor"
   ],
   [
    "/compress-pdf/",
    "Compress PDF"
   ]
  ]
 },
 "pdf-to-word": {
  "title": "Convert PDF to Word and verify what survived",
  "paragraphs": [
   [
    "When this tool helps",
    "Conversion gives you editable text from a PDF report, notice or assignment so you can quote, reformat or update it without retyping. Born-digital PDFs with real text convert far better than scanned images."
   ],
   [
    "Check conversion accuracy",
    "Compare the Word output against the PDF page by page, especially tables, columns, headers, footnotes and numbered lists. A sample with a heading, a three-column table and a list quickly reveals whether layout survived or needs manual repair."
   ],
   [
    "Common problems",
    "Scanned PDFs need OCR and can misread characters; multi-column layouts may interleave text; fonts may substitute and shift pagination. Numbers, dates and names deserve a character-level check before the document is reused."
   ],
   [
    "Limits",
    "The converted file is a working copy, not a faithful replica, and it will not preserve digital signatures or exact print layout. Keep the original PDF for records and do not upload confidential documents without understanding the processing."
   ]
  ],
  "links": [
   [
    "/jpg-to-word/",
    "JPG to Word"
   ],
   [
    "/photo-to-text/",
    "Photo to Text"
   ],
   [
    "/blog/how-to-edit-pdf-online/",
    "PDF editing checklist"
   ]
  ]
 },
 "file-size-reduce": {
  "title": "Reduce file size to meet an upload limit",
  "paragraphs": [
   [
    "Start from the limit, not from guesswork",
    "Read the portal instructions first: maximum size, allowed format and any dimension rules. A file under the size limit can still be rejected for the wrong format or pixel dimensions, so satisfy all three requirements together."
   ],
   [
    "Worked example",
    "If a photo must be under 50 KB and yours is 240 KB, first resize dimensions toward the required size, then reduce JPEG quality in small steps, checking the face and text after each step. Aim a little below the limit, for example 45 KB, because rounding differs between systems."
   ],
   [
    "Images versus PDFs",
    "For images, dimension reduction usually saves more than quality reduction alone. For PDFs, scanned pages dominate size, so page image resolution matters most; a text PDF that is already small may barely shrink and may not need compression at all."
   ],
   [
    "Limits",
    "Every reduction trades quality for size, and repeated compression of the same copy compounds damage. Always work from the original, verify the output opens and stays readable, and confirm the exact final size before submitting."
   ]
  ],
  "links": [
   [
    "/compress-pdf/",
    "Compress PDF"
   ],
   [
    "/image-compressor/",
    "Image Compressor"
   ],
   [
    "/file-size-guide/",
    "File Size Guide"
   ]
  ]
 },
 "learn/sap-s4hana/fi": {
  "title": "Financial Accounting (FI) in S/4HANA: process first, screens second",
  "paragraphs": [
   [
    "What Financial Accounting (FI) covers",
    "FI records the financial truth of the company: general ledger postings, accounts payable and receivable, bank transactions, taxes and period-end closing. Every logistics movement that has a financial impact eventually posts into FI, which is why FI and CO must reconcile."
   ],
   [
    "A concrete example",
    "When goods are received against a purchase order, inventory is debited and a goods-received/invoice-received clearing account is credited. When the supplier invoice arrives, that clearing account is debited and the vendor payable credited, so the two steps together explain both stock and liability."
   ],
   [
    "How to study it",
    "Learn the document principle first: every posting has a header and line items, debits equal credits, and posted documents are corrected by reversal, not deletion. Then practise vendor invoice, customer payment and month-end closing in that order."
   ],
   [
    "Limits of this overview",
    "S/4HANA configuration, Fiori apps and available transactions vary by release, deployment (cloud or on-premise) and company customisation. Treat this page as a process map for learning, and confirm exact steps in official SAP documentation or a sandbox before touching a productive system."
   ]
  ],
  "links": [
   [
    "/learn/sap-s4hana/",
    "SAP S/4HANA learning path"
   ],
   [
    "/learn/sap-b1/",
    "SAP Business One"
   ],
   [
    "/learn/sql/",
    "Learn SQL"
   ]
  ]
 },
 "learn/sap-s4hana/co": {
  "title": "Controlling (CO) in S/4HANA: process first, screens second",
  "paragraphs": [
   [
    "What Controlling (CO) covers",
    "CO answers where money was spent inside the company: cost centres, internal orders, product costing and profitability analysis. FI records what was spent by account; CO assigns that spending to responsibility areas so managers can act on variances."
   ],
   [
    "A concrete example",
    "If a maintenance department spends an illustrative 50,000 rupees on spares, FI records the expense account while CO assigns it to the maintenance cost centre. A budget-versus-actual report in CO then shows whether that department overspent, even though FI totals are unchanged."
   ],
   [
    "How to study it",
    "Study cost elements, cost centres and internal orders before product costing. Practise explaining one FI posting from a CO point of view, because interviewers often test whether you understand the FI-CO reconciliation rather than menu paths."
   ],
   [
    "Limits of this overview",
    "S/4HANA configuration, Fiori apps and available transactions vary by release, deployment (cloud or on-premise) and company customisation. Treat this page as a process map for learning, and confirm exact steps in official SAP documentation or a sandbox before touching a productive system."
   ]
  ],
  "links": [
   [
    "/learn/sap-s4hana/",
    "SAP S/4HANA learning path"
   ],
   [
    "/learn/sap-b1/",
    "SAP Business One"
   ],
   [
    "/learn/sql/",
    "Learn SQL"
   ]
  ]
 },
 "learn/sap-s4hana/mm": {
  "title": "Materials Management (MM) in S/4HANA: process first, screens second",
  "paragraphs": [
   [
    "What Materials Management (MM) covers",
    "MM covers procurement and inventory: purchase requisitions, purchase orders, goods receipts, invoice verification and stock management. It is the classic procure-to-pay process and connects tightly with FI for payables and with PP for material supply."
   ],
   [
    "A concrete example",
    "A purchase requisition for 100 units becomes a purchase order to a vendor. Goods receipt increases stock and posts the clearing entry; invoice verification then matches order, receipt and invoice quantities and prices before payment is released. That three-way match is the control heart of MM."
   ],
   [
    "How to study it",
    "Learn master data first: material master, vendor (business partner) and purchasing info records. Then walk one item through requisition, order, receipt and invoice, checking stock and accounting after each step."
   ],
   [
    "Limits of this overview",
    "S/4HANA configuration, Fiori apps and available transactions vary by release, deployment (cloud or on-premise) and company customisation. Treat this page as a process map for learning, and confirm exact steps in official SAP documentation or a sandbox before touching a productive system."
   ]
  ],
  "links": [
   [
    "/learn/sap-s4hana/",
    "SAP S/4HANA learning path"
   ],
   [
    "/learn/sap-b1/",
    "SAP Business One"
   ],
   [
    "/learn/sql/",
    "Learn SQL"
   ]
  ]
 },
 "learn/sap-s4hana/sd": {
  "title": "Sales and Distribution (SD) in S/4HANA: process first, screens second",
  "paragraphs": [
   [
    "What Sales and Distribution (SD) covers",
    "SD covers order-to-cash: quotations, sales orders, delivery, picking, billing and the handover to FI for receivables. Pricing, availability checks and credit management decide whether an order can be promised and shipped profitably."
   ],
   [
    "A concrete example",
    "A customer orders 25 units at an illustrative 400 rupees each. The sales order checks stock and credit, delivery reduces inventory and posts cost of goods sold, and billing creates the receivable of 10,000 rupees plus applicable tax. Each document references the previous one, forming the document flow."
   ],
   [
    "How to study it",
    "Master the document flow and pricing procedure basics before configuration detail. Practise tracing one order from quotation to payment and explain where stock, revenue and receivable each change."
   ],
   [
    "Limits of this overview",
    "S/4HANA configuration, Fiori apps and available transactions vary by release, deployment (cloud or on-premise) and company customisation. Treat this page as a process map for learning, and confirm exact steps in official SAP documentation or a sandbox before touching a productive system."
   ]
  ],
  "links": [
   [
    "/learn/sap-s4hana/",
    "SAP S/4HANA learning path"
   ],
   [
    "/learn/sap-b1/",
    "SAP Business One"
   ],
   [
    "/learn/sql/",
    "Learn SQL"
   ]
  ]
 },
 "learn/sap-s4hana/pp": {
  "title": "Production Planning (PP) in S/4HANA: process first, screens second",
  "paragraphs": [
   [
    "What Production Planning (PP) covers",
    "PP plans and executes manufacturing: bills of material, routings, MRP runs, production orders and confirmations. It balances demand from sales and forecasts against stock and capacity so materials and machines are ready when needed."
   ],
   [
    "A concrete example",
    "If demand is 500 units, stock is 120 and open orders supply 80, MRP sees a shortage of 300 and proposes planned orders. Converting one to a production order reserves components from the BOM and schedules operations from the routing."
   ],
   [
    "How to study it",
    "Learn BOM, routing and work centre master data before MRP parameters. Practise reading an MRP result and explaining why each planned order exists, rather than memorising transaction codes."
   ],
   [
    "Limits of this overview",
    "S/4HANA configuration, Fiori apps and available transactions vary by release, deployment (cloud or on-premise) and company customisation. Treat this page as a process map for learning, and confirm exact steps in official SAP documentation or a sandbox before touching a productive system."
   ]
  ],
  "links": [
   [
    "/learn/sap-s4hana/",
    "SAP S/4HANA learning path"
   ],
   [
    "/learn/sap-b1/",
    "SAP Business One"
   ],
   [
    "/learn/sql/",
    "Learn SQL"
   ]
  ]
 },
 "learn/sap-s4hana/qm": {
  "title": "Quality Management (QM) in S/4HANA: process first, screens second",
  "paragraphs": [
   [
    "What Quality Management (QM) covers",
    "QM plans and records quality checks: inspection plans, inspection lots, results recording and usage decisions. It integrates with procurement, production and sales so material can be blocked, released or returned based on evidence."
   ],
   [
    "A concrete example",
    "When a batch of raw material arrives, an inspection lot is created and stock sits in quality inspection. After results are recorded within specification, the usage decision releases stock to unrestricted use; a failure can block the batch and trigger a quality notification to the vendor."
   ],
   [
    "How to study it",
    "Study inspection lot lifecycle and stock types first. Practise explaining what happens to stock at goods receipt, during inspection and after the usage decision, because that flow is the core interview topic."
   ],
   [
    "Limits of this overview",
    "S/4HANA configuration, Fiori apps and available transactions vary by release, deployment (cloud or on-premise) and company customisation. Treat this page as a process map for learning, and confirm exact steps in official SAP documentation or a sandbox before touching a productive system."
   ]
  ],
  "links": [
   [
    "/learn/sap-s4hana/",
    "SAP S/4HANA learning path"
   ],
   [
    "/learn/sap-b1/",
    "SAP Business One"
   ],
   [
    "/learn/sql/",
    "Learn SQL"
   ]
  ]
 },
 "learn/sap-s4hana/pm": {
  "title": "Plant Maintenance (PM) in S/4HANA: process first, screens second",
  "paragraphs": [
   [
    "What Plant Maintenance (PM) covers",
    "PM manages equipment, functional locations, maintenance plans, notifications and work orders. Its goal is planned, documented maintenance instead of breakdown firefighting, with costs settled to cost centres or assets."
   ],
   [
    "A concrete example",
    "A pump inspected every 90 days generates a maintenance order from its plan. Technicians confirm labour and spare parts, the order collects costs, and settlement posts them to the responsible cost centre while the equipment history records what was done."
   ],
   [
    "How to study it",
    "Learn technical objects (functional location and equipment) before order processing. Practise one preventive plan and one breakdown notification, and explain how each becomes a costed work order."
   ],
   [
    "Limits of this overview",
    "S/4HANA configuration, Fiori apps and available transactions vary by release, deployment (cloud or on-premise) and company customisation. Treat this page as a process map for learning, and confirm exact steps in official SAP documentation or a sandbox before touching a productive system."
   ]
  ],
  "links": [
   [
    "/learn/sap-s4hana/",
    "SAP S/4HANA learning path"
   ],
   [
    "/learn/sap-b1/",
    "SAP Business One"
   ],
   [
    "/learn/sql/",
    "Learn SQL"
   ]
  ]
 },
 "learn/sap-s4hana/hcm": {
  "title": "Human Capital Management (HCM) in S/4HANA: process first, screens second",
  "paragraphs": [
   [
    "What Human Capital Management (HCM) covers",
    "HCM covers organisational structure, personnel administration, time management and payroll preparation. In S/4HANA landscapes, core HR often sits in SAP SuccessFactors with integration back to finance for posting payroll results."
   ],
   [
    "A concrete example",
    "An employee's organisational assignment decides their cost centre. When payroll runs, salary expense and liabilities are calculated in HR and then posted to FI, so a wrong assignment sends costs to the wrong department even when pay itself is correct."
   ],
   [
    "How to study it",
    "Study organisational units, positions and employee master data first, then time and payroll concepts. Be clear about which parts live in S/4HANA versus SuccessFactors in modern landscapes, as interviewers test that boundary."
   ],
   [
    "Limits of this overview",
    "S/4HANA configuration, Fiori apps and available transactions vary by release, deployment (cloud or on-premise) and company customisation. Treat this page as a process map for learning, and confirm exact steps in official SAP documentation or a sandbox before touching a productive system."
   ]
  ],
  "links": [
   [
    "/learn/sap-s4hana/",
    "SAP S/4HANA learning path"
   ],
   [
    "/learn/sap-b1/",
    "SAP Business One"
   ],
   [
    "/learn/sql/",
    "Learn SQL"
   ]
  ]
 },
 "learn/sap-s4hana/ewm": {
  "title": "Extended Warehouse Management (EWM) in S/4HANA: process first, screens second",
  "paragraphs": [
   [
    "What Extended Warehouse Management (EWM) covers",
    "EWM manages warehouse operations in detail: storage bins, inbound and outbound processes, picking strategies, packing and physical inventory. It goes far beyond basic inventory management when a warehouse needs directed putaway and picking."
   ],
   [
    "A concrete example",
    "A delivery of 40 cartons arrives and EWM creates warehouse tasks to put each pallet into a bin suited to its size and turnover. For an outbound order, picking tasks direct staff bin by bin, and confirmation updates both warehouse and inventory stock."
   ],
   [
    "How to study it",
    "Learn warehouse structure, storage types and bins before process strategies. Practise one inbound and one outbound flow end to end, naming the documents created at each step."
   ],
   [
    "Limits of this overview",
    "S/4HANA configuration, Fiori apps and available transactions vary by release, deployment (cloud or on-premise) and company customisation. Treat this page as a process map for learning, and confirm exact steps in official SAP documentation or a sandbox before touching a productive system."
   ]
  ],
  "links": [
   [
    "/learn/sap-s4hana/",
    "SAP S/4HANA learning path"
   ],
   [
    "/learn/sap-b1/",
    "SAP Business One"
   ],
   [
    "/learn/sql/",
    "Learn SQL"
   ]
  ]
 },
 "learn/sap-s4hana/abap": {
  "title": "ABAP Development in S/4HANA: process first, screens second",
  "paragraphs": [
   [
    "What ABAP Development covers",
    "ABAP is SAP's programming language for reports, enhancements, interfaces and forms. In S/4HANA, modern ABAP emphasises CDS views, OData services and clean-core extensibility instead of modifying standard objects."
   ],
   [
    "A concrete example",
    "A functional consultant may ask for a report of open purchase orders by vendor. A developer can build it with a CDS view joining order header and item data, expose it for Fiori, and avoid changing standard SAP code, keeping upgrades safer."
   ],
   [
    "How to study it",
    "Learn data dictionary basics, internal tables and selection screens, then CDS and RAP concepts. Practise reading functional specifications and explaining how you would test with realistic volumes, not only syntax."
   ],
   [
    "Limits of this overview",
    "S/4HANA configuration, Fiori apps and available transactions vary by release, deployment (cloud or on-premise) and company customisation. Treat this page as a process map for learning, and confirm exact steps in official SAP documentation or a sandbox before touching a productive system."
   ]
  ],
  "links": [
   [
    "/learn/sap-s4hana/",
    "SAP S/4HANA learning path"
   ],
   [
    "/learn/sap-b1/",
    "SAP Business One"
   ],
   [
    "/learn/sql/",
    "Learn SQL"
   ]
  ]
 },
 "learn/sap-s4hana/fiori": {
  "title": "SAP Fiori in S/4HANA: process first, screens second",
  "paragraphs": [
   [
    "What SAP Fiori covers",
    "Fiori is the role-based user experience for S/4HANA: launchpad tiles, transactional apps, analytical apps and fact sheets designed to work on desktop and mobile. It replaces many classic GUI transactions for business users."
   ],
   [
    "A concrete example",
    "A purchase manager opens the My Inbox or Approve Purchase Orders app, sees pending approvals with amounts and suppliers, and approves from a phone. Behind the tile, the same business document is updated as in the classic transaction, with authorisations still enforced."
   ],
   [
    "How to study it",
    "Learn launchpad concepts, catalogs, groups and roles before app configuration. Practise mapping one classic transaction to its Fiori app and explaining what a business user gains and what authorisation still controls."
   ],
   [
    "Limits of this overview",
    "S/4HANA configuration, Fiori apps and available transactions vary by release, deployment (cloud or on-premise) and company customisation. Treat this page as a process map for learning, and confirm exact steps in official SAP documentation or a sandbox before touching a productive system."
   ]
  ],
  "links": [
   [
    "/learn/sap-s4hana/",
    "SAP S/4HANA learning path"
   ],
   [
    "/learn/sap-b1/",
    "SAP Business One"
   ],
   [
    "/learn/sql/",
    "Learn SQL"
   ]
  ]
 },
 "learn/sap-s4hana/basis": {
  "title": "Basis and System Administration in S/4HANA: process first, screens second",
  "paragraphs": [
   [
    "What Basis and System Administration covers",
    "Basis keeps the SAP system running: user administration, authorisations, transports, background jobs, system monitoring and performance. It is the foundation every functional module depends on, even though end users rarely see it."
   ],
   [
    "A concrete example",
    "A configuration change made in development reaches production through a transport request released, imported to quality for testing, then to production. If a background job fails overnight, Basis checks logs and job status before business users discover missing documents in the morning."
   ],
   [
    "How to study it",
    "Study client concept, user and role administration, and the transport landscape first. Practise explaining segregation of duties and why direct changes in production are controlled, as these are common interview and audit topics."
   ],
   [
    "Limits of this overview",
    "S/4HANA configuration, Fiori apps and available transactions vary by release, deployment (cloud or on-premise) and company customisation. Treat this page as a process map for learning, and confirm exact steps in official SAP documentation or a sandbox before touching a productive system."
   ]
  ],
  "links": [
   [
    "/learn/sap-s4hana/",
    "SAP S/4HANA learning path"
   ],
   [
    "/learn/sap-b1/",
    "SAP Business One"
   ],
   [
    "/learn/sql/",
    "Learn SQL"
   ]
  ]
 },
 "about": {
  "title": "Who runs USETOOLBENCH and how it is maintained",
  "paragraphs": [
   [
    "What this site is for",
    "USETOOLBENCH provides free browser-based tools and original learning material for Indian students, job applicants, office users and small businesses: PDF and image utilities, GST and loan calculators, developer helpers, and SAP Business One, S/4HANA and SQL learning pages."
   ],
   [
    "How tools are chosen and checked",
    "Tools are added when they solve a repeated, concrete problem, such as resizing a photo to a portal limit or verifying an EMI. Calculator examples use clearly labelled illustrative numbers so readers can reproduce the arithmetic, and limitations are stated on the page rather than hidden."
   ],
   [
    "What we do not claim",
    "Financial, tax, medical and legal outputs are estimates and education, not professional advice. Learning pages use fictional practice data and do not imply SAP certification or endorsement. Where official rules matter, such as exam photo sizes or tax rates, readers should confirm with the issuing authority."
   ],
   [
    "Corrections and contact",
    "If a tool gives a wrong result or a guide is unclear, report it through the contact page with the page address and the input you used. Corrections are prioritised over new features, because a smaller set of trustworthy tools is worth more than a long list of unchecked ones."
   ]
  ],
  "links": [
   [
    "/contact/",
    "Contact us"
   ],
   [
    "/editorial-policy/",
    "Editorial policy"
   ],
   [
    "/blog/",
    "Practical guides"
   ]
  ]
 },
 "contact": {
  "title": "How to contact USETOOLBENCH and get a useful reply",
  "paragraphs": [
   [
    "What to include in your message",
    "Tell us the page address, what you expected, what actually happened, and the input values or file type involved. For a calculator question, include the numbers you entered; for a tool problem, include your browser and device type. Specific reports can be reproduced and fixed; vague ones usually cannot."
   ],
   [
    "What not to send",
    "Never send passwords, payment details, identity documents or confidential business records through the contact form. If a file caused a problem, describe its type and size instead of attaching the original, and use fictional sample data when demonstrating an error."
   ],
   [
    "Corrections to guides and calculators",
    "Editorial corrections are welcome: point to the exact sentence or example that is wrong and, where possible, the authoritative source that shows the correct rule. Verified corrections are applied to the page so future readers benefit, not answered only by email."
   ],
   [
    "Response expectations",
    "USETOOLBENCH is a small independent site, so replies may take a few working days and not every suggestion can be built. Messages about broken tools, wrong results and accessibility problems are read first."
   ]
  ],
  "links": [
   [
    "/about/",
    "About USETOOLBENCH"
   ],
   [
    "/editorial-policy/",
    "Editorial policy"
   ],
   [
    "/privacy/",
    "Privacy policy"
   ]
  ]
 },
 "editorial-policy": {
  "title": "How USETOOLBENCH content is created and corrected",
  "paragraphs": [
   [
    "Original, task-first content",
    "Guides and tool explanations are written for a specific task a reader is trying to complete, with worked examples using fictional or clearly labelled illustrative data. We do not publish scraped text, spun articles or pages created only to repeat a keyword."
   ],
   [
    "Accuracy checks",
    "Calculator examples are chosen so readers can verify the arithmetic by changing inputs. Learning examples state assumptions and expected outcomes. Where a rule comes from an external authority, such as an exam portal or tax department, the guide says to confirm the current rule at the source because such rules change."
   ],
   [
    "AI assistance and attribution",
    "Software and AI-assisted drafting may help prepare material, but publication does not imply professional certification, independent review or endorsement by SAP, Google or any exam body. Consequential decisions should be verified with authoritative documentation or a qualified professional."
   ],
   [
    "Corrections and advertising separation",
    "Readers can report errors through the contact page with the page address and a description of the problem; verified corrections are made on the page. Advertising, when present, is separate from tool results and educational explanations and never changes a calculated result."
   ]
  ],
  "links": [
   [
    "/about/",
    "About USETOOLBENCH"
   ],
   [
    "/contact/",
    "Contact us"
   ],
   [
    "/blog/",
    "Practical guides"
   ]
  ]
 }
};
 for (const [slug, g] of Object.entries(phase3)) {
  const f = path.join(root, slug, 'index.html');
  if (!fs.existsSync(f)) { console.warn('Phase 3 target missing: ' + slug); continue; }
  let h = fs.readFileSync(f, 'utf8');
  if (h.includes('id="ut-phase3-guide"')) continue;
  g.links = g.links.filter(([href]) => !href.startsWith('/') || fs.existsSync(path.join(root, href.slice(1), 'index.html')));
  const block = '<section id="ut-phase3-guide" style="max-width:960px;margin:24px auto;padding:20px;line-height:1.7;overflow-wrap:anywhere"><h2>' + esc(g.title) + '</h2>'
   + g.paragraphs.map(([head, body]) => '<h3>' + esc(head) + '</h3><p>' + esc(body) + '</p>').join('')
   + '<p>Related: ' + g.links.map(([href, label]) => '<a href="' + esc(href) + '">' + esc(label) + '</a>').join(' · ') + '</p></section>';
  if (/<\/main>/i.test(h)) h = h.replace(/<\/main>/i, () => block + '</main>');
  else if (/<footer\b/i.test(h)) h = h.replace(/<footer\b/i, m => block + m);
  else h = h.replace(/<\/body>/i, () => block + '</body>');
  fs.writeFileSync(f, h);
 }
 console.log('Phase 3 editorial guidance added: ' + Object.keys(phase3).length + ' pages');
}

// Phase 4 (AdSense low-value-content): deepen the remaining thin pages found in
// the Phase 3 audit — remaining S/4HANA modules, Excel/HTML/JavaScript lessons
// and the weakest blog guides — with distinct, task-specific guidance.
{
 const phase4 = {
 "learn/sap-s4hana/aa": {
  "links": [
   [
    "/learn/sap-s4hana/",
    "SAP S/4HANA learning path"
   ],
   [
    "/learn/sap-b1/",
    "SAP Business One"
   ],
   [
    "/learn/sap-s4hana/fi/",
    "Financial Accounting (FI)"
   ]
  ],
  "paragraphs": [
   [
    "What Asset Accounting (AA) covers",
    "Asset Accounting records fixed assets from acquisition to retirement, linking each asset master to a company code, cost center, and depreciation area. It posts acquisitions, transfers, impairments, and retirements to the general ledger while keeping asset-level history for audit, tax, and management reporting."
   ],
   [
    "A concrete example",
    "Illustrative example: a machine bought for 1,000,000 with a ten-year straight-line life records 100,000 annual depreciation, ignoring residual value. Monthly posting runs spread that charge across periods, reduce net book value, and leave the original acquisition cost visible for later sale or scrapping decisions."
   ],
   [
    "How to study it",
    "Start with asset classes, number ranges, and depreciation keys before touching transactions. Trace one asset through purchase, capitalization, a depreciation run, and retirement in a sandbox, checking the accounting document each time. Then compare book, tax, and group depreciation areas to see why values differ."
   ],
   [
    "Limits of this overview",
    "This overview simplifies parallel valuation, leasing, and country-specific tax rules, which vary by S/4HANA release and deployment model. Depreciation methods and posting logic must be confirmed in official SAP documentation and tested in a sandbox before use in any real company configuration or closing process."
   ]
  ],
  "title": "Asset Accounting (AA) in S/4HANA: process first, screens second"
 },
 "learn/sap-s4hana/aatp": {
  "links": [
   [
    "/learn/sap-s4hana/",
    "SAP S/4HANA learning path"
   ],
   [
    "/learn/sap-b1/",
    "SAP Business One"
   ],
   [
    "/learn/sap-s4hana/sd/",
    "Sales and Distribution (SD)"
   ]
  ],
  "paragraphs": [
   [
    "What Advanced Available-to-Promise (aATP) covers",
    "Advanced Available-to-Promise checks whether a sales order can be confirmed from stock, planned receipts, and production capacity, using rules instead of simple stock totals. It supports product allocation, backorder processing, and alternative-based confirmation so scarce supply is promised fairly across customers, channels, and regions."
   ],
   [
    "A concrete example",
    "Illustrative example: demand arrives for 500 units while only 300 are available this week and 400 arrive next week. Rules may confirm 300 now, schedule 200 later, or offer a substitute product, depending on customer priority, allocation quota, and the delivery date the business protects."
   ],
   [
    "How to study it",
    "Learn basic availability checking first, then allocation and backorder processing. In a sandbox, create competing orders for limited stock, change priorities, and observe confirmation changes. Document which rule decided each result, because troubleshooting aATP means explaining the rule outcome, not just reading the confirmed quantity."
   ],
   [
    "Limits of this overview",
    "This overview omits detailed configuration for allocation, supply protection, and alternative confirmation, which differ by S/4HANA release and deployment model. Confirm supported scenarios, licensing, and behaviour in official SAP documentation and a sandbox before promising customers dates based on these concepts alone."
   ]
  ],
  "title": "Advanced Available-to-Promise (aATP) in S/4HANA: process first, screens second"
 },
 "learn/sap-s4hana/analytics": {
  "links": [
   [
    "/learn/sap-s4hana/",
    "SAP S/4HANA learning path"
   ],
   [
    "/learn/sap-b1/",
    "SAP Business One"
   ],
   [
    "/learn/sql/",
    "Learn SQL"
   ]
  ],
  "paragraphs": [
   [
    "What Embedded Analytics covers",
    "Embedded Analytics provides real-time reporting inside S/4HANA using CDS views, analytical queries, and Fiori apps instead of extracting data first. Finance, sales, and supply chain users filter live transactional data, drill into details, and monitor key figures without waiting for a separate warehouse load."
   ],
   [
    "A concrete example",
    "Illustrative example: a controller opens a margin report showing revenue, cost, and profit by product group for the current month. Filtering to one plant reveals an unusual cost increase, and drill-down to journal entries helps identify whether freight, material prices, or postings caused it."
   ],
   [
    "How to study it",
    "Start by understanding CDS views, annotations, and how analytical apps consume them. Compare a report result with underlying documents in a sandbox, then test filters, authorizations, and performance with realistic volumes. Learn when embedded reporting suffices and when a dedicated analytics platform is still needed."
   ],
   [
    "Limits of this overview",
    "This overview does not cover every CDS view, KPI definition, or authorization concept, and available content varies by S/4HANA release and deployment model. Confirm app availability and definitions in official SAP documentation and validate results against source documents in a sandbox."
   ]
  ],
  "title": "Embedded Analytics in S/4HANA: process first, screens second"
 },
 "learn/sap-s4hana/gr": {
  "links": [
   [
    "/learn/sap-s4hana/",
    "SAP S/4HANA learning path"
   ],
   [
    "/learn/sap-b1/",
    "SAP Business One"
   ],
   [
    "/learn/sap-s4hana/fi/",
    "Financial Accounting (FI)"
   ]
  ],
  "paragraphs": [
   [
    "What Group Reporting (GR) covers",
    "Group Reporting consolidates financial statements for a corporate group, collecting subsidiary data, translating currencies, and eliminating intercompany transactions and investments. It produces consolidated balance sheets and income statements while preserving an audit trail from group figures back to each legal entity submission."
   ],
   [
    "A concrete example",
    "Illustrative example: two subsidiaries sell goods to each other during the quarter, creating internal revenue and cost. During consolidation those intercompany amounts are matched and eliminated, so group revenue reflects only sales to external customers and profit is not counted twice across entities."
   ],
   [
    "How to study it",
    "Study consolidation units, versions, periods, and currency translation before elimination rules. In a sandbox, load simple trial balances for two entities, run validation and eliminations, and reconcile group totals. Understanding data collection quality matters because consolidation cannot fix inconsistent subsidiary reporting."
   ],
   [
    "Limits of this overview",
    "This overview simplifies investment consolidation, ownership changes, and disclosure requirements, which vary by S/4HANA release, deployment model, and accounting standard. Confirm supported consolidation methods in official SAP documentation and test complete closing scenarios in a sandbox before relying on group results."
   ]
  ],
  "title": "Group Reporting (GR) in S/4HANA: process first, screens second"
 },
 "learn/sap-s4hana/grc": {
  "links": [
   [
    "/learn/sap-s4hana/",
    "SAP S/4HANA learning path"
   ],
   [
    "/learn/sap-b1/",
    "SAP Business One"
   ],
   [
    "/learn/sap-s4hana/fi/",
    "Financial Accounting (FI)"
   ]
  ],
  "paragraphs": [
   [
    "What Governance, Risk and Compliance (GRC) covers",
    "Governance, Risk and Compliance helps control user access, segregation of duties conflicts, risk management, and internal controls. It supports access requests, periodic reviews, and audit evidence so sensitive transactions are granted deliberately and conflicts are detected before misuse or audit findings occur."
   ],
   [
    "A concrete example",
    "Illustrative example: a user requests both vendor creation and payment release access, creating a segregation of duties conflict. GRC flags the risk during approval, requires mitigation or rejection, and records the decision for auditors reviewing who approved sensitive access and why."
   ],
   [
    "How to study it",
    "Learn roles, authorizations, and segregation of duties concepts before workflow configuration. In a sandbox, run risk analysis on sample users, process an access request, and review remediation options. Understand business ownership, because technical rules only work when process owners define acceptable risk."
   ],
   [
    "Limits of this overview",
    "This overview simplifies access control, process control, and risk management scope, which vary by S/4HANA release, deployment model, and separate GRC licensing. Confirm product boundaries and integration options in official SAP documentation and test rules, workflows, and reviews in a sandbox."
   ]
  ],
  "title": "Governance, Risk and Compliance (GRC) in S/4HANA: process first, screens second"
 },
 "learn/sap-s4hana/mdg": {
  "links": [
   [
    "/learn/sap-s4hana/",
    "SAP S/4HANA learning path"
   ],
   [
    "/learn/sap-b1/",
    "SAP Business One"
   ],
   [
    "/learn/sql/",
    "Learn SQL"
   ]
  ],
  "paragraphs": [
   [
    "What Master Data Governance (MDG) covers",
    "Master Data Governance controls creation and change of key master data such as business partners, materials, and finance objects through workflows and validation rules. It improves data quality across systems by requiring approval, duplicate checks, and consistent attributes before distribution."
   ],
   [
    "A concrete example",
    "Illustrative example: a user requests a new supplier that already exists under a slightly different name. Duplicate checks flag the match, workflow routes the request for review, and the existing record is enriched instead of creating a second supplier for payments."
   ],
   [
    "How to study it",
    "Start with data models, change request types, and workflow roles for one object type. In a sandbox, submit, approve, and reject changes while testing validation rules and duplicate search. Then study replication to target systems and how errors are monitored and corrected."
   ],
   [
    "Limits of this overview",
    "This overview omits detailed data model extension, consolidation, mass processing, and replication configuration, which vary by S/4HANA release and deployment model. Confirm supported domains and licensing in official SAP documentation and test governance workflows with realistic data in a sandbox."
   ]
  ],
  "title": "Master Data Governance (MDG) in S/4HANA: process first, screens second"
 },
 "learn/sap-s4hana/ps": {
  "links": [
   [
    "/learn/sap-s4hana/",
    "SAP S/4HANA learning path"
   ],
   [
    "/learn/sap-b1/",
    "SAP Business One"
   ],
   [
    "/learn/sap-s4hana/co/",
    "Controlling (CO)"
   ]
  ],
  "paragraphs": [
   [
    "What Project System (PS) covers",
    "Project System plans and controls projects using work breakdown structures, networks, activities, budgets, and milestones. It links costs, revenues, procurement, and scheduling so engineering, construction, or internal projects can be tracked from approval through execution, settlement, and final closure."
   ],
   [
    "A concrete example",
    "Illustrative example: a plant upgrade project has design, procurement, and installation phases with an approved budget. Purchase orders and timesheets post actual costs to activities, forecasts update expected completion cost, and managers see variance before overspending becomes irreversible at project end."
   ],
   [
    "How to study it",
    "Begin with WBS structures and how costs collect and settle to assets or cost centers. Build a small project in a sandbox, add activities and dependencies, post costs, and run budget checks. Then study integration with procurement, production, and finance reporting."
   ],
   [
    "Limits of this overview",
    "This overview omits detailed scheduling, resource planning, results analysis, and industry-specific project types, which vary by S/4HANA release and deployment model. Confirm available functions and integration behaviour in official SAP documentation and test end-to-end project scenarios in a sandbox first."
   ]
  ],
  "title": "Project System (PS) in S/4HANA: process first, screens second"
 },
 "learn/sap-s4hana/service": {
  "links": [
   [
    "/learn/sap-s4hana/",
    "SAP S/4HANA learning path"
   ],
   [
    "/learn/sap-b1/",
    "SAP Business One"
   ],
   [
    "/learn/sap-s4hana/sd/",
    "Sales and Distribution (SD)"
   ]
  ],
  "paragraphs": [
   [
    "What Service Management covers",
    "Service Management handles service contracts, service orders, confirmations, billing, and spare parts for maintenance and customer support processes. It connects installed equipment, warranties, technicians, and service products so work can be planned, performed, costed, and invoiced consistently."
   ],
   [
    "A concrete example",
    "Illustrative example: a customer reports a faulty pump covered by warranty. A service order schedules a technician, reserves a replacement part, records labour and travel, and closes with confirmation. Billing then charges only non-covered items, while history stays linked to equipment."
   ],
   [
    "How to study it",
    "Learn equipment and functional location master data, then service order types and item categories. Trace one request in a sandbox from creation to confirmation and billing, checking cost collection each step. Compare contract-covered, warranty, and chargeable work to understand pricing differences."
   ],
   [
    "Limits of this overview",
    "This overview simplifies field service scheduling, warranty determination, and billing integration, which vary by S/4HANA release and deployment model. Confirm supported service scenarios and product scope in official SAP documentation and validate contract, costing, and billing flows in a sandbox."
   ]
  ],
  "title": "Service Management in S/4HANA: process first, screens second"
 },
 "learn/sap-s4hana/tm": {
  "links": [
   [
    "/learn/sap-s4hana/",
    "SAP S/4HANA learning path"
   ],
   [
    "/learn/sap-b1/",
    "SAP Business One"
   ],
   [
    "/learn/sap-s4hana/mm/",
    "Materials Management (MM)"
   ]
  ],
  "paragraphs": [
   [
    "What Transportation Management (TM) covers",
    "Transportation Management plans freight orders, selects carriers, calculates charges, and tracks shipments across road, rail, air, and ocean transport. It connects sales and purchase deliveries with capacity, routes, and settlement so logistics cost and service levels are managed together."
   ],
   [
    "A concrete example",
    "Illustrative example: three deliveries to nearby customers are combined into one freight order with a single truck route. The system proposes a carrier based on cost and transit time, calculates freight charges, and updates shipment status as pickup and delivery milestones occur."
   ],
   [
    "How to study it",
    "Start with transportation zones, lanes, and freight order types before optimisation settings. Build simple shipments in a sandbox, compare carrier selection results, and follow charge calculation to settlement. Pay attention to integration points with deliveries, warehouses, and finance because errors propagate quickly."
   ],
   [
    "Limits of this overview",
    "This overview omits advanced optimisation, dangerous goods, customs, and carrier collaboration details, which vary by S/4HANA release and deployment model. Confirm embedded versus standalone scope in official SAP documentation and test planning, execution, and settlement scenarios in a sandbox."
   ]
  ],
  "title": "Transportation Management (TM) in S/4HANA: process first, screens second"
 },
 "learn/sap-s4hana/treasury": {
  "links": [
   [
    "/learn/sap-s4hana/",
    "SAP S/4HANA learning path"
   ],
   [
    "/learn/sap-b1/",
    "SAP Business One"
   ],
   [
    "/learn/sap-s4hana/fi/",
    "Financial Accounting (FI)"
   ]
  ],
  "paragraphs": [
   [
    "What Treasury and Risk Management covers",
    "Treasury and Risk Management manages cash, liquidity, bank accounts, payments, loans, investments, and financial risk exposures. It gives finance teams visibility of cash positions and forecasts while controlling instruments such as deposits, borrowings, foreign exchange deals, and interest rate transactions."
   ],
   [
    "A concrete example",
    "Illustrative example: a company forecasts payroll, tax, and supplier payments over the next four weeks against expected customer receipts. Treasury shows a temporary cash shortfall in week three, prompting a short-term borrowing decision before payments fail or overdraft costs increase."
   ],
   [
    "How to study it",
    "Learn cash position, liquidity forecast, and bank account management before complex financial instruments. In a sandbox, trace a loan or deposit from deal entry to posting and maturity, checking valuations. Study segregation of duties because treasury processes require strong controls."
   ],
   [
    "Limits of this overview",
    "This overview simplifies valuation, hedge accounting, market data, and payment factory concepts, which vary by S/4HANA release and deployment model. Confirm instrument coverage and accounting treatment in official SAP documentation and test deals, postings, and controls thoroughly in a sandbox."
   ]
  ],
  "title": "Treasury and Risk Management in S/4HANA: process first, screens second"
 },
 "learn/excel/basics": {
  "links": [
   [
    "/learn/excel/references/",
    "Cell references"
   ],
   [
    "/learn/excel/totals/",
    "SUM and SUBTOTAL"
   ],
   [
    "/learn/excel/",
    "Excel lessons"
   ]
  ],
  "paragraphs": [
   [
    "What you will learn",
    "A worksheet is a grid of rows and columns, and each cell has an address such as B3. Start formulas with an equals sign, use clear headings, and format numbers for their purpose. These habits make later sorting, filtering, charts and formulas far more reliable."
   ],
   [
    "Worked example",
    "Put quantity in B2 and price in C2, then enter =B2*C2 in D2. If quantity is 4 and price is 250, the amount is 1000. Change either input and D2 updates. Format D2 as currency or number, but keep the stored value numeric."
   ],
   [
    "Common mistakes",
    "Typing totals as fixed numbers breaks updates when inputs change. Merged headings, blank rows inside data and numbers stored as text also cause sorting problems. Avoid extra spaces, keep one record per row, and label units in headings instead of adding them to every value."
   ],
   [
    "Practice task",
    "Build a small expense sheet with date, item, quantity, price and amount. Enter eight items, calculate each amount with a formula, and total the amount column. Change one price, confirm the total updates, then sort by date without separating items from their amounts."
   ]
  ],
  "title": "Excel basics: enter data, formulas and formats correctly"
 },
 "learn/excel/conditional": {
  "links": [
   [
    "/learn/excel/totals/",
    "SUM and SUBTOTAL"
   ],
   [
    "/learn/excel/logic/",
    "IF, AND and OR"
   ],
   [
    "/learn/excel/tables/",
    "Excel Tables"
   ]
  ],
  "paragraphs": [
   [
    "When this helps",
    "SUMIF, COUNTIF and AVERAGEIF answer questions about one group inside a larger list, such as sales for one city or orders above a value. Conditional formatting highlights those same rows visually. Together they help you summarise data without deleting rows or sorting the original table."
   ],
   [
    "Worked example",
    "With cities in B2:B21 and sales in D2:D21, enter =SUMIF(B2:B21,\"Pune\",D2:D21) to total Pune sales only. Change Pune to another city to reuse the idea. Use COUNTIF with the same city range when you need the number of orders instead of their value."
   ],
   [
    "Common mistakes",
    "Ranges of different sizes, misspelled criteria and hidden spaces stop matches. Text criteria need quotation marks, while cell references do not. Conditional formatting rules also depend on the selected range, so check whether formulas shift correctly for the first and last rows before applying them."
   ],
   [
    "Practice task",
    "Make twenty sales rows with city, salesperson and amount. Calculate total sales, order count and average amount for two cities. Then highlight amounts above 10000, and verify one city total by filtering the list and adding the visible amounts with a calculator or status bar."
   ]
  ],
  "title": "Excel conditional formulas: total and count only matching rows"
 },
 "learn/excel/dates": {
  "links": [
   [
    "/learn/excel/basics/",
    "Excel basics"
   ],
   [
    "/learn/excel/errors/",
    "Fix formula errors"
   ],
   [
    "/blog/",
    "Guides and checklists"
   ]
  ],
  "paragraphs": [
   [
    "What you will learn",
    "Excel stores dates as numbers, so you can add days, subtract dates and extract day, month or year. TODAY updates automatically, while EDATE moves by whole months. Correct date handling supports invoices, subscriptions, project deadlines, attendance records and age or service calculations."
   ],
   [
    "Worked example",
    "If an invoice date is in A2, enter =A2+30 for payment due thirty days later. For a monthly renewal, use =EDATE(A2,1), which moves 31 January to the last valid day of February. Format both results as dates, otherwise Excel may show plain serial numbers."
   ],
   [
    "Common mistakes",
    "Typing dates as text prevents subtraction and sorting. Regional formats can also swap day and month, so enter unambiguous dates and check the formula bar. TODAY changes every day; paste its value when you need a fixed record of when a report was prepared."
   ],
   [
    "Practice task",
    "List five joining dates and calculate days of service using =TODAY()-A2. Add a probation end date three months later with EDATE. Then extract month and year separately, sort by joining date, and confirm the earliest employee still shows the largest service period."
   ]
  ],
  "title": "Excel date functions: calculate age, due dates and gaps"
 },
 "learn/excel/errors": {
  "links": [
   [
    "/learn/excel/logic/",
    "IF, AND and OR"
   ],
   [
    "/learn/excel/references/",
    "Cell references"
   ],
   [
    "/learn/excel/",
    "Excel lessons"
   ]
  ],
  "paragraphs": [
   [
    "What you will learn",
    "Error values point to specific problems. DIV/0 means division by zero or an empty cell, VALUE means the wrong data type, REF means a deleted reference, and NAME usually means a misspelled function. Reading the code first saves random editing and protects correct formulas nearby."
   ],
   [
    "Worked example",
    "If B2 may be zero, replace =A2/B2 with =IF(B2=0,\"Check quantity\",A2/B2). The formula tests the denominator before dividing, so users see a clear message instead of DIV/0. Use IFERROR only when you understand the likely cause, not to hide every unexpected problem."
   ],
   [
    "Common mistakes",
    "Wrapping everything in IFERROR can conceal broken links and wrong totals. Deleting rows can create REF errors elsewhere, and numbers imported as text can trigger VALUE. Check precedents, spelling, brackets and cell types before changing data, and keep a copy before large repairs."
   ],
   [
    "Practice task",
    "Create formulas that deliberately produce DIV/0, VALUE and NAME errors in separate cells. Write the cause beside each one, then repair them properly. Finally, protect one division formula with an IF test and confirm it still calculates normally when the denominator is valid."
   ]
  ],
  "title": "Excel formula errors: read the message and fix the cause"
 },
 "learn/excel/logic": {
  "links": [
   [
    "/learn/excel/conditional/",
    "Conditional formulas"
   ],
   [
    "/learn/excel/errors/",
    "Fix formula errors"
   ],
   [
    "/learn/excel/",
    "Excel lessons"
   ]
  ],
  "paragraphs": [
   [
    "What you will learn",
    "Use IF to return one result when a test is true and another when it is false. Combine tests with AND when every condition must pass, or OR when any one condition is enough. This replaces manual checking in marks, stock, eligibility and approval lists."
   ],
   [
    "Worked example",
    "If marks are in B2 and attendance in C2, enter =IF(AND(B2>=50,C2>=75),\"Pass\",\"Review\") in D2. A learner with 68 marks and 80 percent attendance returns Pass. Change either value below its limit and the result changes to Review immediately, without editing the formula again."
   ],
   [
    "Common mistakes",
    "Writing AND as separate IF formulas makes checking harder and hides errors. Missing quotation marks around text, using a comma instead of a comparison sign, and forgetting closing brackets also cause failures. Test boundary values such as exactly 50, because >= and > give different answers."
   ],
   [
    "Practice task",
    "Create ten rows with order value and customer type. Mark orders for free delivery when value is at least 999 or the customer is Premium. Then add a second rule requiring payment received before dispatch, and check three rows by calculating the expected result manually first."
   ]
  ],
  "title": "Excel logic functions: decide with IF, AND and OR"
 },
 "learn/excel/lookup": {
  "links": [
   [
    "/learn/excel/tables/",
    "Excel Tables"
   ],
   [
    "/learn/excel/text/",
    "Text functions"
   ],
   [
    "/learn/sql/",
    "SQL lessons"
   ]
  ],
  "paragraphs": [
   [
    "What you will learn",
    "Lookup formulas find a matching record and return related information, such as a price for a product code or a department for an employee ID. XLOOKUP is clearest in newer Excel. VLOOKUP and INDEX with MATCH remain common in older files and shared workbooks."
   ],
   [
    "Worked example",
    "With product codes in A2:A20, prices in C2:C20 and a code to find in F2, enter =XLOOKUP(F2,A2:A20,C2:C20,\"Not found\"). Excel returns the matching price or a clear message. The code must match exactly, including leading zeros stored consistently in both places."
   ],
   [
    "Common mistakes",
    "Duplicate codes return the first match, which may not be intended. Extra spaces, text numbers and changed column order break older VLOOKUP formulas. Avoid whole-column guesses in large files, and decide what should happen when no match exists instead of leaving an unexplained error."
   ],
   [
    "Practice task",
    "Make a product list with code, name, price and stock. Look up price and stock for three codes, including one missing code. Repeat one lookup with INDEX and MATCH, then compare results and note which formula is easier to read and maintain."
   ]
  ],
  "title": "Excel lookup functions: find values with XLOOKUP and INDEX-MATCH"
 },
 "learn/excel/references": {
  "links": [
   [
    "/learn/excel/basics/",
    "Excel basics"
   ],
   [
    "/learn/excel/tables/",
    "Excel Tables"
   ],
   [
    "/learn/excel/lookup/",
    "Lookup functions"
   ]
  ],
  "paragraphs": [
   [
    "What you will learn",
    "Relative references move when a formula is copied, which is right for row-by-row calculations. Absolute references use dollar signs to lock a row, column or both, which is right for tax rates and fixed limits. Mixed references lock only one direction for grids and tables."
   ],
   [
    "Worked example",
    "Put a tax rate of 18 percent in F1 and amounts in D2 downwards. In E2 enter =D2*$F$1, then fill down. D changes to D3, D4 and so on, while F1 stays fixed. Without dollar signs, later rows would point to empty cells."
   ],
   [
    "Common mistakes",
    "Locking everything prevents useful copying across rows, while locking nothing breaks fixed rates. Pressing F4 cycles reference types, but you must still check the result. After filling, inspect the first, middle and last formulas instead of trusting that the visible values merely look plausible."
   ],
   [
    "Practice task",
    "Create amounts for ten products and one discount rate in a separate cell. Calculate discounted prices by filling a formula down. Then build a multiplication grid using mixed references, and test one corner cell manually to confirm its row and column are correct."
   ]
  ],
  "title": "Excel references: copy formulas with relative and absolute cells"
 },
 "learn/excel/tables": {
  "links": [
   [
    "/learn/excel/lookup/",
    "Lookup functions"
   ],
   [
    "/learn/excel/conditional/",
    "Conditional formulas"
   ],
   [
    "/learn/excel/totals/",
    "SUM and SUBTOTAL"
   ]
  ],
  "paragraphs": [
   [
    "What you will learn",
    "An Excel Table turns a plain range into structured data with filters, banded rows and named columns. Formulas can use column names instead of cell ranges, and new rows inherit formatting and calculations. Tables make growing lists easier to sort, filter and summarise reliably."
   ],
   [
    "Worked example",
    "Select data with headings, press Ctrl+T, and name the table Sales. If it has Quantity and Price columns, add an Amount column with a structured reference multiplying the Quantity and Price values on the same row. The formula fills every row and copies to new records automatically."
   ],
   [
    "Common mistakes",
    "Blank or duplicate headings confuse structured references. Merged cells, blank rows and totals typed inside the data also cause problems. Rename columns carefully because formulas use those names, and check whether a total row is included before copying figures into another report."
   ],
   [
    "Practice task",
    "Convert fifteen order rows into a table and add an Amount column using structured references. Add two new orders at the bottom and confirm formulas and formatting extend. Filter by one city, then create a summary total that you verify against the visible rows."
   ]
  ],
  "title": "Excel Tables: structured data that expands with your formulas"
 },
 "learn/excel/text": {
  "links": [
   [
    "/learn/excel/basics/",
    "Excel basics"
   ],
   [
    "/learn/excel/lookup/",
    "Lookup functions"
   ],
   [
    "/learn/excel/",
    "Excel lessons"
   ]
  ],
  "paragraphs": [
   [
    "What you will learn",
    "Text functions extract, join and tidy words stored in cells. LEFT, RIGHT and MID take characters from known positions, LEN counts them, TRIM removes extra spaces, and UPPER, LOWER and PROPER standardise case. They are useful before sorting, matching or importing messy lists."
   ],
   [
    "Worked example",
    "Suppose A2 contains a name with extra spaces and mixed case. The formula =PROPER(TRIM(A2)) returns the name cleaned and capitalised. TRIM first removes leading, trailing and repeated internal spaces. PROPER then capitalises the first letter of each word, giving a clean name for certificates, invoices or mailing labels."
   ],
   [
    "Common mistakes",
    "Do not assume every name has the same length or one space. MID needs the correct starting position, and numbers stored as text may not calculate. Also, PROPER can mishandle names like McDonald, so review cleaned results before replacing the original column permanently."
   ],
   [
    "Practice task",
    "Paste twelve product codes such as DEL-1042-IN into a column. Extract the city code with LEFT, the number with MID, and the country with RIGHT. Join them in a new order using the ampersand symbol, then check a code with a different length."
   ]
  ],
  "title": "Excel text functions: clean names, codes and labels"
 },
 "learn/excel/totals": {
  "links": [
   [
    "/learn/excel/conditional/",
    "Conditional formulas"
   ],
   [
    "/learn/excel/tables/",
    "Excel Tables"
   ],
   [
    "/learn/excel/basics/",
    "Excel basics"
   ]
  ],
  "paragraphs": [
   [
    "When this helps",
    "SUM adds every number in a range, whether rows are visible or filtered out. SUBTOTAL can ignore filtered rows, making it better for reports where users change filters. Choosing correctly prevents a filtered view from showing a grand total that looks like a partial total."
   ],
   [
    "Worked example",
    "For amounts in D2:D21, =SUM(D2:D21) always adds all twenty rows. After filtering by city, =SUBTOTAL(109,D2:D21) adds only visible amounts; 109 means sum while ignoring hidden rows. Compare both after filtering to see why the label beside each total must be explicit."
   ],
   [
    "Common mistakes",
    "Including the total cell inside its own range creates a circular reference. Text amounts are ignored by SUM, so an imported column may understate the result. Also, manually hidden rows and filtered rows behave differently with some SUBTOTAL codes, so test the exact situation."
   ],
   [
    "Practice task",
    "Enter twenty expenses with category and amount. Show a grand total with SUM and a visible total with SUBTOTAL. Filter to one category, check the visible total manually, then clear the filter and confirm both totals agree when every row is visible again."
   ]
  ],
  "title": "Excel totals: use SUM and SUBTOTAL for the right rows"
 },
 "learn/html": {
  "links": [
   [
    "/learn/html/document-structure/",
    "Document structure"
   ],
   [
    "/learn/html/semantic-layout/",
    "Semantic layout"
   ],
   [
    "/learn/javascript/",
    "JavaScript lessons"
   ]
  ],
  "paragraphs": [
   [
    "What you will learn",
    "HTML describes the structure and meaning of a web page: headings, paragraphs, links, lists, images, tables and forms. Browsers use that markup to display content, while search engines and assistive technology use it to understand the page. CSS handles presentation and JavaScript adds behaviour."
   ],
   [
    "Worked example",
    "A small page section uses a main heading element for the title, a paragraph element for explanation, and an anchor element with an href address for a link. The tags name each part clearly. Opening the file in a browser shows the structure even before any styling is applied."
   ],
   [
    "Common mistakes",
    "Using headings only to make text large, skipping levels, or building layout with line breaks weakens accessibility. Missing alternative text, unclosed tags and links labelled click here also cause problems. Write meaningful structure first, then style it, instead of choosing tags for appearance."
   ],
   [
    "Practice task",
    "Create a one-page profile with a main heading, two sections, a list of skills and one external link. Open it in a browser, resize the window, and check reading order. Then view the page source and match each visible part to its element."
   ]
  ],
  "title": "Learn HTML: build clear, structured web pages"
 },
 "learn/html/document-structure": {
  "links": [
   [
    "/learn/html/semantic-layout/",
    "Semantic layout"
   ],
   [
    "/learn/html/",
    "HTML lessons"
   ],
   [
    "/learn/javascript/dom-manipulation/",
    "DOM manipulation"
   ]
  ],
  "paragraphs": [
   [
    "What you will learn",
    "Every HTML page starts with a doctype, then an html element containing head and body. The head holds metadata such as title, character encoding and viewport settings. The body holds visible content. This predictable structure helps browsers render pages consistently across devices and screen sizes."
   ],
   [
    "Worked example",
    "Begin with the HTML doctype, add an html element with a language attribute, then place charset and title elements inside head. Put headings and paragraphs inside body. The title appears in the browser tab and search results, while the language helps screen readers choose correct pronunciation rules."
   ],
   [
    "Common mistakes",
    "Forgetting the viewport meta tag makes mobile pages zoom out awkwardly. Putting visible text in head, omitting the title, or using several body elements creates invalid markup. Character encoding should appear early so browsers interpret symbols and non-English text correctly from the start."
   ],
   [
    "Practice task",
    "Write a minimal page from memory with doctype, language, charset, viewport, title and one heading. Open it on a narrow browser window or phone. Change the title, refresh, and confirm the tab text changes while the visible heading remains separate and unchanged."
   ]
  ],
  "title": "HTML document structure: doctype, head and body explained"
 },
 "learn/html/forms": {
  "links": [
   [
    "/learn/javascript/events/",
    "JavaScript events"
   ],
   [
    "/learn/javascript/dom-manipulation/",
    "DOM manipulation"
   ],
   [
    "/learn/html/",
    "HTML lessons"
   ]
  ],
  "paragraphs": [
   [
    "What you will learn",
    "Forms collect information through labelled controls such as text inputs, email fields, selects, checkboxes and buttons. The label tells users and assistive technology what each field means. Correct input types bring suitable mobile keyboards and basic browser validation before data is submitted."
   ],
   [
    "Worked example",
    "Pair a label for Email with an input whose id matches the label, whose name is email, and whose type is email and required. Clicking the label focuses the field, and the browser checks for an email-shaped value. The name is the key sent with submitted data."
   ],
   [
    "Common mistakes",
    "Placeholder text is not a label because it disappears while typing. Missing name attributes mean values are not submitted, and vague error messages frustrate users. Do not rely only on browser validation; the server must still check data for safety and completeness."
   ],
   [
    "Practice task",
    "Build a contact form with name, email, topic select, message and submit button. Label every control and mark required fields clearly. Submit with an invalid email, observe the browser message, then correct it and check keyboard tab order follows the visual order."
   ]
  ],
  "title": "HTML forms: labels, inputs and helpful validation"
 },
 "learn/html/links-and-lists": {
  "links": [
   [
    "/learn/html/semantic-layout/",
    "Semantic layout"
   ],
   [
    "/learn/html/tables/",
    "HTML tables"
   ],
   [
    "/blog/",
    "Guides and checklists"
   ]
  ],
  "paragraphs": [
   [
    "What you will learn",
    "Links use an anchor element with an href address, while lists group related items. Use unordered lists when order does not matter, ordered lists for steps or rankings, and description lists for term and definition pairs. Good link text explains the destination before clicking."
   ],
   [
    "Worked example",
    "A navigation item is a list item containing a link whose text names the destination, such as HTML tables, pointing to that lesson page. The list groups menu choices. Relative addresses keep internal links working when the site moves to another domain or folder."
   ],
   [
    "Common mistakes",
    "Link text such as here or click this gives no context when read aloud. Putting list items outside a list element is invalid, and using line breaks with dashes is harder to style. External links opening new tabs should warn users when that behaviour matters."
   ],
   [
    "Practice task",
    "Build a study page with an ordered list of five learning steps and an unordered list of resources. Link three items to internal lesson pages using descriptive text. Tab through the links with the keyboard and confirm each destination is clear without a mouse."
   ]
  ],
  "title": "HTML links and lists: connect pages and organise items"
 },
 "learn/html/semantic-layout": {
  "links": [
   [
    "/learn/html/document-structure/",
    "Document structure"
   ],
   [
    "/learn/html/links-and-lists/",
    "Links and lists"
   ],
   [
    "/learn/html/",
    "HTML lessons"
   ]
  ],
  "paragraphs": [
   [
    "What you will learn",
    "Semantic elements name the purpose of page regions. Header introduces a page or section, nav contains major navigation, main holds the primary content, article is self-contained, aside is supporting material, and footer closes a section. Clear regions improve accessibility, maintenance and search understanding."
   ],
   [
    "Worked example",
    "A blog page can place the site name in header, menu links in nav, the post inside main and article, related links in aside, and copyright in footer. Screen reader users can jump between landmarks instead of listening through every repeated menu item first."
   ],
   [
    "Common mistakes",
    "Wrapping everything in div elements hides meaning, while using section for every styled box adds noise. A page should normally have one visible main element. Headings inside regions still need a logical order; semantic tags do not replace a clear heading hierarchy."
   ],
   [
    "Practice task",
    "Sketch a news page and label header, nav, main, article, aside and footer before coding. Build it with short placeholder text and headings. Then navigate by headings or landmarks if your browser tools allow, and check the order still makes sense without styling."
   ]
  ],
  "title": "Semantic HTML layout: header, nav, main and footer"
 },
 "learn/html/tables": {
  "links": [
   [
    "/learn/html/forms/",
    "HTML forms"
   ],
   [
    "/learn/html/links-and-lists/",
    "Links and lists"
   ],
   [
    "/learn/excel/tables/",
    "Excel Tables"
   ]
  ],
  "paragraphs": [
   [
    "What you will learn",
    "Tables are for data that belongs in rows and columns, such as prices, schedules or results. Caption names the table, heading cells mark headings, data cells hold values, and scope connects headings to rows or columns. Proper headings let assistive technology announce context for each value."
   ],
   [
    "Worked example",
    "A fees table uses a caption naming it Course fees, column headings Course and Fee, then rows such as HTML and 499. A screen reader can announce the course and fee heading together, instead of reading isolated numbers whose meaning depends only on visual position."
   ],
   [
    "Common mistakes",
    "Using tables for page layout breaks responsive design and reading order. Missing captions, heading cells styled as ordinary data, and merged cells used carelessly make data hard to follow. Keep tables simple, align numbers consistently, and allow horizontal scrolling on narrow screens when necessary."
   ],
   [
    "Practice task",
    "Create a timetable with day, subject, start time and room for six classes. Add a caption and scoped headings. Narrow the browser window, check the table remains readable, and read one row aloud with its headings to confirm every value has clear context."
   ]
  ],
  "title": "HTML tables: present rows and columns accessibly"
 },
 "learn/javascript/array-methods": {
  "links": [
   [
    "/learn/javascript/functions/",
    "JavaScript functions"
   ],
   [
    "/learn/javascript/json/",
    "Working with JSON"
   ],
   [
    "/learn/javascript/",
    "JavaScript lessons"
   ]
  ],
  "paragraphs": [
   [
    "What you will learn",
    "Array methods process lists without manual loops for common tasks. Map transforms every item, filter keeps matching items, find returns the first match, and reduce combines items into one value. They suit product lists, marks, orders and search results returned from APIs or forms."
   ],
   [
    "Worked example",
    "Given prices 100, 250 and 80, filtering for values of at least 100 returns 100 and 250. Mapping those values to add tax then produces the taxed prices. Chaining is readable when each step is simple, but check intermediate results while learning so errors are easy to locate."
   ],
   [
    "Common mistakes",
    "Map and filter return new arrays; forgetting to store the result leaves the original unchanged. Reduce needs a sensible starting value, especially for totals. Mutating objects inside map can affect original data, so create new objects when you need an independent copy."
   ],
   [
    "Practice task",
    "Create eight products with name, price and stock. Filter in-stock items, map them to names, find one product by name, and reduce prices to a total. Log each stage separately and compare the total with a manual sum before combining steps."
   ]
  ],
  "title": "JavaScript array methods: map, filter, find and reduce"
 },
 "learn/javascript/data-types": {
  "links": [
   [
    "/learn/javascript/functions/",
    "JavaScript functions"
   ],
   [
    "/learn/javascript/json/",
    "Working with JSON"
   ],
   [
    "/learn/javascript/",
    "JavaScript lessons"
   ]
  ],
  "paragraphs": [
   [
    "What you will learn",
    "JavaScript values include strings for text, numbers for calculation, booleans for true or false, arrays for ordered lists, objects for named properties, and null or undefined for missing values. Knowing the type explains why adding text and numbers can produce surprising results."
   ],
   [
    "Worked example",
    "Adding the string 5 and the number 2 returns the string 52 because one value is text, so JavaScript joins them. Converting the string to a number first returns 7. Use typeof to inspect form values, which are strings even when users type digits."
   ],
   [
    "Common mistakes",
    "Comparing values with loose equality allows type conversion and hidden surprises; strict equality is usually safer. Treating null and undefined as identical in every check can mask bugs. Also, floating point arithmetic means 0.1 plus 0.2 is not exactly 0.3, so round money carefully."
   ],
   [
    "Practice task",
    "Create variables for a product name, price, stock count, availability and tags. Log each value with typeof. Convert a price string from a form into a number, calculate a total, and format it to two decimal places before displaying it to users."
   ]
  ],
  "title": "JavaScript data types: strings, numbers, booleans and null"
 },
 "learn/javascript/dom-manipulation": {
  "links": [
   [
    "/learn/javascript/events/",
    "JavaScript events"
   ],
   [
    "/learn/html/forms/",
    "HTML forms"
   ],
   [
    "/learn/javascript/",
    "JavaScript lessons"
   ]
  ],
  "paragraphs": [
   [
    "What you will learn",
    "The Document Object Model represents page elements as objects JavaScript can read and change. Query selectors find elements, textContent updates safe text, classList changes styling states, and createElement builds new nodes. DOM skills connect calculations and data to what users actually see."
   ],
   [
    "Worked example",
    "Select the element with the message id using a query selector, then set its textContent to Saved successfully after a form action. Because textContent treats the value as text, user input cannot accidentally become markup. Check the selector matches an existing id, otherwise setting properties errors."
   ],
   [
    "Common mistakes",
    "Using innerHTML with untrusted input can inject markup and create security risks. Selecting elements before they exist, especially scripts in head without defer, returns null. Repeatedly rebuilding large lists can also lose focus, so update only changed parts when users are interacting with them."
   ],
   [
    "Practice task",
    "Build a page with a heading, paragraph and button. On click, update the paragraph text and toggle a highlight class. Add a list item from an input using createElement and textContent, then clear the input and return focus to it for the next entry."
   ]
  ],
  "title": "JavaScript DOM manipulation: select and update page elements"
 },
 "learn/javascript/events": {
  "links": [
   [
    "/learn/javascript/dom-manipulation/",
    "DOM manipulation"
   ],
   [
    "/learn/html/forms/",
    "HTML forms"
   ],
   [
    "/learn/javascript/functions/",
    "JavaScript functions"
   ]
  ],
  "paragraphs": [
   [
    "When this helps",
    "Events let pages react when users click buttons, type in fields, change selections or submit forms. Adding an event listener attaches a handler without mixing behaviour into HTML attributes. Event handling powers validation messages, filters, counters, menus and interactive tools that update without reloading the page."
   ],
   [
    "Worked example",
    "Select a button and attach a click listener that increases a counter and writes it into an output element. Each click runs the handler and updates the display. For forms, listen for submit and prevent the default action when JavaScript should validate without a full page reload."
   ],
   [
    "Common mistakes",
    "Calling a function immediately instead of passing it as a handler runs it once during setup. Forgetting to prevent the default submit reloads the page and loses state. Adding the same listener repeatedly inside another handler causes duplicate actions, so attach listeners once during initialisation where possible."
   ],
   [
    "Practice task",
    "Create a character counter for a textarea that updates on input and warns after 100 characters. Add a clear button and a form submit handler that prevents reload. Test typing, deleting, pasting text and submitting empty input to confirm messages behave sensibly."
   ]
  ],
  "title": "JavaScript events: respond to clicks, input and submits"
 },
 "learn/javascript/functions": {
  "links": [
   [
    "/learn/javascript/array-methods/",
    "Array methods"
   ],
   [
    "/learn/javascript/events/",
    "JavaScript events"
   ],
   [
    "/learn/javascript/data-types/",
    "Data types"
   ]
  ],
  "paragraphs": [
   [
    "When this helps",
    "Functions package a task so it can run many times with different inputs. Parameters receive values, the body performs steps, and return sends a result back. Small named functions are easier to test, reuse and fix than repeated blocks scattered through event handlers and page scripts."
   ],
   [
    "Worked example",
    "Define a function named total that takes price and quantity and returns their product, then call it with 250 and 4 to get 1000. Changing the inputs changes the result without copying the calculation. If a function only logs a value, other code cannot reuse it."
   ],
   [
    "Common mistakes",
    "Forgetting return gives undefined even when the calculation ran. Using global variables instead of parameters makes functions depend on hidden state. Very long functions doing validation, calculation and display together are hard to test, so split responsibilities and name each function by its job."
   ],
   [
    "Practice task",
    "Write functions to calculate a discounted price, format rupees with two decimals, and check whether stock is low. Call each with three different inputs, including zero. Then combine them in a small summary message and verify the outputs by manual calculation."
   ]
  ],
  "title": "JavaScript functions: reusable logic with inputs and returns"
 },
 "learn/javascript/json": {
  "links": [
   [
    "/learn/javascript/data-types/",
    "Data types"
   ],
   [
    "/learn/javascript/array-methods/",
    "Array methods"
   ],
   [
    "/learn/sql/",
    "SQL lessons"
   ]
  ],
  "paragraphs": [
   [
    "What you will learn",
    "JSON is a text format for structured data using objects, arrays, strings, numbers, booleans and null. APIs commonly send JSON, and browsers can store it as text. Parsing converts text into JavaScript values, while stringifying converts values back into text for sending or storage."
   ],
   [
    "Worked example",
    "JSON text naming Asha with marks 82 becomes an object after parsing, so reading its name property returns Asha and its marks property returns 82. Keys and strings need double quotes in JSON. Functions and undefined values are not valid JSON data and are dropped or cause errors."
   ],
   [
    "Common mistakes",
    "Single quotes and trailing commas are valid in some JavaScript code but not in JSON. Parsing untrusted or incomplete text without error handling can stop a script. Also, dates become strings in JSON, so convert them back to Date objects only when date calculations are needed."
   ],
   [
    "Practice task",
    "Create an object for a course with title, lessons array and published flag. Convert it to JSON text, inspect the text, then parse it back and read one lesson. Deliberately break a quote, catch the error, and show a friendly message instead of crashing."
   ]
  ],
  "title": "JavaScript JSON: exchange data as structured text"
 },
 "blog/currency-exchange-guide": {
  "links": [
   [
    "/exchange-rates/",
    "Exchange rates"
   ],
   [
    "/percentage-calculator/",
    "Percentage calculator"
   ],
   [
    "/blog/",
    "More guides"
   ]
  ],
  "paragraphs": [
   [
    "What this guide adds",
    "Exchange rates change through the day, and the rate advertised may differ from the amount finally received after fees and margins. This guide explains mid-market rates, buying and selling prices, and conversion charges so Indian travellers, freelancers, and families receiving remittances can compare offers on the same basis."
   ],
   [
    "Worked example",
    "For illustration only, if the reference rate is Rs 88 per US dollar, converting 500 dollars gives Rs 44,000 before charges. If a provider applies Rs 86.50 and a Rs 500 fee, you receive Rs 42,750. The illustrative difference shows why the final credited amount matters more than headlines."
   ],
   [
    "Common mistakes",
    "People often compare only the displayed rate and ignore transfer fees, intermediary deductions, card conversion charges, or weekend markups. Another mistake is using an old screenshot for a payment made days later. Recheck the rate near transaction time and compare the exact amount delivered for the same sending amount."
   ],
   [
    "Limits and checks",
    "Online reference rates are not a promise that any bank, card, or money changer will offer that price. Confirm identification requirements, limits, taxes, and settlement time before paying. For large transfers, use regulated providers, retain receipts, and verify beneficiary details carefully because reversing international payments can be difficult."
   ]
  ],
  "title": "Comparing currency exchange rates fairly"
 },
 "blog/emi-loan-guide": {
  "links": [
   [
    "/emi-calculator/",
    "EMI calculator"
   ],
   [
    "/loan-calculator/",
    "Loan calculator"
   ],
   [
    "/percentage-calculator/",
    "Percentage calculator"
   ]
  ],
  "paragraphs": [
   [
    "What this guide adds",
    "An equated monthly instalment combines principal repayment and interest into one regular payment. This guide explains how loan amount, interest rate, and tenure affect that payment, helping Indian borrowers compare home, vehicle, and personal loan offers beyond the headline EMI and understand the total amount repaid over time."
   ],
   [
    "Worked example",
    "For illustration only, a Rs 10,00,000 loan at 9 percent annual interest for five years gives an EMI of roughly Rs 20,758. Total payments would be about Rs 12,45,480, including roughly Rs 2,45,480 interest. These illustrative figures exclude processing fees, insurance, taxes, and any rate changes."
   ],
   [
    "Common mistakes",
    "Choosing the longest tenure only because the EMI looks smaller can greatly increase total interest. Borrowers also overlook processing charges, prepayment conditions, and floating-rate resets. Compare offers using total cost, fees, flexibility, and monthly affordability together, and read the sanction letter carefully before signing any loan agreement."
   ],
   [
    "Limits and checks",
    "An EMI calculator assumes a fixed rate and regular payments, so actual schedules may differ after part-prepayment, missed instalments, or rate revisions. Confirm the amortisation schedule with the lender, check charges in writing, and ensure the EMI still fits your budget if income or interest rates change."
   ]
  ],
  "title": "Reading an EMI calculation correctly"
 },
 "blog/how-to-edit-pdf-online": {
  "links": [
   [
    "/merge-pdf/",
    "Merge PDF tool"
   ],
   [
    "/split-pdf/",
    "Split PDF tool"
   ],
   [
    "/compress-pdf/",
    "Compress PDF tool"
   ]
  ],
  "paragraphs": [
   [
    "What this guide adds",
    "Editing a PDF can mean merging, splitting, compressing, rotating, or replacing pages, rather than rewriting every line like a word-processing document. This guide helps readers choose the smallest safe operation, protect formatting and signatures, and prepare files for Indian portals that impose strict size and page requirements."
   ],
   [
    "Step by step",
    "Keep an untouched copy, identify the exact change needed, and work on a duplicate. Remove unwanted pages, add replacements in the correct order, then compress only if required. Open the result, search for key text, zoom into stamps and signatures, and check that no page is blank or rotated."
   ],
   [
    "Common mistakes",
    "A common error is repeatedly saving or compressing the same file until scans become unreadable. Others edit a signed document without realising the change may invalidate trust in it. Avoid altering official records, preserve originals, and obtain a fresh signed copy whenever content, dates, or declarations have changed."
   ],
   [
    "Limits and checks",
    "Some PDFs are scanned images without selectable text, and protected files may restrict editing. Online tools also cannot guarantee acceptance by a government, bank, or university portal. Before uploading sensitive documents, consider privacy, use trusted services, download the result promptly, and verify the final preview carefully."
   ]
  ],
  "title": "Editing PDFs online without damaging the file"
 },
 "blog/image-optimization-web": {
  "links": [
   [
    "/image-compressor/",
    "Image compressor"
   ],
   [
    "/resize-image-to-20kb/",
    "Resize image to 20KB"
   ],
   [
    "/blog/",
    "More guides"
   ]
  ],
  "paragraphs": [
   [
    "What this guide adds",
    "Large photographs slow pages, consume mobile data, and can reduce the number of visitors who wait for content to load. This guide explains resizing, compression, and format choices for Indian websites where many readers use phones and variable networks, while keeping product photos, certificates, and screenshots clear enough to read."
   ],
   [
    "Step by step",
    "Start with the display size: a blog image shown at 800 pixels wide rarely needs a 4,000-pixel original. Resize first, then compress moderately and inspect faces, text, and edges at full size. Keep an untouched master copy separately, use descriptive filenames, and test the page on a mobile connection."
   ],
   [
    "Common mistakes",
    "Compressing repeatedly creates visible blocks and blurred text, especially in screenshots and scanned documents. Another mistake is shrinking dimensions when a portal actually requires a maximum file size, such as 20KB. Check whether the requirement is pixels, kilobytes, or both, then choose the tool that matches that exact rule."
   ],
   [
    "Limits and checks",
    "Compression cannot restore detail missing from a poor original, and aggressive settings may make identity documents unreadable or unacceptable. Always preview the final image before uploading. For important records, retain the original file, verify orientation and cropping, and confirm the uploaded preview shows every required detail clearly."
   ]
  ],
  "title": "Optimising images for faster web pages"
 },
 "blog/online-calculator-accuracy": {
  "links": [
   [
    "/percentage-calculator/",
    "Percentage calculator"
   ],
   [
    "/gst-calculator/",
    "GST calculator"
   ],
   [
    "/emi-calculator/",
    "EMI calculator"
   ]
  ],
  "paragraphs": [
   [
    "What this guide adds",
    "Online calculators are only as reliable as their formulas, inputs, rounding, and assumptions. This guide explains how to test results, spot unrealistic outputs, and decide when a quick estimate is sufficient. It is especially useful for Indian users checking EMI, GST, percentages, investment projections, and exam or application figures."
   ],
   [
    "Worked example",
    "For illustration only, 18 percent GST on Rs 10,000 is Rs 1,800, making the total Rs 11,800. If a calculator instead shows Rs 1,525, it may be extracting tax from an inclusive amount. The illustrative check reveals why labels such as inclusive and exclusive matter before trusting any result."
   ],
   [
    "Common mistakes",
    "Users often enter annual rates where monthly rates are expected, confuse lakhs with millions, or copy results without units. Another mistake is assuming every website uses identical tax, interest, or compounding rules. Read the input labels, test a simple known case, and recalculate independently for important decisions."
   ],
   [
    "Limits and checks",
    "A calculator cannot verify your source documents, current law, lender terms, or personal circumstances. Results may be rounded and rules can change. For tax filings, loan agreements, legal deadlines, or large payments, confirm figures against official documents or qualified professional advice rather than relying solely on an estimate."
   ]
  ],
  "title": "How accurate are online calculators?"
 },
 "blog/pdf-merge-guide": {
  "links": [
   [
    "/merge-pdf/",
    "Merge PDF tool"
   ],
   [
    "/compress-pdf/",
    "Compress PDF tool"
   ],
   [
    "/split-pdf/",
    "Split PDF tool"
   ]
  ],
  "paragraphs": [
   [
    "What this guide adds",
    "Many merge failures are not technical errors but ordering errors: annexures appear before the main letter, or scanned pages arrive rotated. This guide explains how to name files, check page counts, and preview the combined document before sharing it for admissions, tenders, job applications, or official submissions in India."
   ],
   [
    "Step by step",
    "Rename files with clear prefixes such as 01-application, 02-id-proof, and 03-certificate, then add them in that order. Check each file opens correctly, remove blank scans, and merge once. Afterwards, scroll through every page, confirm signatures and stamps are visible, and save the final PDF with a descriptive filename."
   ],
   [
    "Common mistakes",
    "A frequent mistake is merging a phone scan that is sideways or cropped, then discovering the error after uploading. Another is combining an outdated version with a corrected one. Keep only final files in one folder, delete duplicates, and compare the merged page count with the sum of the originals."
   ],
   [
    "Limits and checks",
    "Merging does not improve blurry scans, repair password-protected files, or make a large PDF acceptable to every portal. If a website sets a size limit, compress the merged file afterwards and recheck readability. For legally important documents, retain the separate originals so any single page can be replaced later."
   ]
  ],
  "title": "Merging PDFs without losing page order"
 },
 "blog/sap-business-one-beginners": {
  "links": [
   [
    "/learn/sap-b1/",
    "Learn SAP Business One"
   ],
   [
    "/gst-calculator/",
    "GST calculator"
   ],
   [
    "/blog/",
    "More guides"
   ]
  ],
  "paragraphs": [
   [
    "What this guide adds",
    "SAP Business One is an enterprise resource planning system designed mainly for small and mid-sized businesses. This guide introduces its core modules, everyday documents, and learning sequence for Indian beginners, connecting sales, purchasing, inventory, banking, and accounting so new users understand how one transaction affects the whole company."
   ],
   [
    "Step by step",
    "Begin with company setup, business partners, and item master data, then follow a simple order-to-cash flow: sales order, delivery, invoice, and incoming payment. Next, practise purchase order, goods receipt, purchase invoice, and outgoing payment. Finally, review inventory reports and financial statements to see the accounting impact."
   ],
   [
    "Common mistakes",
    "Beginners often memorise menu paths without understanding document flow or posting dates. Others create duplicate customers, items, and warehouses, causing reporting problems later. Use consistent naming, test in a training database where available, and check quantities, prices, tax codes, and warehouses before adding any document."
   ],
   [
    "Limits and checks",
    "Menus, authorisations, tax settings, and add-ons vary by company, version, and localisation, so screens may differ from tutorials. SAP Business One should not be confused with SAP S/4HANA. Confirm processes with your implementation partner or administrator before changing live data, especially opening balances and financial postings."
   ]
  ],
  "title": "SAP Business One for absolute beginners"
 },
 "blog/sip-investment-guide": {
  "links": [
   [
    "/sip-calculator/",
    "SIP calculator"
   ],
   [
    "/percentage-calculator/",
    "Percentage calculator"
   ],
   [
    "/blog/",
    "More guides"
   ]
  ],
  "paragraphs": [
   [
    "What this guide adds",
    "A systematic investment plan estimate shows how regular monthly contributions could grow if returns followed one assumed rate. This guide separates contributions from hypothetical growth, explains why actual mutual fund returns vary, and helps Indian readers compare amounts, durations, and assumptions without treating a calculator result as a promise."
   ],
   [
    "Worked example",
    "For illustration only, investing Rs 5,000 monthly for ten years means Rs 6,00,000 contributed. At an assumed 12 percent annual return, a calculator might estimate about Rs 11.6 lakh, but that figure is illustrative, not guaranteed. Changing the assumed return or stopping contributions early would produce a materially different result."
   ],
   [
    "Common mistakes",
    "Readers often compare SIP estimates using different return assumptions, which makes one option look better unfairly. Others ignore expense ratios, taxes, inflation, and the need for emergency savings. Use the same duration and assumption when comparing scenarios, and remember that past performance does not assure future returns in equity markets."
   ],
   [
    "Limits and checks",
    "A SIP calculator cannot judge fund quality, risk tolerance, asset allocation, or whether an investment suits your goals. Check the scheme documents, riskometer, exit load, and tax treatment before investing. For personal decisions involving large amounts or retirement planning, consider advice from a suitably qualified and regulated professional."
   ]
  ],
  "title": "Understanding SIP estimates before you invest"
 },
 "blog/understanding-gst-calculations": {
  "links": [
   [
    "/gst-calculator/",
    "GST calculator"
   ],
   [
    "/percentage-calculator/",
    "Percentage calculator"
   ],
   [
    "/blog/",
    "More guides"
   ]
  ],
  "paragraphs": [
   [
    "What this guide adds",
    "Goods and Services Tax calculations depend on whether the starting price already includes tax. This guide explains exclusive and inclusive amounts, common rate slabs, and invoice checks for Indian shopkeepers, freelancers, and buyers, reducing errors when preparing quotations, comparing prices, or reconciling the tax shown on a bill."
   ],
   [
    "Worked example",
    "For illustration only, an exclusive price of Rs 10,000 at 18 percent GST adds Rs 1,800 tax, giving Rs 11,800 total. If Rs 11,800 is already inclusive, dividing by 1.18 returns the Rs 10,000 base. These illustrative figures assume one rate applies to the entire amount."
   ],
   [
    "Common mistakes",
    "A frequent mistake is taking 18 percent of an inclusive total, which overstates the tax component. Others apply one rate to items taxed differently or ignore discounts and delivery charges. Check each invoice line, the applicable rate, place of supply, and whether CGST, SGST, or IGST applies."
   ],
   [
    "Limits and checks",
    "GST rates, exemptions, and rules can change, and some supplies have special treatment. A calculator does not determine classification, input tax credit eligibility, or filing obligations. Verify important transactions against current official guidance and your invoice records, and seek qualified tax advice for complex or high-value matters."
   ]
  ],
  "title": "Understanding GST inclusive and exclusive amounts"
 }
};
 for (const [slug, g] of Object.entries(phase4)) {
  const f = path.join(root, slug, 'index.html');
  if (!fs.existsSync(f)) { console.warn('Phase 4 target missing: ' + slug); continue; }
  let h = fs.readFileSync(f, 'utf8');
  if (h.includes('id="ut-phase4-guide"')) continue;
  g.links = g.links.filter(([href]) => !href.startsWith('/') || fs.existsSync(path.join(root, href.slice(1), 'index.html')));
  const block = '<section id="ut-phase4-guide" style="max-width:960px;margin:24px auto;padding:20px;line-height:1.7;overflow-wrap:anywhere"><h2>' + esc(g.title) + '</h2>'
   + g.paragraphs.map(([head, body]) => '<h3>' + esc(head) + '</h3><p>' + esc(body) + '</p>').join('')
   + '<p>Related: ' + g.links.map(([href, label]) => '<a href="' + esc(href) + '">' + esc(label) + '</a>').join(' · ') + '</p></section>';
  if (/<\/main>/i.test(h)) h = h.replace(/<\/main>/i, () => block + '</main>');
  else if (/<footer\b/i.test(h)) h = h.replace(/<footer\b/i, m => block + m);
  else h = h.replace(/<\/body>/i, () => block + '</body>');
  fs.writeFileSync(f, h);
 }
 console.log('Phase 4 editorial guidance added: ' + Object.keys(phase4).length + ' pages');
}


// Cleanup (Search Console 21 Dec 2026): retire thin checklist pages, keep
// valuable discovered-not-indexed pages and link to them more strongly.
{
 const redirects={'pdf-editing-checklist':'/blog/how-to-edit-pdf-online/','calculator-result-checklist':'/blog/online-calculator-accuracy/'};
 // 1) Remove checklist URLs from sitemap.
 const smFile=path.join(root,'sitemap.xml');
 let sm=fs.readFileSync(smFile,'utf8');
 for(const slug of Object.keys(redirects)) sm=sm.replace(new RegExp('<url><loc>https://usetoolbench\\.in/'+slug+'/<\\/loc>(?:<lastmod>[^<]*<\\/lastmod>)?<\\/url>\\n?','g'),'');
 if(/pdf-editing-checklist|calculator-result-checklist/.test(sm)) throw Error('Checklist URL still in sitemap');
 if(/\.mjs(?:[?#<]|$)/i.test(sm)) throw Error('JavaScript module present in sitemap');
 fs.writeFileSync(smFile,sm);
 // 2) Rewrite every internal checklist link to its strong replacement guide.
 const walkAll=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=path.join(d,e.name);if(e.isDirectory()){walkAll(f);continue}if(!/\.(?:html|json|txt)$/i.test(e.name))continue;let h=fs.readFileSync(f,'utf8');const before=h;
  for(const [slug,target] of Object.entries(redirects)) h=h.split('href="/'+slug+'/"').join('href="'+target+'"').split('href="https://usetoolbench.in/'+slug+'/"').join('href="https://usetoolbench.in'+target+'"').split('"/'+slug+'/"').join('"'+target+'"').split('https://usetoolbench.in/'+slug+'/').join('https://usetoolbench.in'+target);
  h=h.replace(/>PDF editing checklist</g,'>guide to editing PDFs safely<').replace(/>Checklist: verify an edited PDF before sharing</g,'>How to edit PDFs online safely<').replace(/>How to check an edited PDF before sharing</g,'>How to edit PDFs online safely<').replace(/>Verify text, layout, signatures and privacy before you share an edited PDF\.</g,'>Edit PDF documents in your browser with privacy and verification checks.<').replace(/>Checklist: verify calculator results</g,'>How accurate are online calculators?<').replace(/>How to verify online calculator results</g,'>How accurate are online calculators?<').replace(/>Units, simple examples and assumption checks for any online calculator\.</g,'>Units, simple examples and assumption checks for online calculator results.<').replace(/>Verify calculator results</g,'>Calculator accuracy guide<').replace(/how to verify online calculator results/g,'the calculator accuracy guide').replace(/The <a href="\/blog\/how-to-edit-pdf-online\/">PDF editing checklist<\/a> covers/g,'The <a href="/blog/how-to-edit-pdf-online/">PDF editing guide</a> covers');
  if(h!==before) fs.writeFileSync(f,h);}};
 walkAll(root);
 // 3) Replace checklist pages with noindex meta-refresh redirects (GitHub Pages).
 for(const [slug,target] of Object.entries(redirects)){
  const dir=path.join(root,slug);fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,'index.html'),'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Page moved | USETOOLBENCH</title><meta name="robots" content="noindex,follow"><link rel="canonical" href="https://usetoolbench.in'+target+'"><meta http-equiv="refresh" content="0; url='+target+'"></head><body><p>This page has moved to <a href="'+target+'">https://usetoolbench.in'+target+'</a>.</p></body></html>');
 }
 // 4) Keep JS assets out of the index without blocking the PDF editor tool.
 fs.writeFileSync(path.join(root,'robots.txt'),'User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: https://usetoolbench.in/sitemap.xml\n');
 // 5) Python landing: exactly one self-canonical (trailing-slash URL) + og:url.
 const pyFile=path.join(root,'learn','python','index.html');let py=fs.readFileSync(pyFile,'utf8');
 py=py.replace(/<link\s+rel=["']canonical["'][^>]*>/gi,'');
 py=py.replace(/<meta\s+property=["']og:url["'][^>]*>/gi,'');
 py=py.replace(/<\/head>/i,'<link rel="canonical" href="https://usetoolbench.in/learn/python/"><meta property="og:url" content="https://usetoolbench.in/learn/python/"></head>');
 fs.writeFileSync(pyFile,py);
 // 6) Strengthen internal links to valuable discovered-not-indexed pages.
 const addLinks=(slug,id,items)=>{const f=path.join(root,slug,'index.html');if(!fs.existsSync(f))throw Error('Discovery hub missing: '+slug);let h=fs.readFileSync(f,'utf8');if(h.includes('id="'+id+'"'))return;const nav='<nav id="'+id+'" aria-label="More to explore" style="max-width:960px;margin:24px auto;padding:12px;line-height:1.9"><h2>More to explore</h2>'+items.map(([href,label])=>'<a href="'+href+'">'+label+'</a>').join(' · ')+'</nav>';h=/<\/main>/i.test(h)?h.replace(/<\/main>/i,()=>nav+'</main>'):h.replace(/<\/body>/i,()=>nav+'</body>');fs.writeFileSync(f,h);};
 addLinks('tools','ut-discovery-tools',[['/base64-encoder-decoder/','Base64 Encoder and Decoder'],['/learn/sap-b1/administration/','SAP B1 Administration'],['/learn/sap-b1/crm/','SAP B1 CRM'],['/learn/sap-b1/finance/','SAP B1 Finance'],['/learn/sap-b1/purchase/','SAP B1 Purchase']]);
 addLinks('learn/sap-b1','ut-discovery-b1',[['/learn/sap-b1/administration/','Administration'],['/learn/sap-b1/crm/','CRM'],['/learn/sap-b1/finance/','Finance'],['/learn/sap-b1/purchase/','Purchase']]);
 addLinks('pdf-tools','ut-discovery-pdf-guides',[['/blog/compress-pdf-for-application-portals/','Compress a PDF for an application portal'],['/blog/pdf-merge-guide/','How to merge PDF files'],['/blog/how-to-edit-pdf-online/','How to edit PDFs online safely'],['/compress-pdf/','Compress PDF tool']]);
 addLinks('file-size-guide','ut-discovery-file-size',[['/blog/compress-pdf-for-application-portals/','Compress a PDF for an application portal'],['/blog/photo-signature-size-govt-forms/','Photo and signature size for government forms']]);
 addLinks('learn','ut-discovery-learn',[['/learn/python/','Python tutorial'],['/learn/sap-b1/administration/','SAP B1 Administration'],['/base64-encoder-decoder/','Base64 Encoder and Decoder']]);
 // 7) No junk internal links.
 const bad=[];const scan=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=path.join(d,e.name);if(e.isDirectory()){scan(f);continue}if(!e.name.endsWith('.html'))continue;const h=fs.readFileSync(f,'utf8');if(/href=["']\/(?:USD|script(?:%3e|>))/i.test(h))bad.push(path.relative(root,f));if(/href=["']\/(?:pdf-editing-checklist|calculator-result-checklist)\//.test(h))bad.push('checklist link: '+path.relative(root,f));}};
 scan(root);if(bad.length)throw Error('Junk/checklist internal links remain: '+bad.join(', '));
 console.log('Not-indexed cleanup: checklists redirected, robots/python/discovery links updated');
}

// Refresh the inventory from the final sitemap and final HTML, rather than an intermediate build.
 {
 const sm=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
 const urls=[...new Set([...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]))];
 const rows=[];
 for(const url of urls){
 const u=new URL(url);
 if(u.origin!=='https://usetoolbench.in'||!u.pathname.endsWith('/')||u.pathname.startsWith('/admin'))continue;
 const f=path.join(root,decodeURIComponent(u.pathname.slice(1)),'index.html');
 if(!fs.existsSync(f))throw Error('Inventory target missing: '+url);
 const h=fs.readFileSync(f,'utf8');
 const body=(h.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)||[])[1]||h;
 const visible=body.replace(/<(script|style|nav|footer|head)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<!--[\s\S]*?-->/g,' ').replace(/<[^>]+>/g,' ').replace(/&(?:nbsp|amp|lt|gt|quot);/g,' ');
 const words=(visible.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)||[]).length;
 rows.push({url:u.pathname,approximateWords:words,review:words<300});
 }
 rows.sort((a,b)=>a.approximateWords-b.approximateWords);
 fs.writeFileSync(path.join(root,'content-inventory.json'),JSON.stringify({method:'Final sitemap HTML text estimate; excludes scripts and navigation; 300 words is a review heuristic, not an AdSense requirement or a rendered usability test',pages:rows},null,2));
 console.log('Final editorial review candidates: '+rows.filter(x=>x.review).length+' of '+rows.length);
 }


// Final internal-link audit runs after every generated article and redirect exists.
// The earlier content pass is retained for link repair hints; this pass is authoritative.
{
 const origin='https://usetoolbench.in';
 const htmlFiles=[];
 function walk(dir){
  for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
   const file=path.join(dir,entry.name);
   if(entry.isDirectory()){if(entry.name!=='admin')walk(file);}
   else if(entry.isFile()&&entry.name.endsWith('.html'))htmlFiles.push(file);
  }
 }
 walk(root);
 const broken=[];
 let checked=0;
 for(const file of htmlFiles){
  const html=fs.readFileSync(file,'utf8');
  const source='/'+path.relative(root,file).replace(/\\/g,'/').replace(/index\.html$/,'');
  for(const match of html.matchAll(/\bhref\s*=\s*(["'])(.*?)\1/gi)){
   const href=match[2].trim();
   if(!href||/^(?:#|mailto:|tel:|javascript:|data:)/i.test(href))continue;
   let target;
   try{target=new URL(href,origin+source);}catch{continue;}
   if(target.origin!==origin)continue;
   let pathname;
   try{pathname=decodeURIComponent(target.pathname);}catch{broken.push({source,href,reason:'invalid URL encoding'});continue;}
   const candidate=path.resolve(root,'.'+pathname);
   if(!candidate.startsWith(path.resolve(root)+path.sep)&&candidate!==path.resolve(root)){broken.push({source,href,reason:'path escapes output directory'});continue;}
   const candidates=pathname.endsWith('/')?[path.join(candidate,'index.html')]:[candidate,path.join(candidate,'index.html')];
   checked++;
   if(!candidates.some(fs.existsSync))broken.push({source,href,reason:'target missing after generation'});
  }
 }
 const report={checkedAt:new Date().toISOString(),htmlPages:htmlFiles.length,internalLinksChecked:checked,brokenInternalLinks:broken.length,broken};
 fs.writeFileSync(path.join(path.dirname(root),'internal-link-audit.json'),JSON.stringify(report,null,2)+'\n');
 console.log('Final generated-site internal link audit: '+JSON.stringify({htmlPages:report.htmlPages,internalLinksChecked:checked,brokenInternalLinks:broken.length}));
 if(broken.length)throw Error('Final generated-site internal link audit failed: '+broken.slice(0,40).map(x=>x.source+' -> '+x.href).join('; '));
}


// Emit a real ICO for legacy browsers and automated link crawlers.
{
  const size = 16;
  const headerBytes = 6 + 16;
  const dibBytes = 40;
  const xorBytes = size * size * 4;
  const maskStride = Math.ceil(size / 32) * 4;
  const maskBytes = maskStride * size;
  const imageBytes = dibBytes + xorBytes + maskBytes;
  const ico = Buffer.alloc(headerBytes + imageBytes);
  ico.writeUInt16LE(0, 0);
  ico.writeUInt16LE(1, 2);
  ico.writeUInt16LE(1, 4);
  ico.writeUInt8(size, 6);
  ico.writeUInt8(size, 7);
  ico.writeUInt16LE(1, 10);
  ico.writeUInt16LE(32, 12);
  ico.writeUInt32LE(imageBytes, 14);
  ico.writeUInt32LE(headerBytes, 18);
  const dib = headerBytes;
  ico.writeUInt32LE(dibBytes, dib);
  ico.writeInt32LE(size, dib + 4);
  ico.writeInt32LE(size * 2, dib + 8);
  ico.writeUInt16LE(1, dib + 12);
  ico.writeUInt16LE(32, dib + 14);
  ico.writeUInt32LE(0, dib + 16);
  ico.writeUInt32LE(xorBytes + maskBytes, dib + 20);
  const pixels = dib + dibBytes;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x >= 4 && x <= 5 && y >= 3 && y <= 10) ||
        (x >= 10 && x <= 11 && y >= 3 && y <= 10) ||
        (x >= 4 && x <= 11 && y >= 10 && y <= 12);
      const i = pixels + ((size - 1 - y) * size + x) * 4;
      ico[i] = u ? 190 : 48;
      ico[i + 1] = u ? 214 : 48;
      ico[i + 2] = u ? 85 : 18;
      ico[i + 3] = 255;
    }
  }
  fs.writeFileSync(path.join(root, 'favicon.ico'), ico);
}


// Light landing final pass (PR #97 follow-up): generate-tools overwrites the
// Vite SPA index.html with this static homepage, so the React ToolsHome hero
// in App.tsx is never served at "/". Apply the approved light landing here,
// on the page visitors actually get, instead of relying on cache purge.
{
  const f = path.join(root, 'index.html');
  let h = fs.readFileSync(f, 'utf8');
  h = h.replace(/<h1>Free Online PDF Tools<br><span>Image Tools &amp; Calculators<\/span><\/h1>/i,
    '<h1>Every tool you need to work<br><span>with PDFs in one place</span></h1>');
  h = h.replace(/<p>Prepare application photos and PDFs[^<]*<\/p>/i,
    '<p>Merge, split, compress, convert and edit PDFs free in your browser — no sign-up. Exam photo tools, image utilities and calculators are right below.</p>');
  if (!h.includes('id="tool-search"')) {
    h = h.replace('<a class="lp-cta" href="/tools/">',
      '<form id="tool-form" role="search"><input id="tool-search" type="search" aria-label="Search tools" placeholder="Search tools — try compress PDF, GST, resize photo…"></form><a class="lp-cta" href="/tools/">');
  }
  const lightCss = '<style>body{background:#f7f9fc!important;color:#17243a!important}'
    + '.lp{background:linear-gradient(155deg,#edf4ff,#f8fafc 42%,#eaf8f5)!important;color:#17243a!important}'
    + '.lp .lp-nav{background:#fff!important;border-bottom:1px solid #e2e8f0!important;backdrop-filter:none}'
    + '.lp .lp-brand{color:#163b80!important}.lp .lp-nav nav a{color:#334155!important}'
    + '.lp .lp-hero{background:linear-gradient(135deg,#eef4ff,#fff 65%,#e9f5f5)!important;color:#17243a!important;padding:64px 20px 56px}'
    + '.lp .lp-hero:before{display:none}.lp .future-core,.lp .ai-world{display:none!important}'
    + '.lp .lp-hero h1{color:#17243a!important}.lp .lp-hero h1 span{background:none;color:#2456a6!important}'
    + '.lp .lp-hero p{color:#52647b!important}.lp .lp-hero small{color:#2456a6!important}'
    + '.lp .lp-cta{background:#163b80!important;color:#fff!important}'
    + '.lp .lp-secondary{background:#fff!important;color:#163b80!important;border:1px solid #c5d3e8!important}'
    + '.lp #tool-search{display:block;width:min(100%,620px);margin:26px auto 6px;padding:18px 22px;border:1px solid #c5d3e8;border-radius:12px;background:#fff;color:#17243a;font:inherit;box-shadow:0 8px 30px #183b8010}'
    + '.lp .lp-card{background:#fff!important;color:#17243a!important;border:1px solid #e0e7f0!important}'
    + '.lp .lp-footer{background:#fff!important;color:#52647b!important;border-top:1px solid #e2e8f0}'
    + '.lp .lp-footer a{color:#2456a6!important}</style>';
  h = h.replace('</head>', lightCss + '</head>');
  if (!h.includes('Every tool you need to work')) throw Error('Light landing heading missing after final pass');

  // PDF-first tool grid (original layout/text; only routes that exist on
  // this site are listed). Category tabs filter the cards in place.
  const pdfTools = [
    ['organize', '/merge-pdf/', 'Merge PDF', 'Join several PDF files into one document in the order you choose.'],
    ['organize', '/split-pdf/', 'Split PDF', 'Break a PDF into smaller files, page by page or by range.'],
    ['organize', '/organize-pdf/', 'Organize PDF', 'Reorder the pages of a PDF so the document reads the way you want.'],
    ['organize', '/extract-pdf-pages/', 'Extract PDF Pages', 'Pull out only the pages you need into a new PDF.'],
    ['organize', '/remove-pdf-pages/', 'Remove PDF Pages', 'Delete unwanted pages and download the cleaned-up file.'],
    ['organize', '/rotate-pdf/', 'Rotate PDF', 'Turn sideways pages upright before you share the document.'],
    ['optimize', '/compress-pdf/', 'Compress PDF', 'Shrink file size to fit portal and email limits, with 100KB–1MB targets.'],
    ['convert', '/pdf-to-word/', 'PDF to Word', 'Turn a PDF into an editable Word document you can keep working on.'],
    ['convert', '/pdf-to-jpg/', 'PDF to JPG', 'Save PDF pages as JPG images for forms and sharing.'],
    ['convert', '/jpg-to-pdf/', 'JPG to PDF', 'Combine JPG photos into a single tidy PDF file.'],
    ['convert', '/jpg-to-word/', 'JPG to Word', 'Read text from a JPG image and get it as a Word document.'],
    ['edit', '/edit-pdf/', 'Edit PDF', 'Add text, images, shapes and highlights directly on the page.'],
    ['edit', '/add-pdf-watermark/', 'Add PDF Watermark', 'Stamp text or an image across your pages.'],
    ['edit', '/add-pdf-page-numbers/', 'Add PDF Page Numbers', 'Number every page so long documents stay easy to follow.'],
    ['edit', '/crop-pdf/', 'Crop PDF', 'Trim page margins or cut a page down to the part that matters.'],
    ['forms', '/pdf-forms/', 'Fill PDF Forms', 'Type into form fields and download the completed PDF.'],
    ['forms', '/document-scanner/', 'Document Scanner', 'Scan a paper document with your camera and save it as a file.'],
    ['forms', '/photo-to-text/', 'Photo to Text', 'Copy printed text out of a photo so you can reuse it.'],
  ];
  const pdfCards = pdfTools.map(([cat, href, title, desc]) =>
    '<a class="pdf-card" data-cat="' + cat + '" href="' + href + '"><strong>' + title + '</strong><span>' + desc + '</span></a>').join('');
  const pdfTabs = [['all', 'All'], ['organize', 'Organize PDF'], ['optimize', 'Optimize PDF'], ['convert', 'Convert PDF'], ['edit', 'Edit PDF'], ['forms', 'Forms & Scan']]
    .map(([cat, label], i) => '<button type="button" class="pdf-tab' + (i === 0 ? ' active' : '') + '" data-filter="' + cat + '" aria-pressed="' + (i === 0) + '">' + label + '</button>').join('');
  const pdfSection = '<section class="pdf-home" aria-label="PDF tools"><div class="pdf-tabs" role="group" aria-label="PDF tool categories">' + pdfTabs + '</div>'
    + '<div class="pdf-grid">' + pdfCards + '</div></section>'
    + '<script>(()=>{const tabs=[...document.querySelectorAll(".pdf-tab")],cards=[...document.querySelectorAll(".pdf-card")];'
    + 'tabs.forEach(t=>t.addEventListener("click",()=>{tabs.forEach(x=>{x.classList.toggle("active",x===t);x.setAttribute("aria-pressed",x===t)});'
    + 'const f=t.dataset.filter;cards.forEach(c=>{c.style.display=(f==="all"||c.dataset.cat===f)?"":"none"})}))})()</script>';
  const pdfCss = '<style>.pdf-home{max-width:1240px;margin:auto;padding:34px 20px 6px}'
    + '.pdf-tabs{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:22px}'
    + '.pdf-tab{font:inherit;font-weight:650;padding:10px 18px;border-radius:99px;border:1px solid #c5d3e8;background:#fff;color:#334155;cursor:pointer}'
    + '.pdf-tab.active{background:#163b80;color:#fff;border-color:#163b80}'
    + '.pdf-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px}'
    + '.pdf-card{display:block;background:#fff;border:1px solid #e0e7f0;border-radius:14px;padding:22px;text-decoration:none;color:#17243a;transition:transform .15s,border-color .15s}'
    + '.pdf-card:hover{transform:translateY(-3px);border-color:#2456a6}'
    + '.pdf-card strong{display:block;font-size:18px;margin-bottom:8px;color:#163b80}'
    + '.pdf-card span{color:#52647b;line-height:1.55;font-size:15px}'
    + '@media(max-width:600px){.pdf-grid{grid-template-columns:1fr 1fr;gap:10px}.pdf-card{padding:15px}.pdf-card strong{font-size:16px}}'
    + '@media(prefers-reduced-motion:reduce){.pdf-card{transition:none}}</style>';
  if (!h.includes('<section class="lp-body">')) throw Error('Homepage body anchor missing for PDF grid');
  h = h.replace('<section class="lp-body">', pdfSection + '<section class="lp-body">');
  h = h.replace('</head>', pdfCss + '</head>');
  if (!h.includes('pdf-grid') || !h.includes('/merge-pdf/')) throw Error('PDF tool grid missing after final pass');
  fs.writeFileSync(f, h);
}
