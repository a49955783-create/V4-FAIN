let leaders = [], officers = [], managers = [], ncos = [], units = [], snapshots = [];
let startTime = '', endTime = '';

function showToast(msg, type='info', duration=2500){
  const wrap = document.getElementById('toastWrap');
  const el = document.createElement('div'); el.className = 'toast ' + type; el.innerText = msg;
  wrap.appendChild(el); requestAnimationFrame(()=> el.classList.add('show'));
  setTimeout(()=> { el.classList.remove('show'); setTimeout(()=> el.remove(), 200); }, duration);
}

document.addEventListener('DOMContentLoaded', ()=>{
  setTimeout(()=>{ document.getElementById('intro').style.display='none'; document.getElementById('app').style.display='block'; }, 1400);

  document.getElementById('addLeaderBtn').addEventListener('click', ()=>{ const v = document.getElementById('leaderInput').value.trim(); if(!v) return; leaders.push(v); document.getElementById('leaderInput').value=''; renderAll(); showToast('أضيفت قيادة','success'); });
  document.getElementById('addOfficerBtn').addEventListener('click', ()=>{ const v = document.getElementById('officerInput').value.trim(); if(!v) return; officers.push(v); document.getElementById('officerInput').value=''; renderAll(); showToast('أضيف ضابط','success'); });
  document.getElementById('addManagerBtn').addEventListener('click', ()=>{ const name = document.getElementById('managerName').value.trim(); const code = document.getElementById('managerCode').value.trim(); if(!name && !code) return; managers.push({name,code}); document.getElementById('managerName').value=''; document.getElementById('managerCode').value=''; renderAll(); showToast('أضيف مسؤول الفترة','success'); });
  document.getElementById('addNcoBtn').addEventListener('click', ()=>{ const name = document.getElementById('ncoName').value.trim(); const code = document.getElementById('ncoCode').value.trim(); if(!name && !code) return; ncos.push({name,code}); document.getElementById('ncoName').value=''; document.getElementById('ncoCode').value=''; renderAll(); showToast('أضيف ضابط صف','success'); });

  document.getElementById('addUnitRow').addEventListener('click', () => addUnitRow());
  document.getElementById('setStartBtn').addEventListener('click', setStartTime);
  document.getElementById('setEndBtn').addEventListener('click', setEndTime);
  document.getElementById('copyBtn').addEventListener('click', ()=>{ copyResult(); showToast('تم النسخ','success'); });
  document.getElementById('saveSnapshotBtn').addEventListener('click', saveSnapshot);

  // OCR
  document.getElementById('uploadBtn').addEventListener('click', ()=> document.getElementById('fileInput').click());
  document.getElementById('uploadBox').addEventListener('paste', handlePasteInBox);
  document.getElementById('uploadBox').addEventListener('click', ()=> document.getElementById('fileInput').click());
  document.getElementById('fileInput').addEventListener('change', e=> { if(e.target.files && e.target.files[0]) handleFile(e.target.files[0]); e.target.value=''; });

  document.getElementById('pasteToResult').addEventListener('click', ()=> { const t = document.getElementById('extractedText').value.trim(); if(t){ appendToResult(t); showToast('تم النقل','success'); updateResult(); } });
  document.getElementById('clearExtracted').addEventListener('click', ()=> { document.getElementById('extractedText').value=''; });

  document.getElementById('modalCancel').addEventListener('click', closeModal);
  document.getElementById('modalClose').addEventListener('click', closeModal);
  document.getElementById('modalSave').addEventListener('click', saveModal);
  document.getElementById('addModalPartner').addEventListener('click', addModalPartner);

  ['opsName','opsCode','opsDeputy','opsDeputyCode'].forEach(id=> { const el=document.getElementById(id); if(el) el.addEventListener('input', updateResult); });

  addUnitRow(); renderAll();
});

function renderPillsCodes(id, arr){
  const wrap = document.getElementById(id); wrap.innerHTML='';
  arr.forEach((v,i)=>{
    const d = document.createElement('div'); d.textContent = typeof v==='string'? v : (v.name? `${v.name} | ${v.code}` : v.code || '');
    const b = document.createElement('button'); b.textContent='حذف'; b.onclick = ()=> { arr.splice(i,1); renderAll(); showToast('تم الحذف','success'); };
    d.appendChild(b); wrap.appendChild(d);
  });
}

