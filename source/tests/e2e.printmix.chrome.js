// พิมพ์ตารางเขียนตั๋ว vs ตัวอย่างบัญชี (รักษาของ) ไม่ปนกัน (15 ธ.ค. 69)
// เดิม: พิมพ์เขียนตั๋ว → ตัวอย่างบัญชีถูกเปิดแทรกตอน beforeprint → กระดาษเปล่า แล้วเด้งไปหน้าพิมพ์รักษาของ
//       เปิดตัวอย่างบัญชีขณะหน้าเขียนตั๋วเปิด → พิมพ์ออกเป็นตารางเขียนตั๋ว
const {chromium}=require('playwright'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const {execSync}=require('child_process'); const fs=require('fs'); const os=require('os');
const path=require('path'); const FILE=process.env.FILE||path.join(__dirname,'../../index.html');
let fail=0; const ok=(c,m)=>{ if(!c){fail++;console.log('FAIL',m);} else console.log('ok  ',m); };
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 const pg=await (await b.newContext({viewport:{width:1400,height:900}})).newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e).slice(0,200))); pg.on('dialog',d=>d.accept());
 await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await pg.goto('file://'+FILE,{waitUntil:'domcontentloaded'}); await sleep(3500);
 await pg.evaluate(async()=>{ document.querySelectorAll('#login-modal').forEach(e=>e.style.display='none'); const ac=document.getElementById('app-container'); ac.classList.remove('hidden'); ac.style.display='flex'; goPage('ledger'); Object.keys(db).forEach(k=>delete db[k]);
  const M=['ตุลาคม','พฤศจิกายน','ธันวาคม'], blank=()=>({type:'',ticket:'',amount:'',count:''}); currentDate='2026-12-14'; const d=getCurrentDayData(); d.months=M.slice(); M.forEach(m=>{ d.data[m]=[]; for(let i=0;i<5;i++) d.data[m].push(blank()); });
  d.data['ตุลาคม'][0]=Object.assign(blank(),{type:'ถ',ticket:'5151',amount:'70000'}); d.bf=[1000000,0,0]; d.bfCount=[10,0,0]; saveDB(); document.getElementById('doc-date').value='2026-12-14'; changeDate();
  tkwImportAll({'2026-12-14':{m:[10,11,12],r:[[['7373','3000'],['7374','15000']],[['','']],[['','']]]}},'over'); tkwOpen(); await new Promise(r=>setTimeout(r,600)); });
 const txt=async()=>{ const f=path.join(os.tmpdir(),'pmix-'+process.pid+'.pdf'); await pg.pdf({path:f,format:'A4',landscape:true}); const t=execSync('pdftotext -layout '+f+' -').toString(); fs.unlinkSync(f); return t; };
 // 1 พิมพ์จากหน้าเขียนตั๋ว: ไม่เปิดตัวอย่างบัญชีแทรก และกระดาษมีเลขตั๋วเขียนตั๋ว
 await pg.evaluate(()=>{ window.dispatchEvent(new Event('beforeprint')); }); await sleep(300);
 let pv=await pg.evaluate(()=>getComputedStyle(document.getElementById('print-preview-modal')).display);
 let t=await txt(); await pg.evaluate(()=>window.dispatchEvent(new Event('afterprint'))); await sleep(200);
 ok(pv==='none'&&/7373/.test(t)&&/15,?000/.test(t)&&!/5151/.test(t),'1 พิมพ์เขียนตั๋ว: ไม่เปิดตัวอย่างบัญชีแทรก · กระดาษมีตั๋ว 7373 · pv='+pv);
 pv=await pg.evaluate(()=>getComputedStyle(document.getElementById('print-preview-modal')).display);
 ok(pv==='none','2 หลังพิมพ์ ไม่เด้งไปหน้าพิมพ์รักษาของ · '+pv);
 // 3 เปิดตัวอย่างบัญชีขณะหน้าเขียนตั๋วเปิด → พิมพ์ได้บัญชี
 await pg.mouse.click(5,5); await pg.evaluate(()=>openPrintPreview()); await sleep(800);
 t=await txt();
 ok(/5151/.test(t)&&!/7373/.test(t),'3 ตัวอย่างบัญชีขณะเปิดหน้าเขียนตั๋ว → กระดาษเป็นบัญชี (ตั๋ว 5151) ไม่ใช่เขียนตั๋ว');
 ok(!errs.length,'4 ไม่มี error '+JSON.stringify(errs));
 await b.close(); console.log(fail?'FAILED '+fail:'ALL PASS'); process.exit(fail?1:0); })();
