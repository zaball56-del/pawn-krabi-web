// ทดสอบนำเข้า สธ.2 (ทะเบียนรับจำนำ): เติมตั๋วเดิม/ใหม่ · ตั๋วใหม่เข้าเดือนปัจจุบัน · สรุปประจำวัน · คงเหลือ = ยกไปรวม · นำเข้าย้อนหลัง · กล่องยืนยันถูกบล็อก
// รัน: node tests/e2e.sor2.chrome.js   (FILE=<index.html> เทียบเวอร์ชันอื่น)
const path=require('path'); const {chromium}=require('playwright');
const FILE=process.env.FILE||path.join(__dirname,'../../index.html'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fail=0; const ok=(c,m)=>{ if(!c){fail++;console.log('FAIL',m);} else console.log('ok  ',m); };
const SEED=()=>{ Object.keys(db).forEach(k=>delete db[k]); const M=['สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน'];
  const mk=(k,i)=>{ currentDate=k; const d=getCurrentDayData(); d.months=M.concat(['','']); if(i===0){ d.bf=[40000,50000,60000,30000,0,0]; d.bfCount=[4,5,6,3,0,0]; }
    M.forEach(m=>d.data[m]=d.data[m]||[]); saveDB(); syncBroughtForwardForDate(k,i>0); return d; };
  const a=mk('2026-11-18',0); a.data['ตุลาคม'][0]={type:'ถ',ticket:'301',book:'10',amount:'1000',count:'',origIdx:0,timestamp:''}; saveDB(); currentDate='2026-11-18'; renderTable();
  const b=mk('2026-11-19',1);
  b.data['สิงหาคม'][0]={type:'',ticket:'801',book:'11',amount:'2000.10',count:'',origIdx:0,timestamp:''};   // ต่อตั๋ว → ตั๋วใหม่ 9001
  b.data['กันยายน'][0]={type:'',ticket:'902',book:'12',amount:'3000.20',count:'',origIdx:0,timestamp:''};   // ต่อตั๋ว (ส) → ตั๋วใหม่ 9002
  b.data['ตุลาคม'][0]={type:'',ticket:'303',book:'13',amount:'500',count:'',origIdx:0,timestamp:''};      // ไถ่ปกติ ไม่อยู่ใน สธ.2 → เติม ถ
  saveDB(); currentDate='2026-11-19'; renderTable();
  mk('2026-11-20',1); currentDate='2026-11-20'; renderTable(); };
const P={date:'2026-11-19',total:{n:4,amt:0.1+0.2+1200.3+2500.4+3100.5},month:null,goldBuy:null,goldSell:null,rows:[
  {type:'ถ',oldT:'801',oldM:8,ticket:'9001',book:'230',weight:'2.5',amount:2500.4},
  {type:'ส',oldT:'902',oldM:9,ticket:'9002',book:'230',weight:'3',amount:3100.5},
  {type:'',oldT:'',oldM:0,ticket:'9003',book:'230',weight:'1',amount:1200.3},
  {type:'',oldT:'',oldM:0,ticket:'9004',book:'230',weight:'0.1',amount:0.3}]};
P.total.amt=P.rows.reduce((s,r)=>s+r.amount,0);
async function page(b,blocked){ const pg=await (await b.newContext()).newPage(); pg.errs=[]; pg.on('pageerror',e=>pg.errs.push(String(e).slice(0,150)));
  if(blocked) pg.on('dialog',d=>d.dismiss()); else pg.on('dialog',d=>d.accept());
  await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort()); await pg.goto('file://'+FILE,{waitUntil:'domcontentloaded'}); await sleep(3000);
  await pg.evaluate(()=>{ document.querySelectorAll('#login-modal').forEach(e=>e.style.display='none'); const ac=document.getElementById('app-container'); ac.classList.remove('hidden'); ac.style.display='flex'; goPage('ledger'); });
  await pg.evaluate(SEED); return pg; }

const STATE=()=>{ const f=['months','bf','bfCount','customTotals','customCarried','data','sor2','pledgeSor2']; const o={};
  ['2026-11-19','2026-11-20'].forEach(k=>{ const d=db[k]; o[k]=JSON.stringify(f.map(x=>d[x]===undefined?null:d[x])); }); return o; };
