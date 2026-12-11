const test=require('node:test'),assert=require('node:assert'),fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8'),ws=fs.readFileSync(__dirname+'/../../shared/ws.js','utf8'),gate=fs.readFileSync(__dirname+'/../../shared/gate.js','utf8');
test('tool storage names carry the signed-in account',()=>{
 assert.match(html,/const KEY=LEGKEY\+SFX/);
 assert.match(html,/techmin-pf-ecr-creator-asked'\+SFX/);
 assert.match(html,/indexedDB\.open\('techmin-pf-ecr-fs'\+SFX/);
 assert.doesNotMatch(html,/localStorage\.getItem\('techmin-pf-ecr-creator-v1'\)/);
});
test('shared workspace storage is scoped',()=>{
 assert.doesNotMatch(ws,/"tws-" \+ cfg\.id/);
 assert.doesNotMatch(ws,/"techmin-ws-" \+ cfg\.id/);
 assert.match(ws,/function SID\(\)/);assert.match(html,/TWS.init\(\{id:'pf-ecr-creator',scoped:true/);
});
test('sign in and sign out reload the page',()=>{
 assert.match(gate,/window\.TGOWNER\(\) !== SCOPE0/);
 assert.match(gate,/location\.reload\(\)/);
});
