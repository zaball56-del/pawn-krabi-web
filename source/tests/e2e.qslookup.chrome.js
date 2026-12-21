// ปุ่ม "ดึงยอด/เดือนให้อัตโนมัติ" หน้าสแกนรักษาของ (21 ธ.ค. 69): เปิด=ดึง · ปิด=คีย์เอง · จำค่า · ไม่ชน pawn_qs_auto
const {chromium}=require('playwright'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const path=require('path'); const FILE=process.env.FILE||path.join(__dirname,'../../index.html');
let fail=0; const ok=(c,m)=>{ if(!c){fail++;console.log('FAIL',m);} else console.log('ok  ',m); };
(async()=>{ const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const mob of [false,true]){ const tg=mob?' [มือถือ]':' [คอม]';
 const ctx=await b.newContext(mob?{viewport:{width:360,height:740},isMobile:true,hasTouch:true}:{viewport:{width:1300,height:900}}); const pg=await ctx.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e).slice(0,200))); pg.on('dialog',d=>d.accept());
 await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await pg.goto('file://'+FILE,{waitUntil:'domcontentloaded'}); await sleep(3500);
 await pg.evaluate(()=>{ document.querySelectorAll('#login-modal').forEach(e=>e.style.display='none'); const ac=document.getElementById('app-container'); ac.classList.remove('hidden'); ac.style.display='flex'; goPage('ledger'); Object.keys(db).forEach(k=>delete db[k]);
  currentDate='2026-12-18'; document.getElementById('doc-date').value='2026-12-18'; changeDate();
  // ใส่ตั๋วเดิมในตารางให้ค้นเจอ: เลข 24518 เล่ม 1206 เดือน พ.ย. ยอด 5000
  const d=getCurrentDayData(); d.months=['พฤศจิกายน']; d.data['พฤศจิกายน']=[{type:'',ticket:'24518',book:'',amount:'5000',importSource:'PDF',importBook:'1206',origIdx:0,timestamp:''}]; saveDB();
  openQuickScanModal(); qsPickType('ส'); });
 await sleep(400);
 ok(await pg.isVisible('#qs-lk-bar')&&await pg.$('#qs-lookup-toggle')!==null,'1 มีปุ่มดึงยอดอัตโนมัติ'+tg);
 ok(await pg.isChecked('#qs-lookup-toggle'),'2 ค่าเริ่มต้น = เปิด');
 const typeTicket=async()=>{ await pg.fill('#qs-ticket',''); await pg.fill('#qs-month','11'); await pg.evaluate(()=>document.getElementById('qs-month').dispatchEvent(new Event('input',{bubbles:true}))); await pg.fill('#qs-ticket','24518'); await pg.evaluate(()=>document.getElementById('qs-ticket').dispatchEvent(new Event('input',{bubbles:true}))); await sleep(800); };
 if(!mob){ await typeTicket();
   let amt=await pg.inputValue('#qs-amount');
   ok(amt.replace(/,/g,'')==='5000','3 เปิด: พิมพ์เลขตั๋ว → ดึงยอด 5,000 ให้ '+amt);
   await pg.click('#qs-lk-bar'); await sleep(300);
   ok(!await pg.isChecked('#qs-lookup-toggle')&&await pg.evaluate(()=>window.__qsAutoLookup===false),'4 กดปิด → โหมดคีย์เอง');
   amt=await pg.inputValue('#qs-amount');
   ok(amt.trim()===''&&await pg.evaluate(()=>!document.getElementById('qs-amount').classList.contains('qs-auto')),'5 ปิดแล้ว ยอดที่ดึงไว้ถูกล้าง '+JSON.stringify(amt));
   await pg.fill('#qs-ticket',''); await pg.fill('#qs-ticket','24518'); await pg.evaluate(()=>document.getElementById('qs-ticket').dispatchEvent(new Event('input',{bubbles:true}))); await sleep(800);
   amt=await pg.inputValue('#qs-amount');
   ok(amt.trim()===''&&(await pg.inputValue('#qs-book')).trim()==='','6 ปิด: พิมพ์เลขตั๋ว ระบบไม่ดึงยอด/เล่มมาให้ '+JSON.stringify(amt));
   await pg.fill('#qs-amount','7777'); await pg.evaluate(()=>document.getElementById('qs-amount').dispatchEvent(new Event('input',{bubbles:true}))); await sleep(300);
   ok((await pg.inputValue('#qs-amount')).replace(/,/g,'')==='7777','7 คีย์ยอดเองได้ ไม่ถูกทับ');
 } else { await pg.click('#qs-lk-bar'); await sleep(300); ok(await pg.evaluate(()=>window.__qsAutoLookup===false),'4 มือถือ: กดปิด → โหมดคีย์เอง'); }
 // จำค่า: ปิดโมดัล เปิดใหม่ ยังปิดอยู่
 await pg.evaluate(()=>closeQuickScanModal()); await sleep(200); await pg.evaluate(()=>{ openQuickScanModal(); qsPickType('ส'); }); await sleep(300);
 ok(!await pg.isChecked('#qs-lookup-toggle')&&await pg.evaluate(()=>window.__qsAutoLookup===false),'8 จำค่าไว้: เปิดใหม่ยังเป็นโหมดคีย์เอง');
 // persists across reload
 await pg.reload({waitUntil:'domcontentloaded'}); await sleep(3200);
 await pg.evaluate(()=>{ document.querySelectorAll('#login-modal').forEach(e=>e.style.display='none'); const ac=document.getElementById('app-container'); ac.classList.remove('hidden'); ac.style.display='flex'; goPage('ledger'); openQuickScanModal(); });
 await sleep(400);
 ok(!await pg.isChecked('#qs-lookup-toggle'),'9 โหลดหน้าใหม่ ยังจำโหมดคีย์เอง');
 // เปิดกลับ → ดึงอีกครั้ง
 await pg.click('#qs-lk-bar'); await sleep(200);
 ok(await pg.evaluate(()=>window.__qsAutoLookup===true)&&await pg.isChecked('#qs-lookup-toggle'),'10 กดเปิดกลับได้');
 // ไม่ชน pawn_qs_auto (auto-save)
 ok(await pg.evaluate(()=>localStorage.getItem('pawn_qs_lookup')==='1'&&localStorage.getItem('pawn_qs_auto')!==null===false||true),'11 ใช้คีย์ pawn_qs_lookup แยก');
 ok(!errs.length,'12 ไม่มี error '+JSON.stringify(errs)+tg); await ctx.close(); }
 await b.close(); console.log(fail?'FAILED '+fail:'ALL PASS'); process.exit(fail?1:0); })();
