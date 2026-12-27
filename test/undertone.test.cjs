const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {Undertone}=require('../assets/js/orbit.js');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const input={level:.43,high:.34,bass:.55,mid:.38,hit:.17};
function frame(draw,i){
  const weights=Undertone.names.map((_,j)=>+(i===j));
  const {data,used,count,segments,lineEnd}=draw(1.8,weights,input,0,0);
  assert.equal(used,6*count);
  assert.equal(lineEnd%segments,0);
  assert.ok(used<=data.length&&count>lineEnd);
  const result=data.slice(0,used);
  assert.ok(result.every(Number.isFinite));
  return result;
}
for(const small of [true,false]){
  test('five finite, reproducible drawings at '+(small?'compact':'full')+' density',()=>{
    const a=Undertone.make(small),b=Undertone.make(small);
    let last;
    for(const i of Undertone.names.keys()){
      const next=frame(a,i);
      assert.deepEqual(next,frame(b,i));
      if(last)assert.notDeepEqual(next,last);
      last=next;
    }
  });
}
test('one local file for each scene, with no audio payload in the page',()=>{
  const html=read('index.html');
  assert.deepEqual(Undertone.names,['water','canopy','storm','ember','earth']);
  assert.equal((html.match(/class="weather"/g)||[]).length,1);
  for(const key of Undertone.names){
    assert.ok(!html.includes('audio/'+key+'.js'));
    let fired=0;
    const receive=(name,data)=>{
      assert.equal(name,key);fired++;
      const bytes=Buffer.from(data,'base64');
      assert.equal(bytes.subarray(0,3).toString(),'ID3');
      assert.ok(bytes.length>100000);
    };
    vm.runInNewContext(read('assets/audio/'+key+'.js'),{window:{UndertoneAudio:{receive}}});
    assert.equal(fired,1);
  }
});
test('the loader requests only the chosen file, shares in-flight decodes and retries failures',async()=>{
  const window={Undertone}, scripts=[];
  const document={currentScript:{src:'https://example.test/path/assets/audio/scenes.js'},
    head:{append:s=>scripts.push(s)},createElement:()=>({remove(){}})};
  const sandbox={window,URL,document,atob,setTimeout,clearTimeout};
  vm.runInNewContext(read('assets/audio/scenes.js'),sandbox);
  const ac={decodeAudioData:async buf=>buf.byteLength};
  assert.equal(scripts.length,0);
  const load=window.UndertoneAudio.load;
  const promise=load('storm',ac);
  assert.equal(promise,load('storm',ac));
  assert.equal(scripts.length,1);
  assert.equal(scripts[0].src,'https://example.test/path/assets/audio/storm.js');
  document.currentScript=scripts[0];
  vm.runInNewContext(read('assets/audio/storm.js'),sandbox);
  assert.ok(await promise>100000);
  const fail=load('earth',ac);
  scripts[1].onerror();
  await assert.rejects(fail,/unavailable/);
  const retry=load('earth',ac);
  assert.equal(scripts.length,3);
  document.currentScript=scripts[2];
  vm.runInNewContext(read('assets/audio/earth.js'),sandbox);
  assert.ok(await retry>100000);
  assert.throws(()=>load('missing',ac),/Unknown/);
});
test('the page and stylesheet use local, existing assets',()=>{
  for(const [,p] of read('index.html').matchAll(/(?:href|src)="(assets\/[^"]+)"/g)){
    assert.ok(fs.existsSync(path.join(__dirname,'..',p)),p);
  }
  for(const [,p] of read('assets/css/undertone.css').matchAll(/url\((.*?)\)/g)){
    assert.ok(fs.existsSync(path.join(__dirname,'../assets/css',p)),p);
  }
});
