window.createWeddingTicket = function(g, table, card) {
 const canvas=document.createElement('canvas'); canvas.width=1046;canvas.height=1468;canvas.style.cssText='width:100%;height:auto;display:block';card.append(canvas);
 const controls=document.createElement('div');controls.className='admin-actions ticket-print';card.append(controls);
 const buttons=[]; const button=(label,fn)=>{const b=document.createElement('button');b.className='btn';b.textContent=label;b.disabled=true;b.onclick=async()=>{try{await fn()}catch(e){alert(e.message)}};controls.append(b);buttons.push(b);};
 const blob=()=>new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Export impossible')),'image/png'));
 const filename='invitation-'+g.full_name.replace(/[^\p{L}\p{N}]+/gu,'-')+'.png';
 button('Aperçu',()=>{const w=window.open('','_blank');if(!w)throw Error('Autorisez les fenêtres contextuelles');const im=w.document.createElement('img');im.src=canvas.toDataURL();im.style.maxWidth='100%';w.document.body.append(im)});
 button('PNG',async()=>{const u=URL.createObjectURL(await blob());const a=document.createElement('a');a.href=u;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)});
 button('Imprimer / PDF',()=>{document.body.classList.add('single-print');card.classList.add('selected-print');window.print();card.classList.remove('selected-print');document.body.classList.remove('single-print')});
 button('Partager',async()=>{const f=new File([await blob()],filename,{type:'image/png'});if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f],title:'Invitation Mégane & Fustel'})}else{alert('Téléchargez le PNG puis joignez-le dans WhatsApp.')}});
 const qr=document.createElement('div');new QRCode(qr,{text:g.ticket_code,width:260,height:260,correctLevel:QRCode.CorrectLevel.M});
 const bg=new Image();bg.src='billet-reference.png';
 bg.onload=async()=>{await document.fonts.ready;const c=canvas.getContext('2d');c.drawImage(bg,0,0,1046,1468);c.fillStyle='#faf9f7';c.fillRect(205,310,635,790);c.textAlign='center';c.fillStyle='#302923';
 function line(s,y,size,font='Georgia',max=610){c.font=`${size}px ${font}`;while(c.measureText(s).width>max&&size>15)c.font=`${--size}px ${font}`;c.fillText(s,523,y)}
 line('AVEC LEURS FAMILLES',350,25);line('Mégane & Fustel',425,76,'"Pinyon Script", cursive');line('Vous invitent à célébrer leur mariage',475,26);line('26 DÉCEMBRE 2026',530,39);line('Soirée dînatoire · 20 h 30',570,28);line('Tropicana – Ndi Samba Supérieur, Yaoundé',610,25);line(g.full_name,675,42);line(`${g.party_size} place(s) · ${table?'Table '+table.table_number+' – '+table.flower_name:'Table à attribuer'}`,720,29);c.fillStyle='white';c.fillRect(373,750,300,300);const q=qr.querySelector('canvas');if(!q){card.append('QR indisponible');return}c.drawImage(q,393,770,260,260);c.fillStyle='#302923';line('Invitation personnelle – À présenter à l’entrée',1080,23);buttons.forEach(b=>b.disabled=false);};bg.onerror=()=>card.append('Fond du billet introuvable');
};
