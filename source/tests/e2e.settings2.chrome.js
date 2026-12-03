// ตั้งค่าใหม่: ล็อกวันย้อนหลังอัตโนมัติ · เครื่องสแกน (Enter/บันทึกเอง/ทดสอบเครื่องสแกน)
// รัน: node tests/e2e.settings2.chrome.js   (FILE=<index.html> เทียบเวอร์ชันอื่น)
const path=require('path'); const {chromium}=require('playwright'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const FILE=process.env.FILE||path.join(__dirname,'../../index.html'); let fail=0; const ok=(c,m)=>{ if(!c){fail++;console.log('FAIL',m);} else console.log('ok  ',m); };
(async()=>{
  const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
  const pg=await (await b.newContext({viewport:{width:1366,height:900}})).newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e).slice(0,150))); pg.on('dialog',d=>d.accept());
  await pg.addInitScript(()=>{ window.__osc=0; const C=function(){ this.currentTime=0; this.state='running'; this.destination={}; }; C.prototype.createOscillator=function(){ window.__osc++; return {connect(){},start(){},stop(){},frequency:{value:0},type:''}; };
    C.prototype.createGain=function(){ return {connect(){},gain:{value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}}}; }; C.prototype.resume=function(){}; window.AudioContext=C; window.webkitAudioContext=C; });
  await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort()); await pg.goto('file://'+FILE,{waitUntil:'domcontentloaded'}); await sleep(3000);
  await pg.evaluate(()=>{ document.querySelectorAll('#login-modal').forEach(e=>e.style.display='none'); const ac=document.getElementById('app-container'); ac.classList.remove('hidden'); ac.style.display='flex'; goPage('ledger');
    window.__realConfirm=window.uiConfirm; window.__asked=[]; window.uiConfirm=async(m)=>{ window.__asked.push(m); return true; }; window.uiPrompt=async(m)=>{ window.__asked.push(m); return window.__pin; }; });
  const ymd=(off)=>pg.evaluate(off=>{ const d=new Date(); d.setDate(d.getDate()-off); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); },off);
  const k10=await ymd(10), k2=await ymd(2), k0=await ymd(0);
  const setS=(o)=>pg.evaluate(o=>{ const s=JSON.parse(localStorage.getItem('pawn_krabi_app_settings')||'{}'); Object.assign(s,o); localStorage.setItem('pawn_krabi_app_settings',JSON.stringify(s)); },o);

  // 1) ล็อกวันย้อนหลังอัตโนมัติ
  await pg.evaluate(([a,b2,c])=>{ Object.keys(db).forEach(k=>delete db[k]); [a,b2,c].forEach(k=>{ currentDate=k; const d=getCurrentDayData(); d.months=['พฤศจิกายน','','','','','']; }); saveDB(); },[k10,k2,k0]);
  let r=await pg.evaluate(([a,b2])=>({a:__isLocked(a),b:__isLocked(b2)}),[k10,k2]);
  ok(!r.a&&!r.b,'1 ปิดไว้ (ค่าเริ่มต้น) → วันเก่าไม่ล็อก');
  await setS({lockOldDays:3});
  r=await pg.evaluate(([a,b2,c])=>({a:__isLocked(a),b:__isLocked(b2),c:__isLocked(c),why:__lockReason(a)}),[k10,k2,k0]);
  ok(r.a&&!r.b&&!r.c,'2 ตั้ง 3 วัน → วันที่ 10 วันก่อนล็อก · 2 วันก่อน/วันนี้ไม่ล็อก');
  ok(/ย้อนหลังเกิน 3 วัน/.test(r.why),'3 เหตุผลที่แสดง: '+r.why);
  r=await pg.evaluate(async(a)=>{ document.getElementById('doc-date').value=a; changeDate(); await new Promise(r=>setTimeout(r,200)); window.__pin=null; window.__asked=[];
    const inp=document.querySelector('input[oninput*="\'ticket\'"]'); inp.value='555'; inp.dispatchEvent(new Event('input',{bubbles:true})); await new Promise(r=>setTimeout(r,200));
    const row=db[a].data['พฤศจิกายน'][0]; await new Promise(r=>setTimeout(r,1200)); return {saved:row&&row.ticket||'', asked:window.__asked.join(' | '), banner:(document.getElementById('lock-txt')||{}).textContent||''}; },k10);
  ok(r.saved!=='555'&&/ย้อนหลังเกิน 3 วัน/.test(r.asked),'4 แก้วันย้อนหลัง → ถาม PIN ไม่บันทึก ('+r.asked.slice(0,50)+')');
  ok(/ล็อกอัตโนมัติ/.test(r.banner),'5 แถบบนตารางบอกว่าล็อกอัตโนมัติ ('+r.banner.slice(0,60)+')');
  r=await pg.evaluate(async()=>{ openDataSettings(); await new Promise(r=>setTimeout(r,300)); const tb=document.querySelector('#ds-modal [data-tab="sec"]'); tb.click(); await new Promise(r=>setTimeout(r,300));
    const sel=document.getElementById('ds-lockold'); window.__pin='9999'; sel.value='0'; sel.dispatchEvent(new Event('change')); await new Promise(r=>setTimeout(r,300));
    const v1=JSON.parse(localStorage.getItem('pawn_krabi_app_settings')).lockOldDays;
    window.__pin='1234'; sel.value='7'; sel.dispatchEvent(new Event('change')); await new Promise(r=>setTimeout(r,300)); const v2=JSON.parse(localStorage.getItem('pawn_krabi_app_settings')).lockOldDays;
    try{ closeDataSettings(); }catch(e){} return {v1,v2}; });
  ok(r.v1===3,'6 ปิดการล็อกด้วย PIN ผิด → ไม่เปลี่ยน (ยัง '+r.v1+' วัน)');
  ok(r.v2===7,'7 เปลี่ยนด้วย PIN ถูก → '+r.v2+' วัน');
  await setS({lockOldDays:0});

  // 2) เครื่องสแกน
  await pg.evaluate(async(k)=>{ Object.keys(db).forEach(x=>delete db[x]); currentDate=k; const d=getCurrentDayData(); d.months=['พฤศจิกายน','','','','',''];
    db[k].data['พฤศจิกายน']=db[k].data['พฤศจิกายน']||[]; saveDB(); document.getElementById('doc-date').value=k; changeDate(); },k0);
  const pledgeKey=await pg.evaluate(()=>{ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-01'; });
  const scan=(enterSave,autoSave,sendEnter,mode)=>pg.evaluate(async([es,as,se,pk,k,md])=>{ const s=JSON.parse(localStorage.getItem('pawn_krabi_app_settings')||'{}'); s.scanEnterSave=es; localStorage.setItem('pawn_krabi_app_settings',JSON.stringify(s)); localStorage.setItem('pawn_qs_auto',as?'1':'0'); const mb=document.querySelector('#qs-mode [data-m="'+(md||'full')+'"]'); if(mb) mb.click();
    if(!db[pk]){ const cd=currentDate; currentDate=pk; const d=getCurrentDayData(); d.months=['พฤศจิกายน','','','','','']; d.data['พฤศจิกายน']=[{type:'',ticket:'134',book:'205',amount:'5000',count:''}]; currentDate=cd; saveDB(); window.__dv=(window.__dv||0)+1; }
    const M='พฤศจิกายน'; db[k].data[M]=(db[k].data[M]||[]).map(x=>x&&x.ticket==='134'&&k!==pk?{type:'',ticket:'',amount:'',count:''}:x); saveDB();
    openQuickScanModal&&openQuickScanModal(); await new Promise(r=>setTimeout(r,300)); const q=id=>document.getElementById(id);
    q('qs-type').value='ถ'; q('qs-type').dispatchEvent(new Event('change',{bubbles:true})); q('qs-month').value=String(new Date().getMonth()+1); q('qs-month').dispatchEvent(new Event('change',{bubbles:true}));
    const t=q('qs-ticket'); t.focus(); t.value='6900205001342'; t.dispatchEvent(new Event('input',{bubbles:true}));
    await new Promise(r=>setTimeout(r,250)); const amt=q('qs-amount').value;
    if(se) t.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));
    await new Promise(r=>setTimeout(r,se?700:1500));
    const n134=(db[k].data[M]||[]).filter(x=>x&&x.ticket==='134'&&x.type==='ถ').length, saved=n134>0; const foc=document.activeElement&&document.activeElement.id;
    try{ closeQuickScanModal(); }catch(e){} return {amt,saved,foc,n134}; },[enterSave,autoSave,sendEnter,pledgeKey,k0,mode]);
  r=await scan(true,false,true,'full'); ok(r.saved,'8 ค่าเริ่มต้น: สแกน + Enter → บันทึกทันที (ยอด '+r.amt+')');
  r=await scan(false,false,true,'full'); ok(!r.saved&&r.foc==='qs-amount','9 ปิด "Enter บันทึกทันที" → Enter พาไปช่องยอดเงิน ไม่บันทึก ('+r.foc+')');
  r=await scan(true,true,false,'single'); ok(r.saved,'10 บันทึกอัตโนมัติ (โหมดตั๋วเดิมอย่างเดียว) → ไม่กด Enter ก็บันทึก');
  r=await scan(true,true,true,'single'); ok(r.n134===1,'10b เปิดบันทึกอัตโนมัติ + เครื่องส่ง Enter ด้วย → บันทึกครั้งเดียว ไม่ซ้ำ ('+r.n134+' แถว)');
  r=await scan(true,false,false,'single'); ok(!r.saved,'11 ปิดบันทึกอัตโนมัติ + ไม่กด Enter → ยังไม่บันทึก');

  // 2b) เสียงตอนสแกน: เปิด = มีเสียง (อ่านได้ + บันทึกแล้ว) · ปิด = เงียบทั้งหมด
  const beeps=async(on)=>{ await pg.evaluate(o=>{ const s=JSON.parse(localStorage.getItem('pawn_krabi_app_settings')||'{}'); s.scanBeep=o; localStorage.setItem('pawn_krabi_app_settings',JSON.stringify(s)); window.__osc=0; },on); await scan(true,false,true,'full'); return pg.evaluate(()=>window.__osc); };
  let nOn=await beeps(true), nOff=await beeps(false);
  ok(nOn>=2&&nOff===0,'2b เสียงตอนสแกน เปิด → มีเสียง ('+nOn+') · ปิด → เงียบ ('+nOff+')');
  await pg.evaluate(()=>{ const s=JSON.parse(localStorage.getItem('pawn_krabi_app_settings')||'{}'); s.scanBeep=true; localStorage.setItem('pawn_krabi_app_settings',JSON.stringify(s)); });

  // 3) ทดสอบเครื่องสแกน
  r=await pg.evaluate(async()=>{ openScanTest(); await new Promise(r=>setTimeout(r,100)); const inp=document.getElementById('st-in');
    for(const ch of '6900205001342'){ inp.dispatchEvent(new KeyboardEvent('keydown',{key:ch,bubbles:true,cancelable:true})); }
    inp.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true})); const a=document.getElementById('st-out').textContent;
    for(const ch of 'ถ'){ inp.dispatchEvent(new KeyboardEvent('keydown',{key:ch,bubbles:true,cancelable:true})); } await new Promise(r=>setTimeout(r,500)); const b=document.getElementById('st-out').textContent;
    document.getElementById('st-x').click(); return {a,b}; });
  ok(/เครื่องสแกน/.test(r.a)&&/ส่ง Enter/.test(r.a)&&/ปีงบ 69 · เล่ม 205 · เลขที่ 134/.test(r.a),'12 ทดสอบเครื่องสแกน: บอกความเร็ว/Enter/อ่านเป็นตั๋ว ('+r.a.slice(0,90)+')');
  ok(/ไม่ส่ง Enter/.test(r.b)&&/ไม่ใช่บาร์โค้ดตั๋ว/.test(r.b),'13 ข้อความที่ไม่ใช่บาร์โค้ด → บอกว่าอ่านไม่ได้');
  // 4) ชื่อเครื่องนี้ → ติดไปในประวัติการแก้ไข (และไม่กลายเป็นโค้ด)
  r=await pg.evaluate(async()=>{ openDataSettings(); await new Promise(r=>setTimeout(r,300)); document.querySelector('#ds-modal [data-tab="use"]').click(); await new Promise(r=>setTimeout(r,300));
    const inp=document.getElementById('ds-devname'); inp.value='  คอมเคาน์เตอร์ 1 <img src=x onerror=window.__xss=1> '; inp.dispatchEvent(new Event('change')); await new Promise(r=>setTimeout(r,200));
    try{ closeDataSettings(); }catch(e){} window.__audit('ทดสอบ','รายการทดสอบ'); await new Promise(r=>setTimeout(r,200));
    const a=JSON.parse(localStorage.getItem('pawn_krabi_audit_v1')||'[]'); const last=a[a.length-1];
    openAuditLog(); await new Promise(r=>setTimeout(r,300)); const th=[...document.querySelectorAll('#au-modal th')].map(x=>x.textContent).join('|'); const td=document.querySelector('#au-modal tbody tr').textContent;
    document.getElementById('au-x').click(); return {dev:last&&last.dev, th, td, xss:!!window.__xss, named:a.some(x=>x.a==='ตั้งชื่อเครื่อง')}; });
  ok(/^คอมเคาน์เตอร์ 1/.test(r.dev||'')&&r.named,'15 ตั้งชื่อเครื่อง → ประวัติการแก้ไขบันทึกชื่อเครื่อง ('+r.dev+')');
  ok(/เครื่อง/.test(r.th)&&/คอมเคาน์เตอร์ 1/.test(r.td),'16 ตารางประวัติมีคอลัมน์ "เครื่อง"');
  ok(!r.xss,'17 ชื่อเครื่องที่มีโค้ดแปลก ๆ ไม่ถูกเรียกทำงาน');
  // 5) ช่องบันทึกอัตโนมัติในตั้งค่า = ช่องในหน้าคีย์ด่วน · ประเภทเริ่มต้น
  r=await pg.evaluate(async()=>{ localStorage.setItem('pawn_qs_auto','1'); openDataSettings(); await new Promise(r=>setTimeout(r,300)); document.querySelector('#ds-modal [data-tab="use"]').click(); await new Promise(r=>setTimeout(r,300));
    const a=document.getElementById('ds-scan-auto'); const on0=a.checked; a.checked=false; a.dispatchEvent(new Event('change'));
    const t=document.getElementById('ds-qs-type'); t.value='ถ'; t.dispatchEvent(new Event('change')); try{ closeDataSettings(); }catch(e){}
    openQuickScanModal(); await new Promise(r=>setTimeout(r,300)); const qa=document.getElementById('qs-auto').checked, ty=document.getElementById('qs-type').value, red=document.getElementById('quick-scan-modal').classList.contains('qs-redeem');
    closeQuickScanModal(); localStorage.setItem('pawn_qs_auto','1'); const s=JSON.parse(localStorage.getItem('pawn_krabi_app_settings')); s.qsDefaultType=''; localStorage.setItem('pawn_krabi_app_settings',JSON.stringify(s));
    openQuickScanModal(); await new Promise(r=>setTimeout(r,300)); const ty2=document.getElementById('qs-type').value; closeQuickScanModal(); return {on0,qa,ty,red,ty2}; });
  ok(r.on0===true&&r.qa===false,'18 ติ๊กปิดบันทึกอัตโนมัติในตั้งค่า → ช่องในหน้าคีย์ด่วนปิดตาม');
  ok(r.ty==='ถ'&&r.red&&r.ty2==='','19 ประเภทเริ่มต้น ถ → เปิดคีย์ด่วนเลือก ถ ให้เลย · ไม่ตั้ง → ว่างตามเดิม');
  // 6) ประวัติการแก้ไขอยู่ในไฟล์สำรอง และนำเข้ากลับได้ไม่ซ้ำ
  r=await pg.evaluate(async()=>{ window.__audit('ทดสอบสำรอง','รายการ A'); const f=JSON.parse(pawnBackupText(false)); const inFile=Array.isArray(f._extra&&f._extra.audit)&&f._extra.audit.some(x=>x.d==='รายการ A');
    const all=JSON.parse(localStorage.getItem('pawn_krabi_audit_v1')); localStorage.setItem('pawn_krabi_audit_v1',JSON.stringify(all.filter(x=>x.d!=='รายการ A')));
    window.uiChoice=async()=>'add'; await importJSON({target:{files:[new File([JSON.stringify(f)],'f.json')],value:''}}); await new Promise(r=>setTimeout(r,300));
    await importJSON({target:{files:[new File([JSON.stringify(f)],'f.json')],value:''}}); await new Promise(r=>setTimeout(r,300));
    const n=JSON.parse(localStorage.getItem('pawn_krabi_audit_v1')).filter(x=>x.d==='รายการ A').length; return {inFile,n}; });
  ok(r.inFile,'20 ไฟล์สำรองมีประวัติการแก้ไข');
  ok(r.n===1,'21 นำเข้าไฟล์สำรอง → ประวัติที่หายกลับมา และนำเข้าซ้ำไม่ซ้ำ ('+r.n+')');
  // 7) ความเร็วบันทึกอัตโนมัติ + รอหน้าต่างเตือนตั๋วซ้ำ (ใช้ uiConfirm จริง)
  const auto=(delay,dupToday,answer)=>pg.evaluate(async([delay,dupToday,answer])=>{ window.uiConfirm=window.__realConfirm||window.uiConfirm;
    const s=JSON.parse(localStorage.getItem('pawn_krabi_app_settings')||'{}'); s.qsAutoDelay=delay; s.qsDefaultType='ถ'; localStorage.setItem('pawn_krabi_app_settings',JSON.stringify(s)); localStorage.setItem('pawn_qs_auto','1');
    Object.keys(db).forEach(k=>delete db[k]); const d0=new Date(); const k=d0.getFullYear()+'-'+String(d0.getMonth()+1).padStart(2,'0')+'-'+String(d0.getDate()).padStart(2,'0'); const p0=new Date(d0.getFullYear(),d0.getMonth()-1,1); const pk=p0.getFullYear()+'-'+String(p0.getMonth()+1).padStart(2,'0')+'-01';   /* วันตั้งต้น = ต้นเดือนก่อน → เมื่อวานอยู่หลังวันตั้งต้นเสมอ (เดิมตกวันที่ 1–2) */
    currentDate=pk; let d=getCurrentDayData(); d.months=['พฤศจิกายน','','','','','']; d.data['พฤศจิกายน']=[{type:'',ticket:'134',book:'205',amount:'5000',count:''}];
    if(dupToday){ const y=new Date(); y.setDate(y.getDate()-1); const yk=y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0'); if(yk>pk){ currentDate=yk; d=getCurrentDayData(); d.months=['พฤศจิกายน','','','','','']; d.data['พฤศจิกายน']=[{type:'ถ',ticket:'134',book:'205',amount:'5000',count:''}]; } }
    currentDate=k; d=getCurrentDayData(); d.months=['พฤศจิกายน','','','','','']; d.data['พฤศจิกายน']=[]; saveDB(); window.__dv=(window.__dv||0)+1; document.getElementById('doc-date').value=k; changeDate();
    document.querySelector('#qs-mode [data-m="single"]').click(); openQuickScanModal(); await new Promise(r=>setTimeout(r,300)); const q=id=>document.getElementById(id); q('qs-month').value='11';
    const n=()=>(db[k].data['พฤศจิกายน']||[]).filter(x=>x&&x.ticket==='134'&&x.type==='ถ').length;
    const t=q('qs-ticket'); t.focus(); t.value='6900205001342'; t.dispatchEvent(new Event('input',{bubbles:true}));
    const out={}, t0=performance.now(); while(n()===0&&performance.now()-t0<2500&&!String(((document.getElementById('ui-dialog')||{}).style||{}).display||'').includes('flex')) await new Promise(r=>setTimeout(r,25)); out.ms=Math.round(performance.now()-t0); out.early=n()&&out.ms<(delay>=800?0:700)?1:0;
    await new Promise(r=>setTimeout(r,1500)); out.late=n(); const dl=document.getElementById('ui-dialog'); out.dlg=!!dl&&dl.style.display==='flex';
    if(out.dlg&&answer){ out.dialogs=0; for(let i=0;i<3;i++){ if(dl.style.display!=='flex') break; out.dialogs++; const bs=[...dl.querySelectorAll('button')]; const b=answer==='ok'?bs[bs.length-1]:bs[0]; b.click(); await new Promise(r=>setTimeout(r,delay+900)); } out.after=n(); }
    closeQuickScanModal(); return out; },[delay,dupToday,answer]);
  await pg.evaluate(()=>{ window.__realConfirm=window.__realConfirm||null; });
  const fast=await auto(300,false); r=await auto(800,false);
  ok(r.late===1&&r.ms>=800,'23 ค่าเริ่มต้น 0.8 วินาที → บันทึกตามเดิม ('+r.ms+' มิลลิวินาทีหลังสแกน)');
  ok(fast.late===1&&fast.ms<=r.ms-350,'22 ตั้ง 0.3 วินาที → บันทึกเร็วกว่าค่าเริ่มต้นประมาณครึ่งวินาที ('+fast.ms+' เทียบ '+r.ms+' มิลลิวินาที)');
  r=await auto(300,true,'cancel'); ok(r.dlg&&r.late===0&&r.after===0,'24 ตั๋วเคยบันทึกเมื่อวาน → ขึ้นเตือน ไม่บันทึกระหว่างรอ · กดยกเลิก = ไม่บันทึก '+JSON.stringify(r));
  r=await auto(300,true,'ok'); ok(r.dlg&&r.late===0&&r.after===1,'25 กดยืนยันในหน้าต่างเตือน (ทุกข้อ) → บันทึกหลังหน้าต่างปิด '+JSON.stringify(r));
  ok(!errs.length,'14 ไม่มี error '+errs.join('|'));
  await b.close(); console.log(fail?'FAILED '+fail:'ALL PASS'); process.exit(fail?1:0); })();
