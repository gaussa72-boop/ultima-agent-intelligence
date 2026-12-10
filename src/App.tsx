import React, { useMemo, useState } from 'react';
import {
  Activity, Aperture, ArrowUpRight, Bot, BrainCircuit, Check, ChevronDown, CircleDot,
  Command, Cpu, Database, Eye, FileCode2, Filter, Gauge, GitBranch, Globe2, Layers3,
  LockKeyhole, Menu, MessageSquare, MoreHorizontal, Network, Pause, Play, Plus,
  Radio, Search, Send, Settings2, ShieldCheck, Sparkles, Square, Terminal, Workflow,
  X, Zap
} from 'lucide-react';
import styles from './App.module.css';
import Integrations from './Integrations';

type Agent = { id: number; name: string; role: string; category: string; icon: React.ElementType; status: 'Active' | 'Standby' | 'Paused'; tasks: number; description: string };

const initialAgents: Agent[] = [
  {id:1,name:'AUREALIS',role:'Master Orchestrator',category:'Core',icon:BrainCircuit,status:'Active',tasks:4,description:'Plant, delegiert und prüft Agentenaufträge über die gesamte Flotte.'},
  {id:2,name:'Research AI',role:'Intelligence Research',category:'Intelligence',icon:Search,status:'Active',tasks:2,description:'Recherchiert Quellen, extrahiert Fakten und erstellt Quellenberichte.'},
  {id:3,name:'Developer AI',role:'Software Engineering',category:'Engineering',icon:FileCode2,status:'Active',tasks:3,description:'Entwirft Code, analysiert Fehler und erstellt Tests.'},
  {id:4,name:'Trading AI',role:'Market Intelligence',category:'Finance',icon:Activity,status:'Standby',tasks:0,description:'Analysiert Märkte, simuliert Strategien und erstellt Risikoberichte.'},
  {id:5,name:'Finance AI',role:'Financial Operations',category:'Finance',icon:Gauge,status:'Standby',tasks:0,description:'Überwacht Budgets, Kosten und Finanzkennzahlen.'},
  {id:6,name:'Webmaster AI',role:'Web Operations',category:'Engineering',icon:Globe2,status:'Active',tasks:1,description:'Prüft Webauftritte, APIs, Deployments und Integrationen.'},
  {id:7,name:'Cybersecurity AI',role:'Security Analyst',category:'Security',icon:ShieldCheck,status:'Active',tasks:1,description:'Prüft Konfigurationen, Berechtigungen und Sicherheitsrisiken.'},
  {id:8,name:'Marketing AI',role:'Growth Strategist',category:'Business',icon:Sparkles,status:'Standby',tasks:0,description:'Entwickelt Kampagnen, Inhalte und Performance-Auswertungen.'},
  {id:9,name:'E-Commerce AI',role:'Commerce Operations',category:'Business',icon:Layers3,status:'Standby',tasks:0,description:'Unterstützt Produktdaten, Shop-Prozesse und Kundenabläufe.'},
  {id:10,name:'Knowledge AI',role:'Knowledge Architect',category:'Intelligence',icon:Database,status:'Active',tasks:2,description:'Strukturiert Wissen, Dokumente und wiederverwendbare Erkenntnisse.'},
  {id:11,name:'Creative AI',role:'Creative Studio',category:'Creative',icon:Aperture,status:'Standby',tasks:0,description:'Entwickelt Konzepte für Texte, visuelle Ideen und Markenwelten.'},
  {id:12,name:'Automation AI',role:'Workflow Engineer',category:'Engineering',icon:Workflow,status:'Active',tasks:2,description:'Verbindet Trigger, Aktionen, Prüfungen und Freigaben.'},
  {id:13,name:'Data AI',role:'Data Intelligence',category:'Intelligence',icon:Database,status:'Standby',tasks:0,description:'Bereinigt, analysiert und visualisiert strukturierte Daten.'},
  {id:14,name:'Network AI',role:'Integration Architect',category:'Engineering',icon:Network,status:'Standby',tasks:0,description:'Plant Schnittstellen und überwacht Verbindungsabhängigkeiten.'},
  {id:15,name:'Document AI',role:'Document Operations',category:'Business',icon:Terminal,status:'Standby',tasks:0,description:'Erstellt und prüft Berichte, PDFs und strukturierte Dokumente.'},
  {id:16,name:'Customer AI',role:'Customer Experience',category:'Business',icon:MessageSquare,status:'Standby',tasks:0,description:'Unterstützt Serviceanfragen und Kommunikationsentwürfe.'},
  {id:17,name:'Monitoring AI',role:'Observability',category:'Security',icon:Radio,status:'Active',tasks:1,description:'Überwacht Statussignale, Logs und Systemgesundheit.'},
  {id:18,name:'Quality AI',role:'Quality Assurance',category:'Security',icon:Check,status:'Active',tasks:1,description:'Validiert Ergebnisse, Tests und Release-Kriterien.'},
  {id:19,name:'Innovation AI',role:'Innovation Lab',category:'Creative',icon:Zap,status:'Standby',tasks:0,description:'Erkundet Technologien, Chancen und neue Produktideen.'},
  {id:20,name:'Strategy AI',role:'Strategic Planning',category:'Core',icon:Command,status:'Standby',tasks:0,description:'Priorisiert Initiativen und erstellt Entscheidungsgrundlagen.'},
];