(async()=>{
  const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
  for(const mode of ['ปัจจุบัน','ย้อนหลัง']){
    const pg=await page(b,false);
    const cur=mode==='ย้อนหลัง'?'2026-11-20':'2026-11-19';
    await pg.evaluate(cur=>{ localStorage.removeItem('pawn_sor2_undo_v1'); currentDate=cur; renderTable(); db['2026-11-19'].onl=[{id:'x1',t:'55',b:'1',a:1000,d:'2026-11-01',m:11,pid:'',at:1}]; saveDB(); },cur);
    const before=await pg.evaluate(STATE);
    await pg.evaluate(([P,cur])=>{ currentDate=cur; renderTable(); openSor2Modal(); window.__sor2.test(P,'2026-11-19'); const al=document.getElementById('s2-alert'); if(al) al.classList.remove('on'); },[P,cur]);
    ok(await pg.evaluate(()=>document.getElementById('s2-undo').style.display==='none'),mode+': ก่อนนำเข้า ไม่มีปุ่มยกเลิก');
    await pg.evaluate(()=>sor2Commit()); await sleep(300);
    const mid=await pg.evaluate(STATE);
    ok(mid['2026-11-19']!==before['2026-11-19'],mode+': นำเข้าแล้วข้อมูลวันนั้นเปลี่ยน');
    await pg.evaluate(()=>openSor2Modal()); await sleep(100);
    const VIS=()=>pg.evaluate(()=>{ const x=document.getElementById('s2-undo'); return x.style.display!=='none'?x.textContent:''; });
    if(mode==='ย้อนหลัง'){ ok(await VIS()==='',mode+': หน้าต่างเปิดที่วันที่ 20 (ไม่ได้นำเข้า) ไม่มีปุ่ม'); await pg.evaluate(()=>{ document.getElementById('s2-date').value='2026-11-19'; sor2UpdUndo(); }); }
    const vis=await VIS(); ok(/ยกเลิก สธ.2 วันที่ 19\/11\/69/.test(vis),mode+': วันที่ 19 เห็นปุ่ม "'+vis+'"');
    await pg.click('#s2-undo'); await sleep(400);
    const after=await pg.evaluate(STATE);
    ok(after['2026-11-19']===before['2026-11-19'],mode+': ยกเลิกแล้ว วันที่ 19 กลับเหมือนก่อนนำเข้า');
    ok(after['2026-11-20']===before['2026-11-20'],mode+': ยอดยกมาวันที่ 20 กลับเหมือนก่อนนำเข้า');
    ok(await pg.evaluate(()=>(db['2026-11-19'].onl||[]).length===1),mode+': ตั๋วออนไลน์ยังอยู่');
    ok(await pg.evaluate(()=>document.getElementById('s2-undo').style.display==='none'),mode+': ยกเลิกแล้วปุ่มหาย');
    ok(pg.errs.length===0,mode+': ไม่มี error '+pg.errs.join(' | '));
    await pg.close(); }
  // ยกเลิกถูกปฏิเสธที่หน้ายืนยัน → ข้อมูลไม่เปลี่ยน
  { const pg=await page(b,false); await pg.evaluate(()=>localStorage.removeItem('pawn_sor2_undo_v1'));
    await pg.evaluate(P=>{ currentDate='2026-11-19'; renderTable(); openSor2Modal(); window.__sor2.test(P,'2026-11-19'); const al=document.getElementById('s2-alert'); if(al) al.classList.remove('on'); sor2Commit(); },P); await sleep(300);
    const mid=await pg.evaluate(STATE); pg.removeAllListeners('dialog'); pg.on('dialog',d=>d.dismiss());
    await pg.evaluate(()=>openSor2Modal()); await pg.click('#s2-undo'); await sleep(300);
    ok(JSON.stringify(await pg.evaluate(STATE))===JSON.stringify(mid),'กดยกเลิกแต่ไม่ยืนยัน → ข้อมูลไม่เปลี่ยน');
    ok(await pg.evaluate(()=>document.getElementById('s2-undo').style.display!=='none'),'ปุ่มยังอยู่ให้กดใหม่ได้'); await pg.close(); }
  await b.close(); console.log(fail?('FAILED '+fail):'ALL OK'); process.exit(fail?1:0);
})();
