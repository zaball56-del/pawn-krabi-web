// สแกนด้วยกล้องมือถือ (จำลอง BarcodeDetector) ตอนปิดบันทึกอัตโนมัติ: ใบเดิมต้องถูกบันทึกก่อน ไม่หายเงียบ (14 ธ.ค. 69)
const {chromium}=require('playwright'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const path=require('path'); const FILE=process.env.FILE||path.join(__dirname,'../../index.html');
let fail=0; const ok=(c,m)=>{ if(!c){fail++;console.log('FAIL',m);} else console.log('ok  ',m); };
function bc(book,t,yy='70'){ let s=yy+'0'+String(book).padStart(4,'0')+String(t).padStart(5,'0'); let c=0; for(let i=0;i<12;i++) c+=(+s[i])*(i%2?3:1); return s+((10-c%10)%10); }
const C445=bc(264,445), C446=bc(264,446);
(async()=>{ const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const setup=async(auto)=>{ const ctx=await b.newContext({viewport:{width:390,height:780},isMobile:true,hasTouch:true}); 
  await ctx.addInitScript(()=>{ window.__camQ=[]; window.BarcodeDetector=class{ constructor(){} async detect(){ const v=window.__camQ[0]; return v?[{rawValue:v}]:[]; } static async getSupportedFormats(){ return ['ean_13']; } };
    const md=navigator.mediaDevices||{}; md.getUserMedia=async()=>{ const c=document.createElement('canvas'); c.width=64;c.height=64; const x=c.getContext('2d'); let n=0; setInterval(()=>{ n++; x.fillStyle=n%2?'#123456':'#654321'; x.fillRect(0,0,64,64); },50); return c.captureStream(10); }; try{ Object.defineProperty(navigator,'mediaDevices',{value:md,configurable:true}); }catch(e){} });
  const pg=await ctx.newPage(); pg.errs=[]; pg.on('pageerror',e=>pg.errs.push(String(e).slice(0,160))); pg.on('dialog',d=>d.accept());
  await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort()); await pg.goto('file://'+FILE,{waitUntil:'domcontentloaded'}); await sleep(3000);
  await pg.evaluate((auto)=>{ document.querySelectorAll('#login-modal').forEach(e=>e.style.display='none'); const ac=document.getElementById('app-container'); ac.classList.remove('hidden'); ac.style.display='flex'; goPage('ledger'); Object.keys(db).forEach(k=>delete db[k]);
   const M=['สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
   currentDate='2026-12-01'; let d=getCurrentDayData(); d.months=M.slice(); M.forEach(m=>d.data[m]=d.data[m]||[]);
   d.data['ธันวาคม']=d.data['ธันวาคม']||[]; d.data['ตุลาคม']=[{type:'ส',ticket:'300',book:'240',amount:'7000',newTicket:'445',newBook:'264',newAmount:'7000'},{type:'ส',ticket:'301',book:'240',amount:'4000',newTicket:'446',newBook:'264',newAmount:'4000'}];
   currentDate='2026-12-14'; d=getCurrentDayData(); d.months=M.slice(); M.forEach(m=>d.data[m]=d.data[m]||[]); saveDB(); renderTable();
   localStorage.setItem('pawn_qs_auto',auto?'1':'0'); localStorage.setItem('pawn_tkw_auto',auto?'1':'0'); },auto); return pg; };
 const L=pg=>pg.evaluate(()=>{ const d=db['2026-12-14'], o=[]; d.months.forEach(m=>(d.data[m]||[]).forEach(x=>{ if(x&&x.ticket) o.push(x.type+' '+x.ticket+'/'+(x.book||'')+'='+x.amount); })); return o.join(' ; ')||'-'; });
 const T=pg=>pg.evaluate(()=>{ const d=tkwReadDay('2026-12-14'); if(!d) return '-'; const o=[]; d.m.forEach((m,g)=>(d.r[g]||[]).forEach(x=>{ if(x&&x[0]) o.push(m+':'+x[0]+'='+x[1]); })); return o.join(', ')||'-'; });
 const dlg=pg=>pg.evaluate(()=>{ const u=document.getElementById('ui-dialog'); return u&&getComputedStyle(u).display!=='none'?u.innerText.slice(0,50).replace(/\s+/g,' '):''; });
 const cam=async(pg,id,code)=>{ await pg.evaluate(([id,code])=>{ window.__camQ=[code]; window.__camOpen(id); },[id,code]); await sleep(2500); await pg.evaluate(()=>{ window.__camQ=[]; }); };
 const openQ=async(pg,t)=>{ await pg.evaluate(()=>openQuickScanModal()); await sleep(900); await pg.evaluate((t)=>{ document.querySelector('#qs-mode button[data-m="single"]').click(); document.querySelector('.qs-type-btn[data-type="'+t+'"]').click(); document.getElementById('qs-month').value=''; },t); await sleep(200); };
 const openT=async(pg)=>{ await pg.evaluate(async()=>{ tkwOpen(); await new Promise(s=>setTimeout(s,300)); document.getElementById('tkw-scan-btn').click(); await new Promise(s=>setTimeout(s,200)); const a=document.getElementById('tkw-sq-auto'); const want=localStorage.getItem('pawn_tkw_auto')==='1'; if(a.checked!==want){a.checked=want;a.dispatchEvent(new Event('change',{bubbles:true}));} document.getElementById('tkw-sq-m').value=''; }); await sleep(200); };
 const F=(pg,ids)=>pg.evaluate(ids=>ids.map(i=>document.getElementById(i).value).join('|'),ids); let errs=[];
 // 1-2 คีย์ด่วน ปิดบันทึกอัตโนมัติ: กล้องสแกน 445 แล้ว 446 → บันทึก 445 แล้วรอ 446
 let pg=await setup(false); await openQ(pg,'ถ'); await cam(pg,'qs-ticket',C445); await cam(pg,'qs-ticket',C446); await sleep(800);
 ok((await L(pg))==='ถ 445/264=7000'&&(await F(pg,['qs-ticket','qs-book','qs-amount']))==='446|264|4,000','1 คีย์ด่วน (ปิดอัตโนมัติ) กล้อง 445 → 446: บันทึก 445 แล้วรอ 446 · '+await L(pg));
 // 3 ใบเดิมข้อมูลไม่ครบ (ไม่มียอด) → ไม่ทับ แจ้งเตือน
 await pg.evaluate(()=>{ document.getElementById('qs-ticket').value='999'; document.getElementById('qs-book').value='300'; document.getElementById('qs-amount').value=''; });
 await cam(pg,'qs-ticket',C445); await sleep(1200);
 let v=await F(pg,['qs-ticket']), m=await pg.evaluate(()=>document.getElementById('qs-msg').textContent);
 ok(v==='999'&&/ยังบันทึกตั๋ว 999 ไม่ได้/.test(m),'2 ใบเดิมไม่มียอด → ไม่ทับ ขึ้น "ยังบันทึกตั๋ว 999 ไม่ได้" · '+v+' · '+m);
 errs=errs.concat(pg.errs); await pg.context().close();
 // 4 เขียนตั๋ว ปิดอัตโนมัติ
 pg=await setup(false); await openT(pg); await cam(pg,'tkw-sq-t',C445); await cam(pg,'tkw-sq-t',C446); await sleep(800);
 ok((await T(pg))==='12:445=7000'&&/^446\|4,?000$/.test(await F(pg,['tkw-sq-t','tkw-sq-a'])),'3 เขียนตั๋ว (ปิดอัตโนมัติ) กล้อง 445 → 446: บันทึก 445 แล้วรอ 446 · '+await T(pg));
 errs=errs.concat(pg.errs); await pg.context().close();
 // 5 เปิดอัตโนมัติ: ทำงานเหมือนเดิม
 pg=await setup(true); await openQ(pg,'ถ'); await cam(pg,'qs-ticket',C445); await cam(pg,'qs-ticket',C446); await sleep(800);
 ok((await L(pg))==='ถ 445/264=7000 ; ถ 446/264=4000'&&!(await dlg(pg)),'4 คีย์ด่วน (เปิดอัตโนมัติ) กล้อง 445 → 446 บันทึกครบ ไม่มีเตือน');
 errs=errs.concat(pg.errs); await pg.context().close();
 ok(!errs.length,'5 ไม่มี error '+JSON.stringify(errs));
 await b.close(); console.log(fail?'FAILED '+fail:'ALL PASS'); process.exit(fail?1:0); })();
