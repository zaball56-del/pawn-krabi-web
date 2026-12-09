// เปิดแอปค้างข้ามเที่ยงคืน → เปลี่ยนเป็นวันใหม่ (ว่าง) / ขึ้นแถบให้กด (กำลังคีย์) / ไม่ยุ่งถ้าเลือกดูวันอื่น (9 ธ.ค. 69)
const {chromium}=require('playwright'); const path=require('path'); const FILE=process.env.FILE||path.join(__dirname,'../../index.html'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fail=0; const ok=(c,m)=>{ if(!c) fail++; console.log((c?'ok  ':'FAIL')+' '+m); };
(async()=>{ const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 async function boot(){ const ctx=await b.newContext({viewport:{width:1300,height:900},timezoneId:'Asia/Bangkok'}); const pg=await ctx.newPage(); pg.errs=[]; pg.on('pageerror',e=>pg.errs.push(String(e))); pg.on('dialog',d=>d.dismiss());
   await pg.clock.install({time:new Date('2026-12-09T23:58:00+07:00')});
   await pg.route('**/*',r=>r.request().url().startsWith('file:')||r.request().url().startsWith('data:')?r.continue():r.abort());
   await pg.goto('file://'+FILE,{waitUntil:'commit'}); pg.tick=async n=>{ for(let i=0;i<n;i++){ await pg.clock.runFor(200); await sleep(60); } }; await pg.tick(30);
   await pg.waitForFunction(()=>typeof initApp==='function'&&typeof window.__newdayCheck==='function',null,{timeout:30000});
   await pg.evaluate(()=>{ try{localStorage.removeItem('pawn_krabi_selected_on')}catch(e){} document.getElementById('login-modal').style.display='none'; const a=document.getElementById('app-container'); a.classList.remove('hidden'); a.style.display='flex'; initApp(); renderTable(); goPage('ledger'); }); await pg.tick(5);
   pg.next=async()=>{ await pg.clock.fastForward(9*3600*1000); await pg.evaluate(()=>{ window.dispatchEvent(new Event('focus')); }); await pg.tick(5); };
   pg.st=()=>pg.evaluate(()=>({cur:currentDate,doc:document.getElementById('doc-date').value,bar:!!document.getElementById('nd-bar')})); return pg; }
 let pg=await boot(); ok((await pg.st()).cur==='2026-12-09','เริ่ม 9 ธ.ค. 23:58');
 await pg.next(); let s=await pg.st(); ok(s.cur==='2026-12-10'&&s.doc==='2026-12-10'&&!s.bar,'1 ว่างอยู่ → เปลี่ยนเป็น 10 ธ.ค. เอง '+JSON.stringify(s)); ok(!pg.errs.length,'ไม่มี error '+pg.errs.join('|')); await pg.context().close();
 pg=await boot(); await pg.evaluate(()=>openQuickScanModal()); await pg.tick(3); await pg.next(); s=await pg.st(); ok(s.cur==='2026-12-09'&&s.bar,'2 เปิดหน้าคีย์ด่วนอยู่ → ไม่เปลี่ยนกลางคัน + ขึ้นแถบ '+JSON.stringify(s));
 await pg.evaluate(()=>document.getElementById('nd-go').click()); await pg.tick(3); s=await pg.st(); ok(s.cur==='2026-12-10'&&!s.bar,'2 กด "ไปวันนี้" → 10 ธ.ค. '+JSON.stringify(s)); await pg.context().close();
 pg=await boot(); await pg.evaluate(()=>{ document.getElementById('doc-date').value='2026-12-01'; changeDate(); }); await pg.tick(3); await pg.next(); s=await pg.st(); ok(s.cur==='2026-12-01'&&!s.bar,'3 เลือกดู 1 ธ.ค. ไว้เอง → ไม่ยุ่ง '+JSON.stringify(s)); await pg.context().close();
 pg=await boot(); await pg.evaluate(()=>tkwOpen()); await pg.tick(5); await pg.next(); s=await pg.st(); const tk=await pg.evaluate(()=>document.getElementById('tkw-date').value); ok(s.cur==='2026-12-10'&&tk==='2026-12-10','4 ตารางเขียนตั๋วเปิดอยู่ (ว่าง) → เปลี่ยนเป็น 10 ธ.ค. ทั้งคู่ ('+tk+')'); ok(!pg.errs.length,'ไม่มี error '+pg.errs.join('|')); await pg.context().close();
 console.log(fail?'FAILED '+fail:'ALL PASS'); await b.close(); process.exit(fail?1:0); })();
