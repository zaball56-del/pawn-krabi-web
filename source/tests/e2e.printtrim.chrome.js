// ทดสอบ: ค่าตั้ง "ตัดแถวว่างท้ายตาราง" ใช้ร่วม 2 ตาราง → ช่องติ๊กตัวอย่างพิมพ์บัญชีต้องตรงค่าล่าสุด + กดแล้วเลื่อนกลับบนสุด (8 ธ.ค. 69)
const path=require('path'); const FILE=process.env.FILE||path.join(__dirname,'../../index.html'); let fail=0; const ok=(c,m)=>{ if(!c){fail++;console.log('FAIL',m);} else console.log('ok  ',m); };
const {chromium}=require('playwright'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{ const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 const pg=await (await b.newContext({viewport:{width:1366,height:900},serviceWorkers:'block'})).newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e))); pg.on('dialog',d=>d.accept());
 await pg.route('**/*',r=>{const u=r.request().url(); (u.startsWith('file:')||u.startsWith('data:')?r.continue():r.abort());});
 await pg.goto('file://'+FILE,{waitUntil:'domcontentloaded'}); await sleep(2500);
 await pg.evaluate(()=>{ document.querySelectorAll('#login-modal').forEach(e=>e.style.display='none'); const ac=document.getElementById('app-container'); ac.style.display='flex';
  Object.keys(db).forEach(k=>delete db[k]); currentDate='2026-11-20'; const d=getCurrentDayData(); const M=['มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน']; d.months=M.slice();
  M.forEach((m,j)=>{ d.data[m]=Array.from({length:d.totalRows},(_,i)=>({type:i<10?'ถ':'',ticket:i<10?String(1000+i*7+j):'',amount:i<10?String(1000+i*37):'',count:'',origIdx:i,timestamp:''})); }); saveDB(); goPage('ledger'); document.getElementById('doc-date').value=currentDate; changeDate(); });
 await sleep(800);
 const L=async t=>{ const r=await pg.evaluate(()=>({set:localStorage.getItem('pawn_print_trim'),ck:document.getElementById('pf-ck').checked,rows:document.querySelectorAll('#print-preview-table-container tbody > tr').length,note:document.getElementById('pf-note').textContent,st:document.getElementById('print-preview-scroll-area').scrollTop})); console.log('   ',t,JSON.stringify(r)); return r; };
 await pg.evaluate(()=>openPrintPreview()); await sleep(600); const r1=await L('ledger preview #1'); ok(r1.ck&&r1.rows===15,'บัญชี: ค่าเริ่มต้นติ๊ก + ตัดแถวว่าง');
 await pg.evaluate(()=>closePrintPreview&&closePrintPreview()).catch(()=>{}); await sleep(300);
 await pg.evaluate(()=>{ document.getElementById('print-preview-modal').classList.add('hidden'); tkwOpen(); }); await sleep(600);
 await pg.click('#tkw-print'); await sleep(600); await pg.click('#tkw-pv-tck'); await sleep(500); console.log('tkw unticked set=',await pg.evaluate(()=>localStorage.getItem('pawn_print_trim')));
 await pg.click('#tkw-pv-x'); await pg.evaluate(()=>{ try{tkwClose()}catch(e){ document.getElementById('tkw-page').style.display='none'; } goPage('ledger'); }); await sleep(500);
 await pg.evaluate(()=>openPrintPreview()); await sleep(600); const r2=await L('ledger preview #2 (after tkw untick)'); ok(!r2.ck&&r2.rows===63,'เอาติ๊กออกที่ตารางเขียนตั๋ว → บัญชีช่องไม่ติ๊กและไม่ตัดแถว (ตรงกัน)');
 await pg.evaluate(()=>{ document.getElementById('print-preview-scroll-area').scrollTop=1e6; }); await sleep(200);
 await pg.click('#pf-ck'); await sleep(600); const r3=await L('ledger click checkbox'); ok(r3.ck&&r3.rows===15&&r3.set==='1','กดติ๊กครั้งเดียว → ตัดแถวทันที'); ok(r3.st===0,'กดติ๊กแล้วเลื่อนกลับบนสุดของกระดาษ');
 /* พื้นที่เก็บในเครื่องเต็ม: บันทึกค่าตั้งไม่ได้ → ต้องยังเอาติ๊กออกได้ และอีกตารางเห็นค่าเดียวกัน */
 await pg.evaluate(()=>{ localStorage.removeItem('pawn_print_trim'); window.__ptMem=undefined; const o=Storage.prototype.setItem; Storage.prototype.setItem=function(k,v){ if(k==='pawn_print_trim') throw new Error('QuotaExceededError'); return o.call(this,k,v); }; openPrintPreview(); }); await sleep(600);
 await pg.click('#pf-ck'); await sleep(600); const r4=await L('storage full: ledger untick'); ok(!r4.ck&&r4.rows===63,'พื้นที่เต็ม: เอาติ๊กออกได้ ช่องไม่เด้งกลับ');
 await pg.evaluate(()=>{ try{closePrintPreview()}catch(e){} document.getElementById('print-preview-modal').classList.add('hidden'); tkwOpen(); }); await sleep(600); await pg.evaluate(()=>document.getElementById('tkw-print').click()); await sleep(600);
 ok(await pg.evaluate(()=>!document.getElementById('tkw-pv-tck').checked),'พื้นที่เต็ม: ตารางเขียนตั๋วเห็นค่าเดียวกัน (ไม่ติ๊ก)');
 ok(!errs.length,'ไม่มี error '+errs.join('|')); await b.close(); console.log(fail?'❌ FAIL '+fail:'✅ ผ่านทั้งหมด'); process.exit(fail?1:0); })();
