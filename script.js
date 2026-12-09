'use strict';const el=id=>document.getElementById(id);
const MAX_URL=2048, MAX_SAMPLE=1024;
function format(raw){if(typeof raw!=='string')return {error:'Enter a complete HTTP or HTTPS URL.'};if(raw.length>MAX_URL)return {error:'This address is longer than the supported limit.'};if(/[\u0000-\u0020\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\\]/u.test(raw.replace(/^ +| +$/g,'')))return {error:'The address contains a space, an invisible control character, or a backslash.'};const text=raw.replace(/^ +| +$/g,'');if(!/^https?:\/\/[^/?#]+/i.test(text))return {error:'Enter a complete HTTP or HTTPS URL.'};return {text}}
function inspect(raw){const input=format(raw);if(input.error)return input;let url;try{url=new URL(input.text)}catch{return {error:'The browser could not parse this URL.'}}return summarize(url,input.text.split(/[/?#]/)[2])}
function summarize(u,authority){const flags=[];const host=u.hostname;if(u.protocol==='http:')flags.push('The link uses unencrypted HTTP.');if(u.username||u.password||authority.includes('@'))flags.push('The link has a user-info field. The displayed host is the actual destination.');if(/^\d+\.\d+\.\d+\.\d+$/.test(host)||host.startsWith('['))flags.push('The destination is an IP address rather than a named host.');if(host.split('.').some(s=>s.startsWith('xn--')))flags.push('The host has an internationalized spelling. Compare it with the official host.');if(u.port)flags.push('The address uses a non-default port.');if(host.split('.').length>=5)flags.push('This is a long hostname. Compare its full spelling with the official address.');const names=[...u.searchParams.keys()].map(k=>k.toLowerCase().replace(/[\s_-]/g,''));const navigationFields=new Set(['url','redirect','redirecturl','redirecturi','return','returnto','returnurl','next','destination','dest','forward','target','goto','continue','link','callback','callbackurl']);const hasNavigationField=names.some(k=>navigationFields.has(k));if(hasNavigationField)flags.push('A query field name commonly associated with onward navigation is present. Its destination was not checked.');return {host,flags,structure:[['Scheme',u.protocol.replace(/:$/,'').toUpperCase()],['Normalized hostname',host],['Port',u.port||'Default for this scheme'],['Path segments',String(u.pathname.split('/').filter(Boolean).length)],['Query fields',String(names.length)],['Navigation-like field name',hasNavigationField?'Present':'Not detected'],['Fragment',u.hash?'Present':'None']]}}
function nextLinkStep(result){
 if(result.error)return 'Check that the address is complete without opening it. Try a reserved example for practice.';
 if(result.flags.length)return 'Keep the unexpected link closed. Open the official app or your own bookmark, and confirm unusual requests through a separate trusted contact method.';
 return 'No checked warning signs does not mean safe. If the link was unexpected, open the service independently and follow any browser warning.';
}
function graphemes(value){if(typeof Intl.Segmenter==='function')return [...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(value)].map(x=>x.segment);return [...value]}
function review(p){
 if(typeof p!=='string'||!p.length||p.length>MAX_SAMPLE)return {error:'Use a non-empty sample of up to 1,024 code units.',tips:[],metrics:[]};
 const chars=graphemes(p), normalized=p.normalize('NFKC').toLowerCase(), folded=graphemes(normalized), variety=new Set(folded).size;
 const kinds=[['Lowercase',/\p{Ll}/u],['Uppercase',/\p{Lu}/u],['Other letters',/[\p{Lm}\p{Lo}\p{Lt}]/u],['Numbers',/\p{N}/u],['Punctuation/symbols',/[\p{P}\p{S}]/u],['Visible spacing',/\p{Zs}/u]].filter(([,pattern])=>pattern.test(p)).map(([label])=>label);
 const tips=[];if(chars.length<15)tips.push('For a password used on its own, prefer at least 15 characters; a longer unique passphrase can be easier to remember.');
 let streak=1,maxRun=folded.length?1:0;for(let i=1;i<folded.length;i++){streak=folded[i]===folded[i-1]?streak+1:1;maxRun=Math.max(maxRun,streak)}
 let loop=false;for(let i=2;i<=Math.min(8,Math.floor(folded.length/3));i++){if(folded.length%i===0&&folded.every((c,j)=>c===folded[j%i])){loop=true;break}}
 if(maxRun>=4||loop)tips.push('The sample repeats a character or a short chunk. Avoid relying on repetition to meet a length target.');
 if(/1234|abcd|qwerty|password|letmein/i.test(normalized))tips.push('Contains a familiar sequence or password word.');
 if(/^\p{Nd}+$/u.test(normalized))tips.push('The sample contains only decimal digits. Consider a longer unique passphrase.');
 if(/[\p{Cc}\p{Cf}]/u.test(p))tips.push('This sample contains invisible controls or format characters. Some apps handle them differently; avoid relying on them.');
 if(chars.length>=8&&variety<=3)tips.push('There are very few distinct characters. More length alone may not help if they just repeat.');
 return {tips,metrics:[['Visible-character estimate',String(chars.length)],['Distinct units after compatibility/case folding',String(variety)],['Character groups observed',kinds.length?kinds.join(', '):'None of the listed groups'],['Longest repeated-unit streak',String(maxRun)]]}
}
function fields(id,rows){const n=el(id);n.replaceChildren();for(const [label,value] of rows){const a=document.createElement('dt'),b=document.createElement('dd');a.textContent=label;b.textContent=value;n.append(a,b)}}
function list(id,items){el(id).replaceChildren();for(const s of items){const li=document.createElement('li');li.textContent=s;el(id).append(li)}}
el('link').onsubmit=e=>{e.preventDefault();const x=inspect(el('url').value);el('link-out').hidden=false;el('dest').textContent=x.error||'Destination host: '+x.host+'. '+(x.flags.length?x.flags.length+' warning sign(s).':'No selected warning signs found; safety is unknown.');list('flags',x.flags||[]);fields('structure-fields',x.structure||[]);el('link-structure').hidden=Boolean(x.error);el('link-structure').open=false};
el('pw').onsubmit=e=>{e.preventDefault();const {error,tips,metrics}=review(el('sample').value);fields('sample-metrics',metrics);el('sample').value='';el('pw-out').hidden=false;el('rating').textContent=error||(tips.length?'Some common weaknesses were noticed.':'No selected weaknesses found. Strength and uniqueness are not guaranteed.');list('tips',tips)};
el('link').onreset=()=>{el('link-out').hidden=true;el('dest').textContent='';list('flags',[])};el('pw').onreset=()=>{el('pw-out').hidden=true;el('rating').textContent='';list('tips',[]);fields('sample-metrics',[])};
(() => {
 const items=['Pause before opening the link or replying to the message.','Open the service independently using a bookmark or official address.','Confirm the request through a separate, trusted contact method.','Do not enter passwords, payment details, or one-time codes in an unexpected page.','Use your service’s official reporting option if you suspect phishing.'];
 const sampleList=[['HTTPS example','https://example.com/guide'],['Plain HTTP example','http://example.com/help'],['User-info example','https://example.com@example.invalid/help'],['Non-default port','https://example.org:8443/']];
 function tag(t,value){const n=document.createElement(t);n.textContent=value;return n}
 function motion(id){const target=el(id);target.classList.remove('transition-in');void target.offsetWidth;target.classList.add('transition-in')}
 function hostView(){const x=inspect(el('url').value);el('real-host').hidden=Boolean(x.error);el('host-highlight').textContent=x.host||'';el('link-next').textContent=nextLinkStep(x);el('link-next').hidden=false;el('checklist-jump').hidden=Boolean(x.error);if(!x.error)motion('real-host')}
 el('link').addEventListener('submit',hostView);
 function clearLinkDisplay(){el('link-next').textContent='';el('link-next').hidden=true;el('checklist-jump').hidden=true;el('link-out').hidden=true;el('dest').textContent='';el('flags').replaceChildren();el('real-host').hidden=true;el('host-highlight').textContent='';fields('structure-fields',[]);el('link-structure').hidden=true;el('link-structure').open=false}
 el('link').addEventListener('reset',clearLinkDisplay);el('url').addEventListener('input',clearLinkDisplay);
 el('sample').addEventListener('input',()=>{el('pw-out').hidden=true;el('rating').textContent='';el('tips').replaceChildren();fields('sample-metrics',[])});
 for(const [label,address] of sampleList){const b=tag('button',label);b.type='button';b.onclick=()=>{el('url').value=address;el('link').requestSubmit();el('url').focus()};el('samples').append(b)}
 const alphabet='ABCDEFGHJKMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!#$%&*+-=?@';
 function generate(length,random){if(![16,20,24,32].includes(length))throw Error('Unsupported length');const limit=256-256%alphabet.length;let output='';for(let batch=0;batch<8&&output.length<length;batch++){const bytes=new Uint8Array(48);random(bytes);for(const b of bytes){if(b<limit)output+=alphabet[b%alphabet.length];if(output.length===length)break}}if(output.length!==length)throw Error('Randomness retry limit reached');return output}
 function clearGenerated(){el('generated').textContent='';el('generated').hidden=true}
 el('generate').onclick=()=>{clearGenerated();try{const random=globalThis.crypto;if(!random?.getRandomValues)throw Error();el('generated').textContent=generate(Number(el('pw-length').value),bytes=>random.getRandomValues(bytes));el('generated').hidden=false;el('pw-note').textContent='Sample generated. Keep real credentials private.';motion('generated')}catch{el('pw-note').textContent='Cryptographic randomness is unavailable in this browser. No password was generated.'}};
 el('hide-result').onclick=()=>{clearGenerated();el('pw-note').textContent='Result cleared.'};
 function comparison(a,b){const parts=[['Protocol','protocol'],['Exact hostname','hostname'],['Port (blank means default)','port'],['Path','pathname'],['Query parameters','search'],['Fragment','hash']];return parts.map(([label,key])=>[label,a[key]===b[key]])}
 function parse(raw){const x=format(raw);if(x.error)throw Error(x.error);return new URL(x.text)}
 el('compare-form').onsubmit=e=>{e.preventDefault();const list=el('compare-details');list.replaceChildren();list.hidden=true;let a,b;try{a=parse(el('known').value);b=parse(el('candidate').value)}catch{el('compare-note').textContent='Enter two valid HTTP or HTTPS addresses.';return}const result=comparison(a,b);let changes=0;for(const [label,same] of result){list.append(tag('dt',label),tag('dd',same?'Matches':'Different'));if(!same)changes++}list.hidden=false;el('compare-note').textContent=changes+' of '+result.length+' URL components differ. Hostnames: '+a.hostname+' and '+b.hostname+'. Comparison does not verify safety.';motion('compare-details')};
 function clearCompare(){el('compare-details').replaceChildren();el('compare-details').hidden=true;el('compare-note').textContent=''}
 el('compare-form').onreset=clearCompare;el('known').addEventListener('input',clearCompare);el('candidate').addEventListener('input',clearCompare);
 const boxes=[];for(const item of items){const li=tag('li',''),label=tag('label',''),box=document.createElement('input');box.type='checkbox';boxes.push(box);label.append(box,tag('span',item));li.append(label);el('checklist').append(li)}
 function checklistLines(list,marks){return list.map((t,i)=>(marks[i]?'[x] ':'[ ] ')+t).join('\n')}
 el('copy-checklist').onclick=async()=>{try{await navigator.clipboard.writeText('Suspicious-link checklist\n'+checklistLines(items,boxes.map(b=>b.checked)));el('checklist-note').textContent='Checklist copied. No pasted link or password was included.'}catch{el('checklist-note').textContent='Clipboard access is unavailable. You can print the checklist or select and copy its text manually.'}};
 el('print-checklist').onclick=()=>window.print();
 let summary=null;
 function clearSummary(){
  summary=null;
  el('download-structure-summary').disabled=true;
  el('structure-save-status').textContent='';
 }
 el('link').addEventListener('submit',()=>{
  clearSummary();
  const parsed=inspect(el('url').value);
  if(!parsed.error){
   summary='Local structure assessment\nWarning signs counted: '+parsed.flags.length+
     '\nThis text check cannot verify safety. Use a trusted bookmark, app, or independent contact method.\n';
   el('download-structure-summary').disabled=false;
  }
 });
 clearSummary();
 el('url').addEventListener('input',clearSummary);
 el('link').addEventListener('reset',clearSummary);
 el('download-structure-summary').onclick=()=>{
  if(!summary)return;
  const objectUrl=URL.createObjectURL(new Blob([summary],{type:'text/plain;charset=utf-8'}));
  try{
   const file=document.createElement('a');
   file.href=objectUrl;
   file.download='redacted-link-assessment.txt';
   file.click();
   el('structure-save-status').textContent='Redacted text download requested.';
  }finally{setTimeout(()=>URL.revokeObjectURL(objectUrl),1000)}
 };
 function updateChecklistProgress(){
  const completed=boxes.filter(box=>box.checked).length;
  el('checklist-progress').textContent=completed+' of '+boxes.length+' practice checklist steps checked.';
 }
 boxes.forEach(box=>box.addEventListener('change',updateChecklistProgress));updateChecklistProgress();
 el('plan-length').onclick=()=>{
  const raw=el('practice-length').value;
  const count=/^\d{1,3}$/.test(raw)?Number(raw):-1;
  el('length-plan-result').textContent=count<0||count>128?'Enter a whole number from 0 to 128.':
   count<15?'Add '+(15-count)+' more '+(15-count===1?'character':'characters')+' to reach this practice target. Length alone does not establish strength.':
   'The fictional length meets this practice target. Length alone does not establish strength or uniqueness.';
 };
 el('decision-answer').addEventListener('change',()=>{el('decision-result').textContent=''});
 el('check-decision').onclick=()=>{
  const choice=el('decision-answer').value;
  el('decision-result').textContent=choice==='verify'?'Correct. Open the service independently and verify unexpected requests.':
   choice==='trust'?'Try again. A local text check cannot confirm safety.':'Choose an answer first.';
 };
 el('clear-session').onclick=()=>{
  for(const id of ['url','sample','known','candidate','decision-answer'])el(id).value='';
  clearLinkDisplay();clearSummary();clearCompare();clearGenerated();
  el('pw').onreset();
  for(const box of boxes)box.checked=false;
  updateChecklistProgress();
  el('pw-length').value='20';el('practice-length').value='12';
  for(const id of ['length-plan-result','decision-result','pw-note','checklist-note'])el(id).textContent='';
  el('session-clear-result').textContent='This page’s entries are cleared. Downloads and clipboard content are unchanged.';
 };
})();