import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
test('service worker saves the complete shell and serves navigation/assets without network',async()=>{
 const handlers={};const saved=new Map();let skipped=false;let claimed=false;let online=true;const downloads=[];const navigated=[];
 const context={URL,Request,self:{location:{href:'https://example.test/recipes/sw.js',origin:'https://example.test'},addEventListener:(name,fn)=>handlers[name]=fn,skipWaiting:()=>{skipped=true;},clients:{claim:()=>{claimed=true;},matchAll:async()=>[{url:'https://example.test/recipes/#cover',navigate:async()=>{navigated.push('cover');}},{url:'https://example.test/recipes/#new',navigate:async()=>{navigated.push('draft');}}]}},fetch:request=>{if(!online)return Promise.reject(Error('offline'));downloads.push(request);return Promise.resolve({ok:true,url:request.url});},caches:{open:async()=>({put:async(key,response)=>{saved.set(key,{url:key});}}),keys:async()=>['recipe-notebook-old','other-app'],delete:async key=>{assert.equal(key,'recipe-notebook-old');},match:async request=>saved.get(typeof request==='string'?request:request.url)}};
 vm.runInNewContext(await readFile('public/sw.js','utf8'),context);
 let promise;handlers.install({waitUntil:p=>promise=p});await promise;online=false;assert.ok(downloads.every(r=>r.cache==='no-store'&&new URL(r.url).searchParams.has('recipe-build')));
 assert.ok(saved.has('https://example.test/recipes/storage.js'));assert.ok(saved.has('https://example.test/recipes/kitchen.js'));assert.ok(saved.has('https://example.test/recipes/book-pages.js'));assert.ok(saved.has('https://example.test/recipes/assets/bread-graphite.webp'));assert.equal(skipped,false);
 handlers.activate({waitUntil:p=>promise=p});await promise;assert.equal(claimed,true);assert.deepEqual(navigated,['cover']);
 let response;handlers.fetch({request:{method:'GET',url:'https://example.test/recipes/',mode:'navigate'},respondWith:p=>response=p});assert.equal((await response).url,'https://example.test/recipes/index.html');
 handlers.fetch({request:{method:'GET',url:'https://example.test/recipes/recipes.js',mode:'cors'},respondWith:p=>response=p});assert.equal((await response).url,'https://example.test/recipes/recipes.js');
 let build;handlers.message({data:{type:'GET_BUILD'},ports:[{postMessage:value=>build=value.build}]});assert.equal(build,'v5');
 handlers.message({data:{type:'SKIP_WAITING'},waitUntil:p=>promise=p});assert.equal(skipped,true);
});


test('a stale CDN asset prevents a mixed-version offline shell from installing',async()=>{
 const {createHash,webcrypto}=await import('node:crypto');const expected=createHash('sha256').update('new chapter').digest('hex');
 const source=(await readFile('public/sw.js','utf8')).replace('const INTEGRITY = {};',`const INTEGRITY = ${JSON.stringify({'./contents.js':expected})};`);
 for(const [body,shouldPass] of [['old recipe row',false],['new chapter',true]]){
  const handlers={},saved=new Map();
  vm.runInNewContext(source,{URL,Request,Response,crypto:webcrypto,Uint8Array,self:{location:{href:'https://example.test/recipes/sw.js',origin:'https://example.test'},addEventListener:(name,fn)=>handlers[name]=fn},fetch:async req=>new Response(new URL(req.url).pathname.endsWith('/contents.js')?body:'other asset'),caches:{open:async()=>({put:async(key)=>saved.set(key,true)})}});
  let install;handlers.install({waitUntil:p=>install=p});
  if(shouldPass){await install;assert.ok(saved.has('https://example.test/recipes/contents.js'));}
  else {await assert.rejects(install,/revision mismatch: .\/contents.js/);assert.ok(!saved.has('https://example.test/recipes/contents.js'));}
 }
});
