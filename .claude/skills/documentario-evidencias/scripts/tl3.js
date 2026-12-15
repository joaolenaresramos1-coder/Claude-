const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const dir=process.argv[2];const b=await chromium.launch({args:['--allow-file-access-from-files']});const pg=await b.newPage({viewport:{width:1920,height:1080}});
await pg.goto('file://'+dir+'/index.html');await pg.evaluate(t=>init(t),+fs.readFileSync(dir+'/../total.txt','utf8'));
console.log(JSON.stringify(await pg.evaluate(()=>BEATS.filter(b=>!b.side).map(b=>[b.t0,b.t1,b.kind||(b.chapter?'chapter':'?'),b.img||'']))));await b.close();})();
