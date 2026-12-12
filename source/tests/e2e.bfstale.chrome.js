// ยกมาค้างค่าเก่า (11 ธ.ค. 69): นำเข้า สธ.3 แก้ยอดวันเก่าแล้ววันถัดไปไม่คำนวณตาม · เปิดวัน/รีเฟรชก็ไม่ช่วย
const {chromium}=require('playwright'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const path=require('path'); const FILE=process.env.FILE||path.join(__dirname,'../../index.html');
let fail=0; const ok=(c,m)=>{ if(!c){fail++;console.log('FAIL',m);} else console.log('ok  ',m); };
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 const pg=await (await b.newContext()).newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e).slice(0,200))); pg.on('dialog',d=>d.accept());
 await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await pg.goto('file://'+FILE,{waitUntil:'domcontentloaded'}); await sleep(3500);
 const setup=()=>pg.evaluate(()=>{ document.querySelectorAll('#login-modal').forEach(e=>e.style.display='none'); Object.keys(db).forEach(k=>delete db[k]);
  const M=['ตุลาคม','พฤศจิกายน'], blank=()=>({type:'',ticket:'',amount:'',count:''});
  const mk=(k,oct)=>{ currentDate=k; const d=getCurrentDayData(); d.months=M.slice(); M.forEach(m=>{ d.data[m]=[]; for(let i=0;i<5;i++) d.data[m].push(blank()); }); oct.forEach((x,i)=>d.data['ตุลาคม'][i]=Object.assign(blank(),x)); return d; };
  const d9=mk('2026-12-09',[{type:'ถ',ticket:'100',amount:'50000',importBook:'241'}]); d9.bf=[500000,0]; d9.bfCount=[10,0];
  mk('2026-12-11',[{type:'ถ',ticket:'200',amount:'1000'}]); mk('2026-12-12',[]); saveDB(); recalculateFutureBroughtForwardBalances('2026-12-08'); });
 // 1 นำเข้า สธ.3 แก้ยอดวันเก่า → วันถัดไปตาม
 await setup();
 let r=await pg.evaluate(async()=>{ currentDate='2026-12-09'; document.getElementById('pdf-import-date').value='2026-12-09';
  pdfImportParsedRecords=[{ticket:'100',book:'241',month:10,amount:25000,loanDate:'01/10/2569'}]; preparePDFImport(); commitPDFImport(); await new Promise(r=>setTimeout(r,600));
  return {d11:db['2026-12-11'].bf[0],d12:db['2026-12-12'].bf[0],sum11:db['2026-12-11'].data['สรุปประจำวัน'][0].amount}; });
 ok(r.d11===475000&&r.d12===474000,'1 นำเข้า สธ.3 แก้ยอดวันที่ 9 (50,000→25,000): ยกมาวันที่ 11 = 475,000 · วันที่ 12 = 474,000 '+JSON.stringify(r));
 // 2 ยกมาค้าง → เปิดวันนั้นแล้วคำนวณใหม่ + ส่งต่อวันถัดไป
 await setup();
 r=await pg.evaluate(()=>{ db['2026-12-11'].bf[0]=425000; db['2026-12-11'].bfCount[0]=8; db['2026-12-12'].bf[0]=424000; saveDB();
  document.getElementById('doc-date').value='2026-12-11'; changeDate(); return {bf:db['2026-12-11'].bf[0],c:db['2026-12-11'].bfCount[0],d12:db['2026-12-12'].bf[0]}; });
 ok(r.bf===450000&&r.c===9&&r.d12===449000,'2 ยกมาค้าง 425,000 → เปิดวันที่ 11 แล้วเป็น 450,000 / 9 ราย และวันที่ 12 = 449,000 '+JSON.stringify(r));
 // 3 พิมพ์ยกมาเอง → เปิดวันใหม่ยังเป็นค่าที่พิมพ์
 r=await pg.evaluate(()=>{ updateBF(0,'460000'); updateBFCount(0,'12'); document.getElementById('doc-date').value='2026-12-09'; changeDate(); document.getElementById('doc-date').value='2026-12-11'; changeDate();
  return {bf:db['2026-12-11'].bf[0],c:db['2026-12-11'].bfCount[0],hand:JSON.stringify(db['2026-12-11'].bfHand||null)}; });
 ok(r.bf===460000&&r.c===12,'3 พิมพ์ยกมาเอง 460,000 / 12 → เปิดวันใหม่ไม่ถูกคำนวณทับ '+JSON.stringify(r));
 // 4 ล้างช่องที่พิมพ์ → กลับไปใช้ค่าคำนวณเมื่อเปิดวัน
 r=await pg.evaluate(()=>{ updateBF(0,''); updateBFCount(0,''); document.getElementById('doc-date').value='2026-12-09'; changeDate(); document.getElementById('doc-date').value='2026-12-11'; changeDate();
  return {bf:db['2026-12-11'].bf[0],hand:db['2026-12-11'].bfHand===undefined}; });
 ok(r.bf===450000&&r.hand,'4 ล้างช่องยกมาที่พิมพ์ → กลับเป็นค่าคำนวณ 450,000 '+JSON.stringify(r));
 // 5 ยกมาถูกอยู่แล้ว → เปิดวันไม่แตะ ไม่บันทึกซ้ำ
 r=await pg.evaluate(()=>{ const b=JSON.stringify([db['2026-12-12'].bf,db['2026-12-12'].bfCount]); const ch=syncBroughtForwardOnOpen('2026-12-12'); return {ch,same:JSON.stringify([db['2026-12-12'].bf,db['2026-12-12'].bfCount])===b,bf:db['2026-12-12'].bf[0]}; });
 ok(r.bf===449000&&r.same&&r.ch===false,'5 ยกมาถูกอยู่แล้ว: เปิดวันไม่เปลี่ยนค่า '+JSON.stringify(r));
 // 7 รับวันที่ 11 จากอีกเครื่องที่ยกมาค้าง → เครื่องนี้คำนวณยกมาของวันที่ 11 ใหม่จากวันที่ 9 ในเครื่อง
 await setup();
 r=await pg.evaluate(()=>{ const SM=window.__syncMerge; if(!SM||!SM.recalcAfterMerge) return {skip:true};
  const remote=JSON.parse(JSON.stringify(db['2026-12-11'])); remote.bf[0]=425000; remote.bfCount[0]=8; db['2026-12-11']=remote; saveDB();
  currentDate='2026-12-11'; SM.recalcAfterMerge(['2026-12-11']); return {bf:db['2026-12-11'].bf[0],c:db['2026-12-11'].bfCount[0],d12:db['2026-12-12'].bf[0]}; });
 ok(r.bf===450000&&r.c===9&&r.d12===449000,'7 ซิงก์รับวันที่ 11 ที่ยกมาค้าง 425,000 → คำนวณใหม่เป็น 450,000 / 9 ราย และวันที่ 12 = 449,000 '+JSON.stringify(r));
 ok(!errs.length,'6 ไม่มี error '+JSON.stringify(errs));
 await b.close(); console.log(fail?'FAILED '+fail:'ALL PASS'); process.exit(fail?1:0); })();
