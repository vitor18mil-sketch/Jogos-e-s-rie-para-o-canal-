const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:400,height:400}});
await p.goto('file://'+__dirname+'/cena.html?s=1&sem');await p.waitForTimeout(800);
const d=await p.evaluate(()=>document.getElementById('c').toDataURL());require('fs').writeFileSync(__dirname+'/fundo.png',Buffer.from(d.split(',')[1],'base64'));await b.close()})();
