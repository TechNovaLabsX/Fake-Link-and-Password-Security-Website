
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
