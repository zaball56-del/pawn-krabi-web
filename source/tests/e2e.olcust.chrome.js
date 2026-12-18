// ตั๋วออนไลน์: ชื่อ นามสกุล เบอร์โทร (18 ธ.ค. 69) — คีย์ · ลูกค้าเดิมเติมให้ · เปลี่ยนคนล้างช่อง · แก้ในใบใช้ทุกใบของบัตร · ค้นชื่อ/เบอร์ · รายงาน
const {chromium}=require('playwright'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const path=require('path'); const FILE=process.env.FILE||path.join(__dirname,'../../index.html');
let fail=0; const ok=(c,m)=>{ if(!c){fail++;console.log('FAIL',m);} else console.log('ok  ',m); };
(async()=>{ const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const mob of [false,true]){ const tg=mob?' [มือถือ]':' [คอม]';
 const pg=await (await b.newContext(mob?{viewport:{width:320,height:740},isMobile:true,hasTouch:true}:{viewport:{width:1300,height:900}})).newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e).slice(0,200))); pg.on('dialog',d=>d.accept());
 await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await pg.goto('file://'+FILE,{waitUntil:'domcontentloaded'}); await sleep(3500);
 await pg.evaluate(()=>{ document.querySelectorAll('#login-modal').forEach(e=>e.style.display='none'); const ac=document.getElementById('app-container'); ac.classList.remove('hidden'); ac.style.display='flex'; goPage('ledger'); Object.keys(db).forEach(k=>delete db[k]);
  currentDate='2026-12-18'; document.getElementById('doc-date').value='2026-12-18'; changeDate(); olOpen(); document.getElementById('ol-tb-key').click(); });
 await sleep(300);
 const put=(o)=>pg.evaluate((o)=>{ for(const k in o){ const e=document.getElementById(k); e.value=o[k]; e.dispatchEvent(new Event('input',{bubbles:true})); } },o);
 const recs=()=>pg.evaluate(()=>(db['2026-12-18'].onl||[]).map(x=>({t:x.t,fn:x.fn,ln:x.ln,tel:x.tel,name:x.name,pid:x.pid})));
 const F=()=>pg.evaluate(()=>['ol-fn','ol-ln','ol-tel'].map(i=>document.getElementById(i).value).join('|'));
 ok(await pg.isVisible('#ol-fn')&&await pg.isVisible('#ol-tel'),'1 มีช่องชื่อ นามสกุล เบอร์โทร'+tg);
 await put({'ol-t':'2512','ol-b':'2842','ol-a':'12000','ol-d':'2026-11-10','ol-id':'3100100000006','ol-fn':'นายสมชาย','ol-ln':'ใจดี','ol-tel':'0812345678'});
 await pg.click('#ol-save'); await sleep(300);
 let R=await recs(); ok(R.length===1&&R[0].fn==='นายสมชาย'&&R[0].ln==='ใจดี'&&R[0].tel==='0812345678'&&R[0].name==='นายสมชาย ใจดี','2 บันทึกชื่อ นามสกุล เบอร์ (ตัวเลขล้วน) '+JSON.stringify(R[0]));
 ok(/นายสมชาย\|ใจดี\|081/.test(await F())&&(await pg.inputValue('#ol-id')).replace(/\D/g,'')==='3100100000006','3 หลังบันทึก: เลขบัตรและชื่อ/เบอร์คงไว้ (ใบถัดไปคนเดิม) '+await F());
 await put({'ol-t':'2513','ol-b':'2842','ol-a':'5000','ol-d':'2026-11-11'}); await pg.click('#ol-save'); await sleep(300);
 R=await recs(); ok(R.length===2&&R[1].name==='นายสมชาย ใจดี'&&R[1].tel==='0812345678','4 ใบที่ 2 ได้ชื่อ/เบอร์เดิม');
 // เปลี่ยนคน
 await put({'ol-id':'3100100000014'}); await sleep(200);
 ok((await F())==='||','5 เปลี่ยนเลขบัตรเป็นคนใหม่ → ช่องชื่อ/เบอร์ล้างให้ '+await F());
 await put({'ol-t':'2600','ol-b':'2843','ol-a':'3000','ol-d':'2026-11-12','ol-tel':'08123'}); await pg.click('#ol-save'); await sleep(300);
 R=await recs(); const m6=await pg.textContent('#ol-msg'); ok(R.length===2&&/เบอร์โทรศัพท์ไม่ครบ/.test(m6),'6 เบอร์ไม่ครบ → ไม่บันทึก + เตือน · '+m6.slice(0,40));
 await put({'ol-tel':'075611234'}); await pg.click('#ol-save'); await sleep(300);
 R=await recs(); ok(R.length===3&&R[2].tel==='075611234'&&R[2].name==='','7 เบอร์บ้าน 9 หลักได้ · ไม่ใส่ชื่อก็บันทึกได้');
 // ลูกค้าเดิม
 await put({'ol-id':''}); await sleep(100); await put({'ol-id':'3-1001-00000-00-6'}); await sleep(200);
 const who=await pg.evaluate(()=>document.getElementById('ol-who').innerText.replace(/\s+/g,' '));
 ok(/ลูกค้าเดิม · นายสมชาย ใจดี/.test(who)&&/081-234-5678/.test(who)&&/นายสมชาย\|ใจดี\|081-234-5678/.test(await F()),'8 ใส่เลขบัตรลูกค้าเดิม → แถบเขียว + เติมชื่อ/เบอร์ให้ · '+who.slice(0,70));
 await pg.click('#ol-whox'); await sleep(150); ok((await F())==='||'&&!(await pg.inputValue('#ol-id')),'9 กด "เปลี่ยนคน" → ล้างเลขบัตรและชื่อ/เบอร์');
 // รายการ + ค้นหา
 await pg.click('#ol-tb-list'); await sleep(300);
 const hd=await pg.evaluate(()=>[...document.querySelectorAll('#ol-list .ol-pc .ph .pn')].map(e=>e.innerText.replace(/\s+/g,' ')).join(' || '));
 ok(/นายสมชาย ใจดี/.test(hd)&&/081-234-5678/.test(hd)&&/075-611-234/.test(hd),'10 รายการ: หัวการ์ดเป็นชื่อ + เบอร์ · '+hd.slice(0,120));
 const srch=async(q)=>{ await pg.fill('#ol-q',q); await sleep(250); return pg.evaluate(()=>document.querySelectorAll('#ol-list .ol-pc').length+':'+[...document.querySelectorAll('#ol-list .ol-row')].length); };
 const s1=await srch('สมชาย'), s2=await srch('1234'), s3=await srch('2600');
 ok(s1==='1:2'&&s2.startsWith('2:')&&s3==='1:1','11 ค้น "สมชาย" → 1 ราย 2 ใบ · ค้นเบอร์ "1234" → 2 ราย · ค้นเลขตั๋ว 2600 ยังได้ · '+[s1,s2,s3]);
 await srch('');
 // แก้ในใบ → ทุกใบของบัตร
 await srch('สมชาย'); await pg.evaluate(()=>document.querySelector('#ol-list .ol-row').click()); await sleep(300);
 await pg.fill('#ol-e-tel','0899999999'); await pg.fill('#ol-e-ln','ใจงาม'); await pg.click('#ol-e-save'); await sleep(300);
 R=await recs(); ok(R.filter(x=>x.pid==='3100100000006').every(x=>x.tel==='0899999999'&&x.name==='นายสมชาย ใจงาม'),'12 แก้ชื่อ/เบอร์ในใบ → ใช้กับทุกใบของบัตรนี้ '+JSON.stringify(R.map(x=>x.name+'/'+x.tel)));
 // รายงาน
 await pg.click('#ol-tb-rep'); await sleep(300); await pg.click('#olr-go'); await sleep(400);
 const rp=await pg.evaluate(()=>[...document.querySelectorAll('#olr-paper .gh')].map(e=>e.innerText.replace(/\s+/g,' ')).join(' || '));
 ok(/นายสมชาย ใจงาม โทร 089-999-9999/.test(rp)&&/โทร 075-611-234/.test(rp),'13 รายงาน: หัวบัตรมีชื่อและเบอร์ · '+rp.slice(0,140));
 await pg.keyboard.press('Escape'); await sleep(200);
 await pg.click('#ol-p-rep .olr-seg button[data-a="0"]'); await sleep(150); await pg.fill('#olr-q','9999'); await sleep(200);
 const sg=await pg.evaluate(()=>[...document.querySelectorAll('#olr-sug button')].map(x=>x.textContent).join('|'));
 ok(/ใจงาม/.test(sg),'14 รายงาน: ค้นบัตรด้วยเบอร์โทรได้ '+sg);
 if(mob){ await pg.click('#ol-tb-key'); await sleep(200); const ovf=await pg.evaluate(()=>{ const m=document.querySelector('#ol-modal .ol-cu'); return m.scrollWidth<=m.clientWidth+1&&document.querySelector('#ol-modal .cv-pn, #ol-modal > div').scrollWidth<=322; }); ok(ovf,'15 จอ 320: กล่องข้อมูลลูกค้าไม่ล้นจอ'); }
 ok(!errs.length,'16 ไม่มี error '+JSON.stringify(errs)+tg); await pg.context().close(); }
 await b.close(); console.log(fail?'FAILED '+fail:'ALL PASS'); process.exit(fail?1:0); })();
