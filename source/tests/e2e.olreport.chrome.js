// รายงานตั๋วออนไลน์แยกตามเลขบัตรประชาชน (15 ธ.ค. 69): เลือกทุกบัตร/บางบัตร · หลายเดือน · สถานะ → ตัวอย่าง → พิมพ์ A4 แนวตั้ง
const {chromium}=require('playwright'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const {execSync}=require('child_process'); const fs=require('fs'); const os=require('os');
const path=require('path'); const FILE=process.env.FILE||path.join(__dirname,'../../index.html');
let fail=0; const ok=(c,m)=>{ if(!c){fail++;console.log('FAIL',m);} else console.log('ok  ',m); };
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const mob of [false,true]){ const tg=mob?' [มือถือ]':' [คอม]';
 const pg=await (await b.newContext(mob?{viewport:{width:360,height:780},isMobile:true,hasTouch:true}:{viewport:{width:1400,height:900}})).newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e).slice(0,200))); pg.on('dialog',d=>d.accept());
 await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await pg.goto('file://'+FILE,{waitUntil:'domcontentloaded'}); await sleep(3500);
 await pg.evaluate(async()=>{ document.querySelectorAll('#login-modal').forEach(e=>e.style.display='none'); const ac=document.getElementById('app-container'); ac.classList.remove('hidden'); ac.style.display='flex'; goPage('ledger');
  currentDate='2026-12-15'; document.getElementById('doc-date').value='2026-12-15'; changeDate();
  db['2026-12-02']={months:['พฤศจิกายน'],data:{'พฤศจิกายน':[{type:'ส',ticket:'25102',amount:30000,book:'1206'}]}};
  const A='3100100000006', B='3100100000014';
  db['2026-12-15'].onl=[
   {id:'a1',t:'24518',b:'1204',a:12000,d:'2026-10-03',m:10,pid:A,name:'นายสมชาย ใจดี'},
   {id:'a2',t:'24611',b:'1204',a:4500,d:'2026-10-18',m:10,pid:A,name:'นายสมชาย ใจดี'},
   {id:'a3',t:'25102',b:'1206',a:30000,d:'2026-11-09',m:11,pid:A,name:'นายสมชาย ใจดี'},
   {id:'b1',t:'24590',b:'1204',a:8000,d:'2026-10-12',m:10,pid:B,name:'นางสาวมาลี ศรีสุข'},
   {id:'b2',t:'25233',b:'1206',a:15500,d:'2026-11-21',m:11,pid:B,name:'นางสาวมาลี ศรีสุข'},
   {id:'b3',t:'25301',b:'1207',a:500,d:'2026-11-28',m:11,pid:B,name:'นางสาวมาลี ศรีสุข',cx:'2026-12-05'},
   {id:'b4',t:'26001',b:'1208',a:7000,d:'2026-12-01',m:12,pid:B,name:'นางสาวมาลี ศรีสุข'}];
  window.print=function(){ window.__printed=(window.__printed||0)+1; };
  olOpen(); });
 await sleep(400);
 ok(await pg.isVisible('#ol-tb-rep'),'1 มีแท็บ "รายงาน"'+tg);
 await pg.click('#ol-tb-rep'); await sleep(300);
 const sum=()=>pg.evaluate(()=>[...document.querySelectorAll('#ol-p-rep .olr-sum b')].map(e=>e.textContent));
 let s=await sum();
 ok(s[0]==='2'&&s[1]==='6 ใบ'&&s[2]==='77,000','2 ค่าเริ่มต้น: ทุกบัตร ทุกเดือน ใช้อยู่+จบแล้ว (ไม่นับยกเลิก) '+s);
 // 3 เลือก ต.ค. + พ.ย.
 await pg.click('#ol-p-rep .olr-mg button[data-m="2026-10"]'); await pg.click('#ol-p-rep .olr-mg button[data-m="2026-11"]'); await sleep(200);
 s=await sum(); ok(s[1]==='5 ใบ'&&s[2]==='70,000','3 เลือก ต.ค.+พ.ย. → 5 ใบ 70,000 · '+s);
 // 4 ติ๊กยกเลิก → แสดงแต่ไม่นับ
 await pg.click('#ol-p-rep .olr-ck input[data-c="cx"]'); await sleep(200);
 s=await sum(); ok(s[1]==='5 ใบ','4 ติ๊กยกเลิกออนไลน์ แล้วยอดเท่าเดิม '+s);
 // 5 ตัวอย่างก่อนพิมพ์
 await pg.click('#olr-go'); await sleep(300);
 const pv=await pg.evaluate(()=>document.getElementById('olr-paper').innerText);
 ok(/3-1001-00000-00-6/.test(pv)&&/นายสมชาย ใจดี/.test(pv)&&/3-1001-00000-01-4/.test(pv)&&!/26001/.test(pv),'5 ตัวอย่าง: เลขบัตรเต็ม ชื่อ ไม่มีตั๋วเดือน ธ.ค.');
 ok(/จบแล้ว 2 ธ\.ค\. 69/.test(pv)&&/ยกเลิกออนไลน์ 5 ธ\.ค\. 69/.test(pv)&&/22\.5/.test(pv)&&/ต\.ค\./.test(pv)&&!/ลงชื่อ/.test(pv),'6 สถานะจบแล้ว/ยกเลิก · ดอกเดือนละ 4,500 = 22.5 · ไม่มีช่องลงชื่อ');
 const rows=await pg.evaluate(()=>[...document.querySelectorAll('#olr-paper tbody tr')].map(r=>r.cells[1].textContent).join(','));
 ok(rows==='24590,25233,25301,24518,24611,25102','7 เรียงตามชื่อ (ไม่นับคำนำหน้า) แล้ววันที่ออกตั๋ว '+rows);
 const gt=await pg.evaluate(()=>document.querySelector('#olr-paper .gt').textContent);
 ok(/2 บัตร/.test(gt)&&/5 ใบ/.test(gt)&&/70,000/.test(gt)&&/377\.5/.test(gt),'8 รวมทั้งหมด '+gt);
 // 9 พิมพ์
 await pg.click('#olr-pv-go'); await sleep(500);
 const f=path.join(os.tmpdir(),'olr-'+process.pid+'.pdf'); await pg.pdf({path:f,format:'A4',preferCSSPageSize:true});
 const t=execSync('pdftotext -layout '+f+' -').toString(); const pages=(execSync('pdfinfo '+f).toString().match(/Pages:\s+(\d+)/)||[])[1]; const sz=(execSync('pdfinfo '+f).toString().match(/Page size:\s+([\d.]+) x ([\d.]+)/)||[]); fs.unlinkSync(f);
 ok(await pg.evaluate(()=>window.__printed===1),'9 สั่งพิมพ์ 1 ครั้ง');
 ok(/3-1001-00000-00-6/.test(t)&&/24518/.test(t)&&/70,000/.test(t)&&!/ตัวอย่างก่อนพิมพ์/.test(t)&&!/บัญชีแยกประเภท/.test(t),'10 กระดาษมีแต่รายงาน');
 ok(pages==='1'&&+sz[1]<+sz[2],'11 1 หน้า แนวตั้ง '+pages+' '+sz[1]+'x'+sz[2]);
 await pg.mouse.click(5,5); await sleep(200);
 ok(await pg.evaluate(()=>!document.body.classList.contains('olr-pstatic')&&!document.getElementById('olr-pout-page')),'12 กลับมาใช้งาน → ล้างสำเนาพิมพ์');
 // 13 Ctrl+P ตอนเปิดตัวอย่าง: ไม่เปิดตัวอย่างบัญชีแทรก และพิมพ์รายงาน
 await pg.evaluate(()=>{ if(!document.getElementById('olr-pv').classList.contains('on')) document.getElementById('olr-go').click(); window.dispatchEvent(new Event('beforeprint')); }); await sleep(200);
 const c13=await pg.evaluate(()=>({led:(document.getElementById('print-preview-modal')||{style:{}}).style.display,st:document.body.classList.contains('olr-pstatic')}));
 ok(c13.led!=='flex'&&c13.st,'13 Ctrl+P ตอนดูตัวอย่าง → พิมพ์รายงาน ไม่เปิดตัวอย่างบัญชี '+JSON.stringify(c13));
 await pg.evaluate(()=>window.dispatchEvent(new Event('afterprint'))); await pg.keyboard.press('Escape'); await sleep(500); await pg.keyboard.press('Shift'); await sleep(200);
 ok(await pg.evaluate(()=>!document.getElementById('olr-pv').classList.contains('on')&&document.getElementById('ol-modal').classList.contains('on')),'14 Esc ปิดตัวอย่าง กลับหน้ารายงาน');
 // 15 เลือกบัตร
 await pg.click('#ol-p-rep .olr-seg button[data-a="0"]'); await sleep(200);
 s=await sum(); ok(s[0]==='0'&&await pg.isDisabled('#olr-go'),'15 เลือกบัตรแต่ยังไม่เลือก → ปุ่มกดไม่ได้');
 await pg.fill('#olr-q','0014'); await sleep(200);
 const sg=await pg.evaluate(()=>[...document.querySelectorAll('#olr-sug button')].map(b=>b.textContent));
 ok(sg.length===1&&/มาลี/.test(sg[0]),'16 พิมพ์ 4 หลักท้าย → เจอบัตร '+sg);
 await pg.click('#olr-sug button'); await sleep(200);
 s=await sum(); ok(s[0]==='1'&&s[1]==='2 ใบ'&&s[2]==='23,500','17 เลือก 1 บัตร (ต.ค.+พ.ย.) → 2 ใบ 23,500 · '+s);
 await pg.fill('#olr-q','สมชาย'); await sleep(200); await pg.press('#olr-q','Enter'); await sleep(200);
 s=await sum(); ok(s[0]==='2','18 ค้นชื่อแล้ว Enter → เพิ่มอีกบัตร '+s);
 await pg.click('#ol-p-rep .olr-mg button[data-m=""]'); await sleep(200);
 s=await sum(); ok(s[1]==='6 ใบ','19 กด "ทั้งหมด" → ทุกเดือน '+s);
 // 20 ไม่แตะข้อมูล
 ok(await pg.evaluate(()=>db['2026-12-15'].onl.length>=7&&!db['2026-12-15'].onl.some(x=>x.rep)),'20 ข้อมูลตั๋วออนไลน์ไม่ถูกแก้');
 // 23 แบ่งหน้า A4: ข้อมูลมาก (บัตรละ 12 ใบ × 6 บัตร + บัตรเดียว 70 ใบ)
 await pg.evaluate(()=>{ const L=db['2026-12-15'].onl; let n=0; const pid=i=>'1100'+String(i).padStart(8,'0')+'0';
  for(let c=0;c<6;c++) for(let j=0;j<12;j++) L.push({id:'p'+(n++),t:String(30000+n),b:'1300',a:1000*(j+1),d:'2026-11-'+String(1+j).padStart(2,'0'),m:11,pid:pid(c+1),name:'นาย ทดสอบ'+c});
  for(let j=0;j<70;j++) L.push({id:'q'+j,t:String(40000+j),b:'1400',a:2000,d:'2026-11-'+String(1+(j%28)).padStart(2,'0'),m:11,pid:'1200000000000',name:'นาย ยาวมาก'});
  window.__olRep.state.all=true; window.__olRep.state.ids=[]; window.__olRep.state.mos=[]; window.__olRep.render(); document.getElementById('olr-go').click(); });
 await sleep(500);
 const pp=await pg.evaluate(()=>{ const sh=[...document.querySelectorAll('#olr-paper .olr-sheet')]; return {n:sh.length,over:sh.filter(s=>s.scrollHeight>s.clientHeight+1).length,rows:document.querySelectorAll('#olr-paper tbody tr').length,pno:sh.map(s=>s.querySelector('.pno').textContent),cont:document.querySelectorAll('#olr-paper .gh small').length,hd:document.querySelectorAll('#olr-paper .hd').length,gt:document.querySelectorAll('#olr-paper .gt').length,foot:document.querySelectorAll('#olr-paper tfoot').length}; });
 ok(pp.n>=4&&!pp.over&&pp.rows===7+72+70&&pp.pno[0]==='หน้า 1/'+pp.n&&pp.cont>=1&&pp.hd===1&&pp.gt===1&&pp.foot===9,'23 ตัวอย่างแบ่งเป็น '+pp.n+' แผ่น ไม่มีแผ่นล้น แถวครบ บัตรยาวตัดต่อหน้า '+JSON.stringify(pp));
 await pg.click('#olr-pv-go'); await sleep(500);
 const f2=path.join(os.tmpdir(),'olr2-'+process.pid+'.pdf'); await pg.pdf({path:f2,format:'A4',preferCSSPageSize:true});
 const pages2=+(execSync('pdfinfo '+f2).toString().match(/Pages:\s+(\d+)/)||[])[1]; const t2=execSync('pdftotext -layout '+f2+' -').toString(); fs.unlinkSync(f2);
 ok(pages2===pp.n&&/40069/.test(t2)&&new RegExp('หน้า '+pp.n+'/'+pp.n).test(t2),'24 พิมพ์ได้ '+pages2+' หน้า เท่าตัวอย่าง');
 await pg.mouse.click(5,5); await sleep(200); await pg.keyboard.press('Escape'); await sleep(200);
 if(mob){ const w=await pg.evaluate(()=>{ const t=document.querySelector('#ol-modal .ol-tabs'); const box=document.querySelector('#ol-modal .cv-pn, #ol-modal > div'); return (box?box.scrollWidth<=361:true)&&document.documentElement.scrollWidth<=361&&!!document.querySelector('#ol-tb-rep'); }); ok(w,'21 แท็บเลื่อนได้ ไม่ดันจอกว้างเกิน 360'); }
 ok(!errs.length,'22 ไม่มี error '+JSON.stringify(errs)+tg); await pg.context().close(); }
 // 25–28 ขนาดตัวอักษร 90/130% · ป้ายเดือนไม่มีวันที่ · สถานะ ณ วันที่เปิดบัญชี (แก้บั๊ค 15 ธ.ค. 69)
 for(const z of ['0.9','1.3']){ const pg=await (await b.newContext({viewport:{width:1300,height:950}})).newPage(); await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
  await pg.goto('file://'+FILE,{waitUntil:'domcontentloaded'}); await sleep(3500);
  await pg.evaluate((z)=>{ document.querySelectorAll('#login-modal').forEach(e=>e.style.display='none'); const ac=document.getElementById('app-container'); ac.classList.remove('hidden'); ac.style.display='flex'; goPage('ledger'); currentDate='2026-12-10'; document.getElementById('doc-date').value='2026-12-10'; changeDate();
   const L=[]; for(let j=0;j<150;j++) L.push({id:'q'+j,t:String(40000+j),b:'1400',a:2000,d:'2026-11-'+String(1+(j%28)).padStart(2,'0'),m:11,pid:'1200000000000'.slice(0,12)+(j%5),name:'นาย ก'+(j%5)});
   L.push({id:'z',t:'555',b:'1',a:900,m:9,pid:'3100100000006'}); db['2026-12-10'].onl=L; document.documentElement.style.zoom=z; window.print=()=>{}; olOpen(); document.getElementById('ol-tb-rep').click(); },z);
  await sleep(300); const lab=await pg.evaluate(()=>[...document.querySelectorAll('#ol-p-rep .olr-mg button')].map(x=>x.firstChild.textContent).join('|'));
  await pg.evaluate(()=>document.getElementById('olr-go').click()); await sleep(500);
  const st=await pg.evaluate(()=>{ const sh=[...document.querySelectorAll('#olr-paper .olr-sheet')]; return {n:sh.length,over:sh.filter(s=>s.scrollHeight>s.clientHeight+1).length,s2:document.querySelector('#olr-paper .s2').textContent}; });
  await pg.click('#olr-pv-go'); await sleep(300); const f3=path.join(os.tmpdir(),'olr3-'+process.pid+'.pdf'); await pg.pdf({path:f3,format:'A4',preferCSSPageSize:true});
  const n3=+(execSync('pdfinfo '+f3).toString().match(/Pages:\s+(\d+)/)||[])[1]; fs.unlinkSync(f3);
  ok(!st.over&&st.n===n3&&st.n===7,'25 ขนาดตัวอักษร '+z+': แผ่นไม่ล้น '+st.n+' แผ่น = พิมพ์ '+n3+' หน้า');
  if(z==='0.9'){ ok(/ก\.ย\. \(ไม่มีวันที่\)/.test(lab),'26 ป้ายเดือนตั๋วไม่มีวันที่ '+lab);
   ok(/สถานะ ณ 10 ธ\.ค\. 2569/.test(st.s2),'27 หัวรายงานบอกสถานะ ณ วันที่เปิดบัญชี · '+st.s2);
   await pg.mouse.click(5,5); await pg.evaluate(()=>{ document.documentElement.classList.add('theme-dark'); }); await sleep(200);
   const fl=await pg.evaluate(()=>getComputedStyle(document.querySelector('#olr-paper .olr-sheet')).filter);
   ok(/invert/.test(fl),'28 ธีมมืด: กลับสีหน้าตัวอย่างให้เป็นกระดาษขาว '+fl); }
  await pg.context().close(); }
 // 29 ดัชนีจบแล้วใช้ซ้ำ แต่ยังเห็นรายการบัญชีใหม่ทันทีหลังบันทึก (แก้ช้า 16 ธ.ค. 69)
 { const pg=await (await b.newContext({viewport:{width:1300,height:900}})).newPage(); await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
  await pg.goto('file://'+FILE,{waitUntil:'domcontentloaded'}); await sleep(3500);
  const r=await pg.evaluate(()=>{ document.querySelectorAll('#login-modal').forEach(e=>e.style.display='none'); const ac=document.getElementById('app-container'); ac.classList.remove('hidden'); ac.style.display='flex'; goPage('ledger'); currentDate='2026-12-15'; document.getElementById('doc-date').value='2026-12-15'; changeDate();
   db['2026-12-15'].onl=[{id:'a',t:'777',b:'5',a:6000,d:'2026-11-03',m:11,pid:'3100100000006',name:'ก'}]; olOpen(); document.getElementById('ol-tb-rep').click();
   const s1=document.querySelector('#ol-p-rep .olr-sum').textContent;
   db['2026-12-10']={months:['พฤศจิกายน'],data:{'พฤศจิกายน':[{type:'ถ',ticket:'777',amount:6000,book:'5'}]}}; saveDB();
   document.querySelector('#ol-p-rep .olr-ck input[data-c="end"]').click();
   const s2=document.querySelector('#ol-p-rep .olr-sum').textContent; return {s1,s2}; });
  ok(/1 ใบ/.test(r.s1)&&/0 ใบ/.test(r.s2),'29 บันทึกบัญชีระหว่างเปิดหน้า → ใบนั้นเป็น "จบแล้ว" ทันที '+JSON.stringify(r));
  await pg.context().close(); }
 await b.close(); console.log(fail?'FAILED '+fail:'ALL PASS'); process.exit(fail?1:0); })();
