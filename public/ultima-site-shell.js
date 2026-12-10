(()=>{'use strict';
if(window.__ULTIMA_SITE_SHELL__)return;window.__ULTIMA_SITE_SHELL__=true;
const script=document.currentScript;const base=new URL('.',script.src).href;
const registryUrl=new URL('sites.json',base).href;
const style=document.createElement('link');style.rel='stylesheet';style.href=new URL('ultima-site-shell.css',base).href;document.head.appendChild(style);
const root=document.createElement('div');root.id='ultima-site-shell';document.body.prepend(root);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key='ultima-cookie-consent-v1:'+location.hostname;
const render=sites=>{
root.innerHTML='<div class="us-nav"><button class="us-nav-toggle" type="button" aria-expanded="false">☷ Webseiten-Verzeichnis <span>⌄</span></button><div class="us-nav-menu" hidden><div class="us-nav-title">Meine Webseiten</div>'+sites.filter(s=>s.enabled!==false&&s.show_in_directory!==false).map(s=>'<a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.name)+' <span>↗</span></a>').join('')+'<div class="us-nav-foot">Zentrale ULTIMA-Webseitenübersicht</div></div></div>';
const toggle=root.querySelector('.us-nav-toggle'),menu=root.querySelector('.us-nav-menu');
toggle.addEventListener('click',()=>{const open=menu.hidden;menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));});
document.addEventListener('click',e=>{if(!root.contains(e.target)){menu.hidden=true;toggle.setAttribute('aria-expanded','false');}});
const consent=localStorage.getItem(key);
if(!consent){
const banner=document.createElement('section');banner.className='us-cookie';banner.setAttribute('role','dialog');banner.setAttribute('aria-label','Cookie-Einstellungen');
banner.innerHTML='<div class="us-cookie-copy"><strong>Datenschutz & Cookies</strong><p>Wir verwenden notwendige Speichertechnologien für den Betrieb. Optionale Statistik- und Marketing-Technologien bleiben aus, bis du zustimmst. Details findest du in den Datenschutzhinweisen dieser Website.</p><div class="us-cookie-options" hidden><label><input type="checkbox" checked disabled> Notwendig (immer aktiv)</label><label><input id="us-analytics" type="checkbox"> Statistik</label><label><input id="us-marketing" type="checkbox"> Marketing</label></div></div><div class="us-cookie-actions"><button data-choice="necessary">Nur notwendige</button><button data-choice="settings">Einstellungen</button><button data-choice="all" class="us-primary">Alle akzeptieren</button></div>';
root.appendChild(banner);
banner.querySelector('[data-choice="settings"]').addEventListener('click',e=>{const opts=banner.querySelector('.us-cookie-options');opts.hidden=!opts.hidden;e.currentTarget.textContent=opts.hidden?'Einstellungen':'Auswahl speichern';if(opts.hidden===false)e.currentTarget.dataset.choice='save';});
banner.querySelector('[data-choice="save"]')?.addEventListener('click',()=>{});
banner.querySelectorAll('button').forEach(btn=>btn.addEventListener('click',()=>{
if(btn.dataset.choice==='settings'&&!banner.querySelector('.us-cookie-options').hidden){const data={necessary:true,analytics:banner.querySelector('#us-analytics').checked,marketing:banner.querySelector('#us-marketing').checked,updatedAt:new Date().toISOString()};localStorage.setItem(key,JSON.stringify(data));banner.remove();return;}
if(btn.dataset.choice==='necessary'||btn.dataset.choice==='all'){const all=btn.dataset.choice==='all';localStorage.setItem(key,JSON.stringify({necessary:true,analytics:all,marketing:all,updatedAt:new Date().toISOString()}));banner.remove();}
}));
}
};
fetch(registryUrl,{cache:'no-store'}).then(r=>r.ok?r.json():Promise.reject()).then(data=>render(data.sites||data)).catch(()=>render([{name:'ULTIMA Agent Intelligence',url:'https://ultima-agent-intelligence.onrender.com'},{name:'ULTIMA Data Central',url:'https://ultima-data-central.onrender.com'},{name:'AUREALIS OMNIA',url:'https://aurealis-omnia.onrender.com'},{name:'IONOS-7 Portal',url:'https://ionos-7-gauss-portal.onrender.com'}]));
})();