function addUnitRow(u){
  const unit = u || { code:'', status:'في الخدمة', loc:'لا شي', type:'لا شي', partners:[], speedOpt:'' };
  units.push(unit); renderUnits(); updateResult();
}
function renderUnits(){
  const wrap = document.getElementById('unitsList'); wrap.innerHTML='';
  units.forEach((u,i)=>{
    const row = document.createElement('div'); row.className='unit-row'; row.dataset.index = i;
    const ccol = document.createElement('div'); ccol.className='col'; const codeIn = document.createElement('input'); codeIn.value = u.code; codeIn.placeholder='الكود'; codeIn.addEventListener('input', (e)=> { units[i].code = e.target.value; updateResult(); }); ccol.appendChild(codeIn);
    const scol = document.createElement('div'); scol.className='col small'; const selS = document.createElement('select'); ['في الخدمة','مشغول','مشغول - اختبار','مشغول - تدريب','مشغول حالة موجه 10'].forEach(opt => { const o=document.createElement('option'); o.value=o.textContent=opt; if(u.status===opt) o.selected=true; selS.appendChild(o); }); selS.addEventListener('change', e=> { units[i].status = e.target.value; updateResult(); }); scol.appendChild(selS);
    const lcol = document.createElement('div'); lcol.className='col small'; const selL = document.createElement('select'); ['لا شي','الشمال','الوسط','الشرق','الجنوب','ساندي','بوليتو'].forEach(opt => { const o=document.createElement('option'); o.value=o.textContent=opt; if(u.loc===opt) o.selected=true; selL.appendChild(o); }); selL.addEventListener('change', e=> { units[i].loc = e.target.value; updateResult(); }); lcol.appendChild(selL);
    const tcol = document.createElement('div'); tcol.className='col small'; const selT = document.createElement('select'); ['لا شي','سبيد يونت','دباب','الهلي'].forEach(opt => { const o=document.createElement('option'); o.value=o.textContent=opt; if(u.type===opt) o.selected=true; selT.appendChild(o); }); selT.addEventListener('change', e=> { units[i].type = e.target.value; updateResult(); renderUnits(); }); tcol.appendChild(selT);
    const pcol = document.createElement('div'); pcol.className='col'; pcol.innerHTML = u.partners && u.partners.length ? u.partners.join(' + ') : '-';
    const act = document.createElement('div'); act.className='actions';
    const editBtn = document.createElement('button'); editBtn.className='muted'; editBtn.textContent='تعديل'; editBtn.addEventListener('click', ()=> openModal(i));
    const addP = document.createElement('button'); addP.className='primary'; addP.textContent='أضف شريك'; addP.addEventListener('click', ()=> { const p = prompt('أدخل كود الشريك'); if(p){ units[i].partners.push(p); renderUnits(); updateResult(); showToast('أضيف شريك','success'); } });
    const delBtn = document.createElement('button'); delBtn.className='muted'; delBtn.textContent='حذف'; delBtn.addEventListener('click', ()=> { if(confirm('هل تريد حذف هذه الوحدة؟')){ units.splice(i,1); renderUnits(); updateResult(); showToast('تم الحذف','success'); } });
    act.appendChild(editBtn); act.appendChild(addP); act.appendChild(delBtn);
    row.appendChild(ccol); row.appendChild(scol); row.appendChild(lcol); row.appendChild(tcol); row.appendChild(pcol); row.appendChild(act);
    wrap.appendChild(row);
  });
}

