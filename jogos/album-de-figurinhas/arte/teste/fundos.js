const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:400,height:400}});
for(const [nome,q] of [['int_base','sem&tira=vassoura,caixa2,prateleira_baixa&limpo'],['int_ver','sem&tira=caixa2']]){
await p.goto('file://'+__dirname+'/cena.html?s=1&'+q);await p.waitForTimeout(500);
const d=await p.evaluate(()=>document.getElementById('c').toDataURL());fs.writeFileSync(__dirname+'/'+nome+'.png',Buffer.from(d.split(',')[1],'base64'))}
await b.close()})();
