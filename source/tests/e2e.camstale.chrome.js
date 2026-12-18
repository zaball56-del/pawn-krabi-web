// กล้องมือถือ: ตัวอ่านบาร์โค้ดของเบราว์เซอร์ "ตาย" หลังเปิดหน้าทิ้งไว้นาน (error ทันที / อ่านไม่เจอเงียบ ๆ) → ไม่ต้องรีเฟรช (แก้บั๊ค 18 ธ.ค. 69)
const {chromium}=require('playwright'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const path=require('path'); const FILE=process.env.FILE||path.join(__dirname,'../../index.html');
let fail=0; const ok=(c,m)=>{ if(!c){fail++;console.log('FAIL',m);} else console.log('ok  ',m); };
function bc(book,t,yy='70'){ let s=yy+'0'+String(book).padStart(4,'0')+String(t).padStart(5,'0'); let c=0; for(let i=0;i<12;i++) c+=(+s[i])*(i%2?3:1); return s+((10-c%10)%10); }
(async()=>{ const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:390,height:780},isMobile:true,hasTouch:true});
 await ctx.addInitScript(()=>{ window.__camQ=[]; window.__dead=''; window.__made=0;
  window.BarcodeDetector=class{ constructor(){ this.born=++window.__made; this.dieMode=null; } async detect(){ if(window.__dead&&!this.dieMode&&this.born<=window.__deadUpTo) this.dieMode=window.__dead;
     if(this.dieMode==='throw') throw new DOMException('Barcode detection service unavailable.','NotSupportedError'); if(this.dieMode==='empty') return [];
     const v=window.__camQ[0]; return v?[{rawValue:v}]:[]; } static async getSupportedFormats(){ return ['ean_13']; } };
  const md=navigator.mediaDevices||{}; md.getUserMedia=async()=>{ const c=document.createElement('canvas'); c.width=64;c.height=64; const x=c.getContext('2d'); let n=0; setInterval(()=>{ n++; x.fillStyle=n%2?'#123456':'#654321'; x.fillRect(0,0,64,64); },50); return c.captureStream(10); }; try{ Object.defineProperty(navigator,'mediaDevices',{value:md,configurable:true}); }catch(e){} });
 const pg=await ctx.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e).slice(0,160))); pg.on('dialog',d=>d.accept());
 await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort()); await pg.goto('file://'+FILE,{waitUntil:'domcontentloaded'}); await sleep(3000);
 await pg.evaluate(()=>{ document.querySelectorAll('#login-modal').forEach(e=>e.style.display='none'); const ac=document.getElementById('app-container'); ac.classList.remove('hidden'); ac.style.display='flex'; goPage('ledger'); });
 const val=()=>pg.evaluate(()=>document.getElementById('qs-ticket').value);
 const scanIn=async(code,wait)=>{ await pg.evaluate((code)=>{ document.getElementById('qs-ticket').value=''; window.__camQ=[code]; window.__camOpen('qs-ticket'); },code); await sleep(wait); const v=await val(); await pg.evaluate(()=>{ window.__camQ=[]; const x=document.getElementById('cam-x'); if(document.getElementById('cam-ov').classList.contains('on')) x.click(); }); return v; };
 await pg.evaluate(()=>{ openQuickScanModal(); }); await sleep(800);
 ok(await scanIn(bc(264,445),2500)==='445','1 สแกนครั้งแรกได้ปกติ');
 // 2 ตัวอ่านเดิม error ทันที (บริการถูกปิด) → เปิดกล้องใหม่ต้องอ่านได้
 await pg.evaluate(()=>{ window.__deadUpTo=window.__made; window.__dead='throw'; });
 ok(await scanIn(bc(264,446),2500)==='446','2 ตัวอ่านเดิม error → เปิดกล้องใหม่ = สร้างตัวอ่านใหม่ อ่านได้');
 // 3 ตัวอ่านตายระหว่างเปิดกล้องค้าง (error) → ไม่ต้องปิดเปิดกล้อง
 await pg.evaluate(()=>{ window.__dead=''; document.getElementById('qs-ticket').value=''; window.__camOpen('qs-ticket'); }); await sleep(800);
 await pg.evaluate((c)=>{ window.__deadUpTo=window.__made; window.__dead='throw'; window.__camQ=[c]; },bc(264,447)); await sleep(2500);
 ok(await val()==='447','3 ตัวอ่านแจ้ง error ระหว่างเปิดกล้องค้าง → สร้างใหม่เอง อ่านต่อได้');
 await pg.evaluate(()=>{ window.__camQ=[]; if(document.getElementById('cam-ov').classList.contains('on')) document.getElementById('cam-x').click(); window.__dead=''; });
 // 4 ตัวอ่านตายแบบเงียบ (คืนว่างตลอด) ระหว่างเปิดกล้อง → ภายใน ~8 วิ สร้างใหม่แล้วอ่านได้
 await pg.evaluate(()=>{ document.getElementById('qs-ticket').value=''; window.__camOpen('qs-ticket'); }); await sleep(800);
 await pg.evaluate((c)=>{ window.__deadUpTo=window.__made; window.__dead='empty'; window.__camQ=[c]; },bc(264,448)); await sleep(11000);
 ok(await val()==='448','4 ตัวอ่านอ่านไม่เจอเงียบ ๆ → สร้างใหม่เองภายใน 8 วิ อ่านได้');
 await pg.evaluate(()=>{ window.__camQ=[]; if(document.getElementById('cam-ov').classList.contains('on')) document.getElementById('cam-x').click(); });
 // 5 เสียง: AudioContext ถูกพัก → ยิงแล้วสั่งเปิดคืน
 const au=await pg.evaluate(async()=>{ window.__scanReadBeep(true); const c=window.__scanAC; if(!c) return 'none'; await c.suspend(); window.__scanReadBeep(true); await new Promise(r=>setTimeout(r,300)); return c.state; });
 ok(au==='running'||au==='none','5 เสียงอ่านบาร์โค้ด: ถูกพักแล้วเปิดคืน ('+au+')');
 ok(!errs.length,'6 ไม่มี error '+JSON.stringify(errs));
 await b.close(); console.log(fail?'FAILED '+fail:'ALL PASS'); process.exit(fail?1:0); })();
