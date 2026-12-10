import http from "node:http";

const PORT = Number(process.env.PORT || 10000);
const ALLOWED_ORIGINS = new Set([
  "https://ultima-agent-intelligence.onrender.com",
  "http://localhost:5173"
]);
const SERVICES = [
  { id:"ultima", name:"ULTIMA Unify API", url:"https://ultima-unify-45ne.onrender.com", health:"/health", kind:"control-plane" },
  { id:"aurealis", name:"AUREALIS OMNIA", url:"https://aurealis-omnia.onrender.com", health:"/health", kind:"specialist-ai" },
  { id:"ionos", name:"IONOS-KI", url:"https://ionos-ki.onrender.com", health:"/health", kind:"ai-provider" },
  { id:"ionos-ai", name:"IONOS-AI", url:"https://ionos-ai.onrender.com", health:"/", kind:"ai-platform" },
  { id:"ultima-portal", name:"ULTIMA Central Portal", url:"https://ultima-central-45ne.onrender.com", health:"/", kind:"portal" },
  { id:"ionos-7", name:"IONOS-7", url:"https://ionos-7.onrender.com", health:"/", kind:"ai-platform" },
  { id:"ionos-8", name:"IONOS-8", url:"https://ionos-8.onrender.com", health:"/", kind:"ai-platform" },
  { id:"quantum-ai", name:"Quantum.AI", url:"https://quantum-ai-zeah.onrender.com", health:"/", kind:"ai-platform" },
  { id:"quantum-ultra", name:"Quantum KI Ultra Pro V2", url:"https://quantum-ki-ultra-pro-v2-renewed.onrender.com", health:"/", kind:"ai-platform" },
  { id:"quantum-chat", name:"QuantumAI-Chat", url:"https://quantumai-chat.onrender.com", health:"/", kind:"ai-chat" },
  { id:"ultraki", name:"UltraKI.AI", url:"https://ultraki-ai.onrender.com", health:"/", kind:"ai-platform" },
  { id:"aurealis-shopping", name:"AUREALIS Shopping AI", url:"https://aurealis-shopping-ai.onrender.com", health:"/", kind:"specialist-ai" },
  { id:"aurealis-studio", name:"Aurealis Creative AI Studio", url:"https://aurelis-creative-ai-studio.onrender.com", health:"/", kind:"creative-ai" }
];
const rate = new Map();

function send(res, status, data, origin) {
  res.writeHead(status, {
    "Content-Type":"application/json; charset=utf-8",
    "Cache-Control":"no-store",
    "Access-Control-Allow-Origin": origin || "https://ultima-agent-intelligence.onrender.com",
    "Vary":"Origin"
  });
  res.end(JSON.stringify(data));
}
async function probe(service) {
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const response = await fetch(service.url + service.health, {
      method:"GET", redirect:"manual", signal:controller.signal,
      headers:{ "Accept":"application/json,text/html" }
    });
    let meta = {};
    const type = response.headers.get("content-type") || "";
    if (type.includes("application/json")) {
      try { meta = await response.json(); } catch {}
    }
    return {
      ...service, status:response.ok ? "online" : "offline",
      httpStatus:response.status, latencyMs:Date.now()-started,
      detail:meta.project || meta.service || meta.status || (service.health === "/" ? "Web-Endpunkt erreichbar; KI-Modellstatus nicht separat geprüft" : (response.ok ? "Health-Check OK" : "HTTP " + response.status)),
      aiConfigured:typeof meta.ai_configured === "boolean" ? meta.ai_configured :
        (typeof meta.openai_configured === "boolean" ? meta.openai_configured : null),
      database:meta.database || null, provider:meta.provider || null, model:meta.model || null
    };
  } catch (error) {
    return { ...service, status:"offline", latencyMs:Date.now()-started, detail:error.name==="AbortError" ? "Zeitüberschreitung" : "Dienst nicht erreichbar" };
  } finally { clearTimeout(timer); }
}
const server = http.createServer(async (req,res) => {
  const origin = req.headers.origin || "";
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": ALLOWED_ORIGINS.has(origin) ? origin : "https://ultima-agent-intelligence.onrender.com",
      "Access-Control-Allow-Methods":"GET,POST,OPTIONS",
      "Access-Control-Allow-Headers":"Content-Type",
      "Access-Control-Max-Age":"600"
    });
    return res.end();
  }
  if (origin && !ALLOWED_ORIGINS.has(origin)) return send(res,403,{error:"origin_not_allowed"},"null");
  const url = new URL(req.url || "/", "http://localhost");
  if (req.method==="GET" && (url.pathname==="/" || url.pathname==="/health")) return send(res,200,{status:"ok",service:"ULTIMA Agent Gateway",version:"1.0"},origin);
  if (req.method==="GET" && url.pathname==="/api/services") {
    const results = await Promise.all(SERVICES.map(probe));
    return send(res,200,{checkedAt:new Date().toISOString(),services:results},origin);
  }
  if (req.method==="POST" && url.pathname==="/api/ask") {
    const ip = req.headers["x-forwarded-for"]?.toString().split(",")[0] || req.socket.remoteAddress || "unknown";
    const now = Date.now();
    const recent = (rate.get(ip) || []).filter(t => now-t < 60000);
    if (recent.length >= 10) return send(res,429,{error:"Zu viele Anfragen. Bitte eine Minute warten."},origin);
    recent.push(now); rate.set(ip,recent);
    let raw = "";
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 16000) return send(res,413,{error:"Anfrage zu groß."},origin);
    }
    let body;
    try { body = JSON.parse(raw || "{}"); } catch { return send(res,400,{error:"Ungültiges JSON."},origin); }
    const message = String(body.message || "").trim();
    if (!message) return send(res,400,{error:"Bitte einen Auftrag eingeben."},origin);
    if (message.length > 12000) return send(res,413,{error:"Maximal 12.000 Zeichen."},origin);
    const controller = new AbortController();
    const timer = setTimeout(()=>controller.abort(),45000);
    try {
      const upstream = await fetch("https://ionos-ki.onrender.com/api/chat",{
        method:"POST", headers:{"Content-Type":"application/json","Accept":"application/json"},
        body:JSON.stringify({message}), signal:controller.signal
      });
      const data = await upstream.json().catch(()=>({error:"IONOS-KI lieferte keine JSON-Antwort."}));
      if (!upstream.ok) return send(res,upstream.status,{error:data.error || "IONOS-KI-Anfrage fehlgeschlagen."},origin);
      return send(res,200,{...data,service:"IONOS-KI"},origin);
    } catch (error) {
      return send(res,502,{error:error.name==="AbortError"?"Zeitüberschreitung bei IONOS-KI.":"IONOS-KI ist derzeit nicht erreichbar."},origin);
    } finally { clearTimeout(timer); }
  }
  return send(res,404,{error:"not_found"},origin);
});
server.listen(PORT,"0.0.0.0",()=>console.log("ULTIMA Agent Gateway listening on "+PORT));
