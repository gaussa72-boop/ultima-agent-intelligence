(()=>{'use strict';
if(window.__ULTIMA_SITE_SHELL__)return;window.__ULTIMA_SITE_SHELL__=true;
const script=document.currentScript;const base=new URL('.',script.src).href;
const registryUrl='https://raw.githubusercontent.com/gaussa72-boop/Quantum-Shield/main/sites.json';
const style=document.createElement('link');style.rel='stylesheet';style.href=new URL('ultima-site-shell.css',base).href;document.head.appendChild(style);
const root=document.createElement('div');root.id='ultima-site-shell';document.body.prepend(root);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Cookie-Einwilligungsanzeige entfernt. Das Webseiten-Verzeichnis bleibt aktiv.
};
fetch(registryUrl,{cache:'no-store'}).then(r=>r.ok?r.json():Promise.reject()).then(data=>render(data.sites||data)).catch(()=>render([{name:'ULTIMA Agent Intelligence',url:'https://ultima-agent-intelligence.onrender.com'},{name:'ULTIMA Data Central',url:'https://ultima-data-central.onrender.com'},{name:'AUREALIS OMNIA',url:'https://aurealis-omnia.onrender.com'},{name:'IONOS-7 Portal',url:'https://ionos-7-gauss-portal.onrender.com'}]));
})();