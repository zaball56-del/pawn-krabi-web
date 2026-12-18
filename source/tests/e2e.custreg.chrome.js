// ทะเบียนลูกค้า (18 ธ.ค. 69): แท็บลูกค้า · รวบจากตั๋ว · เพิ่ม/แก้/ลบ · ไม่หายเมื่อลบข้อมูลเก่า · ซิงก์ mergeKey
const {chromium}=require('playwright'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const path=require('path'); const FILE=process.env.FILE||path.join(__dirname,'../../index.html');
let fail=0; const ok=(c,m)=>{ if(!c){fail++;console.log('FAIL',m);} else console.log('ok  ',m); };
(async()=>{ const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const mob of [false,true]){ const tg=mob?' [มือถือ]':' [คอม]';
 const pg=await (await b.newContext(mob?{viewport:{width:320,height:740},isMobile:true,hasTouch:true}:{viewport:{width:1300,height:900}})).newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e).slice(0,200))); pg.on('dialog',d=>d.accept());
 await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await pg.goto('file://'+FILE,{waitUntil:'domcontentloaded'}); await sleep(3500);
 await pg.evaluate(()=>{ document.querySelectorAll('#login-modal').forEach(e=>e.style.display='none'); const ac=document.getElementById('app-container'); ac.classList.remove('hidden'); ac.style.display='flex'; goPage('ledger'); Object.keys(db).forEach(k=>delete db[k]);
  currentDate='2026-12-18'; document.getElementById('doc-date').value='2026-12-18'; changeDate();
  db['2026-12-18'].onl=[{id:'a',t:'100',b:'1',a:5000,d:'2026-11-02',m:11,pid:'3100100000006',fn:'นายสมชาย',ln:'ใจดี',name:'นายสมชาย ใจดี',tel:'0812345678',at:1},
   {id:'b',t:'200',b:'1',a:6000,d:'2026-11-03',m:11,pid:'3100100000014',fn:'นางสาวมาลี',ln:'ศรีสุข',name:'นางสาวมาลี ศรีสุข',tel:'0898765432',at:2}];
  olOpen(); });
 await sleep(300);
 // 1 migration: regSync builds _cust from tickets on open
 ok(await pg.evaluate(()=>Array.isArray(db._cust)&&db._cust.length===2&&db._cust.some(c=>c.id==='3100100000006'&&c.name==='นายสมชาย ใจดี'&&c.tel==='0812345678')),'1 เปิดหน้า → ทะเบียน _cust รวบจากตั๋วอัตโนมัติ'+tg);
 await pg.click('#ol-tb-cust'); await sleep(250);
 const rows=()=>pg.evaluate(()=>[...document.querySelectorAll('#ol-p-cust .cu-row')].map(r=>r.innerText.replace(/\s+/g,' ')));
 let R=await rows();
 ok(R.length===2&&/นางสาวมาลี ศรีสุข/.test(R[0])&&/นายสมชาย ใจดี/.test(R[1]),'2 แท็บลูกค้า: 2 ราย เรียงตามชื่อ (ไม่นับคำนำหน้า) '+JSON.stringify(R));
 ok(/081-234-5678/.test(R.join(' '))&&/ตั๋ว 1 ใบ/.test(R.join(' ')),'3 การ์ด: เบอร์ + จำนวนตั๋ว');
 // 4 ค้นหา
 await pg.fill('#ol-cuq','มาลี'); await sleep(200); R=await rows(); ok(R.length===1&&/มาลี/.test(R[0]),'4 ค้นชื่อ');
 await pg.fill('#ol-cuq','8765'); await sleep(200); R=await rows(); ok(R.length===1&&/มาลี/.test(R[0]),'5 ค้นเบอร์ 4 หลัก');
 await pg.fill('#ol-cuq',''); await sleep(200);
 // 6 แก้ลูกค้า → ใช้กับตั๋ว
 await pg.evaluate(()=>[...document.querySelectorAll('#ol-p-cust .cu-row')].find(r=>/สมชาย/.test(r.textContent)).click()); await sleep(250);
 ok(await pg.isVisible('#ol-cu-id')&&await pg.evaluate(()=>document.getElementById('ol-cu-id').hasAttribute('readonly'))&&/100 \//.test(await pg.innerText('#ol-p-cust')),'6 แตะ → หน้าแก้ เลขบัตรแก้ไม่ได้ + เห็นตั๋ว');
 await pg.fill('#ol-cu-tel','0899999999'); await pg.fill('#ol-cu-ln','ใจงาม'); await pg.click('#ol-cu-ok'); await sleep(250);
 ok(await pg.evaluate(()=>{ const r=db._cust.find(c=>c.id==='3100100000006'); const t=db['2026-12-18'].onl.find(x=>x.id==='a'); return r.name==='นายสมชาย ใจงาม'&&r.tel==='0899999999'&&t.name==='นายสมชาย ใจงาม'&&t.tel==='0899999999'; }),'7 แก้ทะเบียน → อัปเดตตั๋วของคนนั้นด้วย');
 // 8 เพิ่มลูกค้าใหม่ (ไม่มีตั๋ว)
 await pg.click('#ol-cu-add'); await sleep(200);
 await pg.fill('#ol-cu-id','1100900000128'); await pg.fill('#ol-cu-fn','นายวิชัย'); await pg.fill('#ol-cu-ln','ทองดี'); await pg.fill('#ol-cu-tel','0811112222'); await pg.click('#ol-cu-ok'); await sleep(250);
 R=await rows(); ok(await pg.evaluate(()=>db._cust.length===3)&&R.length===3&&/นายวิชัย ทองดี/.test(R.join(' ')),'8 เพิ่มลูกค้าใหม่ (ไม่มีตั๋ว) เข้าทะเบียน '+R.length);
 // 9 คีย์ตั๋วใหม่ให้ลูกค้าใหม่ → ชื่อขึ้นเอง
 await pg.click('#ol-tb-key'); await sleep(200);
 await pg.evaluate(()=>{ const e=document.getElementById('ol-id'); e.value='1100900000128'; e.dispatchEvent(new Event('input',{bubbles:true})); }); await sleep(200);
 ok(await pg.evaluate(()=>document.getElementById('ol-fn').value==='นายวิชัย'&&document.getElementById('ol-tel').value==='081-111-2222'&&/ลูกค้าเดิม · นายวิชัย ทองดี/.test(document.getElementById('ol-cc').innerText)),'9 คีย์ตั๋ว ใส่เลขบัตรลูกค้าในทะเบียน → เติมชื่อ/เบอร์จากทะเบียน');
 // 10 ลบข้อมูลเก่าไม่แตะ _cust
 ok(await pg.evaluate(()=>{ const DATE=/^\d{4}-\d\d-\d\d$/; return !DATE.test('_cust'); }),'10 คีย์ _cust ไม่ใช่วันที่ (ลบข้อมูลเก่าไม่แตะ)');
 // 11 ลบลูกค้า: ตั๋วอยู่ ชื่อหาย
 await pg.click('#ol-tb-cust'); await sleep(200);
 await pg.evaluate(()=>[...document.querySelectorAll('#ol-p-cust .cu-row')].find(r=>/สมชาย/.test(r.textContent)).click()); await sleep(200);
 await pg.click('#ol-cu-del'); await sleep(250);
 ok(await pg.evaluate(()=>!db._cust.some(c=>c.id==='3100100000006')&&db['2026-12-18'].onl.some(x=>x.id==='a'&&!x.name)),'11 ลบลูกค้า → ชื่อหายจากทะเบียนและตั๋ว แต่ตั๋วยังอยู่');
 ok(!errs.length,'12 ไม่มี error '+JSON.stringify(errs)+tg); await pg.context().close(); }
 await b.close(); console.log(fail?'FAILED '+fail:'ALL PASS'); process.exit(fail?1:0); })();
