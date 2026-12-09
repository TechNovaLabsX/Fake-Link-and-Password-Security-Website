
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {Blob}=require('node:buffer');
class Elem{
 constructor(){this.children=[];this.value='';this.textContent='';this.hidden=false;this.listeners={};this.classList={add(){},remove(){}}}
 add(x){this.children.push(x);if(!this.value)this.value=x.value}
 append(...x){this.children.push(...x)}
 replaceChildren(){this.children=[]}
 setAttribute(){}
 addEventListener(k,f){(this.listeners[k]??=[]).push(f)}
 fire(k){if(this['on'+k])this['on'+k]({preventDefault(){}});for(const f of this.listeners[k]??[])f({preventDefault(){}})}
 click(){this.fire('click')}
 focus(){}
 requestSubmit(){this.fire('submit')}
}
function setup(src,defaults={}){
 const elements=new Map();
 const el=k=>{if(!elements.has(k)){const n=new Elem();n.value=defaults[k]??'';elements.set(k,n)}return elements.get(k)};
 let file=null;let downloads=[];
 const URLMock=class extends URL{static createObjectURL(blob){file=blob;return 'blob:fixture'}static revokeObjectURL(){}};
 const ctx=vm.createContext({URL:URLMock,Blob,Intl,Option:class{constructor(text,value){this.text=text;this.value=value}},document:{getElementById:el,createElement(tag){const n=new Elem();if(tag==='a')n.onclick=()=>downloads.push(n.download);return n}},window:{print(){}},navigator:{clipboard:{async writeText(){}}},crypto:{getRandomValues(b){b.fill(1)}},setTimeout(f){f()}});
 vm.runInContext(src,ctx);
 return {ctx,el,downloads,getFile:()=>file};
}

const F=fs.readFileSync(require('node:path').join(__dirname,'../script.js'),'utf8');

test('reserved examples parse locally and reject incomplete, control-containing or oversized input',()=>{
 const {ctx}=setup(F);
 assert.equal(ctx.inspect('  https://example.com/guide  ').host,'example.com');
 assert.equal(ctx.inspect('http://example.com/help').flags.length,1);
 assert.ok(ctx.inspect('https://').error);
 assert.ok(ctx.inspect('\nhttps://example.com').error);
 assert.ok(ctx.inspect('https://example.com/'+ 'a'.repeat(2048)).error);
});
test('local password example yields feedback, clears the input, and rejects invalid data',()=>{
 const {ctx,el}=setup(F);el('sample').value='aaaa-bbbb-cccc';el('pw').fire('submit');
 assert.equal(el('sample').value,'');
 assert.match(el('rating').textContent,/weaknesses/);
 assert.ok(ctx.review('a'.repeat(1025)).error);
 assert.ok(ctx.review('').error);
});
test('generated example clears and broken randomness stops after a finite number of draws',()=>{
 const {ctx,el}=setup(F,{'pw-length':'20'});el('generate').click();assert.equal(el('generated').textContent.length,20);
 el('hide-result').click();assert.equal(el('generated').textContent,'');
 let calls=0;ctx.crypto.getRandomValues=b=>{calls++;b.fill(255)};el('generate').click();
 assert.equal(calls,8);assert.equal(el('generated').textContent,'');assert.match(el('pw-note').textContent,/No password was generated/);
});

test('first-use guidance never calls a destination and gives different next steps',()=>{
 const {el}=setup(F);
 el('url').value='http://example.com/help';el('link').fire('submit');
 assert.match(el('link-next').textContent,/Keep the unexpected link closed/);
 assert.equal(el('checklist-jump').hidden,false);
 el('url').value='https://example.com/guide';el('url').fire('input');
 assert.equal(el('link-next').hidden,true);
 assert.equal(el('link-next').textContent,'');
 el('link').fire('submit');
 assert.match(el('link-next').textContent,/does not mean safe/);
 el('url').value='example.com';el('link').fire('submit');
 assert.match(el('link-next').textContent,/without opening it/);
 assert.equal(el('checklist-jump').hidden,true);
 el('link').fire('reset');
 assert.equal(el('link-next').hidden,true);
});

test('redacted export omits address, hostname, query and fictional password and is disabled after edits',async()=>{
 const {el,getFile,downloads}=setup(F);
 assert.equal(el('download-structure-summary').disabled,true);
 el('url').value='http://example.com/help?sample=value';
 el('sample').value='fictional-only';
 el('link').fire('submit');
 assert.equal(el('download-structure-summary').disabled,false);
 el('download-structure-summary').click();
 assert.equal(downloads[0],'redacted-link-assessment.txt');
 const txt=await getFile().text();
 assert.match(txt,/Warning signs counted: 1/);
 assert.doesNotMatch(txt,/example\.com|\bhelp\b|sample=value|fictional-only/);
 el('url').fire('input');
 assert.equal(el('download-structure-summary').disabled,true);
});
test('checklist reports checked steps without echoing inputs',()=>{
 const {el}=setup(F);
 const box=el('checklist').children[0].children[0].children[0];
 assert.equal(el('checklist-progress').textContent,'0 of 5 practice checklist steps checked.');
 box.checked=true;box.fire('change');
 assert.equal(el('checklist-progress').textContent,'1 of 5 practice checklist steps checked.');
});
test('fictional length planner handles short, boundary, invalid, and saturated counts',()=>{
 const {el}=setup(F);
 for(const [input,expected] of [['14',/Add 1 more character /],['15',/meets this practice target/],['12.3',/whole number/],['129',/whole number/],['',/whole number/],['128',/meets this practice target/]]){
  el('practice-length').value=input;el('plan-length').click();assert.match(el('length-plan-result').textContent,expected);
 }
});
test('practice decision distinguishes independent verification from relying on no warning',()=>{
 const {el}=setup(F);
 el('check-decision').click();assert.match(el('decision-result').textContent,/Choose an answer/);
 el('decision-answer').value='trust';el('check-decision').click();assert.match(el('decision-result').textContent,/cannot confirm safety/);
 el('decision-answer').value='verify';el('check-decision').click();assert.match(el('decision-result').textContent,/Correct/);
});
test('whole-page clear removes current inputs, output, checkbox state and redacted export',()=>{
 const {el,downloads}=setup(F,{'pw-length':'20'});
 el('url').value='https://example.com';el('link').fire('submit');
 el('sample').value='fictional sample';
 el('known').value='https://example.com';el('candidate').value='https://example.org';el('compare-form').fire('submit');
 const box=el('checklist').children[0].children[0].children[0];box.checked=true;box.fire('change');
 el('generate').click();el('decision-answer').value='trust';el('check-decision').click();
 assert.equal(el('download-structure-summary').disabled,false);
 el('clear-session').click();
 for(const k of ['url','sample','known','candidate','decision-answer']) assert.equal(el(k).value,'');
 assert.equal(el('generated').textContent,'');
 assert.equal(el('compare-note').textContent,'');
 assert.equal(el('link-next').hidden,true);
 assert.equal(el('download-structure-summary').disabled,true);el('download-structure-summary').click();assert.equal(downloads.length,0);
 assert.equal(box.checked,false);assert.match(el('session-clear-result').textContent,/Downloads and clipboard content are unchanged/);
});
