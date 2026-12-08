const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:784,height:744}});
await p.goto('file://'+__dirname+'/cena.html');await p.waitForTimeout(800);
const el=await p.$('#c');await el.screenshot({path:__dirname+'/lojinha-teste.png'});await b.close()})();
