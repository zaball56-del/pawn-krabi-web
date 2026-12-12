// ปุ่มติดตั้งแอปลงเครื่อง (หน้าแรก) · 12 ธ.ค. 69
const {chromium}=require('playwright'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const path=require('path'); const FILE=process.env.FILE||path.join(__dirname,'../../index.html');
let fail=0; const ok=(c,m)=>{ if(!c){fail++;console.log('FAIL',m);} else console.log('ok  ',m); };
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 const open=async(opt)=>{ const ctx=await b.newContext(opt||{}); const pg=await ctx.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort()); await pg.goto('file://'+FILE,{waitUntil:'domcontentloaded'}); await sleep(3000);
  await pg.evaluate(()=>{ try{ localStorage.removeItem('pawn_install_hide_until'); }catch(e){} document.querySelectorAll('#login-modal').forEach(e=>e.style.display='none'); const ac=document.getElementById('app-container'); if(ac) ac.style.display='flex'; goPage('home'); });
  await sleep(300); return {ctx,pg,errs}; };
 let {ctx,pg,errs}=await open({viewport:{width:1400,height:900}});
 let t=await pg.evaluate(()=>{ const c=document.getElementById('ia-card'), hp=document.getElementById('home-page'), hero=hp.querySelector(':scope > .hp-hero');
  return {on:c.classList.contains('on'),cls:hp.classList.contains('ia-on'),afterHero:hero&&hero.nextElementSibling===c,ch:getComputedStyle(document.getElementById('ch-root')||c).gridRowStart}; });
 ok(t.on&&t.cls&&t.afterHero,'1 คอม: การ์ดติดตั้งอยู่ใต้แถบหัวหน้าแรก '+JSON.stringify(t));
 // 2 ไม่มี prompt → วิธีติดตั้งบนคอม
 t=await pg.evaluate(()=>{ iaInstall(); return document.getElementById('ia-help').innerText; });
 ok(/ติดตั้งบนคอม/.test(t),'2 คอมไม่มีหน้าต่างติดตั้งของเบราว์เซอร์ → บอกวิธีติดตั้งเอง');
 t=await pg.evaluate(()=>{ iaInstall(); return document.getElementById('ia-help').classList.contains('on'); });
 ok(t===false,'2b กดอีกครั้ง = ซ่อนวิธีติดตั้ง');
 t=await pg.evaluate(()=>Math.round(document.getElementById('ia-card').getBoundingClientRect().height));
 ok(t<=56,'2c แถบติดตั้งบรรทัดเดียว สูง '+t+'px');
 // 3 เบราว์เซอร์ส่ง beforeinstallprompt → กดแล้วเรียก prompt()
 t=await pg.evaluate(async()=>{ let called=0; const e=new Event('beforeinstallprompt',{cancelable:true}); e.prompt=()=>{ called++; }; e.userChoice=Promise.resolve({outcome:'dismissed'}); window.dispatchEvent(e);
  iaInstall(); await new Promise(r=>setTimeout(r,50)); return {called,prevented:e.defaultPrevented}; });
 ok(t.called===1&&t.prevented,'3 มีหน้าต่างติดตั้งของเบราว์เซอร์ → กดปุ่มแล้วเปิดหน้าต่างติดตั้ง '+JSON.stringify(t));
 // 4 ซ่อน 30 วัน
 t=await pg.evaluate(()=>{ iaHide(); return {on:document.getElementById('ia-card').classList.contains('on'),cls:document.getElementById('home-page').classList.contains('ia-on'),until:Number(localStorage.getItem('pawn_install_hide_until'))-Date.now()}; });
 ok(!t.on&&!t.cls&&t.until>29*864e5,'4 กด ✕ = ซ่อน 30 วัน และหน้าแรกกลับเป็นแบบเดิม '+JSON.stringify(t));
 // 5 ติดตั้งแล้ว (appinstalled) → ไม่ขึ้นอีก
 t=await pg.evaluate(()=>{ localStorage.removeItem('pawn_install_hide_until'); window.dispatchEvent(new Event('appinstalled')); return {on:document.getElementById('ia-card').classList.contains('on')}; });
 ok(!t.on,'5 ติดตั้งเสร็จ → การ์ดหาย');
 ok(!errs.length,'6 ไม่มี error (คอม) '+JSON.stringify(errs)); await ctx.close();
 // 7 iPhone → วิธีเพิ่มไปยังหน้าจอโฮม
 ({ctx,pg,errs}=await open({viewport:{width:390,height:800},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}));
 t=await pg.evaluate(()=>{ iaInstall(); return {on:document.getElementById('ia-card').classList.contains('on'),h:document.getElementById('ia-help').innerText}; });
 ok(t.on&&/เพิ่มไปยังหน้าจอโฮม/.test(t.h),'7 iPhone: บอกวิธีกดแชร์ → เพิ่มไปยังหน้าจอโฮม');
 ok(!errs.length,'8 ไม่มี error (มือถือ) '+JSON.stringify(errs)); await ctx.close();
 await b.close(); console.log(fail?'FAILED '+fail:'ALL PASS'); process.exit(fail?1:0); })();