const nav = [
  {label:'Command Center',icon:Command}, {label:'Agenten-Flotte',icon:Bot},
  {label:'Multi-Agent Studio',icon:Network}, {label:'Workflow Builder',icon:Workflow},
  {label:'KI-Integrationen',icon:Cpu}, {label:'System Monitor',icon:Activity}, {label:'Sicherheitscenter',icon:ShieldCheck},
  {label:'Architektur',icon:GitBranch}, {label:'Admin Control',icon:Settings2},
];

export default function Home() {
  const [agents,setAgents] = useState(initialAgents);
  const [section,setSection] = useState('Command Center');
  const [query,setQuery] = useState('');
  const [filter,setFilter] = useState('All');
  const [selected,setSelected] = useState(1);
  const [task,setTask] = useState('');
  const [feed,setFeed] = useState<string[]>(['AUREALIS · Orchestrator bereit für Aufträge','Quality AI · Prüfregeln geladen','Monitoring AI · Lokaler Demo-Status initialisiert']);
  const [workflowSteps,setWorkflowSteps] = useState(['Auftrag empfangen','AUREALIS analysiert und delegiert','Spezialagent führt Teilaufgabe aus','Quality AI prüft Ergebnis','Menschliche Freigabe vor externem Schritt']);
  const [showComposer,setShowComposer] = useState(false);
  const [mobileNav,setMobileNav] = useState(false);
  const active = agents.filter(a=>a.status==='Active').length;
  const runningTasks = agents.reduce((n,a)=>n+a.tasks,0);
  const filtered = useMemo(()=>agents.filter(a=>(filter==='All'||a.category===filter)&&(a.name+' '+a.role+' '+a.description).toLowerCase().includes(query.toLowerCase())),[agents,filter,query]);
  const current = agents.find(a=>a.id===selected) || agents[0];
  const log = (message:string)=>setFeed(old=>[message,...old].slice(0,8));
  const toggleAgent = (id:number)=>setAgents(old=>old.map(a=>a.id===id?{...a,status:a.status==='Active'?'Paused':'Active'}:a));
  const stopAgent = (id:number)=>setAgents(old=>old.map(a=>a.id===id?{...a,status:'Standby',tasks:0}:a));
  const submitTask = ()=>{if(!task.trim())return;log('TASK · Demo-Auftrag lokal vorgemerkt: '+task.trim());setTask('');setShowComposer(false);setSection('Multi-Agent Studio');};
  const addStep = ()=>setWorkflowSteps(old=>[...old,'Neuer Prüfschritt – konfigurieren']);
  const navigateTo = (label:string) => {
    setSection(label); setMobileNav(false);
    const targets:Record<string,string> = {'Command Center':'command-center','Agenten-Flotte':'agenten-flotte','Multi-Agent Studio':'multi-agent-studio','Workflow Builder':'workflow-builder','KI-Integrationen':'ki-integrationen','System Monitor':'system-monitor','Sicherheitscenter':'sicherheitscenter','Architektur':'architektur','Admin Control':'admin-control'};
    window.setTimeout(()=>document.getElementById(targets[label]||'command-center')?.scrollIntoView({behavior:'smooth',block:'start'}),80);
  };

  return <div className={styles.app}>
    <aside className={`${styles.sidebar} ${mobileNav?styles.sidebarOpen:''}`}>
      <div className={styles.brand}><div className={styles.brandMark}><Aperture size={23}/></div><div><b>ULTIMA</b><span>AGENT INTELLIGENCE</span></div><button className={styles.closeNav} onClick={()=>setMobileNav(false)}><X size={18}/></button></div>
      <div className={styles.workspace}><span className={styles.tinyLabel}>WORKSPACE</span><div className={styles.workspaceSelect}><span className={styles.orbitDot}/><span>Prime Command</span><ChevronDown size={14}/></div></div>
      <div className={styles.navLabel}>OPERATIONS</div>
      <nav className={styles.nav}>{nav.map(item=><button key={item.label} className={`${styles.navItem} ${section===item.label?styles.navActive:''}`} onClick={()=>navigateTo(item.label)}><item.icon size={17}/><span>{item.label}</span>{item.label==='Agenten-Flotte'&&<small>20</small>}</button>)}</nav>
      <div className={styles.sidebarBottom}><div className={styles.securePill}><LockKeyhole size={14}/><span>SECURE SESSION</span><i/></div><div className={styles.profile}><div className={styles.avatar}>AG</div><div><b>Administrator</b><span>Owner access</span></div><MoreHorizontal size={17}/></div></div>
    </aside>
    {mobileNav&&<button aria-label="Menü schließen" className={styles.scrim} onClick={()=>setMobileNav(false)}/>}
    <main className={styles.main}>
      <header className={styles.topbar}><button className={styles.mobileMenu} onClick={()=>setMobileNav(true)}><Menu size={20}/></button><div className={styles.breadcrumb}>ULTIMA <span>/</span> <b>{section}</b></div><div className={styles.topActions}><button className={styles.environment} onClick={()=>setSection('KI-Integrationen')}><i/> OFFLINE / ONLINE SERVICES <ArrowUpRight size={12}/></button><button className={styles.iconButton} title="System Monitor öffnen" onClick={()=>navigateTo("System Monitor")}><Radio size={17}/></button><a className={styles.iconButton} title="AUREALIS Copilot öffnen" href="/copilot.html" aria-label="AUREALIS Copilot öffnen"><Bot size={17}/></a><a className={styles.iconButton} title="CyberShield öffnen" href="/cybershield.html" aria-label="CyberShield öffnen"><ShieldCheck size={17}/></a><button className={styles.iconButton} title="Einstellungen" onClick={()=>setSection('Admin Control')}><Settings2 size={17}/></button></div></header>
      <div className={styles.content}>
        <section id="command-center" className={styles.hero}><div className={styles.heroGlow}/><div className={styles.heroCopy}><div className={styles.eyebrow}><span/> AUTONOMOUS INTELLIGENCE NETWORK <span className={styles.version}>V 1.0 / PREVIEW</span></div><h1>{section==='Command Center'?'Steuere deine':section==='Agenten-Flotte'?'Verwalte deine':'Entdecke deine'} <em>KI-Agenten.</em></h1><p>Hier steuerst du deine KI-Agenten, startest Aufgaben und siehst ihren aktuellen Status.</p><div className={styles.heroButtons}><button className={styles.primaryButton} onClick={()=>setShowComposer(true)}><Plus size={16}/> Neuen Auftrag starten</button><button className={styles.ghostButton} onClick={()=>setSection('Multi-Agent Studio')}><Network size={16}/> Agenten koordinieren</button></div></div><div className={styles.heroOrb}><div className={`${styles.orbRing} ${styles.ring1}`}/><div className={`${styles.orbRing} ${styles.ring2}`}/><div className={`${styles.orbRing} ${styles.ring3}`}/><div className={styles.orbCore}><BrainCircuit size={45}/><span>AUREALIS</span></div><div className={`${styles.orbSatellite} ${styles.sat1}`}/><div className={`${styles.orbSatellite} ${styles.sat2}`}/><div className={`${styles.orbSatellite} ${styles.sat3}`}/></div><div className={styles.heroFoot}><span><i/> ORCHESTRATOR READY</span><span>20 SPECIALIZED AGENTS</span><span>HUMAN-IN-THE-LOOP</span></div></section>

        {section==='KI-Integrationen' && <Integrations/>}
        <div className={styles.metrics}><Metric label="AGENTEN GESAMT" value="20" detail="Spezialisierte Rollen" icon={<Bot/>}/><Metric label="AKTIVE AGENTEN" value={String(active).padStart(2,'0')} detail="Lokaler Demo-Zustand" icon={<Activity/>}/><Metric label="OFFENE TASKS" value={String(runningTasks).padStart(2,'0')} detail="Zugewiesene Demo-Aufgaben" icon={<Layers3/>}/><Metric label="SICHERHEIT" value="GUARDED" detail="Freigaben erforderlich" icon={<ShieldCheck/>}/></div>

        <div id="agenten-flotte" className={styles.sectionHeading}><div><div className={styles.eyebrow}>INTELLIGENCE GRID / 001</div><h2>Agenten-Flotte</h2><p>Wähle einen Spezialisten, prüfe seinen Status und steuere seine Demo-Ausführung.</p></div><button className={styles.textButton} onClick={()=>setSection('Agenten-Flotte')}>Alle Agenten ansehen <ArrowUpRight size={15}/></button></div>
        <div className={styles.agentToolbar}><div className={styles.searchBox}><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Agenten oder Fähigkeiten suchen …"/></div><div className={styles.filterBox}><Filter size={15}/><select value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option>{['Core','Intelligence','Engineering','Finance','Security','Business','Creative'].map(x=><option key={x}>{x}</option>)}</select></div><span className={styles.resultCount}>{filtered.length} / 20 AGENTS</span></div>
        <div className={styles.agentGrid}>{filtered.map(agent=><AgentCard key={agent.id} agent={agent} selected={selected===agent.id} onSelect={()=>setSelected(agent.id)} onToggle={()=>{toggleAgent(agent.id);log(agent.name+' · Status lokal geändert')}} onStop={()=>{stopAgent(agent.id);log(agent.name+' · Lokal gestoppt')}}/>)}</div>

        <div className={styles.lowerGrid}>
          <section id="multi-agent-studio" className={styles.panel}><div className={styles.panelHead}><div><div className={styles.eyebrow}>ORCHESTRATION / 002</div><h3>Multi-Agent Studio</h3></div><span className={styles.liveTag}><i/> READY</span></div><p className={styles.panelIntro}>Ein Auftrag wird vom Master-Agenten zerlegt und an passende Spezialisten verteilt.</p><div className={styles.flowDiagram}><div className={`${styles.flowNode} ${styles.master}`}><BrainCircuit size={19}/><b>AUREALIS</b><small>Master orchestrator</small></div><div className={styles.flowLines}><i/><i/><i/></div><div className={styles.flowChildren}><div><Search/><b>Research</b></div><div><FileCode2/><b>Developer</b></div><div><ShieldCheck/><b>Quality</b></div></div><div className={styles.flowFooter}><span><Check size={13}/> Rollenbasiertes Routing</span><span><LockKeyhole size={13}/> Freigabepunkte</span></div></div><button className={styles.panelAction} onClick={()=>setShowComposer(true)}>Auftrag an Orchestrator senden <ArrowUpRight size={15}/></button></section>
          <section id="workflow-builder" className={styles.panel}><div className={styles.panelHead}><div><div className={styles.eyebrow}>WORKFLOW ENGINE / 003</div><h3>Workflow Builder</h3></div><button className={styles.smallIcon} onClick={addStep}><Plus size={16}/></button></div><p className={styles.panelIntro}>Baue nachvollziehbare Abläufe mit klaren Kontrollpunkten.</p><div className={styles.workflowList}>{workflowSteps.map((step,i)=><div className={styles.workflowStep} key={i}><span>{String(i+1).padStart(2,'0')}</span><div><b>{step}</b><small>{i===4?'Approval gate · Human required':'Workflow stage · Draft'}</small></div>{i===4?<LockKeyhole size={14}/>:<CircleDot size={14}/>}</div>)}</div><button className={styles.panelAction} onClick={addStep}>Schritt hinzufügen <Plus size={15}/></button></section>
        </div>

        <div className={styles.lowerGrid}>
          <section id="system-monitor" className={styles.panel}><div className={styles.panelHead}><div><div className={styles.eyebrow}>OBSERVABILITY / 004</div><h3>System Monitor</h3></div><span className={styles.demoBadge}>DEMO DATA</span></div><div className={styles.monitorRows}><MonitorRow label="Agent Runtime" value="UI layer online" status="success"/><MonitorRow label="LLM Provider" value="Not connected" status="warning"/><MonitorRow label="Database" value="Not connected" status="warning"/><MonitorRow label="GitHub / Render" value="Not connected" status="warning"/><MonitorRow label="Audit logging" value="Local session only" status="success"/></div></section>
          <section id="sicherheitscenter" className={styles.panel}><div className={styles.panelHead}><div><div className={styles.eyebrow}>SECURITY OPERATIONS / 005</div><h3>Security & Admin</h3></div><ShieldCheck size={19} className={styles.goldIcon}/></div><div className={styles.securityCallout}><LockKeyhole size={20}/><div><b>Human approval enforced</b><p>Externe Aktionen, Deployments und finanzielle Transaktionen benötigen eine explizite Freigabe.</p></div></div><div className={styles.permissionList}><span><Check/> Rollen & Berechtigungen</span><span><Check/> Audit Trail Konzept</span><span><Check/> Secrets nicht im Frontend</span><span><Check/> Stop / Pause Controls</span></div><button className={styles.panelAction} onClick={()=>setSection('Sicherheitscenter')}>Sicherheitscenter öffnen <ArrowUpRight size={15}/></button></section>
        </div>

        <div className={styles.lowerGrid}>
          <section id="architektur" className={styles.panel}><div className={styles.panelHead}><div><div className={styles.eyebrow}>REFERENCE ARCHITECTURE / 006</div><h3>Technische Architektur</h3></div><GitBranch size={18} className={styles.goldIcon}/></div><p className={styles.panelIntro}>Zielarchitektur für den produktiven Ausbau – Integrationen werden erst nach Verbindung als live markiert.</p><div className={styles.archStack}><div><Command/><span><b>ULTIMA CONTROL PLANE</b><small>Admin · RBAC · Approval policy · Audit</small></span></div><i/><div><BrainCircuit/><span><b>AUREALIS ORCHESTRATOR</b><small>Planner · Router · Task state machine</small></span></div><i/><div><Bot/><span><b>AGENT RUNTIME</b><small>20 roles · tool permissions · isolated runs</small></span></div><i/><div className={styles.archSplit}><span><Database/><b>Postgres / Memory</b><small>Tasks · Knowledge · Logs</small></span><span><Zap/><b>Tool Gateway</b><small>LLM · GitHub · Render · APIs</small></span></div><i/><div><ShieldCheck/><span><b>GUARDRAILS & QUALITY</b><small>Schema validation · sandbox · human approval</small></span></div></div></section>
          <section id="admin-control" className={styles.panel}><div className={styles.panelHead}><div><div className={styles.eyebrow}>ADMIN CONTROL / 007</div><h3>Governance & Rollen</h3></div><Settings2 size={18} className={styles.goldIcon}/></div><p className={styles.panelIntro}>Zugriffsmodell für den Betrieb des Agentennetzwerks.</p><div className={styles.roleRows}><div><span className={styles.roleAvatar}>OW</span><span><b>Owner</b><small>Vollzugriff · Freigabe kritischer Aktionen</small></span><em>1</em></div><div><span className={styles.roleAvatar}>AD</span><span><b>Administrator</b><small>Agenten, Workflows und Systemkonfiguration</small></span><em>RBAC</em></div><div><span className={styles.roleAvatar}>OP</span><span><b>Operator</b><small>Aufträge starten · Agentenstatus steuern</small></span><em>LIMITED</em></div><div><span className={styles.roleAvatar}>AU</span><span><b>Auditor</b><small>Logs und Ergebnisse lesen · keine Änderungen</small></span><em>READ</em></div></div><div className={styles.adminNotice}><LockKeyhole size={14}/> Demo-Rollenmodell – noch keine produktive Authentifizierung verbunden.</div><button className={styles.panelAction} onClick={()=>setSection('Admin Control')}>Admin-Einstellungen ansehen <ArrowUpRight size={15}/></button></section>
        </div>

        <section className={styles.panel + ' ' + styles.activityPanel}><div className={styles.panelHead}><div><div className={styles.eyebrow}>COMMAND LOG / 008</div><h3>Aktivitätsprotokoll</h3></div><span className={styles.demoBadge}>SESSION ONLY</span></div><div className={styles.logList}>{feed.map((item,i)=><div key={i}><span className={styles.logDot}/><code>{item}</code><small>{i===0?'NOW':`${i+1}M AGO`}</small></div>)}</div></section>
        <footer className={styles.footer}><div><Aperture size={16}/> ULTIMA AGENT INTELLIGENCE <span>·</span> GALACTIC COMMAND SYSTEM</div><span>PREVIEW BUILD 1.0 · INTEGRATIONS NOT CONNECTED</span></footer>
      </div>
    </main>
    {showComposer&&<div className={styles.modalBackdrop} onClick={()=>setShowComposer(false)}><div className={styles.modal} onClick={e=>e.stopPropagation()}><button className={styles.modalClose} onClick={()=>setShowComposer(false)}><X size={18}/></button><div className={styles.eyebrow}>NEW MISSION / AUREALIS</div><h2>Auftrag definieren</h2><p>Beschreibe das gewünschte Ergebnis. In dieser Preview wird der Auftrag lokal protokolliert – noch nicht an ein echtes KI-Modell gesendet.</p><textarea value={task} onChange={e=>setTask(e.target.value)} placeholder="Was sollen die Agenten erledigen?" rows={4}/><div className={styles.modalNote}><ShieldCheck size={15}/> Externe Aktionen bleiben bis zur Freigabe gesperrt.</div><button className={styles.primaryButton} onClick={submitTask} disabled={!task.trim()}><Send size={15}/> Auftrag lokal vormerken</button></div></div>}
  </div>;
}

