// เครื่องสแกนที่ส่ง Enter 2 ครั้ง (CR+LF) หรือ Tab ท้ายบาร์โค้ด (14 ธ.ค. 69)
const {chromium}=require('playwright'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const path=require('path'); const FILE=process.env.FILE||path.join(__dirname,'../../index.html');
let fail=0; const ok=(c,m)=>{ if(!c){fail++;console.log('FAIL',m);} else console.log('ok  ',m); };
function bc(book,t,yy='70'){ let s=yy+'0'+String(book).padStart(4,'0')+String(t).padStart(5,'0'); let c=0; for(let i=0;i<12;i++) c+=(+s[i])*(i%2?3:1); return s+((10-c%10)%10); }
const TH={'1':'ๅ','2':'/','3':'-','4':'ภ','5':'ถ','6':'ุ','7':'ึ','8':'ค','9':'ต','0':'จ'};
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const setup=async(auto,mob)=>{ const pg=await (await b.newContext(mob?{viewport:{width:390,height:780},isMobile:true,hasTouch:true}:{viewport:{width:1300,height:900}})).newPage(); pg.errs=[]; pg.on('pageerror',e=>pg.errs.push(String(e).slice(0,160))); pg.on('dialog',d=>{pg.errs.push('NATIVE '+d.message().slice(0,60)); d.accept();});
  await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort()); await pg.goto('file://'+FILE,{waitUntil:'domcontentloaded'}); await sleep(3000);
  await pg.evaluate((auto)=>{ document.querySelectorAll('#login-modal').forEach(e=>e.style.display='none'); const ac=document.getElementById('app-container'); ac.classList.remove('hidden'); ac.style.display='flex'; goPage('ledger'); Object.keys(db).forEach(k=>delete db[k]);
   const M=['สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
   currentDate='2026-12-01'; let d=getCurrentDayData(); d.months=M.slice(); M.forEach(m=>d.data[m]=d.data[m]||[]);
   d.data['ตุลาคม']=[{type:'ส',ticket:'300',book:'240',amount:'7000',newTicket:'445',newBook:'264',newAmount:'7000'},{type:'ส',ticket:'301',book:'240',amount:'4000',newTicket:'446',newBook:'264',newAmount:'4000'},{type:'ส',ticket:'302',book:'240',amount:'3000',newTicket:'447',newBook:'264',newAmount:'3000'}];
   currentDate='2026-12-14'; d=getCurrentDayData(); d.months=M.slice(); M.forEach(m=>d.data[m]=d.data[m]||[]); saveDB(); renderTable();
   localStorage.setItem('pawn_qs_auto',auto?'1':'0'); localStorage.setItem('pawn_tkw_auto',auto?'1':'0'); },auto); return pg; };
 const L=pg=>pg.evaluate(()=>{ const d=db['2026-12-14'], o=[]; d.months.forEach(m=>(d.data[m]||[]).forEach(x=>{ if(x&&x.ticket) o.push(x.type+' '+x.ticket+'/'+(x.book||'')+'='+x.amount); })); return o.join(' ; ')||'-'; });
 const dlg=pg=>pg.evaluate(()=>{ const u=document.getElementById('ui-dialog'); return u&&getComputedStyle(u).display!=='none'?u.innerText.slice(0,50).replace(/\s+/g,' '):''; });
 const openQ=async(pg,t)=>{ await pg.evaluate(()=>openQuickScanModal()); await sleep(900); await pg.evaluate((t)=>{ document.querySelector('#qs-mode button[data-m="single"]').click(); document.querySelector('.qs-type-btn[data-type="'+t+'"]').click(); document.getElementById('qs-month').value=''; document.getElementById('qs-ticket').focus(); },t); await sleep(200); };
 const C445=bc(264,445,'70'), C446=bc(264,446,'70'), C447=bc(264,447,'70');
 // ตั๋วใหม่ที่ออกเดือน ต.ค. 69 = ปีงบ 70
 const openT=async(pg)=>{ await pg.evaluate(async()=>{ tkwOpen(); await new Promise(s=>setTimeout(s,300)); document.getElementById('tkw-scan-btn').click(); await new Promise(s=>setTimeout(s,200)); const a=document.getElementById('tkw-sq-auto'); const want=localStorage.getItem('pawn_tkw_auto')==='1'; if(a.checked!==want){a.checked=want;a.dispatchEvent(new Event('change',{bubbles:true}));} document.getElementById('tkw-sq-m').value=''; document.getElementById('tkw-sq-t').focus(); }); await sleep(200); };
 const T=pg=>pg.evaluate(()=>{ const d=tkwReadDay('2026-12-14'); if(!d) return '-'; const o=[]; d.m.forEach((m,g)=>(d.r[g]||[]).forEach(x=>{ if(x&&x[0]) o.push(m+':'+x[0]+'='+x[1]); })); return o.join(', ')||'-'; });
 const F=(pg,ids)=>pg.evaluate(ids=>ids.map(i=>document.getElementById(i).value).join('|'),ids);
 let errs=[];
 for(const mob of [false,true]){ const tg=mob?' [มือถือ]':' [คอม]';
  // 1 บันทึกอัตโนมัติ + Enter 2 ครั้ง (CR+LF)
  let pg=await setup(true,mob); await openQ(pg,'ถ'); await pg.keyboard.type(C445,{delay:4}); await pg.keyboard.press('Enter'); await pg.keyboard.press('Enter'); await sleep(1800);
  let l=await L(pg), d=await dlg(pg); ok(l==='ถ 445/264=7000'&&!d,'1 บันทึกอัตโนมัติ + Enter 2 ครั้ง: บันทึกครั้งเดียว ไม่เด้งเตือนซ้ำ'+tg+' · '+l+' · '+d);
  await pg.keyboard.type(C446,{delay:4}); await pg.keyboard.press('Enter'); await pg.keyboard.press('Enter'); await sleep(1800);
  l=await L(pg); ok(l==='ถ 445/264=7000 ; ถ 446/264=4000'&&!(await dlg(pg)),'2 ยิงใบถัดไปต่อได้ทันที'+tg+' · '+l);
  // 3 ตั๋วซ้ำจริง + Enter 2 ครั้ง → ยังเตือน
  await pg.keyboard.type(C445,{delay:4}); await pg.keyboard.press('Enter'); await pg.keyboard.press('Enter'); await sleep(1800);
  d=await dlg(pg); ok(/บันทึกไว้แล้ว/.test(d),'3 ยิงตั๋ว 445 ซ้ำจริง → ยังขึ้นเตือนตั๋วซ้ำ'+tg+' · '+d);
  errs=errs.concat(pg.errs); await pg.context().close();
  // 4 ปิดบันทึกอัตโนมัติ + ท้ายบาร์โค้ดเป็น Tab
  pg=await setup(false,mob); await openQ(pg,'ถ'); await pg.keyboard.type(C445,{delay:4}); await pg.keyboard.press('Tab'); await sleep(900); await pg.keyboard.type(C446,{delay:4}); await pg.keyboard.press('Tab'); await sleep(1500);
  l=await L(pg); let v=await F(pg,['qs-ticket','qs-book','qs-amount']); ok(l==='ถ 445/264=7000'&&v==='446|264|4,000','4 คีย์ด่วน ท้ายเป็น Tab: ใบที่ 2 ไม่ลงช่องเล่ม → บันทึก 445 แล้วรอ 446'+tg+' · '+l+' · '+v);
  errs=errs.concat(pg.errs); await pg.context().close();
  // 5 ตารางเขียนตั๋ว ปิดอัตโนมัติ + Tab
  pg=await setup(false,mob); await openT(pg); await pg.keyboard.type(C445,{delay:4}); await pg.keyboard.press('Tab'); await sleep(1200); await pg.keyboard.type(C446,{delay:4}); await pg.keyboard.press('Tab'); await sleep(1500);
  let t=await T(pg); v=await F(pg,['tkw-sq-t','tkw-sq-a']); ok(t==='12:445=7000'&&/^446\|4,?000$/.test(v),'5 เขียนตั๋ว ท้ายเป็น Tab: ใบที่ 2 ไม่ต่อท้ายยอดเงิน → บันทึก 445 แล้วรอ 446'+tg+' · '+t+' · '+v);
  errs=errs.concat(pg.errs); await pg.context().close(); }
 ok(!errs.length,'6 ไม่มี error '+JSON.stringify(errs));
 await b.close(); console.log(fail?'FAILED '+fail:'ALL PASS'); process.exit(fail?1:0); })();
