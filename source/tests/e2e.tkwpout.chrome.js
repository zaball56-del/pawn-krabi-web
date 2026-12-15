// พิมพ์จริงจากหน้าตัวอย่างเขียนตั๋ว = พิมพ์สำเนานิ่งของหน้าตัวอย่าง (15 ธ.ค. 69)
// เดิม: บางเครื่องได้ตารางว่าง 2 แผ่น (ตัวอย่างมีตัวเลข) · ต้องไม่พึ่งช่องกรอก / beforeprint / การวาดตารางใหม่
const {chromium}=require('playwright'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const {execSync}=require('child_process'); const fs=require('fs'); const os=require('os');
const path=require('path'); const FILE=process.env.FILE||path.join(__dirname,'../../index.html');
let fail=0; const ok=(c,m)=>{ if(!c){fail++;console.log('FAIL',m);} else console.log('ok  ',m); };
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const mob of [false,true]){ const tg=mob?' [มือถือ]':' [คอม]';
 const pg=await (await b.newContext(mob?{viewport:{width:390,height:800},isMobile:true,hasTouch:true}:{viewport:{width:1400,height:900}})).newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e).slice(0,200))); pg.on('dialog',d=>d.accept());
 await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await pg.goto('file://'+FILE,{waitUntil:'domcontentloaded'}); await sleep(3500);
 await pg.evaluate(async()=>{ document.querySelectorAll('#login-modal').forEach(e=>e.style.display='none'); const ac=document.getElementById('app-container'); ac.classList.remove('hidden'); ac.style.display='flex'; goPage('ledger');
  currentDate='2026-12-15'; document.getElementById('doc-date').value='2026-12-15'; changeDate();
  const r10=[]; for(let i=0;i<40;i++) r10.push([String(4000+i),String(1000*(i+1))]);
  tkwImportAll({'2026-12-14':{m:[7,8,9,10,11,12],r:[[['2512','3000'],['2513','15000']],[['88','500']],[['','']],r10,[['','']],[['','']]]}},'over');
  tkwOpen(); await new Promise(r=>setTimeout(r,500)); const d=document.getElementById('tkw-date'); d.value='2026-12-14'; d.dispatchEvent(new Event('change',{bubbles:true})); await new Promise(r=>setTimeout(r,600));
  window.print=function(){ window.__printed=(window.__printed||0)+1; }; });
 await pg.click('#tkw-print'); await sleep(700); await pg.click('#tkw-pv-go'); await sleep(1200);
 // ทำลายของที่เตรียมพิมพ์แบบเดิมทั้งหมด (จำลองสิ่งที่เกิดบนเครื่องผู้ใช้) แล้วพิมพ์
 await pg.evaluate(()=>{ document.querySelectorAll('#tkw-table .pt-txt').forEach(e=>e.remove()); const s=document.getElementById('tkw-pfit'); if(s) s.remove(); document.querySelectorAll('#tkw-table input').forEach(i=>i.value=''); window.__tkwPfLive=null; });
 const f=path.join(os.tmpdir(),'pout-'+process.pid+'.pdf');
 await pg.evaluate(()=>{ window.removeEventListener; }); await pg.pdf({path:f,format:'A4',landscape:true,preferCSSPageSize:true}); const t=execSync('pdftotext -layout '+f+' -').toString(); const pages=(execSync('pdfinfo '+f).toString().match(/Pages:\s+(\d+)/)||[])[1]; fs.unlinkSync(f);
 ok(await pg.evaluate(()=>window.__printed===1),'1 กด "พิมพ์จริง" แล้วสั่งพิมพ์ 1 ครั้ง');
 ok(/2512/.test(t)&&/\b88\b/.test(t)&&/4039/.test(t)&&/40,000/.test(t)&&/ประจำวันที่ 14\/12\/2569/.test(t),'2 กระดาษมีตัวเลขครบทุกเดือนตามหน้าตัวอย่าง (แม้ช่องกรอกถูกล้าง) · หัว 14/12/2569'+tg);
 ok(+pages<=2,'3 จำนวนหน้า '+pages);
 // 4 กลับมาใช้งาน → ล้างสำเนา
 await pg.mouse.click(5,5); await sleep(200);
 const c=await pg.evaluate(()=>({cls:document.body.classList.contains('tkw-pstatic'),n:(document.getElementById('tkw-print-out')||{innerHTML:''}).innerHTML.length,pg:!!document.getElementById('tkw-pout-page')}));
 ok(!c.cls&&!c.n&&!c.pg,'4 คลิกกลับมาใช้งาน → ล้างสำเนาที่พิมพ์ '+JSON.stringify(c));
 // 6 Ctrl+P ตรง ๆ (ไม่ผ่านหน้าตัวอย่าง) ก็ต้องครบทุกแถว
 await pg.evaluate(()=>{ window.dispatchEvent(new Event('beforeprint')); }); await sleep(300); await pg.emulateMedia({media:'print'}); await sleep(150);
 const t6=await pg.evaluate(()=>{ return [...document.querySelectorAll('#tkw-table tbody tr:not(.tot)')].length; }); await pg.emulateMedia({media:'screen'});
 ok(t6>=40,'6 Ctrl+P: ตารางที่พิมพ์มีครบ 40 แถว'+tg+' · '+t6);
 ok(!errs.length,'5 ไม่มี error '+JSON.stringify(errs)+tg); await pg.context().close(); }
 await b.close(); console.log(fail?'FAILED '+fail:'ALL PASS'); process.exit(fail?1:0); })();
