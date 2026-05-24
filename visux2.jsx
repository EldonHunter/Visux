import { useState, useRef, useEffect } from "react";

// ─── In-memory store (persists within session) ────────────────────────────────
const memStore = {};
function loadAccounts() {
  return memStore["visux"] ? JSON.parse(memStore["visux"]) : {};
}
function saveAccounts(a) {
  memStore["visux"] = JSON.stringify(a);
}
function uid() {
  return Math.random().toString(36).slice(2, 10);
}

// ─── Orbs background ──────────────────────────────────────────────────────────
const ORBS = [
  { c:["#ff6ec7","#ff9a3c"], s:300, x:8,  y:12, d:18 },
  { c:["#43e97b","#38f9d7"], s:230, x:72, y:58, d:22 },
  { c:["#4facfe","#00f2fe"], s:270, x:52, y:82, d:16 },
  { c:["#f093fb","#f5576c"], s:210, x:87, y:22, d:24 },
  { c:["#ffecd2","#fcb69f"], s:190, x:28, y:68, d:20 },
  { c:["#a18cd1","#fbc2eb"], s:250, x:14, y:52, d:26 },
];
function Orbs() {
  return (
    <div style={{ position:"fixed",inset:0,overflow:"hidden",pointerEvents:"none",zIndex:0 }}>
      {ORBS.map((o,i)=>(
        <div key={i} style={{
          position:"absolute", width:o.s, height:o.s, borderRadius:"50%",
          background:`radial-gradient(circle at 40% 40%,${o.c[0]}3a,${o.c[1]}16)`,
          filter:"blur(56px)",
          left:`${o.x}%`, top:`${o.y}%`, transform:"translate(-50%,-50%)",
          animation:`orb${i} ${o.d}s ease-in-out infinite alternate`,
        }}/>
      ))}
      <style>{`
        ${ORBS.map((_,i)=>`@keyframes orb${i}{0%{transform:translate(-50%,-50%) scale(1);}50%{transform:translate(calc(-50%+${i%2?22:-26}px),calc(-50%+${i%3?-20:18}px)) scale(1.11);}100%{transform:translate(calc(-50%+${i%2?-18:20}px),calc(-50%+${i%3?16:-22}px)) scale(.92);}}`).join("")}
        @keyframes logoPulse{0%,100%{filter:drop-shadow(0 0 14px #ff6ec777);}50%{filter:drop-shadow(0 0 32px #4facfe99);}}
        @keyframes blink{0%,100%{opacity:1;transform:scale(1);}50%{opacity:.4;transform:scale(.75);}}
        @keyframes in{from{opacity:0;transform:translateY(13px);}to{opacity:1;transform:translateY(0);}}
        @keyframes panelIn{from{opacity:0;transform:translateY(-8px) scale(.97);}to{opacity:1;transform:translateY(0) scale(1);}}
        @keyframes dotB{0%,80%,100%{transform:translateY(0);opacity:.35;}40%{transform:translateY(-7px);opacity:1;}}
        @keyframes glow{0%,100%{box-shadow:0 0 14px #ff6ec766;}50%{box-shadow:0 0 26px #4facfe88;}}
        @keyframes sideIn{from{opacity:0;transform:translateX(-8px);}to{opacity:1;transform:translateX(0);}}
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:3px;}::-webkit-scrollbar-track{background:transparent;}::-webkit-scrollbar-thumb{background:rgba(255,110,199,.3);border-radius:4px;}
        input,textarea{font-family:'Nunito',sans-serif!important;outline:none;}
        textarea{resize:none;}
      `}</style>
    </div>
  );
}

// ─── Typing dots ──────────────────────────────────────────────────────────────
function Dots() {
  return (
    <div style={{display:"flex",gap:5,padding:"11px 15px",alignItems:"center"}}>
      {[0,1,2].map(i=>(
        <span key={i} style={{width:7,height:7,borderRadius:"50%",background:"linear-gradient(135deg,#ff6ec7,#4facfe)",display:"inline-block",animation:"dotB 1.1s infinite",animationDelay:`${i*.18}s`}}/>
      ))}
    </div>
  );
}

