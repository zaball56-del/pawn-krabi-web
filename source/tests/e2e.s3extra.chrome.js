// หน้าเทียบ สธ.3: แถวที่ไม่มีใน สธ.3 → ติ๊กแล้วลบ (ยึด สธ.3 เป็นหลัก · 14 ธ.ค. 69) ทั้งรักษาของและเขียนตั๋ว
const {chromium}=require('playwright'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const path=require('path'); const FILE=process.env.FILE||path.join(__dirname,'../../index.html');
let fail=0; const ok=(c,m)=>{ if(!c){fail++;console.log('FAIL',m);} else console.log('ok  ',m); };
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 const pg=await (await b.newContext({viewport:{width:1300,height:900}})).newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e).slice(0,200))); pg.on('dialog',d=>d.accept());
 await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await pg.goto('file://'+FILE,{waitUntil:'domcontentloaded'}); await sleep(3500);
 await pg.evaluate(()=>{ document.querySelectorAll('#login-modal').forEach(e=>e.style.display='none'); const ac=document.getElementById('app-container'); ac.classList.remove('hidden'); ac.style.display='flex'; goPage('ledger'); Object.keys(db).forEach(k=>delete db[k]);
  const M=['ตุลาคม','พฤศจิกายน','ธันวาคม'], blank=()=>({type:'',ticket:'',amount:'',count:''});
  currentDate='2026-12-11'; let d=getCurrentDayData(); d.months=M.slice(); M.forEach(m=>{ d.data[m]=[]; for(let i=0;i<5;i++) d.data[m].push(blank()); }); d.bf=[500000,300000,0]; d.bfCount=[10,6,0];
  currentDate='2026-12-14'; d=getCurrentDayData(); d.months=M.slice(); M.forEach(m=>{ d.data[m]=[]; for(let i=0;i<5;i++) d.data[m].push(blank()); });
  d.data['ตุลาคม'][0]=Object.assign(blank(),{type:'ถ',ticket:'431',amount:'70000',importBook:'236',importLoanDate:'02/10/2569'});
  d.data['ตุลาคม'][1]=Object.assign(blank(),{type:'ถ',ticket:'999',amount:'25000',book:'240',timestamp:'10:42:11'});
  d.data['ตุลาคม'][2]=Object.assign(blank(),{type:'ส',ticket:'2368',amount:'5000',importBook:'256'});
  d.data['พฤศจิกายน'][0]=Object.assign(blank(),{type:'ถ',ticket:'15',amount:'3000'});
  saveDB(); recalculateFutureBroughtForwardBalances('2026-12-10'); document.getElementById('doc-date').value='2026-12-14'; changeDate(); });
 await sleep(300);
 const before=await pg.evaluate(()=>({c:getMonthCarriedCount('2026-12-14','ตุลาคม'),a:getMonthCarriedBalance('2026-12-14','ตุลาคม')}));
 // 1 เทียบรักษาของ: สธ.3 มี 431, 2368 (ต.ค.) และ 15 (พ.ย.) → 999 ไม่มีใน สธ.3
 let t=await pg.evaluate(async()=>{ openPDFCompareModal(); await new Promise(r=>setTimeout(r,300)); document.getElementById('pdf-compare-date').value='2026-12-14';
  pdfCompareRecords=[{month:10,ticket:'431',book:'236',amount:70000},{month:10,ticket:'2368',book:'256',amount:5000},{month:11,ticket:'15',book:'280',amount:3000}];
  runPDFComparison(); await new Promise(r=>setTimeout(r,300)); const bx=document.getElementById('s3x-box'); return bx?bx.innerText.replace(/\s+/g,' '):''; });
 ok(/ไม่มีใน สธ.3: 1 ใบ/.test(t)&&/ตั๋ว 999/.test(t)&&/สแกน\/คีย์ 10:42 น\./.test(t)&&/ลบที่ติ๊ก \(1 ใบ\)/.test(t),'1 รักษาของ: ขึ้นตั๋ว 999 (สแกน 10:42) ไม่มีใน สธ.3 ติ๊กไว้ให้ · '+t.slice(0,160));
 // 2 ลบ → แถวว่าง (ไม่เลื่อนแถว) ยกไปลดลง และผลเทียบไม่มีรายการเกิน
 await pg.evaluate(()=>s3xDelete()); await sleep(300); await pg.click('#ui-dialog button:has-text("ลบ 1 ใบ")').catch(()=>{}); await sleep(900);
 t=await pg.evaluate(()=>({r1:db['2026-12-14'].data['ตุลาคม'][1].ticket,r2:db['2026-12-14'].data['ตุลาคม'][2].ticket,c:getMonthCarriedCount('2026-12-14','ตุลาคม'),a:getMonthCarriedBalance('2026-12-14','ตุลาคม'),sum:Number(db['2026-12-14'].data['สรุปประจำวัน'][2].amount),box:!!document.getElementById('s3x-box')}));
 ok(t.r1===''&&t.r2==='2368'&&t.c===before.c+1&&t.a===before.a+25000&&t.sum===78000&&!t.box,'2 ลบแล้ว: แถว 2 ว่าง แถว 3 ไม่เลื่อน · ยกไป +1/+25,000 · สรุปไถ่ถอน 78,000 · กล่องหาย '+JSON.stringify(t));
 // 3 เลิกทำได้
 await pg.evaluate(()=>closePDFCompareModal()); await sleep(1000); await pg.evaluate(()=>undoEdit()); await sleep(500);
 t=await pg.evaluate(()=>db['2026-12-14'].data['ตุลาคม'][1].ticket); ok(t==='999','3 กด "เลิกทำ" แล้วตั๋ว 999 กลับมา '+t);
 // 4 ไม่ติ๊ก = ไม่ลบ
 t=await pg.evaluate(async()=>{ openPDFCompareModal(); await new Promise(r=>setTimeout(r,300)); document.getElementById('pdf-compare-date').value='2026-12-14';
  pdfCompareRecords=[{month:10,ticket:'431',book:'236',amount:70000},{month:10,ticket:'2368',book:'256',amount:5000},{month:11,ticket:'15',book:'280',amount:3000}];
  runPDFComparison(); await new Promise(r=>setTimeout(r,300));
  s3xAll(); const b=document.getElementById('s3x-go'); return {dis:b.disabled,txt:b.textContent}; });
 ok(t.dis&&/\(0 ใบ\)/.test(t.txt),'4 เอาติ๊กออกหมด → ปุ่มลบกดไม่ได้ '+JSON.stringify(t));
 // 5 ตารางเขียนตั๋ว
 t=await pg.evaluate(async()=>{ tkwImportAll({'2026-12-14':{m:[7,8,9,10,11,12],r:[[['','']],[['','']],[['','']],[['431','70000'],['777','12000'],['2368','5000']],[['15','3000']],[['','']]]}},'over');
  const r=document.getElementById('cmp-t-tkw'); r.checked=true; r.dispatchEvent(new Event('change',{bubbles:true})); runPDFComparison(); for(let i=0;i<60;i++){ await new Promise(r=>setTimeout(r,150)); if(window.__cmpTkwMode&&document.getElementById('s3x-box')&&/เขียนตั๋ว/.test(document.getElementById('s3x-box').innerText)) break; }
  const bx=document.getElementById('s3x-box'); return bx?bx.innerText.replace(/\s+/g,' '):''; });
 ok(/ตารางเขียนตั๋วแต่ไม่มีใน สธ.3: 1 ใบ/.test(t)&&/ตั๋ว 777/.test(t),'5 เขียนตั๋ว: ขึ้นตั๋ว 777 ไม่มีใน สธ.3 · '+t.slice(0,120));
 await pg.evaluate(()=>s3xDelete()); await sleep(300); await pg.click('#ui-dialog button:has-text("ลบ 1 ใบ")').catch(()=>{}); await sleep(5500);
 t=await pg.evaluate(()=>{ const d=tkwReadDay('2026-12-14'); return d.r[3].map(x=>x[0]).join(','); });
 ok(t==='431,,2368','6 ลบ 777 จากตารางเขียนตั๋ว (ช่องว่าง ไม่เลื่อนแถว) '+t);
 ok(!errs.length,'7 ไม่มี error '+JSON.stringify(errs));
 await b.close(); console.log(fail?'FAILED '+fail:'ALL PASS'); process.exit(fail?1:0); })();
