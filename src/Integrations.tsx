import React, { useEffect, useState } from 'react';
import { Activity, CheckCircle2, ExternalLink, LoaderCircle, MessageCircle, RefreshCw, Send, Server, Wifi, WifiOff, XCircle } from 'lucide-react';
import styles from './Integrations.module.css';

const GATEWAY = 'https://ultima-agent-gateway.onrender.com';
type Service = {id:string;name:string;url:string;status:string;detail?:string;latencyMs?:number;httpStatus?:number;aiConfigured?:boolean|null;database?:string|null;provider?:string|null;model?:string|null;kind?:string};
type Message = {role:'system'|'user'|'assistant';text:string};

export default function Integrations(){
  const [mode,setMode]=useState<'offline'|'online'>('offline');
  const [services,setServices]=useState<Service[]>([]);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState('');
  const [prompt,setPrompt]=useState('');
  const [busy,setBusy]=useState(false);
  const [messages,setMessages]=useState<Message[]>([{role:'system',text:'Offline-Demo bereit. Wechsle auf Online, um die verbundenen Dienste zu prüfen.'}]);
  const [checkedAt,setCheckedAt]=useState('');
  const refresh=async()=>{
    setLoading(true);setError('');
    try{
      const response=await fetch(GATEWAY+'/api/services',{headers:{Accept:'application/json'}});
      if(!response.ok)throw new Error('Gateway antwortet mit HTTP '+response.status);
      const data=await response.json();setServices(data.services||[]);setCheckedAt(data.checkedAt||new Date().toISOString());
    }catch(e:any){setError(e?.message||'Verbindungsprüfung fehlgeschlagen.');}
    finally{setLoading(false);}
  };
  useEffect(()=>{if(mode==='online')refresh();},[mode]);
  const send=async()=>{
    const text=prompt.trim();if(!text||busy)return;
    setMessages(old=>[...old,{role:'user',text}]);setPrompt('');
    if(mode==='offline'){
      setMessages(old=>[...old,{role:'assistant',text:'OFFLINE-SIMULATION: Dein Auftrag wurde lokal in dieser Sitzung verarbeitet. Es wurde kein externes KI-Modell aufgerufen.'}]);
      return;
    }
    setBusy(true);setError('');
    try{
      const response=await fetch(GATEWAY+'/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:text})});
      const data=await response.json();if(!response.ok)throw new Error(data.error||'KI-Anfrage fehlgeschlagen.');
      setMessages(old=>[...old,{role:'assistant',text:data.reply||data.answer||'Die KI hat keine Antwort zurückgegeben.'}]);
    }catch(e:any){setError(e?.message||'Online-Anfrage fehlgeschlagen.');}
    finally{setBusy(false);}
  };
  const onlineCount=services.filter(s=>s.status==='online').length;
  return <section id="ki-integrationen" className={styles.wrap}>
    <div className={styles.header}>
      <div><div className={styles.kicker}>SERVICE FABRIC / SECURE CONNECTIVITY</div><h2>KI-Service-Zentrale</h2><p>Offline lokal testen oder Online-Verbindungen zu deinen vorhandenen KI-Diensten prüfen.</p></div>
      <button className={styles.refresh} onClick={refresh} disabled={loading}><RefreshCw size={16}/>{loading?'Prüfe …':'Verbindungen prüfen'}</button>
    </div>
    <div className={styles.modebar}>
      <button className={mode==='offline'?styles.selected:''} onClick={()=>setMode('offline')}><WifiOff size={17}/> Offline-Demo</button>
      <button className={mode==='online'?styles.selected:''} onClick={()=>setMode('online')}><Wifi size={17}/> Online-Modus</button>
      <span>{mode==='offline'?'Keine externen Anfragen':'Live-Prüfung über Gateway'}</span>
    </div>
    {error&&<div className={styles.error}><XCircle size={16}/>{error}</div>}
    <div className={styles.summary}>
      <div><span>BETRIEBSART</span><b>{mode==='offline'?'OFFLINE':'ONLINE'}</b></div>
      <div><span>DIENSTE ERREICHBAR</span><b>{mode==='offline'?'—':onlineCount+' / '+services.length}</b></div>
      <div><span>LETZTE PRÜFUNG</span><b>{checkedAt?new Date(checkedAt).toLocaleTimeString('de-DE'):'Noch keine'}</b></div>
    </div>
    <div className={styles.grid}>
      {(services.length?services:[
        {id:'ultima',name:'ULTIMA Unify API',url:'https://ultima-unify-45ne.onrender.com',status:'not_checked',detail:'Zentrales Kontroll- und Membership-System'},
        {id:'aurealis',name:'AUREALIS OMNIA',url:'https://aurealis-omnia.onrender.com',status:'not_checked',detail:'Spezialisierte AUREALIS-KI'},
        {id:'ionos',name:'IONOS-KI',url:'https://ionos-ki.onrender.com',status:'not_checked',detail:'Online-Chat-Endpunkt vorhanden'},
        {id:'ionos-ai',name:'IONOS-AI',url:'https://ionos-ai.onrender.com',status:'not_checked',detail:'Zusätzliche KI-Plattform'},
        {id:'ultima-portal',name:'ULTIMA Central Portal',url:'https://ultima-central-45ne.onrender.com',status:'not_checked',detail:'Zentrales Webportal'}
      ] as Service[]).map(service=><article className={styles.card} key={service.id}>
        <div className={styles.cardtop}><Server size={18}/><span className={service.status==='online'?styles.ok:service.status==='offline'?styles.bad:styles.unknown}>{service.status==='online'?<><CheckCircle2 size={13}/> ONLINE</>:service.status==='offline'?<><XCircle size={13}/> OFFLINE</>:'NICHT GEPRÜFT'}</span></div>
        <h3>{service.name}</h3><p>{service.detail||service.kind||'Dienststatus'}</p>
        {service.aiConfigured!==null&&service.aiConfigured!==undefined&&<small>KI-Provider: {service.aiConfigured?'konfiguriert':'nicht konfiguriert'}</small>}
        {service.provider&&<small>Provider: {service.provider} · {service.model||'Modell unbekannt'}</small>}
        {service.latencyMs!==undefined&&<small>Antwortzeit: {service.latencyMs} ms · HTTP {service.httpStatus}</small>}
        <a href={service.url} target="_blank" rel="noreferrer">Dienst öffnen <ExternalLink size={13}/></a>
      </article>)}
    </div>
    <div className={styles.chat}>
      <div className={styles.chathead}><div><div className={styles.kicker}>AUREALIS ROUTING / ONLINE CHAT</div><h3>KI-Auftragskonsole</h3></div><MessageCircle size={20}/></div>
      <div className={styles.messages}>{messages.map((m,i)=><div key={i} className={m.role==='user'?styles.userMsg:m.role==='assistant'?styles.aiMsg:styles.systemMsg}><b>{m.role==='user'?'DU':m.role==='assistant'?'KI-ANTWORT':'SYSTEM'}</b><p>{m.text}</p></div>)}{busy&&<div className={styles.aiMsg}><LoaderCircle size={15}/> IONOS-KI verarbeitet …</div>}</div>
      <div className={styles.composer}><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}}} placeholder="Auftrag oder Frage eingeben …" rows={2}/><button onClick={send} disabled={!prompt.trim()||busy}><Send size={16}/>{busy?'Sende …':'Senden'}</button></div>
      <small className={styles.note}>{mode==='offline'?'Offline-Demo: Antworten sind Simulationen und werden nicht an KI-Provider gesendet.':'Online-Anfragen laufen derzeit über die vorhandene IONOS-KI-API. ULTIMA und AUREALIS werden separat auf Erreichbarkeit geprüft.'}</small>
    </div>
    <div className={styles.footer}><Activity size={14}/> Sicherheitsregel: API-Schlüssel bleiben serverseitig. Externe Aktionen, Deployments und Finanzaktionen werden nicht automatisch ausgeführt.</div>
  </section>;
}