// ─── Avatar ───────────────────────────────────────────────────────────────────
function Avatar({name,size=34}) {
  const l = (name||"?")[0].toUpperCase();
  const cols = ["#ff6ec7","#43e97b","#4facfe","#f093fb","#ffd700","#a18cd1"];
  const c = cols[l.charCodeAt(0)%cols.length];
  return (
    <div style={{width:size,height:size,borderRadius:"50%",background:`linear-gradient(135deg,${c}bb,${c}33)`,border:`2px solid ${c}77`,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Fredoka One',cursive",fontSize:size*.42,color:"#fff",flexShrink:0,boxShadow:`0 0 10px ${c}44`}}>{l}</div>
  );
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
function AuthScreen({onLogin}) {
  const [mode,setMode]=useState("login");
  const [u,setU]=useState(""); const [p,setP]=useState("");
  const [err,setErr]=useState(""); const [ok,setOk]=useState("");
  const [vis,setVis]=useState(false);
  useEffect(()=>{setTimeout(()=>setVis(true),60);},[]);

  const submit=()=>{
    setErr("");setOk("");
    if(!u.trim()||!p.trim()){setErr("Remplis tous les champs !");return;}
    const acc=loadAccounts();
    if(mode==="register"){
      if(acc[u]){setErr("Ce pseudo est déjà pris.");return;}
      acc[u]={password:p,convs:{}};
      saveAccounts(acc);setOk("Compte créé ! Connecte-toi.");setMode("login");setP("");return;
    }
    if(!acc[u]||acc[u].password!==p){setErr("Identifiants incorrects.");return;}
    onLogin(u,acc[u].convs||{});
  };

  const inp=(ph,val,set,type="text")=>(
    <input type={type} placeholder={ph} value={val} onChange={e=>set(e.target.value)}
      onKeyDown={e=>e.key==="Enter"&&submit()}
      onFocus={e=>{e.target.style.borderColor="#ff6ec7";e.target.style.background="rgba(255,255,255,0.10)";}}
      onBlur={e=>{e.target.style.borderColor="rgba(255,255,255,0.13)";e.target.style.background="rgba(255,255,255,0.06)";}}
      style={{width:"100%",padding:"13px 18px",borderRadius:14,border:"1.5px solid rgba(255,255,255,0.13)",background:"rgba(255,255,255,0.06)",color:"#fff",fontSize:15,transition:"border-color .2s,background .2s"}}
    />
  );

  return (
    <div style={{position:"relative",zIndex:10,minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div style={{width:"100%",maxWidth:390,background:"rgba(255,255,255,0.045)",backdropFilter:"blur(32px)",border:"1.5px solid rgba(255,255,255,0.10)",borderRadius:30,padding:"48px 40px 42px",boxShadow:"0 40px 100px rgba(0,0,0,0.5)",opacity:vis?1:0,transform:vis?"translateY(0)":"translateY(28px)",transition:"all .65s cubic-bezier(.22,1,.36,1)"}}>
        <div style={{textAlign:"center",marginBottom:36}}>
          <div style={{fontFamily:"'Fredoka One',cursive",fontSize:56,background:"linear-gradient(135deg,#ff6ec7,#4facfe 50%,#43e97b)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",letterSpacing:3,lineHeight:1,animation:"logoPulse 3s ease-in-out infinite"}}>Visux</div>
          <div style={{color:"rgba(255,255,255,0.36)",fontSize:13,fontFamily:"'Nunito',sans-serif",marginTop:6,letterSpacing:.5}}>{mode==="login"?"Bon retour ✦":"Rejoins l'univers ✦"}</div>
        </div>
        <div style={{display:"flex",borderRadius:14,overflow:"hidden",background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.09)",marginBottom:28}}>
          {[["login","Connexion"],["register","Inscription"]].map(([m,lb])=>(
            <button key={m} onClick={()=>{setMode(m);setErr("");setOk("");}} style={{flex:1,padding:"11px 0",border:"none",cursor:"pointer",background:mode===m?"rgba(255,110,199,0.22)":"transparent",color:mode===m?"#ff6ec7":"rgba(255,255,255,0.36)",fontFamily:"'Fredoka One',cursive",fontSize:15,transition:"all .2s",borderRight:m==="login"?"1px solid rgba(255,255,255,0.08)":"none"}}>{lb}</button>
          ))}
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          {inp("Nom d'utilisateur",u,setU)}
          {inp("Mot de passe",p,setP,"password")}
          {err&&<div style={{color:"#ff6b6b",fontSize:13,fontFamily:"'Nunito',sans-serif",textAlign:"center",animation:"in .25s ease"}}>{err}</div>}
          {ok&&<div style={{color:"#43e97b",fontSize:13,fontFamily:"'Nunito',sans-serif",textAlign:"center",animation:"in .25s ease"}}>{ok}</div>}
          <button onClick={submit}
            onMouseOver={e=>{e.currentTarget.style.transform="scale(1.03)";e.currentTarget.style.boxShadow="0 8px 36px rgba(255,110,199,.65)";}}
            onMouseOut={e=>{e.currentTarget.style.transform="scale(1)";e.currentTarget.style.boxShadow="0 4px 24px rgba(255,110,199,.4)";}}
            style={{marginTop:4,padding:"14px",borderRadius:16,border:"none",background:"linear-gradient(135deg,#ff6ec7,#4facfe)",color:"#fff",fontFamily:"'Fredoka One',cursive",fontSize:18,cursor:"pointer",boxShadow:"0 4px 24px rgba(255,110,199,.4)",transition:"transform .15s,box-shadow .15s"}}>
            {mode==="login"?"Se connecter →":"Créer mon compte →"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────
function Sidebar({username,convs,activeId,onSelect,onNew,onDelete,onRename,onLogout,collapsed,onToggle}) {
  const [editId,setEditId]=useState(null);
  const [editVal,setEditVal]=useState("");
  const [hov,setHov]=useState(null);

  const sortedConvs = Object.values(convs).sort((a,b)=>b.updatedAt-a.updatedAt);

  const startRename=(conv,e)=>{e.stopPropagation();setEditId(conv.id);setEditVal(conv.title);};
  const commitRename=(id)=>{if(editVal.trim())onRename(id,editVal.trim());setEditId(null);};

  const W = collapsed ? 64 : 260;

  return (
    <div style={{width:W,minWidth:W,height:"100vh",display:"flex",flexDirection:"column",background:"rgba(0,0,0,0.35)",backdropFilter:"blur(24px)",borderRight:"1px solid rgba(255,255,255,0.07)",transition:"width .3s cubic-bezier(.22,1,.36,1), min-width .3s cubic-bezier(.22,1,.36,1)",overflow:"hidden",flexShrink:0,zIndex:30}}>
      
      {/* Top */}
      <div style={{padding:"14px 12px 10px",display:"flex",alignItems:"center",justifyContent:collapsed?"center":"space-between",borderBottom:"1px solid rgba(255,255,255,0.07)",flexShrink:0}}>
        {!collapsed && (
          <div style={{fontFamily:"'Fredoka One',cursive",fontSize:24,background:"linear-gradient(135deg,#ff6ec7,#4facfe 55%,#43e97b)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",animation:"logoPulse 3s ease-in-out infinite"}}>Visux</div>
        )}
        <button onClick={onToggle} title={collapsed?"Ouvrir":"Fermer"} style={{width:34,height:34,borderRadius:10,border:"1px solid rgba(255,255,255,0.1)",background:"rgba(255,255,255,0.06)",color:"rgba(255,255,255,0.6)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,flexShrink:0,transition:"background .2s"}}
          onMouseOver={e=>e.currentTarget.style.background="rgba(255,255,255,0.12)"}
          onMouseOut={e=>e.currentTarget.style.background="rgba(255,255,255,0.06)"}>
          {collapsed?"☰":"✕"}
        </button>
      </div>

      {/* New conversation button */}
      <div style={{padding:"10px 10px 6px",flexShrink:0}}>
        <button onClick={onNew}
          onMouseOver={e=>e.currentTarget.style.background="rgba(255,110,199,0.22)"}
          onMouseOut={e=>e.currentTarget.style.background="rgba(255,110,199,0.10)"}
          style={{width:"100%",padding:collapsed?"10px 0":"10px 14px",borderRadius:12,border:"1px solid rgba(255,110,199,0.3)",background:"rgba(255,110,199,0.10)",color:"#ff6ec7",fontFamily:"'Nunito',sans-serif",fontSize:14,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:collapsed?"center":"flex-start",gap:8,transition:"background .2s"}}>
          <span style={{fontSize:18,lineHeight:1}}>✦</span>
          {!collapsed && <span style={{fontWeight:600}}>Nouvelle conversation</span>}
        </button>
      </div>

      {/* Conversation list */}
      <div style={{flex:1,overflowY:"auto",padding:"4px 8px"}}>
        {!collapsed && sortedConvs.length===0 && (
          <div style={{color:"rgba(255,255,255,0.25)",fontSize:13,fontFamily:"'Nunito',sans-serif",textAlign:"center",marginTop:24,padding:"0 12px"}}>Aucune conversation.<br/>Lance-en une !</div>
        )}
        {sortedConvs.map(conv=>{
          const active = conv.id===activeId;
          const isEdit = editId===conv.id;
          const preview = conv.messages.filter(m=>m.role==="user").slice(-1)[0]?.content?.slice(0,40)||"";
          return (
            <div key={conv.id}
              onClick={()=>onSelect(conv.id)}
              onMouseEnter={()=>setHov(conv.id)}
              onMouseLeave={()=>setHov(null)}
              style={{
                padding:collapsed?"10px 0":"10px 12px",
                borderRadius:12, marginBottom:3,
                background:active?"rgba(255,110,199,0.16)":"rgba(255,255,255,0)",
                border:active?"1px solid rgba(255,110,199,0.28)":"1px solid transparent",
                cursor:"pointer",
                transition:"background .18s, border-color .18s",
                display:"flex",alignItems:collapsed?"center":"flex-start",
                justifyContent:collapsed?"center":"space-between",
                gap:8,
                animation:"sideIn .25s ease",
                ...((!active&&hov===conv.id)?{background:"rgba(255,255,255,0.05)"}:{}),
              }}>
              {collapsed ? (
                <div style={{width:8,height:8,borderRadius:"50%",background:active?"#ff6ec7":"rgba(255,255,255,0.25)",boxShadow:active?"0 0 8px #ff6ec7":"none"}}/>
              ) : (
                <div style={{flex:1,minWidth:0}}>
                  {isEdit ? (
                    <input autoFocus value={editVal} onChange={e=>setEditVal(e.target.value)}
                      onKeyDown={e=>{if(e.key==="Enter")commitRename(conv.id);if(e.key==="Escape")setEditId(null);}}
                      onBlur={()=>commitRename(conv.id)}
                      onClick={e=>e.stopPropagation()}
                      style={{width:"100%",background:"rgba(255,255,255,0.1)",border:"1px solid rgba(255,110,199,0.5)",borderRadius:8,padding:"3px 8px",color:"#fff",fontSize:13}}
                    />
                  ) : (
                    <>
                      <div style={{color:active?"#ff6ec7":"rgba(255,255,255,0.82)",fontSize:13,fontWeight:600,fontFamily:"'Nunito',sans-serif",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{conv.title}</div>
                      {preview && <div style={{color:"rgba(255,255,255,0.3)",fontSize:11,fontFamily:"'Nunito',sans-serif",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",marginTop:2}}>{preview}</div>}
                    </>
                  )}
                </div>
              )}
              {!collapsed && hov===conv.id && !isEdit && (
                <div style={{display:"flex",gap:4,flexShrink:0}} onClick={e=>e.stopPropagation()}>
                  <button onClick={e=>startRename(conv,e)} title="Renommer" style={{width:24,height:24,borderRadius:6,border:"none",background:"rgba(255,255,255,0.10)",color:"rgba(255,255,255,0.6)",cursor:"pointer",fontSize:12,display:"flex",alignItems:"center",justifyContent:"center"}}>✎</button>
                  <button onClick={e=>{e.stopPropagation();onDelete(conv.id);}} title="Supprimer" style={{width:24,height:24,borderRadius:6,border:"none",background:"rgba(255,80,80,0.15)",color:"#ff6b6b",cursor:"pointer",fontSize:12,display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* User footer */}
      <div style={{padding:"10px 10px 14px",borderTop:"1px solid rgba(255,255,255,0.07)",flexShrink:0}}>
        <button onClick={onLogout}
          onMouseOver={e=>e.currentTarget.style.background="rgba(255,100,100,0.14)"}
          onMouseOut={e=>e.currentTarget.style.background="rgba(255,255,255,0.05)"}
          style={{width:"100%",padding:collapsed?"10px 0":"10px 12px",borderRadius:12,border:"1px solid rgba(255,255,255,0.08)",background:"rgba(255,255,255,0.05)",color:"rgba(255,255,255,0.55)",cursor:"pointer",fontFamily:"'Nunito',sans-serif",fontSize:13,display:"flex",alignItems:"center",justifyContent:collapsed?"center":"flex-start",gap:9,transition:"background .2s"}}>
          <Avatar name={username} size={collapsed?28:24}/>
          {!collapsed && <><span style={{flex:1,textAlign:"left",color:"rgba(255,255,255,0.7)",fontWeight:600,fontSize:13}}>{username}</span><span style={{fontSize:12}}>←</span></>}
        </button>
      </div>
    </div>
  );
}

// ─── Chat Panel ───────────────────────────────────────────────────────────────
const SYSTEM=`Tu es Visux, un assistant IA amical, expressif et animé. Tu réponds en français par défaut, sauf si l'utilisateur écrit dans une autre langue. Tes réponses sont claires, naturelles et bienveillantes. Tu peux utiliser des émojis avec modération.`;

function ChatPanel({username,conv,onUpdate}) {
  const [input,setInput]=useState("");
  const [loading,setLoading]=useState(false);
  const bottomRef=useRef(null);
  const taRef=useRef(null);

  useEffect(()=>{bottomRef.current?.scrollIntoView({behavior:"smooth"});},[conv?.messages,loading]);

  if(!conv) return (
    <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:16}}>
      <div style={{fontSize:52,animation:"logoPulse 3s ease-in-out infinite",fontFamily:"'Fredoka One',cursive",background:"linear-gradient(135deg,#ff6ec7,#4facfe 55%,#43e97b)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>Visux</div>
      <div style={{color:"rgba(255,255,255,0.3)",fontFamily:"'Nunito',sans-serif",fontSize:15}}>Sélectionne ou crée une conversation ✦</div>
    </div>
  );

  const send=async()=>{
    const txt=input.trim();
    if(!txt||loading)return;
    const newMsg={role:"user",content:txt};
    const updated=[...conv.messages,newMsg];
    const title=conv.title==="Nouvelle conversation"&&updated.filter(m=>m.role==="user").length===1?txt.slice(0,36)+(txt.length>36?"…":""):conv.title;
    onUpdate(conv.id,updated,title);
    setInput("");
    if(taRef.current)taRef.current.style.height="auto";
    setLoading(true);
    try{
      const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,system:SYSTEM,messages:updated.map(m=>({role:m.role,content:m.content}))})});
      const data=await res.json();
      const reply=data.content?.find(b=>b.type==="text")?.text||"Désolé, je n'ai pas pu répondre.";
      onUpdate(conv.id,[...updated,{role:"assistant",content:reply}],title);
    }catch{
      onUpdate(conv.id,[...updated,{role:"assistant",content:"⚠️ Erreur réseau. Réessaie !"}],title);
    }finally{setLoading(false);}
  };

  const renderText=t=>t.replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/\*(.+?)\*/g,"<em>$1</em>");

  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",height:"100vh",overflow:"hidden"}}>
      {/* Conv header */}
      <div style={{padding:"14px 22px",borderBottom:"1px solid rgba(255,255,255,0.07)",background:"rgba(255,255,255,0.025)",backdropFilter:"blur(20px)",flexShrink:0,display:"flex",alignItems:"center",gap:12}}>
        <div style={{width:8,height:8,borderRadius:"50%",background:"#43e97b",boxShadow:"0 0 8px #43e97b",animation:"blink 2s ease-in-out infinite"}}/>
        <div style={{fontFamily:"'Fredoka One',cursive",fontSize:18,color:"rgba(255,255,255,0.85)",flex:1,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{conv.title}</div>
        <div style={{color:"rgba(255,255,255,0.22)",fontSize:12,fontFamily:"'Nunito',sans-serif"}}>{conv.messages.filter(m=>m.role==="user").length} msg</div>
      </div>

      {/* Messages */}
      <div style={{flex:1,overflowY:"auto",padding:"22px 18px",display:"flex",flexDirection:"column",gap:16}}>
        <div style={{maxWidth:720,width:"100%",margin:"0 auto",display:"flex",flexDirection:"column",gap:16}}>
          {conv.messages.length===0&&(
            <div style={{textAlign:"center",color:"rgba(255,255,255,0.22)",fontFamily:"'Nunito',sans-serif",fontSize:14,marginTop:32}}>Dis bonjour à Visux ! 👋</div>
          )}
          {conv.messages.map((msg,i)=>{
            const isUser=msg.role==="user";
            return(
              <div key={i} style={{display:"flex",justifyContent:isUser?"flex-end":"flex-start",alignItems:"flex-end",gap:9,animation:"in .3s cubic-bezier(.22,1,.36,1)"}}>
                {!isUser&&<div style={{width:32,height:32,borderRadius:"50%",flexShrink:0,background:"linear-gradient(135deg,#ff6ec7,#4facfe)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,animation:"glow 3s ease-in-out infinite"}}>✦</div>}
                <div dangerouslySetInnerHTML={{__html:renderText(msg.content)}} style={{maxWidth:"72%",padding:"12px 16px",borderRadius:isUser?"20px 20px 5px 20px":"20px 20px 20px 5px",background:isUser?"linear-gradient(135deg,#ff6ec7,#f093fb)":"rgba(255,255,255,0.07)",color:"#fff",fontSize:15,lineHeight:1.65,fontFamily:"'Nunito',sans-serif",border:isUser?"none":"1px solid rgba(255,255,255,0.10)",boxShadow:isUser?"0 4px 22px rgba(255,110,199,.32)":"0 2px 12px rgba(0,0,0,.28)",whiteSpace:"pre-wrap",wordBreak:"break-word"}}/>
                {isUser&&<Avatar name={username} size={32}/>}
              </div>
            );
          })}
          {loading&&(
            <div style={{display:"flex",alignItems:"flex-end",gap:9,animation:"in .3s ease"}}>
              <div style={{width:32,height:32,borderRadius:"50%",flexShrink:0,background:"linear-gradient(135deg,#ff6ec7,#4facfe)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,animation:"glow 3s ease-in-out infinite"}}>✦</div>
              <div style={{background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.10)",borderRadius:"20px 20px 20px 5px",boxShadow:"0 2px 12px rgba(0,0,0,.28)"}}><Dots/></div>
            </div>
          )}
          <div ref={bottomRef}/>
        </div>
      </div>

      {/* Input */}
      <div style={{padding:"13px 18px 17px",flexShrink:0,background:"rgba(255,255,255,0.03)",backdropFilter:"blur(24px)",borderTop:"1px solid rgba(255,255,255,0.07)"}}>
        <div style={{display:"flex",gap:10,alignItems:"flex-end",maxWidth:720,margin:"0 auto"}}>
          <textarea ref={taRef} rows={1} value={input}
            onChange={e=>{setInput(e.target.value);e.target.style.height="auto";e.target.style.height=Math.min(e.target.scrollHeight,120)+"px";}}
            onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}}}
            placeholder="Écris quelque chose…"
            onFocus={e=>e.target.style.borderColor="#ff6ec799"}
            onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.11)"}
            style={{flex:1,padding:"12px 16px",borderRadius:18,border:"1.5px solid rgba(255,255,255,0.11)",background:"rgba(255,255,255,0.06)",color:"#fff",fontSize:15,lineHeight:1.55,overflowY:"hidden",transition:"border-color .2s",caretColor:"#ff6ec7"}}
          />
          <button onClick={send} disabled={!input.trim()||loading}
            onMouseOver={e=>{if(input.trim()&&!loading){e.currentTarget.style.transform="rotate(0deg) scale(1.1)";e.currentTarget.style.boxShadow="0 6px 28px rgba(255,110,199,.65)";}}}
            onMouseOut={e=>{e.currentTarget.style.transform="rotate(-12deg)";e.currentTarget.style.boxShadow=(!input.trim()||loading)?"none":"0 4px 18px rgba(255,110,199,.4)";}}
            style={{width:46,height:46,borderRadius:15,border:"none",flexShrink:0,background:(!input.trim()||loading)?"rgba(255,110,199,.16)":"linear-gradient(135deg,#ff6ec7,#4facfe)",color:"#fff",fontSize:19,cursor:(!input.trim()||loading)?"not-allowed":"pointer",display:"flex",alignItems:"center",justifyContent:"center",transition:"all .2s",transform:"rotate(-12deg)",boxShadow:(!input.trim()||loading)?"none":"0 4px 18px rgba(255,110,199,.4)"}}>↑</button>
        </div>
      </div>
    </div>
  );
}

// ─── App Shell ────────────────────────────────────────────────────────────────
function AppShell({username,initConvs,onLogout}) {
  const [convs,setConvs]=useState(initConvs); // { [id]: { id, title, messages, updatedAt } }
  const [activeId,setActiveId]=useState(Object.keys(initConvs)[0]||null);
  const [collapsed,setCollapsed]=useState(false);

  // Persist on every change
  useEffect(()=>{
    const acc=loadAccounts();
    if(acc[username]){acc[username].convs=convs;saveAccounts(acc);}
  },[convs]);

  const newConv=()=>{
    const id=uid();
    const conv={id,title:"Nouvelle conversation",messages:[],updatedAt:Date.now()};
    setConvs(p=>({...p,[id]:conv}));
    setActiveId(id);
  };

  const deleteConv=(id)=>{
    setConvs(p=>{const n={...p};delete n[id];return n;});
    if(activeId===id){
      const remaining=Object.keys(convs).filter(k=>k!==id);
      setActiveId(remaining[0]||null);
    }
  };

  const renameConv=(id,title)=>{
    setConvs(p=>({...p,[id]:{...p[id],title}}));
  };

  const updateConv=(id,messages,title)=>{
    setConvs(p=>({...p,[id]:{...p[id],messages,title:title||p[id].title,updatedAt:Date.now()}}));
  };

  return (
    <div style={{position:"relative",zIndex:10,height:"100vh",display:"flex",overflow:"hidden"}}>
      <Sidebar
        username={username}
        convs={convs}
        activeId={activeId}
        onSelect={setActiveId}
        onNew={newConv}
        onDelete={deleteConv}
        onRename={renameConv}
        onLogout={onLogout}
        collapsed={collapsed}
        onToggle={()=>setCollapsed(p=>!p)}
      />
      <ChatPanel
        username={username}
        conv={convs[activeId]||null}
        onUpdate={updateConv}
      />
    </div>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────
export default function Visux() {
  const [session,setSession]=useState(null);
  return (
    <div style={{minHeight:"100vh",height:"100vh",background:"linear-gradient(145deg,#0c0918 0%,#110e22 45%,#09132a 100%)",position:"relative",overflow:"hidden"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Fredoka+One&family=Nunito:wght@400;600;700&display=swap');`}</style>
      <Orbs/>
      {!session
        ? <AuthScreen onLogin={(u,convs)=>setSession({username:u,convs})}/>
        : <AppShell username={session.username} initConvs={session.convs} onLogout={()=>setSession(null)}/>
      }
    </div>
  );
}
