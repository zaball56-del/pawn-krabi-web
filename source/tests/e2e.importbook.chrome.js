// แถวนำเข้า สธ.3 เก็บเล่มใน importBook: ค้นหาแบบระบุเล่ม + ตรวจความถูกต้องของวัน ต้องอ่านเล่มนี้ด้วย (9 ธ.ค. 69)
const {chromium}=require('playwright'); const path=require('path'); const FILE=process.env.FILE||path.join(__dirname,'../../index.html'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fail=0; const ok=(c,m)=>{ if(!c) fail++; console.log((c?'ok  ':'FAIL')+' '+m); };
(async()=>{ const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 const pg=await (await b.newContext({viewport:{width:1300,height:900}})).newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e)));
 await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await pg.goto('file://'+FILE,{waitUntil:'domcontentloaded'}); await sleep(3000);
 const r=await pg.evaluate(()=>{ document.querySelectorAll('#login-modal').forEach(e=>e.style.display='none'); Object.keys(db).forEach(k=>delete db[k]);
  currentDate='2026-12-09'; const d=getCurrentDayData(); d.months=['พฤศจิกายน','ธันวาคม','','','',''];
  d.data['พฤศจิกายน']=Array.from({length:d.totalRows},(_,i)=>({type:'',ticket:'',amount:'',count:'',origIdx:i,timestamp:''}));
  const put=(i,x)=>d.data['พฤศจิกายน'][i]=Object.assign({count:'',origIdx:i,timestamp:''},x);
  put(0,{type:'ถ',ticket:'55',importBook:'262',amount:'3000',importSource:'PDF'});
  put(1,{type:'ถ',ticket:'56',book:'262',amount:'4000'});
  put(2,{type:'ถ',ticket:'57',importBook:'262',amount:'1000',importSource:'PDF'}); put(3,{type:'ถ',ticket:'57',book:'262',amount:'1000'});
  saveDB(); renderTable(); openGlobalSearch(); const out={};
  for(const [q,bk] of [['55',''],['55','262'],['055','0262'],['56','262'],['56','999']]){ document.getElementById('global-search-input').value=q; document.getElementById('global-search-book').value=bk; executeGlobalSearch();
    out[q+'/'+bk]=[...document.querySelectorAll('#global-search-results tr')].map(t=>t.innerText.replace(/\s+/g,' ').trim()); }
  const ck=(window.__ckList()||[]).filter(f=>f.date==='2026-12-09').map(f=>f.t+' :: '+String(f.x||''));
  return {out,ck}; });
 const S=r.out; console.log('   ',JSON.stringify(r.ck));
 ok(S['55/'].length===1&&/เล่มที่ 262 เลขที่ 55/.test(S['55/'][0]),'ค้น 55 → ผลแสดงเล่มที่ 262 ('+S['55/'][0]+')');
 ok(S['55/262'].length===1&&/เลขที่ 55/.test(S['55/262'][0]),'ค้น 55 เล่ม 262 → เจอแถว สธ.3');
 ok(S['055/0262'].length===1&&/เลขที่ 55/.test(S['055/0262'][0]),'ค้น 055 เล่ม 0262 → เจอ (ตัดเลข 0 ข้างหน้า)');
 ok(S['56/262'].length===1&&/เลขที่ 56/.test(S['56/262'][0]),'ค้น 56 เล่ม 262 (แถวคีย์เอง) → เจอเหมือนเดิม');
 ok(/ไม่พบ/.test(S['56/999'][0]),'ค้น 56 เล่ม 999 → ไม่พบ');
 ok(!r.ck.some(x=>/ไม่มีเล่มที่/.test(x)&&/ตั๋ว 55\b/.test(x)),'ตรวจวัน: แถว สธ.3 ไม่ถูกเตือน "ไม่มีเล่มที่"');
 ok(r.ck.some(x=>/ตั๋ว 57 /.test(x)&&/มากกว่า 1 ครั้ง/.test(x)),'ตรวจวัน: ตั๋ว 57 (สธ.3 + สแกน เล่มเดียวกัน) ถูกเตือนว่าซ้ำ');
 ok(!errs.length,'ไม่มี error '+errs.join('|'));
 console.log(fail?'FAILED '+fail:'ALL PASS'); await b.close(); process.exit(fail?1:0); })();