let modalIndex = null;
function openModal(i){
  modalIndex = i;
  const u = units[i];
  document.getElementById('modalCode').value = u.code || '';
  document.getElementById('modalStatus').value = u.status || 'في الخدمة';
  document.getElementById('modalLocation').value = u.loc || 'لا شي';
  document.getElementById('modalType').value = u.type || 'لا شي';
  document.getElementById('modalSpeed').value = u.speedOpt || '';
  const wrap = document.getElementById('modalPartnersList'); wrap.innerHTML='';
  (u.partners||[]).forEach((p,idx)=>{ const d = document.createElement('div'); d.textContent = p; const b = document.createElement('button'); b.textContent='حذف'; b.onclick = ()=> { units[modalIndex].partners.splice(idx,1); openModal(modalIndex); }; d.appendChild(b); wrap.appendChild(d); });
  document.getElementById('modalPartnersWrap').style.display = u.partners && u.partners.length ? 'block' : 'none';
  document.getElementById('modalSpeedWrap').style.display = (u.type==='سبيد يونت') ? 'block' : 'none';
  document.getElementById('modal').setAttribute('aria-hidden','false');
}
function closeModal(){ document.getElementById('modal').setAttribute('aria-hidden','true'); modalIndex = null; }
function addModalPartner(){ const v=document.getElementById('modalPartnerInput').value.trim(); if(!v) return; units[modalIndex].partners.push(v); document.getElementById('modalPartnerInput').value=''; openModal(modalIndex); updateResult(); showToast('أضيف شريك','success'); }
function saveModal(){ if(modalIndex===null) return; const code=document.getElementById('modalCode').value.trim(); const status=document.getElementById('modalStatus').value; const loc=document.getElementById('modalLocation').value; const type=document.getElementById('modalType').value; const speed=document.getElementById('modalSpeed').value; units[modalIndex].code=code; units[modalIndex].status=status; units[modalIndex].loc=loc; units[modalIndex].type=type; units[modalIndex].speedOpt=speed; document.getElementById('modal').setAttribute('aria-hidden','true'); renderUnits(); updateResult(); showToast('تم الحفظ','success'); }

