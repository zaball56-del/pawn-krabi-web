// สำรอง/นำเข้า/กู้คืน ต้องทำได้เมื่อมีทะเบียนลูกค้า และทะเบียนต้องไม่หาย (23 ธ.ค. 69)
const {chromium}=require('playwright'); const sleep=ms=>new Promise(r=>setTimeout(r,ms)); const fs=require('fs'), os=require('os');
const path=require('path'); const FILE=process.env.FILE||path.join(__dirname,'../../index.html');
let fail=0; const ok=(c,m)=>{ if(!c){fail++;console.log('FAIL',m);} else console.log('ok  ',m); };
const C=(id,name,at)=>({id,fn:name,ln:'',name,tel:'0812345678',at});
(async()=>{ const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cb-')); const errs=[];
 async function boot(cust){ const ctx=await b.newContext({viewport:{width:1300,height:900},acceptDownloads:true}); const pg=await ctx.newPage(); pg.al=[]; pg.on('pageerror',e=>errs.push(String(e).slice(0,200))); pg.on('dialog',d=>{pg.al.push(d.message());d.accept()});
  await pg.route('**/*',r=>/^(file|blob):/.test(r.request().url())?r.continue():r.abort());
  await pg.addInitScript(()=>{ window.showSaveFilePicker=undefined; });
  await pg.goto('file://'+FILE,{waitUntil:'domcontentloaded'}); await sleep(3500);
  await pg.evaluate(cust=>{ document.getElementById('login-modal').style.display='none'; const ac=document.getElementById('app-container'); ac.classList.remove('hidden'); ac.style.display='flex'; goPage('ledger'); Object.keys(db).forEach(k=>delete db[k]);
   currentDate='2026-12-22'; document.getElementById('doc-date').value='2026-12-22'; changeDate(); const d=getCurrentDayData(); d.months=['พฤศจิกายน']; d.data['พฤศจิกายน']=[{type:'ถ',ticket:'134',book:'205',amount:'5000'}]; if(cust) db._cust=cust; saveDB(); },cust||null);
  return pg; }
 async function exp(pg,f){ const [d]=await Promise.all([pg.waitForEvent('download',{timeout:15000}),pg.evaluate(()=>{exportJSON()})]); await d.saveAs(f); return JSON.parse(fs.readFileSync(f)); }
 async function press(pg,re){ for(let i=0;i<40;i++){ const hit=await pg.evaluate(re=>{ const d=document.getElementById('ui-dialog'); if(!d||d.style.display==='none') return false; const x=[...d.querySelectorAll('button')].find(b=>new RegExp(re).test(b.innerText.trim())); if(x){x.click();return true} return false; },re); if(hit){ await sleep(700); return true; } await sleep(100); } return false; }
 async function imp(pg,f,...btns){ pg.al.length=0; await pg.evaluate(()=>{ let i=document.getElementById('zz'); if(i) i.remove(); i=document.createElement('input'); i.type='file'; i.id='zz'; i.onchange=e=>importJSON(e); document.body.appendChild(i); });
  await pg.setInputFiles('#zz',f); for(const re of btns) await press(pg,re); await sleep(600); }
 const names=pg=>pg.evaluate(()=>(db._cust||[]).map(x=>x.name).sort().join(','));
 const days=pg=>pg.evaluate(()=>Object.keys(db).filter(k=>k!=='_cust').sort().join(','));
 const oldF=path.join(dir,'old.json'), newF=path.join(dir,'new.json');
 let a=await boot(); await exp(a,oldF);
 let p=await boot([C('3100100000006','ก',2000)]); const j=await exp(p,newF);
 ok(Array.isArray(j._cust)&&j._cust.length===1,'1 ไฟล์สำรองมีทะเบียนลูกค้า');
 let q=await boot(); await q.evaluate(()=>{ delete db['2026-12-22']; saveDB(); }); await imp(q,newF,'^เพิ่มเฉพาะ');
 ok(!q.al.length&&(await names(q))==='ก'&&(await days(q)).includes('2026-12-22'),'2 นำเข้าไฟล์ที่มีทะเบียนได้ (เครื่องว่าง) '+JSON.stringify(q.al));
 // add: ของเดิมไม่แตะ / over: ใหม่กว่าชนะ
 let r=await boot([C('3100100000006','แก้ใหม่กว่า',9000),C('3100100000014','ข',1000)]); await imp(r,newF,'^เพิ่มเฉพาะ');
 ok((await names(r))==='ข,แก้ใหม่กว่า','3 เพิ่มเฉพาะ: ของในเครื่องไม่ถูกทับ '+await names(r));
 let s=await boot([C('3100100000006','เก่า',1000)]); await imp(s,newF,'^ใช้ของในไฟล์');
 ok((await names(s))==='ก','4 ใช้ของในไฟล์: รายการที่แก้ล่าสุดชนะ '+await names(s));
 let t=await boot([C('3100100000014','ข',1000)]); await t.evaluate(()=>{ db['2026-12-21']=JSON.parse(JSON.stringify(db['2026-12-22'])); saveDB(); });
 await imp(t,oldF,'^แทนที่ทั้งหมด','และแทนที่$');
 ok((await days(t))==='2026-12-22'&&(await names(t))==='ข','5 แทนที่ทั้งหมดด้วยไฟล์เก่า: ทะเบียนไม่หาย '+await days(t)+' / '+await names(t));
 // กู้คืนก่อนนำเข้า
 await t.evaluate(()=>{ db._cust.push({id:'3100100000006',name:'ค',at:5}); saveDB(); restorePreImportBackup(); }); await press(t,'^กู้คืน$'); await sleep(800);
 ok((await days(t)).includes('2026-12-21')&&(await names(t))==='ข,ค','6 กู้คืนก่อนนำเข้า: วันกลับมา ทะเบียนไม่หาย '+await days(t)+' / '+await names(t));
 // จุดกู้คืนอัตโนมัติ
 let u=await boot([C('3100100000006','ก',1)]); await u.evaluate(()=>window.__snapshotNow('ทดสอบจุดกู้คืน',true));
 await u.evaluate(()=>{ db['2026-12-22'].data['พฤศจิกายน'][0].amount='1'; db._cust.push({id:'3100100000014',name:'ข',at:2}); saveDB(); });
 const opened=await u.evaluate(()=>{ window.uiPrompt=async()=>'x'; window.__pinOk=()=>true; const x=[...document.querySelectorAll('button')].find(b=>/จุดกู้คืน/.test(b.textContent)&&!b.closest('#rp-modal')); if(x){x.click();return true} return false; });
 await sleep(800);
 const clicked=await u.evaluate(()=>{ const tr=[...document.querySelectorAll('#rp-modal tbody tr')].find(t=>/ทดสอบจุดกู้คืน/.test(t.textContent)); if(!tr) return false; tr.querySelector('[data-r]').click(); return true; });
 await sleep(1500);
 ok(opened&&clicked&&await u.evaluate(()=>String(db['2026-12-22'].data['พฤศจิกายน'][0].amount)==='5000'),'7 จุดกู้คืนที่มีทะเบียนลูกค้า กู้ได้');
 ok((await names(u))==='ก,ข','8 กู้แล้วทะเบียนไม่หาย '+await names(u));
 ok(!errs.length,'9 ไม่มี error '+JSON.stringify(errs));
 await b.close(); fs.rmSync(dir,{recursive:true,force:true}); console.log(fail?'FAILED '+fail:'ALL PASS'); process.exit(fail?1:0); })();
