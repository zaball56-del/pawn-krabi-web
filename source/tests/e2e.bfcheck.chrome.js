// ตั๋วเดิมที่เคยหักแล้ว (ตาราง + นำเข้า สธ.3) และหน้า "ไล่หายอดไม่ตรง" (11 ธ.ค. 69)
// เหตุ: ช่อง ต.ค. ยกไปน้อยกว่ารายงานจริง 2 ราย / 75,000 · นำเข้า สธ.3 กับพิมพ์ในตารางไม่ตรวจตั๋วที่เคยหักวันก่อน
const {chromium}=require('playwright'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const path=require('path'); const FILE=process.env.FILE||path.join(__dirname,'../../index.html');
let fail=0; const ok=(c,m)=>{ if(!c){fail++;console.log('FAIL',m);} else console.log('ok  ',m); };
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 const pg=await (await b.newContext({viewport:{width:1400,height:900}})).newPage();
 const errs=[]; pg.on('pageerror',e=>errs.push(String(e).slice(0,200))); pg.on('dialog',d=>d.accept());
 await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await pg.goto('file://'+FILE,{waitUntil:'domcontentloaded'}); await sleep(3500);
 await pg.evaluate(()=>{ document.querySelectorAll('#login-modal').forEach(e=>e.style.display='none'); const ac=document.getElementById('app-container'); if(ac) ac.style.display='flex';
  Object.keys(db).forEach(k=>delete db[k]);
  const M=['ตุลาคม','พฤศจิกายน','ธันวาคม'], blank=()=>({type:'',ticket:'',amount:'',count:''});
  const mk=(k,oct,nov)=>{ currentDate=k; const d=getCurrentDayData(); d.months=M.slice(); M.forEach(m=>{ d.data[m]=[]; for(let i=0;i<5;i++) d.data[m].push(blank()); });
    oct.forEach((r,i)=>d.data['ตุลาคม'][i]=Object.assign(blank(),r)); (nov||[]).forEach((r,i)=>d.data['พฤศจิกายน'][i]=Object.assign(blank(),r)); return d; };
  const d9=mk('2026-12-09',[{type:'ถ',ticket:'100',amount:'50000',importBook:'241'},{type:'ส',ticket:'101',amount:'25000',importBook:'241'}]);
  d9.bf=[500000,300000,0]; d9.bfCount=[10,6,0];
  mk('2026-12-10',[{type:'ถ',ticket:'100',amount:'50000',importBook:'241'},{type:'ถ',ticket:'102',amount:'25000',importBook:'250',importLoanDate:'05/11/2569'}]);
  mk('2026-12-11',[{type:'ถ',ticket:'103',amount:'1000'}]);
  saveDB(); recalculateFutureBroughtForwardBalances('2026-12-08'); currentDate='2026-12-10'; document.getElementById('doc-date').value=currentDate; renderTable(); goPage('ledger'); });
 await pg.waitForFunction(()=>document.querySelector('.pu-tag,.bk-tag.pu-bk'),null,{timeout:15000}).catch(()=>{});
 // 1 ป้ายในตาราง
 let t=await pg.evaluate(()=>{ const s=document.querySelector('.ticket-input-0-0'); const g=s&&s.parentNode.querySelector('.pu-tag,.bk-tag.pu-bk'); return {tag:g&&g.textContent, cls:s&&s.classList.contains('pu-in'), n:document.querySelectorAll('.pu-tag,.bk-tag.pu-bk').length}; });
 ok(/เล่ม 241 · ซ้ำ 9\/12$/.test(t.tag)&&t.cls&&t.n===1,'1 ตาราง 10/12: ตั๋ว 100 มีป้าย "ซ้ำ 9/12" '+JSON.stringify(t));
 await pg.evaluate(()=>{ document.getElementById('doc-date').value='2026-12-09'; changeDate(); }); await pg.waitForFunction(()=>[...document.querySelectorAll('.pu-tag,.bk-tag.pu-bk')].some(e=>/10\/12/.test(e.textContent)),null,{timeout:15000}).catch(()=>{});
 t=await pg.evaluate(()=>[...document.querySelectorAll('.pu-tag,.bk-tag.pu-bk')].map(e=>e.textContent));
 ok(t.length===1&&/ซ้ำ 10\/12$/.test(t[0]),'2 ตาราง 9/12: ป้าย "ซ้ำ 10/12" '+JSON.stringify(t));
 // 3 พิมพ์ในตาราง → เตือน
 await pg.evaluate(()=>{ document.getElementById('doc-date').value='2026-12-11'; changeDate(); }); await sleep(300);
 await pg.fill('.ticket-input-0-1','101'); await pg.selectOption('tr:has(.ticket-input-0-1) .month-type-select >> nth=0','ถ'); await pg.press('.ticket-input-0-1','Tab'); await pg.waitForFunction(()=>/101 เคยลง/.test((document.getElementById('toast-msg')||{}).textContent||''),null,{timeout:15000}).catch(()=>{}); await sleep(200);
 await pg.fill('.amount-input-0-1','25000'); await pg.press('.amount-input-0-1','Tab'); await sleep(200);
 t=await pg.evaluate(()=>({toast:(document.getElementById('toast-msg')||{}).textContent||'',tag:(document.querySelector('.ticket-input-0-1').parentNode.querySelector('.pu-tag,.bk-tag.pu-bk')||{}).textContent}));
 ok(/101 เคยลงช่องตุลาคมแล้ว วันที่ 09\/12\/2569/.test(t.toast)&&t.tag==='ซ้ำ 9/12','3 พิมพ์ตั๋ว 101 วันที่ 11 → toast + ป้าย '+JSON.stringify(t));
 // 4 หน้าไล่หา
 const before=await pg.evaluate(()=>({c:getMonthCarriedCount('2026-12-11','ตุลาคม'),a:getMonthCarriedBalance('2026-12-11','ตุลาคม')}));
 await pg.evaluate(()=>bfcOpen('ตุลาคม')); await sleep(200);
 t=await pg.evaluate(()=>document.getElementById('bfc-body').innerText);
 ok(/หักซ้ำ\s*ตั๋ว 100 เล่ม 241 ลง 2 ครั้ง/.test(t)&&/อาจลงผิดเดือน\s*ตั๋ว 102/.test(t)&&/ย้ายไปช่องพฤศจิกายน/.test(t),'4 พบหักซ้ำ (100 + 101) และลงผิดเดือน (102)');
 // 5 เทียบรายงาน: รายงานมากกว่า 2 ราย / 75,000 → ตรงกับแถวเกิน 100 (50,000) + 101 (25,000)
 await pg.evaluate(b=>{ bfcSet('k','2026-12-11'); bfcSet('c',String(b.c+2)); bfcSet('a',String(b.a+75000)); },before); await sleep(100);
 t=await pg.evaluate(()=>({res:document.querySelector('#bfc-body .b-res').innerText,hit:document.querySelectorAll('#bfc-body .hit').length}));
 ok(/รายงานจริงมากกว่าเว็บ \+2 ราย \/ \+75,000 บาท/.test(t.res)&&t.hit===2,'5 ส่วนต่าง +2/+75,000 และติดป้าย "ตรงกับส่วนต่างพอดี" '+JSON.stringify(t));
 // 6 ลบแถวซ้ำ วันที่ 10
 await pg.evaluate(()=>bfcDel('2026-12-10','ตุลาคม',0)); await sleep(300);
 await pg.click('#ui-dialog button:has-text("ลบแถวนี้")').catch(()=>{}); await sleep(500);
 t=await pg.evaluate(()=>({cur:currentDate,t10:db['2026-12-10'].data['ตุลาคม'].filter(r=>r.ticket).map(r=>r.ticket).join(','),c:getMonthCarriedCount('2026-12-11','ตุลาคม'),a:getMonthCarriedBalance('2026-12-11','ตุลาคม'),sum:db['2026-12-10'].data['สรุปประจำวัน'][2].amount}));
 ok(t.cur==='2026-12-10'&&t.t10==='102'&&t.c===before.c+1&&t.a===before.a+50000&&Number(t.sum)===25000,'6 ลบแถวซ้ำ: ไปวันที่ 10, ยกไปวันที่ 11 +1/+50,000, สรุปไถ่ถอนวันนั้นคำนวณใหม่ '+JSON.stringify(t));
 // 7 เลิกทำได้
 await pg.evaluate(()=>{ bfcClose(); }); await sleep(1000); await pg.evaluate(()=>undoEdit()); await sleep(500);
 t=await pg.evaluate(()=>db['2026-12-10'].data['ตุลาคม'].filter(r=>r.ticket).map(r=>r.ticket).join(','));
 ok(t==='100,102','7 กด "เลิกทำ" แล้วแถวที่ลบกลับมา '+t);
 // 8 ย้ายเดือน
 await pg.evaluate(()=>{ bfcOpen('ตุลาคม'); const i=db['2026-12-10'].data['ตุลาคม'].findIndex(r=>r.ticket==='102'); bfcMove('2026-12-10','ตุลาคม',i,'พฤศจิกายน'); }); await sleep(300);
 await pg.click('#ui-dialog button:has-text("ย้าย")').catch(()=>{}); await sleep(500);
 t=await pg.evaluate(()=>({o:db['2026-12-10'].data['ตุลาคม'].filter(r=>r.ticket).map(r=>r.ticket).join(','),n:db['2026-12-10'].data['พฤศจิกายน'].filter(r=>r.ticket).map(r=>r.ticket).join(',')}));
 ok(t.o==='100'&&t.n==='102','8 ย้ายตั๋ว 102 ไปช่องพฤศจิกายน '+JSON.stringify(t));
 // 9 นำเข้า สธ.3: ตั๋วที่เคยหักแล้วไม่ติ๊ก
 await pg.evaluate(()=>{ bfcClose(); openPDFImportModal(); document.getElementById('pdf-import-date').value='2026-12-12';
  pdfImportParsedRecords=[{ticket:'101',book:'241',month:10,amount:25000,loanDate:'12/10/2569'},{ticket:'555',book:'250',month:10,amount:1000,loanDate:'20/10/2569'},{ticket:'100',book:'999',month:10,amount:7000,loanDate:'20/10/2569'}];
  preparePDFImport(); }); await sleep(300);
 t=await pg.evaluate(()=>({sel:pdfImportReadyRecords.map(r=>r.ticket+':'+(r.selected?1:0)+(r.prevUse?'P':'')).join(','),red:[...document.querySelectorAll('#pdf-import-tbody .pu-imp')].map(e=>e.textContent),st:document.getElementById('pdf-import-status').innerText}));
 ok(t.sel==='101:0P,555:1,100:1'&&t.red.length===1&&/11\/12\/2569/.test(t.red[0])&&/ตั๋ว 1 ใบเคยลงในวันอื่นแล้ว/.test(t.st),'9 นำเข้า สธ.3: 101 แดง+ไม่ติ๊ก · 555 และ 100 คนละเล่ม ติ๊กปกติ '+JSON.stringify(t));
 await pg.evaluate(()=>setPDFImportSelected(0,true)); await sleep(100);
 t=await pg.evaluate(()=>({s:pdfImportReadyRecords[0].selected,red:document.querySelectorAll('#pdf-import-tbody .pu-imp').length}));
 ok(t.s===true&&t.red===1,'10 ติ๊กเองได้ ป้ายแดงยังอยู่ '+JSON.stringify(t));
 // 10b แถวไม่มีประเภทวันละ ≥3 แถว → รวมเป็นบรรทัดเดียว ไม่นับในตัวเลขเดือน
 t=await pg.evaluate(()=>{ const opt=()=>[...document.querySelector('#bfc-body select').options].find(o=>o.value==='ตุลาคม').textContent;
  bfcOpen('ตุลาคม'); const o1=opt(); bfcClose();
  const rows=db['2026-12-11'].data['ตุลาคม']; for(let i=0;i<4;i++) rows.push({type:'',ticket:String(700+i),amount:'1000',count:''}); saveDB();
  bfcOpen('ตุลาคม'); const tx=document.getElementById('bfc-body').innerText, o2=opt(); bfcClose();
  return {line:(tx.match(/11\/12\/2569 มี 4 แถวยังไม่มีประเภท \(4,000 บาท\)/)||[]).length,cards:(tx.match(/ไม่ถูกหัก\s*ตั๋ว/g)||[]).length,o1,o2}; });
 ok(t.line===1&&t.cards===0&&t.o1===t.o2,'10b แถวไม่มีประเภท 4 แถว = บรรทัดเดียว ตัวเลขเดือนไม่เพิ่ม '+JSON.stringify(t));
 // 11 มือถือ: ป้ายในตารางยังขึ้น
 await pg.setViewportSize({width:396,height:800}); await pg.evaluate(()=>{ document.getElementById('pdf-import-modal')&&closePDFImportModal&&closePDFImportModal(); document.getElementById('doc-date').value='2026-12-09'; changeDate(); }); await pg.waitForFunction(()=>document.querySelector('.pu-tag,.bk-tag.pu-bk'),null,{timeout:15000}).catch(()=>{});
 t=await pg.evaluate(()=>document.querySelectorAll('.pu-tag,.bk-tag.pu-bk').length);
 ok(t>=1,'11 จอมือถือ: มีป้ายซ้ำ '+t);
 ok(!errs.length,'12 ไม่มี error '+JSON.stringify(errs));
 await b.close(); console.log(fail?'FAILED '+fail:'ALL PASS'); process.exit(fail?1:0); })();