function Metric({label,value,detail,icon}:{label:string;value:string;detail:string;icon:React.ReactNode}){return <div className={styles.metric}><div className={styles.metricTop}><span>{label}</span><i>{icon}</i></div><b>{value}</b><small>{detail}</small></div>}
function AgentCard({agent,selected,onSelect,onToggle,onStop}:{agent:Agent;selected:boolean;onSelect:()=>void;onToggle:()=>void;onStop:()=>void}){const Icon=agent.icon;return <article className={`${styles.agentCard} ${selected?styles.agentSelected:''}`}><button className={styles.cardMain} onClick={onSelect}><div className={styles.agentTop}><div className={styles.agentIcon}><Icon size={19}/></div><span className={`${styles.status} ${agent.status==='Active'?styles.statusActive:agent.status==='Paused'?styles.statusPaused:styles.statusIdle}`}><i/>{agent.status}</span></div><h4>{agent.name}</h4><span className={styles.agentRole}>{agent.role}</span><p>{agent.description}</p></button><div className={styles.agentBottom}><span>{agent.tasks} TASK{agent.tasks===1?'':'S'} <b>·</b> {agent.category.toUpperCase()}</span><div><button title={agent.status==='Active'?'Pausieren':'Aktivieren'} onClick={onToggle}>{agent.status==='Active'?<Pause size={14}/>:<Play size={14}/>}</button><button title="Stoppen" onClick={onStop}><Square size={12}/></button></div></div></article>}
function MonitorRow({label,value,status}:{label:string;value:string;status:'success'|'warning'}){return <div className={styles.monitorRow}><span>{label}</span><b className={status==='success'?styles.ok:styles.warn}><i/>{value}</b></div>}