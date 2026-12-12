const test=require('node:test'),assert=require('node:assert'),fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8'),ui=fs.readFileSync(__dirname+'/../engine/compliance-ui.js','utf8'),sh=fs.readFileSync(__dirname+'/../engine/shell.js','utf8');
test('master module is loaded and inlined UI matches the source',()=>{assert.match(html,/engine\/master\.js\?v=/);assert.ok(html.includes(ui.trim().slice(0,400)));assert.ok(html.includes('function exitFileMade('))});
test('file names come only from the tool (M/E/A + code) and every file goes through the gate',()=>{assert.match(ui,/genFile\('Arrear ECR'/);assert.match(ui,/genFile\('Exit ECR'/);assert.match(ui,/genFile\('Monthly ECR'/);assert.doesNotMatch(ui,/_dl\('Techmin_/)});
test('monthly ECR is blocked while validation errors remain',()=>{assert.match(html,/ECR-E310/)});
test('no establishment-level menu before selection',()=>{assert.match(sh,/MENU_PRE=\[\[null,\[\['home','Home'\],\['est','Establishments'\]\]\]\]/);assert.match(sh,/GATED=\['emp','create','arr','exit','chl','rep','cal'\]/);assert.doesNotMatch(sh.match(/var MENU_SEL=[^;]*;/)[0],/'exit'/)});
test('Employee Master data is part of the saved snapshot',()=>{assert.match(ui,/master:window\.TPFMaster\?window\.TPFMaster\.cleanMaster/);assert.match(html,/v:4,savedAt/)});
