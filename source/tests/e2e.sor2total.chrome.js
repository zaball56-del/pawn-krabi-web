// ทดสอบ: รับจำนำ + ยอดบวกช่องเดือน ยึดบรรทัด "รวม" ท้าย สธ.2 (ไม่ใช่จำนวนแถว) · ไม่พบบรรทัดรวม → ใช้จำนวนแถว
// เดิม: ทดสอบนำเข้า สธ.2 (ทะเบียนรับจำนำ): เติมตั๋วเดิม/ใหม่ · ตั๋วใหม่เข้าเดือนปัจจุบัน · สรุปประจำวัน · คงเหลือ = ยกไปรวม · นำเข้าย้อนหลัง · กล่องยืนยันถูกบล็อก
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
async function answer(pg){ for(let i=0;i<6;i++){ let t=''; for(let w=0;w<15;w++){ await sleep(150); t=await pg.evaluate(()=>{ const l=document.getElementById('ui-dialog'); return l&&l.style.display!=='none'?'y':''; }); if(t) break; } if(!t) break;
  const bt=await pg.$('#ui-dialog button:has-text("ยืนยัน"), #ui-dialog button:has-text("ตกลง")'); await bt.click(); } await sleep(300); }
const CHECK=([dk])=>{ const S='สรุปประจำวัน', n=v=>Number(String(v==null?'':v).replace(/,/g,''))||0, out={};
  const d=db[dk]; const row=(m,t)=>(d.data[m]||[]).find(x=>x&&x.ticket===t)||{};
  out.r801=['type','newTicket','newBook','newAmount'].map(f=>row('สิงหาคม','801')[f]).join('/'); out.r902=['type','newTicket'].map(f=>row('กันยายน','902')[f]).join('/'); out.r303=row('ตุลาคม','303').type;
  out.s1=d.data[S][1].count+'/'+d.data[S][1].amount; out.sor2=d.sor2&&(d.sor2.mn+' '+d.sor2.n+' '+d.sor2.amt);
  const sum=k=>db[k].months.filter(Boolean).reduce((t,m)=>({a:roundMoney(t.a+getMonthCarriedBalance(k,m)),c:t.c+getMonthCarriedCount(k,m)}),{a:0,c:0});
  out.nov=getMonthCarriedBalance(dk,'พฤศจิกายน')+'/'+getMonthCarriedCount(dk,'พฤศจิกายน');
  ['2026-11-19','2026-11-20'].forEach(k=>{ const s=db[k].data[S], c=sum(k); out['bal'+k.slice(-2)]=n(s[3].amount)+'/'+n(s[3].count); out['sum'+k.slice(-2)]=c.a+'/'+c.c; out['ym'+k.slice(-2)]=n(s[0].amount)+'/'+n(s[0].count); });
  out.s1raw=String(d.data[S][1].amount); out.ps=!!d.pledgeSor2; if(typeof updateSummaryColumn==='function'&&typeof currentDate!=='undefined'&&currentDate===dk){ updateSummaryColumn(); out.s1after=d.data[S][1].count+'/'+d.data[S][1].amount; } else out.s1after=out.s1; return out; };

