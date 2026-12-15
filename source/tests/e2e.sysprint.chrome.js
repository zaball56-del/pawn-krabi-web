// กล่องพิมพ์ของ Windows/ระบบ: วาดหน้ากระดาษหลัง afterprint → ของที่เตรียมพิมพ์ต้องยังอยู่ (15 ธ.ค. 69)
// เดิม: ตัวอย่างในโปรแกรมมีตัวเลข แต่กล่องพิมพ์ของระบบได้ตารางเขียนตั๋วว่าง 2 แผ่น
const {chromium}=require('playwright'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const path=require('path'); const FILE=process.env.FILE||path.join(__dirname,'../../index.html');
let fail=0; const ok=(c,m)=>{ if(!c){fail++;console.log('FAIL',m);} else console.log('ok  ',m); };
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 const pg=await (await b.newContext({viewport:{width:1300,height:900}})).newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e).slice(0,200))); pg.on('dialog',d=>d.accept());
 await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await pg.goto('file://'+FILE,{waitUntil:'domcontentloaded'}); await sleep(3500);
 await pg.evaluate(async()=>{ document.querySelectorAll('#login-modal').forEach(e=>e.style.display='none'); const ac=document.getElementById('app-container'); ac.classList.remove('hidden'); ac.style.display='flex'; goPage('ledger');
  currentDate='2026-12-14'; document.getElementById('doc-date').value='2026-12-14';
  tkwImportAll({'2026-12-14':{m:[7,8,9,10,11,12],r:[[['2512','3000'],['2513','15000']],[['','']],[['','']],[['431','70000'],['777','12000']],[['','']],[['','']]]}},'over');
  tkwOpen(); await new Promise(r=>setTimeout(r,500)); });
 // 0 ไม่มี beforeprint เลย (หน้าต่างพิมพ์ของ Windows บางเครื่อง) → หน้ากระดาษต้องพร้อมอยู่แล้ว
 await sleep(500); await pg.emulateMedia({media:'print'}); await sleep(200);
 let t0=await pg.evaluate(()=>{ const s=[...document.querySelectorAll('#tkw-table .pt-txt')].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.textContent).filter(Boolean); const rows=[...document.querySelectorAll('#tkw-table tbody tr:not(.tot)')].filter(r=>getComputedStyle(r).display!=='none').length; return {s:s.join(','),rows,pfit:!!document.getElementById('tkw-pfit')}; });
 ok(/2512/.test(t0.s)&&/70,?000/.test(t0.s)&&t0.pfit,'0 ไม่มี beforeprint: ตอนพิมพ์ยังเห็นตัวเลข (เตรียมไว้ตลอด) · '+JSON.stringify(t0));
 await pg.emulateMedia({media:'screen'});
 // จำลอง: เบราว์เซอร์ส่ง beforeprint → ส่งต่อให้กล่องพิมพ์ของระบบ → afterprint มาก่อนที่ระบบจะวาดหน้า
 await pg.evaluate(()=>{ window.dispatchEvent(new Event('beforeprint')); window.dispatchEvent(new Event('afterprint')); });
 await pg.emulateMedia({media:'print'}); await sleep(200);
 let t=await pg.evaluate(()=>{ const s=[...document.querySelectorAll('#tkw-table .pt-txt')].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.textContent).filter(Boolean); const rows=[...document.querySelectorAll('#tkw-table tbody tr:not(.tot)')].filter(r=>getComputedStyle(r).display!=='none').length; return {s:s.join(','),rows}; });
 ok(/2512/.test(t.s)&&/70000|70,000/.test(t.s)&&t.rows<=8,'1 เขียนตั๋ว: หลัง afterprint ตอนพิมพ์ยังเห็นตัวเลข และตัดแถวว่างอยู่ · '+JSON.stringify(t));
 await pg.emulateMedia({media:'screen'});
 // 2 กลับมาใช้งาน (คลิก) → ล้างของที่เตรียมพิมพ์
 await pg.mouse.click(5,5); await sleep(200);
 await sleep(400); t=await pg.evaluate(()=>({n:document.querySelectorAll('#tkw-table .pt-txt').length,st:!!document.getElementById('tkw-pfit')}));
 ok(t.n>0&&t.st,'2 หน้าเขียนตั๋วยังเปิด → หน้ากระดาษยังเตรียมไว้ '+JSON.stringify(t));
 // 3 บัญชี: กด Ctrl+P ตรง ๆ (เปิดตัวอย่างให้อัตโนมัติ) → หลัง afterprint ตัวอย่างยังเปิดอยู่จนกว่าจะกลับมาใช้งาน
 await pg.evaluate(async()=>{ document.body.classList.remove('tkw-open'); try{ tkwClose&&tkwClose(); }catch(e){} goPage('ledger'); await new Promise(r=>setTimeout(r,300)); window.dispatchEvent(new Event('beforeprint')); await new Promise(r=>setTimeout(r,300)); window.dispatchEvent(new Event('afterprint')); });
 await sleep(200); t=await pg.evaluate(()=>getComputedStyle(document.getElementById('print-preview-modal')).display);
 ok(t!=='none','3 บัญชี (Ctrl+P): หลัง afterprint ตัวอย่างพิมพ์ยังอยู่ให้กล่องพิมพ์ของระบบวาด · '+t);
 await pg.keyboard.press('Shift'); await sleep(300); t=await pg.evaluate(()=>getComputedStyle(document.getElementById('print-preview-modal')).display);
 ok(t==='none','4 กดแป้นกลับมาใช้งาน → ปิดตัวอย่างที่เปิดให้อัตโนมัติ · '+t);
 t=await pg.evaluate(()=>({n:document.querySelectorAll('#tkw-table .pt-txt').length,st:!!document.getElementById('tkw-pfit')}));
 ok(t.n===0&&!t.st,'4b ปิดหน้าเขียนตั๋ว → ล้างของที่เตรียมพิมพ์ (ไม่กระทบพิมพ์บัญชี) '+JSON.stringify(t));
 ok(!errs.length,'5 ไม่มี error '+JSON.stringify(errs));
 await b.close(); console.log(fail?'FAILED '+fail:'ALL PASS'); process.exit(fail?1:0); })();
