const {chromium}=require('playwright'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
// ทดสอบ: ช่องยอดเงินตารางเขียนตั๋ว/ตั๋วออนไลน์/คำนวณดอกเบี้ย "1 000" = 1,000 · ไม่รับยอดติดลบ (9 ธ.ค. 69)
const path=require('path'); const FILE=process.env.FILE||path.join(__dirname,'../../index.html'); let fail=0; const ok=(c,m)=>{ if(!c){fail++;console.log('FAIL',m);} else console.log('ok  ',m); };
(async()=>{ const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 const pg=await (await b.newContext({viewport:{width:1366,height:900},serviceWorkers:'block'})).newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.route('**/*',r=>{const u=r.request().url(); (u.startsWith('file:')||u.startsWith('data:')?r.continue():r.abort());});
 await pg.goto('file://'+FILE,{waitUntil:'domcontentloaded'}); await sleep(2500);
 await pg.evaluate(()=>{ document.getElementById('app-container').style.display='flex'; document.getElementById('login-modal').style.display='none'; currentDate='2026-12-09'; renderTable(); tkwOpen(); }); await sleep(800);
 const put=async(i,t,a)=>{ for(const [f,v] of [[0,t],[1,a]]){ await pg.evaluate(([i,f])=>{ const el=document.querySelector(`#tkw-table input[data-g="0"][data-i="${i}"][data-f="${f}"]`); el.focus(); el.value=''; },[i,f]); await pg.keyboard.type(v); } await pg.keyboard.press('Tab'); await sleep(150); };
 await put(0,'901','1 000'); await put(1,'902','-500'); await put(2,'903','2,500');
 const r=await pg.evaluate(()=>{ const v=i=>document.querySelector(`#tkw-table input[data-g="0"][data-i="${i}"][data-f="1"]`).value; const ft=[...document.querySelectorAll('#tkw-table tr.tot td')].map(x=>x.innerText.trim()).filter(Boolean); return {a:[v(0),v(1),v(2)],ft:ft.slice(0,3)}; });
 console.log('   ',JSON.stringify(r));
 ok(r.a[0]==='1,000','"1 000" แสดงเป็น 1,000'); ok(r.a[1]==='500','"-500" ตัดเครื่องหมายลบออก'); ok(r.ft[1]==='4,000','ยอดรวม 1,000+500+2,500 = 4,000');
 /* ฟอร์มตั๋วออนไลน์ + คำนวณดอกเบี้ยใช้ตัวอ่านแบบเดียวกัน */
 const ir=await pg.evaluate(()=>{ const r=window.irInterest('1 000','2026-11-02','2026-12-02'); return r&&r.interest; });
 ok(ir===5,'คำนวณดอกเบี้ย: ยอด "1 000" 1 เดือน = 5 บาท (ได้ '+ir+')');
 const ol=await pg.evaluate(async()=>{ document.getElementById('tkw-page')&&(document.getElementById('tkw-page').style.display='none'); window.olOpen(); await new Promise(r=>setTimeout(r,900));
   const set=(id,v)=>{ const e=document.getElementById(id); e.value=v; e.dispatchEvent(new Event('input',{bubbles:true})); };
   set('ol-t','9101'); set('ol-b','5'); set('ol-a','1 000'); set('ol-id','3100100000006'); await new Promise(r=>setTimeout(r,300));
   document.getElementById('ol-save').click(); await new Promise(r=>setTimeout(r,900));
   const d=db[currentDate]; const x=(d&&d.onl||[]).find(o=>o.t==='9101'); return x?x.a:null; });
 ok(ol===1000,'ฟอร์มตั๋วออนไลน์: ยอด "1 000" บันทึกเป็น 1,000 (ได้ '+ol+')');
 ok(!errs.length,'ไม่มี error '+errs.join('|')); await b.close(); console.log(fail?'❌ FAIL '+fail:'✅ ผ่านทั้งหมด'); process.exit(fail?1:0); })();