(async()=>{
  const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
  const cases=[
    ['รวมท้ายน้อยกว่าแถว (อ่านเกิน 1 บรรทัด)',Object.assign({},P,{total:{n:3,amt:6801.2}}),'3/6801.2',true],
    ['ไม่พบบรรทัดรวม',Object.assign({},P,{total:null}),'4/6801.5',false]];
  for(const [name,PP,exp,hasTot] of cases){
    const pg=await page(b,false);
    const lbl=await pg.evaluate(PP=>{ currentDate='2026-11-19'; renderTable(); openSor2Modal(); window.__sor2.test(PP,'2026-11-19'); const al=document.getElementById('s2-alert'); if(al) al.classList.remove('on'); return document.getElementById('s2-sum').textContent; },PP);
    await pg.evaluate(()=>sor2Commit()); await sleep(300);
    await pg.evaluate(()=>{ currentDate='2026-11-20'; syncBroughtForwardForDate('2026-11-20',false); renderTable(); });
    const r=await pg.evaluate(CHECK,['2026-11-19']);
    const pb=await pg.evaluate(()=>{ currentDate='2026-11-19'; renderTable(); window.cvOpenPledge(); const m=document.getElementById('pb-modal'); const t=m?m.innerText.replace(/\s+/g,' '):''; const c=m&&m.querySelector('.cv-x,.cv-close,button'); return t; });
    console.log('   ที่มา',(pb.match(/ต่อ\/เปลี่ยนตั๋ว.{0,120}/)||[''])[0]);
    const want=exp.split('/'); console.log('   ',name,JSON.stringify({s1:r.s1,sor2:r.sor2,bal19:r.bal19,sum19:r.sum19}));
    ok(lbl.includes('ตั้งยอด "รับจำนำ" ในสรุปประจำวันเป็น '+want[0]+' ราย')&&(hasTot?lbl.includes('ตามยอดรวมท้าย สธ.2'):lbl.includes('ไม่พบยอดรวมท้าย')),'['+name+'] ป้ายติ๊กบอกยอดที่จะตั้ง');
    ok(r.s1===exp,'['+name+'] สรุปประจำวัน "รับจำนำ" = '+exp+' (ได้ '+r.s1+')');
    ok(r.s1after===exp,'['+name+'] คำนวณสรุปใหม่แล้วยังเป็น '+exp);
    ok(r.sor2==='พฤศจิกายน '+want[0]+' '+want[1],'['+name+'] ยอดบวกช่องเดือนพฤศจิกายน = '+exp+' (ได้ '+r.sor2+')');
    ok(r.bal19===r.sum19,'['+name+'] คงเหลือ = ยกไปรวม ('+r.bal19+' vs '+r.sum19+')');
    ok(r.ym20===r.bal19&&r.bal20===r.sum20,'['+name+'] วันถัดไปยอดต่อเนื่อง');
    ok(/ต่อ\/เปลี่ยนตั๋ว \(ส\/พ\/ผ\) ออกตั๋วใหม่แทนตั๋วเดิม 2 ราย/.test(pb)&&(hasTot?/ต่างจากที่อ่านได้ บัญชีใช้ยอดรวมท้าย สธ.2 -1 ราย/.test(pb):!/ต่างจากที่อ่านได้/.test(pb)),'['+name+'] หน้าที่มาของยอดรับจำนำ: ต่อตั๋วนับจากแถว (2 ราย) + บอกส่วนต่างยอดรวม');
    ok(r.r801==='ถ/9001/230/2500.4','['+name+'] ยังเติมข้อมูลตั๋วจากแถวที่อ่านได้ตามเดิม');
    ok(!pg.errs.length,'['+name+'] ไม่มี error '+pg.errs.join('|')); await pg.close(); }
  { /* ตัวอ่าน: คำว่า "รวม" ในรายละเอียดทรัพย์ต้องไม่ถูกนับเป็นยอดรวม · ใช้บรรทัดที่มี "ราย"+"บาท" */
    const pg=await page(b,false);
    const r=await pg.evaluate(async()=>{ const I=(s,x,y)=>({str:s,transform:[1,0,0,1,x,y]});
      const pg1=[I('ส 801/8',70,700),I('9001/230',100,700),I('รวม',200,700),I('5',350,700),I('35,000.00',450,700),
                 I('9002/230',100,680),I('2',350,680),I('1,000.00',450,680),
                 I('รวม',200,600),I('ราย',379,600),I('2',348,600),I('36,000.00',413,600),I('บาท',491,600),
                 I('ตั้งแต่ต้นเดือนรวม',150,580),I('50',225,580),I('ราย',269,580),I('900,000.00',294,580),I('บาท',392,580)];
      const orig=window.__ensurePdfjs; window.__ensurePdfjs=async()=>({getDocument:()=>({promise:Promise.resolve({numPages:1,getPage:async()=>({getTextContent:async()=>({items:pg1})})})})});
      try{ const P=await window.__sor2.parse(new ArrayBuffer(8)); return {rows:P.rows.length,total:P.total,month:P.month}; } finally{ window.__ensurePdfjs=orig; } });
    console.log('   parse',JSON.stringify(r));
    ok(r.total&&r.total.n===2&&r.total.amt===36000,'[ตัวอ่าน] ไม่หยิบ "รวม" ในรายละเอียดทรัพย์ · ใช้บรรทัดยอดรวมจริง');
    ok(r.month&&r.month.n===50,'[ตัวอ่าน] ยอดตั้งแต่ต้นเดือนอ่านได้');
    ok(!pg.errs.length,'[ตัวอ่าน] ไม่มี error '+pg.errs.join('|')); await pg.close(); }
  await b.close(); console.log(fail?'❌ FAIL '+fail:'✅ ผ่านทั้งหมด'); process.exit(fail?1:0);
})();
