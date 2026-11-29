(() => {
  const $ = id => document.getElementById(id);
  const msg = (id, text) => { if ($(id)) $(id).textContent = text; };
  if (!window.SUPABASE_URL || !window.SUPABASE_PUBLISHABLE_KEY || window.SUPABASE_URL.includes('VOTRE-PROJET')) {
    msg('login-msg', 'Configurez supabase-config.js avec votre URL et clé publishable.'); return;
  }
  const db = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_PUBLISHABLE_KEY);
  let scanner;
  let cachedGuests = []; let tables = [];
  const loginBox = $('login'), dash = $('dashboard');
  async function checkSession() { const {data:{session}} = await db.auth.getSession(); if(session) showDashboard(); }
  async function showDashboard() { const {data,error}=await db.rpc('is_wedding_admin'); if(error||data!==true){msg('login-msg','Accès administrateur refusé');return;} loginBox.classList.add('hidden'); dash.classList.remove('hidden'); await loadGuests(); }
  $('login-btn')?.addEventListener('click', async () => {
    msg('login-msg','Connexion…'); const {error} = await db.auth.signInWithPassword({email:$('email').value,password:$('password').value});
    if(error) msg('login-msg',error.message); else await showDashboard();
  });
  $('logout')?.addEventListener('click', async()=>{await db.auth.signOut();location.reload();});
  async function loadGuests() {
    const {data,error}=await db.from('guests').select('*,wedding_tables(flower_name)').order('created_at',{ascending:false});
    if(error){msg('add-msg',error.message);return;} cachedGuests=data||[];
    const result=await db.from('wedding_tables').select('*').order('table_number'); if(result.error){msg('add-msg',result.error.message);return;} tables=result.data; const reserved=cachedGuests.reduce((n,g)=>n+g.party_size,0); const cap=tables.reduce((n,t)=>n+t.capacity,0); $('stats').textContent=`${cachedGuests.length} invitations · ${reserved}/${cap} places réservées · ${cap-reserved} disponibles · ${cachedGuests.filter(g=>g.checked_in).length} billets validés`; $('rows').innerHTML=''; $('tickets').innerHTML='';
    cachedGuests.forEach(g=>{
      const tr=document.createElement('tr'); tr.innerHTML=`<td>${esc(g.full_name)}</td><td>${g.party_size}</td><td>${esc(g.wedding_tables?.flower_name||'—')}</td><td>${g.checked_in?'Entrée validée':'Non scanné'}</td><td>${g.ticket_code}</td>`; const td=document.createElement('td'); const sel=document.createElement('select'); sel.setAttribute('aria-label','Table de '+g.full_name); tables.forEach(t=>{const o=new Option(t.flower_name,t.id);o.selected=t.id===g.table_id;sel.add(o)}); sel.onchange=async()=>{sel.disabled=true;const {error}=await db.rpc('move_wedding_guest',{p_guest:g.id,p_table:Number(sel.value)});if(error)alert(error.message);await loadGuests();};td.append(sel);tr.append(td);$('rows').appendChild(tr);
      const card=document.createElement('div'); card.className='ticket'; $('tickets').appendChild(card); window.createWeddingTicket(g,tables.find(t=>String(t.id)===String(g.table_id)),card);
    });
  }
  function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  $('add-guests')?.addEventListener('click', async()=>{
    const lines=$('names').value.split(/\n/).map(x=>x.trim()).filter(Boolean); if(!lines.length){msg('add-msg','Entrez au moins un invité.');return;}
    msg('add-msg','Création des invitations…');
    const {data:tables,error:te}=await db.from('wedding_tables').select('*').order('table_number'); if(te){msg('add-msg',te.message);return;}
    const {data:existing,error:ge}=await db.from('guests').select('party_size,table_id');if(ge){msg('add-msg',ge.message);return;}
    const usage={};tables.forEach(t=>usage[t.id]=(existing||[]).filter(g=>g.table_id===t.id).reduce((s,g)=>s+(g.party_size||1),0));
    let created=0, errors=[];
    for(const line of lines){let parts=line.split('|');let name=parts[0].trim();let size=Math.max(1,parseInt(parts[1],10)||1); let table=tables.find(t=>usage[t.id]+size<=t.capacity);
      if(!table){errors.push(name+': capacité insuffisante');continue;}
      const {error}=await db.from('guests').insert({full_name:name,party_size:size,table_id:table.id});
      if(error){errors.push(name+': '+error.message);continue;} usage[table.id]+=size;created++;
    }
    msg('add-msg',`${created} invitation(s) créée(s). ${errors.length?errors.join(' | '):''}`); $('names').value=''; await loadGuests();
  });
  $('refresh')?.addEventListener('click',loadGuests);
  $('print')?.addEventListener('click',()=>window.print());
  $('csv')?.addEventListener('click',()=>{const rows=[['Nom','Places','Table','Code QR','Entrée validée'],...cachedGuests.map(g=>[g.full_name,g.party_size,g.wedding_tables?.flower_name,g.ticket_code,g.checked_in?'Oui':'Non'])];const csv=rows.map(r=>r.map(x=>'"'+String(x??'').replace(/"/g,'""')+'"').join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='invites-megane-fustel.csv';a.click();URL.revokeObjectURL(a.href);});
  $('scan-start')?.addEventListener('click',async()=>{try{scanner=new Html5Qrcode('reader');await scanner.start({facingMode:'environment'},{fps:10,qrbox:250},async text=>{scanner.pause();const {data,error}=await db.rpc('check_in_guest',{p_ticket_code:text});if(error)msg('scan-result','Erreur : '+error.message);else if(data.status==='valid')msg('scan-result',`✅ ${data.guest} · ${data.party_size} place(s) · Table ${data.table}`);else if(data.status==='already_checked_in')msg('scan-result',`⚠️ Billet déjà validé : ${data.guest}`);else msg('scan-result','❌ Billet invalide');await loadGuests();setTimeout(()=>{try{scanner.resume()}catch{}},2500);});}catch(e){msg('scan-result','Caméra inaccessible : '+e);}});
  $('scan-stop')?.addEventListener('click',async()=>{if(scanner){try{await scanner.stop();scanner.clear()}catch{} scanner=null;}});
  $('search').oninput=()=>{const q=$('search').value.toLowerCase();Array.from($('rows').children).forEach(r=>r.hidden=!r.cells[0].textContent.toLowerCase().includes(q));};
  checkSession();
})();
