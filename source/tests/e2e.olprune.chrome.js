// ลบข้อมูลเก่า (เมนูจริง) แล้วตั๋วออนไลน์ที่จบด้วยรายการในวันที่ถูกลบ ยังเป็น "จบแล้ว" (แก้บั๊ค 18 ธ.ค. 69)
const {chromium}=require('playwright'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const path=require('path'); const FILE=process.env.FILE||path.join(__dirname,'../../index.html');
let fail=0; const ok=(c,m)=>{ if(!c){fail++;console.log('FAIL',m);} else console.log('ok  ',m); };
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 const ctx=await b.newContext({viewport:{width:1366,height:850},acceptDownloads:true}); const pg=await ctx.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e).slice(0,200))); pg.on('dialog',d=>d.accept());
 await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await pg.goto('file://'+FILE,{waitUntil:'domcontentloaded'}); await sleep(3500);
 const D=await pg.evaluate(()=>{ document.querySelectorAll('#login-modal').forEach(e=>e.style.display='none'); const ac=document.getElementById('app-container'); ac.classList.remove('hidden'); ac.style.display='flex'; goPage('ledger');
  const f=(m,d)=>{ const x=new Date(); x.setDate(1); x.setMonth(x.getMonth()-m); x.setDate(d); return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'); };
  const TM=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
  const iss=f(27,3), endOld=f(26,10), iss2=f(26,5), keepDay=f(1,4); const mn=TM[+iss.slice(5,7)-1], mn2=TM[+iss2.slice(5,7)-1], m=+iss.slice(5,7), m2=+iss2.slice(5,7);
  db[iss]={months:[mn],data:{[mn]:[]},onl:[{id:'A',t:'300',b:'2',a:7000,d:iss,m:m,pid:'3100100000006',name:'ก'},{id:'B',t:'301',b:'2',a:4000,d:iss,m:m,pid:'3100100000006',name:'ก'}]};
  db[endOld]={months:[mn],data:{[mn]:[{type:'ส',ticket:'300',amount:7000,book:'2',newTicket:'900',newBook:'7',newAmount:7000}]}};
  db[iss2]={months:[mn2],data:{[mn2]:[]},onl:[{id:'C',t:'302',b:'3',a:5000,d:iss2,m:m2,pid:'3100100000014',name:'ข'}]};
  db[keepDay]={months:[mn2],data:{[mn2]:[{type:'ถ',ticket:'302',amount:5000,book:'3'}]}};
  currentDate=keepDay; document.getElementById('doc-date').value=keepDay; changeDate(); saveDB();
  olOpen(); const S=()=>{ const G=window.__olRep.state; G.all=true; G.ids=[]; G.mos=[]; G.inc={act:true,end:true,cx:true}; return Object.fromEntries(window.__olRep.data().flatMap(g=>g.rows).map(z=>[z.x.id,z.kind+(z.st.end?'@'+z.st.end.k:'')])); };
  window.__S=S; return {iss,endOld,keepDay,before:S()}; });
 ok(D.before.A==='end@'+D.endOld&&D.before.B==='act'&&D.before.C==='end@'+D.keepDay,'1 ก่อนลบ: A จบ (วันเก่า) · B ใช้อยู่ · C จบ (วันที่ไม่ถูกลบ) '+JSON.stringify(D.before));
 await pg.evaluate(()=>{ document.getElementById('ol-modal').classList.remove('on'); window.exportJSON=async()=>{ localStorage.setItem('pawn_krabi_last_backup',String(Date.now())); }; /* ในเทสต์ดาวน์โหลดไฟล์สำรองไม่ได้ → จำลองว่าสำรองแล้ว */ window.openPruneOldData(); });
 await sleep(300); await pg.check('#prune-ok'); await sleep(100);
 const info=await pg.textContent('#prune-info');
 await pg.click('#prune-go');
 for(let i=0;i<40;i++){ await sleep(250); const has=await pg.evaluate(()=>{ const d=document.getElementById('ui-dialog'); return !!(d&&getComputedStyle(d).display!=='none'&&d.querySelector('button')); }); if(has){ await pg.evaluate(()=>{ const bs=[...document.querySelectorAll('#ui-dialog button')]; bs[bs.length-1].click(); }); } if(await pg.evaluate(()=>!document.getElementById('prune-modal'))) break; }
 await sleep(500);
 const A=await pg.evaluate((D)=>({gone:!(D.iss in db)&&!(D.endOld in db),after:window.__S(),snap:(Object.values(db).flatMap(d=>d&&d.onl||[]).find(x=>x.id==='A')||{}).endSnap,n:Object.values(db).flatMap(d=>d&&d.onl||[]).length}),D);
 ok(A.gone&&A.n===3,'2 ลบวันเก่าแล้ว ตั๋วออนไลน์อยู่ครบ 3 ใบ · '+info.replace(/\s+/g,' ').slice(0,80));
 ok(A.after.A==='end@'+D.endOld&&A.snap&&A.snap.r&&A.snap.r.newTicket==='900','3 หลังลบ: A ยัง "จบแล้ว" วันเดิม + จำตั๋วใหม่ 900 '+JSON.stringify(A.after.A)+' '+JSON.stringify(A.snap));
 ok(A.after.B==='act'&&A.after.C==='end@'+D.keepDay,'4 B ยังใช้อยู่ · C ไม่ถูกจดซ้ำ (ใช้รายการที่ยังอยู่) '+JSON.stringify(A.after));
 const L=await pg.evaluate(()=>{ olOpen(); document.getElementById('ol-tb-list').click(); return document.getElementById('ol-list').innerText; });
 ok(/ใช้อยู่ \(1\)/.test(L)&&/จบแล้ว \(2\)/.test(L),'5 แท็บรายการ: ใช้อยู่ 1 · จบแล้ว 2 (ไม่กลับมาคิดดอก 2 ปี)');
 ok(!errs.length,'6 ไม่มี error '+JSON.stringify(errs));
 await b.close(); console.log(fail?'FAILED '+fail:'ALL PASS'); process.exit(fail?1:0); })();
