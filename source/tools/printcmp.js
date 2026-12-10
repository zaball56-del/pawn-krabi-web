// เทียบงานพิมพ์ก่อน-หลังแก้ (ตารางรักษาของ + ตารางเขียนตั๋ว) ด้วยข้อมูลจำลองชุดเดียวกัน
// ใช้: node source/tools/printcmp.js <index ก่อนแก้.html> <index หลังแก้.html> <โฟลเดอร์ผล>
// ผล: <out>/{before,after}/{ledger,tkw}.pdf + ภาพ PNG ทีละหน้า + <out>/report.md · exit 0 เสมอ (ต่างได้ถ้าตั้งใจ)
// ต้องมี: playwright (npm) · Google Chrome ที่ /usr/bin/google-chrome · pdftoppm (poppler-utils)
const {chromium}=require('playwright'); const fs=require('fs'); const path=require('path'); const {execFileSync}=require('child_process');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const [A,B,OUT]=process.argv.slice(2).map(p=>p&&path.resolve(p));
if(!A||!B||!OUT){ console.error('usage: printcmp.js before.html after.html outdir'); process.exit(2); }
const CHROME=process.env.CHROME||'/usr/bin/google-chrome';

async function open(b,file){
  const pg=await (await b.newContext({viewport:{width:1366,height:900},timezoneId:'Asia/Bangkok'})).newPage(); pg.errs=[];
  pg.on('pageerror',e=>pg.errs.push(String(e))); pg.on('dialog',d=>d.accept().catch(()=>{}));
  await pg.addInitScript(()=>{ const D=Date, t=new D('2026-11-20T10:00:00+07:00').getTime(); window.Date=class extends D{ constructor(...a){ super(...(a.length?a:[t])); } static now(){ return t; } }; });
  await pg.route('**/*',r=>{ const u=r.request().url(); (u.startsWith('file:')||u.startsWith('data:')||u.startsWith('blob:'))?r.continue():r.abort(); });
  await pg.goto('file://'+file,{waitUntil:'domcontentloaded'}); await sleep(2500);
  await pg.evaluate(()=>{ document.querySelectorAll('#login-modal').forEach(e=>e.style.display='none'); const ac=document.getElementById('app-container'); ac.classList.remove('hidden'); ac.style.display='flex'; });
  return pg;
}
async function ledger(b,file,pdf){
  const pg=await open(b,file);
  await pg.evaluate(()=>{ Object.keys(db).forEach(k=>delete db[k]); currentDate='2026-11-20'; const d=getCurrentDayData();
    const M=['มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน']; d.months=M.slice();
    M.forEach((m,j)=>{ d.data[m]=Array.from({length:d.totalRows},(_,i)=>({type:i<45?(i%3?'ถ':'ส'):'',ticket:i<45?String(1000+i*7+j):'',amount:i<45?String(1000+i*37):'',count:'',origIdx:i,timestamp:''})); });
    d.bf=[500000,600000,700000,800000,900000,1000000]; d.bfCount=[50,60,70,80,90,100]; saveDB(); goPage('ledger'); document.getElementById('doc-date').value=currentDate; changeDate(); });
  await sleep(800); await pg.evaluate(()=>openPrintPreview()); await sleep(600);
  await pg.emulateMedia({media:'print'}); await pg.evaluate(()=>window.dispatchEvent(new Event('beforeprint'))); await sleep(500);
  await pg.pdf({path:pdf,format:'A4',landscape:true,preferCSSPageSize:true});
  const e=pg.errs; await pg.context().close(); return e;
}
async function tkw(b,file,pdf){
  const pg=await open(b,file);
  await pg.evaluate(()=>{ Object.keys(db).forEach(k=>delete db[k]); try{ localStorage.removeItem('pawn_tkw_v1'); }catch(e){} currentDate='2026-11-20'; renderTable(); tkwOpen(); }); await sleep(800);
  const vals=[['2512','3,000'],['2513','15000'],['86','500'],['87','1,250.50'],['88','99000']];
  await pg.evaluate(vals=>{ vals.forEach(([t,a],i)=>[[0,t],[1,a]].forEach(([f,v])=>{ const el=document.querySelector(`#tkw-table input[data-g="0"][data-i="${i}"][data-f="${f}"]`); if(!el) return; el.value=v; el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true})); })); },vals);
  await sleep(300); await pg.evaluate(()=>{ try{ var tp=document.getElementById('tkw-tp'); if(tp) tp.classList.remove('on'); }catch(e){} });
  await pg.evaluate(()=>{ try{ document.activeElement&&document.activeElement.blur(); }catch(e){} window.dispatchEvent(new Event('beforeprint')); }); await pg.emulateMedia({media:'print'}); await sleep(400);
  await pg.pdf({path:pdf,format:'A4',landscape:true,preferCSSPageSize:true});
  const e=pg.errs; await pg.context().close(); return e;
}
function pngs(pdf,dir,tag){ execFileSync('pdftoppm',['-r','60','-png',pdf,path.join(dir,tag)]); return fs.readdirSync(dir).filter(f=>f.startsWith(tag+'-')&&f.endsWith('.png')).sort(); }

(async()=>{
  const b=await chromium.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage']});
  const lines=['# เทียบงานพิมพ์ก่อน-หลังแก้','','| ตาราง | หน้าก่อน | หน้าหลัง | เหมือน | ต่าง |','|---|---|---|---|---|']; let anyDiff=false; const errs=[];
  for(const side of ['before','after']) fs.mkdirSync(path.join(OUT,side),{recursive:true});
  for(const [name,fn] of [['ledger',ledger],['tkw',tkw]]){
    const r={};
    for(const [side,file] of [['before',A],['after',B]]){ const pdf=path.join(OUT,side,name+'.pdf'); const e=await fn(b,file,pdf); if(e.length) errs.push(side+'/'+name+': '+e.join(' | ')); r[side]=pngs(pdf,path.join(OUT,side),name); }
    let same=0, diff=[]; const n=Math.max(r.before.length,r.after.length);
    for(let i=0;i<n;i++){ const x=r.before[i], y=r.after[i];
      const eq=x&&y&&Buffer.compare(fs.readFileSync(path.join(OUT,'before',x)),fs.readFileSync(path.join(OUT,'after',y)))===0;
      if(eq) same++; else diff.push(i+1); }
    if(diff.length||r.before.length!==r.after.length) anyDiff=true;
    lines.push(`| ${name==='ledger'?'ตารางรักษาของ':'ตารางเขียนตั๋ว'} | ${r.before.length} | ${r.after.length} | ${same} | ${diff.length?'หน้า '+diff.join(', '):'-'} |`);
  }
  await b.close();
  lines.push('', anyDiff?'**มีหน้าที่ต่างกัน** — เปิดภาพใน before/ กับ after/ เทียบดูว่าต่างเฉพาะที่ตั้งใจแก้หรือไม่':'**งานพิมพ์เหมือนเดิมทุกหน้า**');
  if(errs.length) lines.push('','error ในหน้าเว็บระหว่างสร้าง PDF:','```',...errs,'```');
  fs.writeFileSync(path.join(OUT,'report.md'),lines.join('\n')+'\n'); console.log(lines.join('\n'));
  fs.writeFileSync(path.join(OUT,'same.txt'),anyDiff?'diff\n':'same\n');
})().catch(e=>{ console.error(e); process.exit(1); });