function setStartTime(){ if(!startTime){ startTime=new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'}); document.getElementById('startTimeText').innerText='وقت الاستلام: '+startTime; updateResult(); showToast('تم تسجيل وقت الاستلام'); } }
function setEndTime(){ endTime=new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'}); document.getElementById('endTimeText').innerText='وقت التسليم: '+endTime; updateResult(); showToast('تم تسجيل وقت التسليم'); }

function formatManager(m){ return m.name? `${m.name}${m.code? ' | '+m.code : ''}` : (m.code||'-'); }
function formatNco(n){ return n.name? `${n.name}${n.code? ' | '+n.code : ''}` : (n.code||'-'); }

function updateResult(){
  const ops = document.getElementById('opsName').value.trim();
  const opsCode = document.getElementById('opsCode').value.trim();
  const dep = document.getElementById('opsDeputy').value.trim();
  const depCode = document.getElementById('opsDeputyCode')?document.getElementById('opsDeputyCode').value.trim() : '';
  const lines = [];
  lines.push('📌 استلام العمليات');
  lines.push(`اسم العمليات : ${ops}${opsCode? ' | '+opsCode : ''}`);
  lines.push(`النائب مركز العمليات : ${dep}${depCode? ' | '+depCode : ''}`);
  lines.push(''); lines.push('القيادات'); lines.push(leaders.length? leaders.join(' - '): '-');
  lines.push(''); lines.push('الضباط'); lines.push(officers.length? officers.join(' - '): '-');
  lines.push(''); lines.push('مسؤول فترة'); lines.push(managers.length? managers.map(formatManager).join(' , ') : '-');
  lines.push(''); lines.push('ضباط الصف'); lines.push(ncos.length? ncos.map(formatNco).join(' , ') : '-');
  lines.push(''); lines.push('توزيع الوحدات');
  const general = units.map(u=>{ const base = u.code || '-'; const parts = [base]; if(u.type && u.type!=='لا شي') parts.push(u.type); if(u.loc && u.loc!=='لا شي') parts.push(u.loc); if(u.status && u.status!=='في الخدمة') parts.push(u.status); if(u.partners && u.partners.length) parts.push(u.partners.join(' + ')); return parts.join(' | '); });
  if(general.length) general.forEach(g=> lines.push(g)); else lines.push('-');
  lines.push(''); lines.push('وحدات سبيد يونت'); const sp = units.filter(u=> u.type==='سبيد يونت'); if(sp.length) sp.forEach(s=> lines.push(`${s.code}${s.loc && s.loc!=='لا شي'? ' | '+s.loc : ''}${s.speedOpt? ' | '+s.speedOpt : ''}`)); else lines.push('-');
  lines.push(''); lines.push('وحدات دباب'); const tk = units.filter(u=> u.type==='دباب'); if(tk.length) tk.forEach(t=> lines.push(t.code)); else lines.push('-');
  lines.push(''); lines.push('وحدات الهلي'); const helis = units.filter(u=> u.type==='الهلي' && ( (u.loc && u.loc!=='لا شي') || (u.status && u.status!=='في الخدمة') )); if(helis.length) helis.forEach(h=> lines.push(`${h.code}${h.loc && h.loc!=='لا شي'? ' | '+h.loc : ''}${h.status && h.status!=='في الخدمة'? ' | '+h.status : ''}`)); else lines.push('-');
  lines.push(''); lines.push('وقت الاستلام: '+(startTime||'—')); lines.push('وقت التسليم: '+(endTime||'—')); lines.push(''); lines.push('تم التسليم إلى :'); document.getElementById('resultArea').innerText = lines.join('\n');
}

function copyResult(){ const range = document.createRange(); range.selectNodeContents(document.getElementById('resultArea')); const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range); document.execCommand('copy'); showToast('تم النسخ','success'); }

function saveSnapshot(){ const txt = document.getElementById('resultArea').innerText.trim(); if(!txt) return; snapshots.push({ts:new Date().toISOString(), text:txt}); renderSnapshots(); showToast('تم حفظ نسخة','success'); }
function renderSnapshots(){ const s = document.getElementById('snapshots'); if(!s) return; s.innerHTML=''; snapshots.forEach((sn,i)=>{ const d = document.createElement('div'); d.className='unit-row'; d.innerHTML = `<div class="col">${sn.ts}</div><div class="col">${sn.text.slice(0,120).replace(/\n/g,' ')}...</div><div class="actions"><button class="muted" onclick="loadSnapshot(${i})">عرض</button><button class="muted" onclick="deleteSnapshot(${i})">حذف</button></div>`; s.appendChild(d); }); }
function loadSnapshot(i){ document.getElementById('resultArea').innerText = snapshots[i].text; showToast('تم تحميل النسخة','success'); }
function deleteSnapshot(i){ snapshots.splice(i,1); renderSnapshots(); showToast('تم حذف النسخة','success'); }

async function runOCR(fileBlob, onProgress){ const { createWorker } = Tesseract; const worker = createWorker({ logger: m => { if(onProgress) onProgress(m); } }); await worker.load(); await worker.loadLanguage('ara+eng'); await worker.initialize('ara+eng'); const { data: { text } } = await worker.recognize(fileBlob); await worker.terminate(); return text; }
async function handleFile(file){ if(!file) return; document.getElementById('ocrError').style.display='none'; const progressWrap = document.getElementById('progressWrap'); const progressFill = document.getElementById('progressFill'); const progressText = document.getElementById('progressText'); progressWrap.style.display='block'; progressFill.style.width='0%'; progressText.innerText='0%'; try{ const onProgress = (m)=>{ if(m && typeof m.progress === 'number'){ const p=Math.round(m.progress*100); progressFill.style.width = p + '%'; progressText.innerText = p + '% — ' + (m.status||''); } }; const text = await runOCR(file, onProgress); progressFill.style.width='100%'; progressText.innerText='100%'; if(!text || text.trim().length < 3){ document.getElementById('ocrError').innerText = '⚠️ فشل في قراءة النص. جرّب صورة أوضح.'; document.getElementById('ocrError').style.display = 'block'; showToast('فشل قراءة النص — جرّب صورة أوضح','error',4000); } else { showToast('تم استخراج النص','success',2200); document.getElementById('extractedText').value = text.trim(); const codes = Array.from(new Set((text.match(/\d{2,6}/g) || []))); codes.forEach(c=>{ if(!units.some(u=> u.code===c)){ units.push({code:c, status:'في الخدمة', loc:'لا شي', type:'لا شي', partners:[], speedOpt:''}); } }); renderUnits(); updateResult(); } }catch(err){ console.error(err); document.getElementById('ocrError').innerText = '⚠️ فشل في قراءة النص. جرّب صورة أوضح.'; document.getElementById('ocrError').style.display = 'block'; showToast('حصل خطأ أثناء التحليل','error',3500); } finally{ setTimeout(()=>{ progressWrap.style.display='none'; progressFill.style.width='0%'; progressText.innerText=''; }, 900); } }
async function handlePasteInBox(e){ if(!e.clipboardData) return; const items = e.clipboardData.items; for(const it of items){ if(it.type.indexOf('image') !== -1){ const blob = it.getAsFile(); if(blob) await handleFile(blob); } } }
function renderAll(){ renderPillsCodes('leaders',leaders); renderPillsCodes('officers',officers); renderPillsCodes('managers',managers); renderPillsCodes('ncos',ncos); renderUnits(); renderSnapshots(); updateResult(); }
