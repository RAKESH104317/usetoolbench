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
const guides={
  "html/document-structure": [
    "Understand the document boundary",
    "The doctype selects standards mode. The head holds information about the page, while the body holds the visible content. The title appears in the browser tab; it is not a substitute for a visible heading.",
    "Try changing the title to Stock List and the h1 to Warehouse Items. The visible preview should change to Warehouse Items, while the document title remains separate. Keep one descriptive h1 for the page and declare the document language so assistive software can choose pronunciation."
  ],
  "html/links-and-lists": [
    "Build navigation with meaningful links",
    "A link with a fragment such as #topics scrolls to the element with that id. A full URL opens a different page; a relative URL is resolved against the current document. Link wording should describe where it leads rather than say only click here.",
    "Add a list item named SQL, then change the link destination to #topics. Confirm that the id appears exactly once in the page. Use an ordered list for sequential instructions and an unordered list for a set of topics. A list contains list items, not unrelated paragraphs."
  ],
  "html/tables": [
    "Make a small data table readable",
    "A table represents relationships between rows and columns, not general page layout. Use a caption to identify the dataset and header cells to identify what each value means. The scope attribute tells assistive technology which cells a header describes.",
    "Add a second product Pencil with quantity 8. The preview should have two product rows and still have one header row. Keep quantities in the quantity column and use a CSS rule for visual alignment rather than inserting extra spaces. Do not use a table for positioning buttons."
  ],
  "html/forms": [
    "Connect labels and validate inputs",
    "Labels provide accessible names when their for attribute matches an input id. Required and type=email provide basic browser validation, but a real service must validate the submitted data again. Form data is not encrypted or saved simply because an input is shown.",
    "Add a name input with id customer and a matching label. Leave it empty and submit: the browser should indicate a required field. Use fictional details in this sandbox. This example does not have a service that stores or sends form data; never enter a real password or confidential record."
  ],
  "html/semantic-layout": [
    "Give page regions meaningful structure",
    "Header and footer mark introductory and closing information; main contains the primary subject; article is a self-contained item. Use nav for a group of navigation links. Semantic markup helps visitors and assistive technology understand the relationships without relying on visual styling.",
    "Add an article with h2 Updates and a paragraph describing a fictional stock report. Keep only one main region and follow a logical heading order. A styled div may look like an article, but it does not automatically offer the semantic meaning of the article element."
  ],
  "css/selectors": [
    "Select the right elements",
    "A class selector starts with a dot and matches any element that has that class, even when the element has several classes. A type selector such as p matches every paragraph. If rules conflict, importance, specificity and source order influence the winner.",
    "Duplicate the normal paragraph, give only the new paragraph class note, and set .note to darkblue. Both note paragraphs should change; the original normal paragraph should not. Prefer reusable classes rather than assigning a unique id to every styled item. Choose colors with sufficient contrast."
  ],
  "css/box-model": [
    "Measure a box before changing spacing",
    "Content, padding, border and margin are separate areas. By default, a declared width covers content only; padding and borders add to the outer width. With box-sizing:border-box, the declared width includes the padding and border.",
    "Try width:100px, padding:16px and border:2px on each side. With default content-box, the outer border box is 136px wide. Switch to border-box and the outer width becomes 100px. Margins are outside both calculations. Use developer tools to inspect layout rather than guess."
  ],
  "css/flexbox": [
    "Plan one-dimensional alignment",
    "Flexbox arranges child items along a main axis; the default axis is horizontal. Gap separates items without adding unwanted outer margins. Flex-wrap allows items to move to another line if they cannot fit.",
    "Add three more buttons and narrow the preview. With wrapping enabled, the buttons should continue onto the next line instead of overflowing horizontally. Try justify-content:space-between to distribute spare room and align-items:center to align across the other axis. Grid may be a better choice when columns and rows need coordinated sizing."
  ],
  "css/grid": [
    "Plan a responsive set of columns",
    "Grid creates tracks in both dimensions. In repeat(2,1fr), two columns share the available track space after gaps. Items flow into grid cells automatically unless explicitly positioned.",
    "Add a fourth item D. With two columns expect A and B in the first row, C and D in the second. Try repeat(3,1fr) and observe the last item move to a new row. For long text, minmax(0,1fr) can help tracks shrink. Test narrow screens and do not rely on visual positions alone for reading order."
  ],
  "css/responsive-layout": [
    "Test the breakpoint, not a device name",
    "A max-width media query applies based on the viewport width in CSS pixels. It can adjust the layout without detecting the visitor's phone model. Start with flexible sizing so content works at intermediate widths too.",
    "The sample paragraph uses 20px text above 500px and 14px at or below 500px. Use a narrower preview or browser to see the change. A media query inside an iframe responds to the iframe viewport. Avoid tiny text and hover-only controls; test touch, zoom and long words."
  ],
  "javascript/introduction-and-syntax": [
    "Read a simple script from top to bottom",
    "JavaScript statements execute in order unless control flow or asynchronous operations change that order. A text literal needs quotes; use a semicolon to clearly separate simple statements. In this example the body element must exist before the script changes its text.",
    "Run the example and expect Hello JavaScript. Replace the greeting with Monthly report ready and run again. The output should show the new greeting. If the output is blank, check the browser console for syntax errors and confirm that the target element exists before the script executes."
  ],
  "javascript/variables": [
    "Choose an appropriate binding",
    "Use const when a variable will not be reassigned and let when its value needs to change. These declarations have block scope. A const object may still have its properties updated; the binding itself cannot be assigned to a different object.",
    "The sample multiplies 15 by 12 to get 180. Set qty to 5 and verify 75, then 0 and verify 0. Use descriptive names so readers understand that price and quantity are different units. Avoid confusing numbers with text from input controls, which must be converted and validated before arithmetic."
  ],
  "javascript/data-types": [
    "Distinguish a value from its representation",
    "The number 42 and the text '42' may look alike but behave differently. JavaScript uses numbers for arithmetic and strings for text operations. typeof identifies most primitive types; typeof null returns object for historical reasons, so test null explicitly.",
    "Expect number / string in the sample. Try typeof true and expect boolean. Compare 42 + 8 with '42' + 8: the results are 50 and '428' respectively. When reading a number from a form, validate the converted result with Number.isFinite and handle empty input separately."
  ],
  "javascript/operators": [
    "Check an expression using small known values",
    "Arithmetic operators perform operations on values; strict equality compares both type and value rather than silently converting operands. The remainder operator gives what remains after division and can test whether a positive integer is even.",
    "The example produces false / 1 because 5 and '5' are different types and 10 divided by 3 leaves 1. Change the expression to 12 % 4 and expect 0. Parentheses make the intended calculation clear: (2 + 3) * 4 is 20, while 2 + 3 * 4 is 14."
  ],
  "javascript/conditions": [
    "Separate the rule from its outcome",
    "An if statement runs a block when a condition is true, and an else branch handles the remaining case. The conditional operator can choose between two short values. Use conditions that state the rule directly rather than relying on obscure conversions from strings or numbers.",
    "The sample stock of 5 displays Available; stock of zero displays Out of stock. Try -1 and think about whether a negative quantity should be rejected rather than simply considered unavailable. A real stock form should validate that the quantity is a nonnegative integer before applying this rule."
  ],
  "javascript/arrays-and-loops": [
    "Accumulate a result without changing the source",
    "An array keeps items in order and its length counts the elements. A for-of loop reads the values one at a time. Initialize an accumulator before the loop so it does not start with an undefined value or lose earlier results.",
    "The example adds 10, 20 and 30 to produce 60. Add 40 and expect 100. Replace the list with an empty array: the sum should stay 0. If you need a mean rather than a sum, divide by the number of items only after checking that the array is not empty."
  ],
  "javascript/functions": [
    "Create a reusable calculation",
    "Function parameters name the inputs. return sends a value to the caller and stops that invocation. A function that calculates a result without changing external state is particularly easy to test and reuse.",
    "The sample total(4,25) returns 100. Call total(8,25) for 200; then total(0,25) should return 0. Preserve consistent units when using the function. Validate user-entered inputs before passing them to the function and avoid naming a variable total if it would conceal the function of the same name."
  ],
  "javascript/events": [
    "Connect an action to a single listener",
    "An event listener runs when a matching event is dispatched. In this example a click changes a counter and displays the result. The number is retained in the variable between clicks but is reset when the example is rerun.",
    "Click the button three times and expect Count: 3. Click Run example again and expect Count: 0. Use actual button elements for click actions so keyboard activation works as well. Avoid adding the same listener repeatedly; otherwise a single click may trigger multiple updates."
  ],
  "javascript/objects": [
    "Represent a record by named fields",
    "An object stores properties as key-value pairs. Dot notation is convenient when the property name is known; bracket notation can read a property named by a variable. A missing property usually returns undefined rather than creating a value.",
    "The example should display Pen 12. Add price:25 and calculate item.qty * item.price; expect 300. Rename qty only if you update every reference to it. Test a missing or invalid quantity before computing a total. Do not treat arbitrary records from an external service as trusted HTML or code."
  ],
  "javascript/array-methods": [
    "Filter first, transform second",
    "filter retains elements for which a callback returns a truthy result. map produces a new array by transforming each element. The original array is not modified by these operations unless the callback itself changes a shared object.",
    "The sample filters out 10, then doubles 20 and 30. Expect 40, 60. Change the threshold to greater than 30 and expect an empty output. Test each stage independently when debugging. For arrays of records, select named fields explicitly and verify whether the resulting values still use the required units."
  ],
  "javascript/dom-manipulation": [
    "Update text without inserting markup",
    "The DOM represents elements as nodes that scripts can inspect or update. getElementById returns the matching element or null. textContent inserts literal text; innerHTML interprets markup and should not be used with untrusted text.",
    "The sample changes Before to After. Change the replacement to a fictional item name and run again. Try renaming the element id without updating the selector: the lookup fails. Always check that a target exists before updating it. Setting textContent to a string containing angle brackets should display those characters rather than execute them."
  ],
  "javascript/error-handling": [
    "Handle a failure where recovery is possible",
    "A try block contains operations that may throw. catch receives a thrown error and can display a clear message or recover. Avoid empty catch blocks that hide all failures; a misleading successful result is worse than a useful error.",
    "The sample sends invalid text into JSON.parse and should show Invalid JSON. Replace the input with '{\"qty\":12}' and add a success message inside try, such as displaying the parsed qty. Expect 12. Remember that a successful parse only confirms JSON syntax, not the required fields or their types."
  ],
  "javascript/promises-and-async": [
    "Distinguish starting from completing a task",
    "An async function always returns a promise. await pauses that function until a promise settles while other browser work can continue. The sample resolves immediately, so it requires no network or credentials.",
    "Run the example and expect 42. Change Promise.resolve(42) to Promise.resolve(17) and verify 17. To practice a rejected promise, use try/catch inside the async function and display an error instead. A network request would also need timeout, response-status and data validation; no live API is necessary for this exercise."
  ],
  "javascript/json": [
    "Round-trip a small record",
    "JSON is a text representation of supported numbers, strings, booleans, null, arrays and objects. Object keys and strings use double quotes in JSON text. Functions and undefined values are not preserved in the same way as ordinary values.",
    "The sample serializes a record with qty 12 and parses it again; expect 12. Add a price field, then verify the parsed total. Compare parse errors from malformed text with valid data missing a required property. Test both cases separately. Do not paste tokens, credentials or private records into a shared editor."
  ],
  "javascript/classes": [
    "Model a record and its behavior",
    "A class groups a constructor and methods that operate on an instance. The constructor initializes values, and this refers to the instance when the method is called through that instance. Create independent objects to avoid accidentally sharing state.",
    "The sample creates new Item(4,25) and returns 100. Create another Item(8,25) and expect 200; the first item should still total 100. Use simple functions instead of classes when no object state is needed. Validate quantities and prices outside or inside the constructor before storing them."
  ],
  "python/variables": [
    "Check numeric inputs before calculating",
    "A name refers to a Python value; assignment does not require a separate variable declaration. Multiplying two integers produces an integer. Text must be converted when the intended value is numeric.",
    "Run the example in Python 3 and expect 180. Change quantity to 5 for 75. Compare 15 * 5 with '15' * 5: the latter repeats text. Use meaningful names and explicitly convert validated external input. Keep this practice file separate from business automation or reports."
  ],
  "python/conditions": [
    "Use indentation to express a rule",
    "Python groups statements with consistent indentation after a colon. A condition selects the branch when its expression is true. An else block handles the other cases.",
    "With stock 5 expect Available. Set stock to zero and expect Out of stock. Try a negative quantity and decide whether the program needs a separate invalid-input branch. Keep four spaces for each indentation level and avoid mixing tabs and spaces."
  ],
  "python/lists-and-loops": [
    "Compute a total from a list",
    "A list stores ordered values. A for loop reads each value, and an accumulator can combine them. Initialize total before the loop to avoid losing the earlier sums.",
    "Run the example with 100, 200 and 300 to get 600. Add 50 and expect 650. For an empty list the total remains 0. Python's sum function provides a useful independent check. If computing an average, handle the empty-list case before dividing."
  ],
  "python/functions": [
    "Test inputs and return values separately",
    "A function defines named parameters and a return value. Print displays text, whereas return makes a result available to the calling program. A calculation function should ideally not need to change external variables.",
    "Call total(4,25) and expect 100. Call total(8,25) and expect 200, then use assert total(0,25) == 0 to practice a simple test. Validate input types and units before using a real business amount. The example is entirely fictional and is meant for your local Python interpreter."
  ],
  "python/dictionaries": [
    "Keep related values together",
    "A dictionary stores keys and associated values. Brackets retrieve a required key and raise KeyError if it is absent. get can return a default for an optional field, but silently defaulting a required quantity to zero may hide bad data.",
    "The sample prints 12. Add a price key with value 25 and multiply the two fields to get 300. Remove qty and observe the difference between item['qty'] and item.get('qty'). For multiple records, check their required keys individually before combining amounts."
  ],
  "sql/sample-data": [
    "Prepare a disposable dataset",
    "The example creates a practice table with three fictional rows. Use a disposable database or authorized training schema, not production. Running CREATE TABLE twice can fail when the table already exists, and rerunning INSERT can introduce duplicate rows.",
    "After the insert, SELECT COUNT(*) FROM PracticeSales should return 3; SUM(Amount) should return 600. If the totals are different, inspect the data rather than blindly repeating the insert. Use this same three-row dataset for the following SQL lessons."
  ],
  "sql/select-and-where": [
    "Predict which records the filter includes",
    "SELECT retrieves rows; WHERE filters individual records before aggregation. Specify only the columns needed in a real report rather than routinely selecting every column. A text literal is quoted with single quotes.",
    "In the practice table the East records have IDs 1 and 3 and amounts 100 and 300. Change Region to West and expect ID 2 with amount 200. Test a fictional missing region and expect zero rows. Check whether case sensitivity depends on the database collation and avoid using production records."
  ],
  "sql/aggregation": [
    "Compare detail rows to grouped totals",
    "GROUP BY combines records with the same grouping value. SUM adds their non-null amounts; COUNT(*) counts rows. A selected nonaggregated field normally must be part of the grouping.",
    "From the three-row practice table East totals 400 and West 200. Add the group totals and verify 600 against SELECT SUM(Amount). Include COUNT(*) AS RowsInGroup to see East has two records and West one. Beware of joins that duplicate detail rows before aggregation; reconcile counts and totals independently."
  ],
  "sql/sorting": [
    "Order a result explicitly",
    "ORDER BY specifies the order of returned rows. DESC sorts from largest to smallest for numeric values; ASC sorts in ascending order. Without an ORDER BY clause, the displayed order is not guaranteed.",
    "The three practice amounts should be 300, 200 and 100 in descending order. Sort by Amount ASC to reverse them. If two amounts tie, add Id as a secondary sort key for a deterministic result. Sorting a displayed currency string may produce a different order from sorting numeric values."
  ],
  "sql/having": [
    "Filter groups after aggregation",
    "WHERE decides which source rows are included; HAVING decides which grouped results survive. A group may qualify based on the sum of several individually small amounts, so the two clauses cannot usually be interchanged.",
    "With the fictional practice rows East totals 400 and West 200. HAVING SUM(Amount)>250 returns East alone. Change the threshold to 400: neither group passes strictly greater than. Try >=400 to include East. Check the detail totals first so that a mistaken filter does not hide missing transactions."
  ]
};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const enriched=new Set();
let correctedExamples=0;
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
 const key=parts.slice(1,-1).join('/');
 const guide=guides[key];
 if(guide){
  h=h.replace(/<section id="ut-lesson-explanation"[\s\S]*?<\/section>/g,'');
  if(!/<\/main>/i.test(h))throw Error('Lesson main missing: '+key);
  h=h.replace(/<\/main>/i,()=>'<section id="ut-lesson-explanation" style="line-height:1.7;overflow-wrap:anywhere"><h2>'+esc(guide[0])+'</h2><p>'+esc(guide[1])+'</p><h3>Check your understanding</h3><p>'+esc(guide[2])+'</p></section></main>');
  enriched.add(key);
 }
 // A script-first srcdoc is parsed in the head; document.body is then null.
 // Fix only our shipped JavaScript examples, without altering user-edited code or iframe permissions.
 if(parts[1]==='javascript'&&guide){
  h=h.replace(/(<textarea\b[^>]*\bid=["']editor["'][^>]*>)(\s*&lt;script\b[\s\S]*?&lt;\/script&gt;)(\s*<\/textarea>)/i,(_,open,source,end)=>{correctedExamples++;return open+'&lt;body&gt;\n'+source+'\n&lt;/body&gt;'+end;});
 }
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
if(enriched.size!==Object.keys(guides).length)throw Error('Missing lesson guidance: '+Object.keys(guides).filter(x=>!enriched.has(x)).join(', '));
console.log('Learning navigation and resource links checked on '+count+' pages');
console.log('Original lesson explanations added: '+enriched.size+'; script-first examples corrected: '+correctedExamples);
// Update the final content inventory after the learning post-processor, not before it.
const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
const entries=[...new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]))];
const rows=entries.map(url=>{
 const u=new URL(url);
 if(u.origin!=='https://usetoolbench.in'||!u.pathname.endsWith('/')||u.pathname.startsWith('/admin'))return null;
 const f=path.join(root,decodeURIComponent(u.pathname.slice(1)),'index.html');
 if(!fs.existsSync(f))throw Error('Inventory target missing: '+url);
 const h=fs.readFileSync(f,'utf8');
 const body=(h.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)||[])[1]||h;
 const visible=body.replace(/<(script|style|nav|footer|head)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<!--[\s\S]*?-->/g,' ').replace(/<[^>]+>/g,' ').replace(/&(?:nbsp|amp|lt|gt|quot);/g,' ');
 const words=(visible.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)||[]).length;
 return {url:u.pathname,approximateWords:words,review:words<300};
}).filter(Boolean).sort((a,b)=>a.approximateWords-b.approximateWords);
fs.writeFileSync(path.join(root,'content-inventory.json'),JSON.stringify({method:'Final sitemap HTML text estimate; excludes scripts and navigation; 300 words is a review heuristic, not an AdSense requirement or a rendered usability test',pages:rows},null,2));
