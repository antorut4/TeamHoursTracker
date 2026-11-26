// NOTIFICHE: ogni utente sceglie quali email di promemoria ricevere (campanella accanto alla palette).
// Le preferenze stanno sulla risorsa (risorse.daily_reminder / ticket_reminder): l'admin non ha una risorsa propria.
let _notifPick=null;
// Opzioni mostrate: il reminder dei ticket solo a chi è Team Lead di almeno un'area attiva
function _notifOpts(me){
  const o=[{k:'dailyReminder',ic:'fa-regular fa-clock',l:'Promemoria ore consuntivate',d:'Ogni mattina l\'email per registrare le ore lavorate il giorno precedente.'}];
  if((_cache.aree||[]).some(a=>a.attiva&&a.teamLeadId===me.id))o.push({k:'ticketReminder',ic:'fa-solid fa-ticket',l:'Promemoria ticket ed Extra Effort',d:'L\'email che ricorda di inserire i ticket delle tue aree quando mancano.'});
  return o;
}
// Campanella visibile solo a chi ha una risorsa (chiamata dopo il caricamento dei dati)
function _notifSync(){
  const b=document.getElementById('userNotifBtn');
  if(b)b.style.display=_me()?'':'none';
}
function openNotifPicker(){
  const me=_me();if(!me)return;
  _notifPick={dailyReminder:me.dailyReminder!==false,ticketReminder:me.ticketReminder!==false};
  document.getElementById('notifList').innerHTML=_notifOpts(me).map(o=>`<label class="notif-opt${_notifPick[o.k]?' on':''}" data-k="${o.k}">
      <span class="notif-ic"><i class="${o.ic}"></i></span>
      <span class="notif-txt"><b>${o.l}</b><small>${o.d}</small></span>
      <span class="notif-sw"><input type="checkbox" role="switch" ${_notifPick[o.k]?'checked':''} onchange="pickNotif('${o.k}',this.checked)" aria-label="${o.l}"/><span></span></span>
    </label>`).join('');
  document.getElementById('notifMsg').textContent='';
  document.getElementById('notifOverlay').classList.add('open');
  closeMobileNav();
}
function pickNotif(k,on){
  if(!_notifPick)return;_notifPick[k]=on;
  document.querySelector(`.notif-opt[data-k="${k}"]`)?.classList.toggle('on',on);
}
function closeNotifPicker(){
  document.getElementById('notifOverlay')?.classList.remove('open');
  _notifPick=null;
}
async function saveNotif(){
  const me=_me();if(!me||!_notifPick)return;
  showSpinner();let r;
  try{r=await call('setNotifiche',_notifPick);}
  catch(e){hideSpinner();showMsg('notifMsg','Errore: '+e.message,'err');return;}
  hideSpinner();
  me.dailyReminder=r.dailyReminder;me.ticketReminder=r.ticketReminder;
  closeNotifPicker();
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.getElementById('notifOverlay')?.classList.contains('open'))closeNotifPicker();});
