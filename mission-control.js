import { redactAuditText, sanitizeAuditDetails } from "./agent-runtime.js";
const SCHEMA = [
"CREATE TABLE IF NOT EXISTS missions(mission_id TEXT PRIMARY KEY,user_id TEXT NOT NULL,title TEXT NOT NULL,status TEXT NOT NULL,created_at INTEGER NOT NULL,updated_at INTEGER NOT NULL)",
"CREATE INDEX IF NOT EXISTS idx_missions_user ON missions(user_id,updated_at DESC)",
"CREATE TABLE IF NOT EXISTS mission_tasks(task_id TEXT PRIMARY KEY,mission_id TEXT NOT NULL,user_id TEXT NOT NULL,title TEXT NOT NULL,description TEXT NOT NULL,status TEXT NOT NULL,position INTEGER NOT NULL,created_at INTEGER NOT NULL,updated_at INTEGER NOT NULL)",
"CREATE INDEX IF NOT EXISTS idx_mission_tasks_owner ON mission_tasks(user_id,mission_id,position)",
"CREATE TABLE IF NOT EXISTS repair_proposals(proposal_id TEXT PRIMARY KEY,user_id TEXT NOT NULL,run_id TEXT NOT NULL,summary TEXT NOT NULL,evidence_json TEXT NOT NULL,status TEXT NOT NULL,created_at INTEGER NOT NULL,decided_at INTEGER)",
"CREATE INDEX IF NOT EXISTS idx_repair_proposals_owner ON repair_proposals(user_id,status,created_at DESC)",
"CREATE UNIQUE INDEX IF NOT EXISTS idx_repair_proposals_owner_run ON repair_proposals(user_id,run_id)",
"CREATE TABLE IF NOT EXISTS usage_ledger(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id TEXT NOT NULL,run_id TEXT NOT NULL UNIQUE,provider TEXT NOT NULL,model TEXT,input_tokens INTEGER NOT NULL,output_tokens INTEGER NOT NULL,total_tokens INTEGER NOT NULL,estimated_cost_usd REAL,created_at INTEGER NOT NULL)",
"CREATE INDEX IF NOT EXISTS idx_usage_owner ON usage_ledger(user_id,created_at DESC)",
"CREATE TABLE IF NOT EXISTS sandbox_runs(sandbox_id TEXT PRIMARY KEY,user_id TEXT NOT NULL,name TEXT NOT NULL,status TEXT NOT NULL,input_json TEXT NOT NULL,result_json TEXT NOT NULL,created_at INTEGER NOT NULL)"
];
const ready = new WeakMap();
async function init(db) {
 if (!db) throw new TypeError("D1 binding required");
 if (ready.has(db)) return ready.get(db);
 const p = (async()=>{ for (const sql of SCHEMA) await db.prepare(sql).run(); })();
 ready.set(db,p);
 try { await p; } catch(e) { ready.delete(db); throw e; }
}
const json = (data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json;charset=utf-8","cache-control":"no-store"}});
const uid = ()=>crypto.randomUUID();
const now = ()=>Date.now();
const parse = async req=>{try{return await req.json()}catch{return null}};
function safeEvidence(raw){try{return JSON.stringify(sanitizeAuditDetails(JSON.parse(String(raw||"{}"))))}catch{return JSON.stringify({details:redactAuditText(String(raw||"{}").slice(0,1000))})}}
const text = (v,n=160)=>typeof v==="string"?v.trim().slice(0,n):"";
function templates(goal) {
 const g=goal.toLowerCase();
 const steps = g.match(/(website|موقع|web|app|تطبيق)/i)
 ? [["تحديد المتطلبات","تثبيت الهدف ونطاق العمل ومعايير القبول."],["التصميم والتقسيم","تحديد الواجهات والبيانات والتكاملات."],["التنفيذ","تنفيذ أصغر جزء قابل للاختبار على فرع مستقل."],["الاختبارات والأمان","تشغيل الاختبارات ومراجعة الصلاحيات والعزل."],["المراجعة والإطلاق","مراجعة النتائج وطلب موافقة النشر."]]
 : [["فهم الهدف","تحويل الهدف إلى نتيجة قابلة للقياس."],["جمع الأدلة","جمع المعلومات والملفات ذات الصلة."],["التنفيذ المرحلي","تنفيذ المهام الصغيرة مع حفظ نقاط التحقق."],["التحقق","اختبار النتيجة ومراجعة المخاطر."],["اعتماد النتيجة","عرض التقرير وطلب موافقة المستخدم على أي إجراء حساس."]];
 return steps;
}
export async function recordAgentUsage(env,userId,runId,provider,usage={}) {
 await init(env.DB);
 const input=Math.max(0,Math.floor(Number(usage.prompt_tokens)||0)),output=Math.max(0,Math.floor(Number(usage.completion_tokens)||0)),total=Math.max(input+output,Math.floor(Number(usage.total_tokens)||0));
 const rates={input:Number(env.COST_INPUT_USD_PER_MILLION),output:Number(env.COST_OUTPUT_USD_PER_MILLION)};
 const cost=Number.isFinite(rates.input)&&rates.input>=0&&Number.isFinite(rates.output)&&rates.output>=0?(input*rates.input+output*rates.output)/1e6:null;
 await env.DB.prepare("INSERT INTO usage_ledger(user_id,run_id,provider,model,input_tokens,output_tokens,total_tokens,estimated_cost_usd,created_at) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(run_id) DO NOTHING")
 .bind(userId,runId,text(provider,80)||"unknown",text(env.AI_MODEL||env.OPENAI_MODEL||env.ANTHROPIC_MODEL,100)||"unknown",input,output,total,cost,now()).run();
}
export async function missionControlPage() {
 return new Response(PAGE,{headers:{"content-type":"text/html;charset=utf-8","cache-control":"no-store","x-frame-options":"DENY","referrer-policy":"same-origin"}});
}
export async function missionControlApi(req,env,user) {
 await init(env.DB);
 const url=new URL(req.url),path=url.pathname,method=req.method;
 if(method==="GET"&&path==="/mission/api"){
  const [missions,tasks,proposals,usage,sandboxes]=await Promise.all([
   env.DB.prepare("SELECT mission_id,title,status,created_at,updated_at FROM missions WHERE user_id=? ORDER BY updated_at DESC LIMIT 30").bind(user.uid).all(),
   env.DB.prepare("SELECT task_id,mission_id,title,description,status,position FROM mission_tasks WHERE user_id=? ORDER BY mission_id,position").bind(user.uid).all(),
   env.DB.prepare("SELECT proposal_id,run_id,summary,status,created_at FROM repair_proposals WHERE user_id=? ORDER BY created_at DESC LIMIT 30").bind(user.uid).all(),
   env.DB.prepare("SELECT COUNT(*) runs,COALESCE(SUM(input_tokens),0) input_tokens,COALESCE(SUM(output_tokens),0) output_tokens,COALESCE(SUM(total_tokens),0) total_tokens,COALESCE(SUM(estimated_cost_usd),0) estimated_cost_usd,COUNT(estimated_cost_usd) priced_runs FROM usage_ledger WHERE user_id=? AND created_at>=?").bind(user.uid,now()-30*86400000).first(),
   env.DB.prepare("SELECT sandbox_id,name,status,created_at FROM sandbox_runs WHERE user_id=? ORDER BY created_at DESC LIMIT 20").bind(user.uid).all()
  ]);
  return json({missions:missions.results||[],tasks:tasks.results||[],proposals:proposals.results||[],usage:usage||{},sandboxes:sandboxes.results||[],pricingConfigured:Number(usage?.priced_runs||0)>0});
 }
 if(method==="POST"&&path==="/mission/api/missions"){
  const b=await parse(req),goal=text(b?.goal,500);
  if(goal.length<5)return json({error:"اكتب هدفًا من 5 أحرف على الأقل"},400);
  const id=uid(),at=now(),steps=templates(goal);
  const writes=[env.DB.prepare("INSERT INTO missions(mission_id,user_id,title,status,created_at,updated_at) VALUES(?,?,?,'active',?,?)").bind(id,user.uid,goal,at,at)];
  for(let i=0;i<steps.length;i++)writes.push(env.DB.prepare("INSERT INTO mission_tasks(task_id,mission_id,user_id,title,description,status,position,created_at,updated_at) VALUES(?,?,?,?,?,'todo',?,?,?)").bind(uid(),id,user.uid,steps[i][0],steps[i][1],i,at,at));
  await env.DB.batch(writes);
  return json({ok:true,missionId:id,taskCount:steps.length},201);
 }
 const task=path.match(/^\/mission\/api\/tasks\/([a-f0-9-]+)$/);
 if(task&&method==="PATCH"){
  const b=await parse(req),status=text(b?.status,20);
  if(!["todo","doing","done","blocked"].includes(status))return json({error:"حالة غير صالحة"},400);
  const result=await env.DB.prepare("UPDATE mission_tasks SET status=?,updated_at=? WHERE task_id=? AND user_id=?").bind(status,now(),task[1],user.uid).run();
  if(Number(result.meta?.changes||0)!==1)return json({error:"المهمة غير موجودة"},404);
  return json({ok:true});
 }
 const review=path==="/mission/api/self-heal/review"&&method==="POST";
 if(review){
  const failed=await env.DB.prepare("SELECT r.run_id,r.goal,r.status,r.updated_at,(SELECT s.details_json FROM agent_steps s WHERE s.run_id=r.run_id AND s.user_id=r.user_id ORDER BY s.id DESC LIMIT 1) AS details_json FROM agent_runs r WHERE r.user_id=? AND r.status IN ('failed','blocked') ORDER BY r.updated_at DESC LIMIT 20").bind(user.uid).all();
  const existing=await env.DB.prepare("SELECT run_id FROM repair_proposals WHERE user_id=?").bind(user.uid).all();
  const seen=new Set((existing.results||[]).map(x=>x.run_id));let created=0;
  for(const row of failed.results||[]){if(seen.has(row.run_id))continue;const id=uid(),details=safeEvidence(String(row.details_json||"{}").slice(0,1000));
   const summary=redactAuditText("مراجعة فشل المهمة: "+String(row.goal||"").slice(0,120));
   const inserted=await env.DB.prepare("INSERT INTO repair_proposals(proposal_id,user_id,run_id,summary,evidence_json,status,created_at) VALUES(?,?,?,?,?,'pending',?) ON CONFLICT(user_id,run_id) DO NOTHING").bind(id,user.uid,row.run_id,summary,JSON.stringify({status:row.status,updatedAt:row.updated_at,details}),now()).run();seen.add(row.run_id);if(Number(inserted.meta?.changes||0)===1)created++;}
  return json({ok:true,created,scanned:(failed.results||[]).length});
 }
 const decision=path.match(/^\/mission\/api\/self-heal\/([a-f0-9-]+)\/(approve|reject)$/);
 if(decision&&method==="POST"){
  const status=decision[2]==="approve"?"approved":"rejected";
  const result=await env.DB.prepare("UPDATE repair_proposals SET status=?,decided_at=? WHERE proposal_id=? AND user_id=? AND status='pending'").bind(status,now(),decision[1],user.uid).run();
  if(Number(result.meta?.changes||0)!==1)return json({error:"مقترح الإصلاح غير موجود أو تم حسمه"},404);
  return json({ok:true,status});
 }
 if(method==="POST"&&path==="/mission/api/sandbox"){
  const b=await parse(req),name=text(b?.name,80)||"محاكاة بدون تنفيذ",steps=Array.isArray(b?.steps)?b.steps.slice(0,20):[];
  if(!steps.length)return json({error:"أضف خطوة واحدة على الأقل"},400);
  const allowed=new Set(["research","analyze","test","approval","deploy"]);
  const normalized=steps.map((s,i)=>({step:i+1,type:text(s?.type,20),label:text(s?.label,100)}));
  if(normalized.some(s=>!allowed.has(s.type)||!s.label))return json({error:"خطوة غير مسموحة أو بلا وصف"},400);
  const result={mode:"dry_run",executed:false,externalCalls:0,sideEffects:0,checks:normalized.map(s=>({step:s.step,type:s.type,label:s.label,status:s.type==="approval"?"requires_human_approval":s.type==="deploy"?"blocked_in_sandbox":"simulated"}))};
  const id=uid();
  await env.DB.prepare("INSERT INTO sandbox_runs(sandbox_id,user_id,name,status,input_json,result_json,created_at) VALUES(?,?,?,'simulated',?,?,?)").bind(id,user.uid,name,JSON.stringify(normalized),JSON.stringify(result),now()).run();
  return json({ok:true,sandboxId:id,result},201);
 }
 return json({error:"not found"},404);
}
const PAGE = `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Zmili Mission Control</title>
<style>
:root{color-scheme:light;--bg:#f7f2e9;--paper:#fffaf2;--ink:#342d28;--muted:#81766c;--line:#e8d9c8;--accent:#a94e35}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.8 system-ui}.wrap{max-width:1100px;margin:auto;padding:22px}.head,.actions,.item{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.card{background:var(--paper);border:1px solid var(--line);border-radius:16px;padding:16px;margin:12px 0}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.btn{border:1px solid var(--line);background:var(--paper);border-radius:10px;padding:8px 12px;cursor:pointer}.primary{background:var(--accent);color:white}.muted,small{color:var(--muted)}input,select{padding:10px;border:1px solid var(--line);border-radius:10px;background:white;min-width:180px}h1{font-size:25px}h2{font-size:18px}.item{border-top:1px solid var(--line);padding:10px 0}.tag{font-size:12px;padding:3px 8px;border-radius:30px;background:#f2e9dc}.notice{padding:10px;border-radius:10px;background:#fff0df;font-size:13px}@media(max-width:700px){.grid{grid-template-columns:1fr}.wrap{padding:12px}}

/* Zmili premium workspace system — aligned with the main app */
:root{color-scheme:light;--bg:#fbf5ec;--paper:#fffaf3;--paper2:#f6e8d8;--ink:#35271f;--muted:#806d60;--line:#eedbc7;--accent:#b84f30;--shadow:0 14px 36px #71401b12}
:root[data-theme=dark]{color-scheme:dark;--bg:#211d1a;--paper:#2b2521;--paper2:#3b3029;--ink:#f8eadc;--muted:#c4aa96;--line:#4b3b31;--accent:#d17a59;--shadow:0 14px 36px #0005}
body{background:radial-gradient(ellipse at 50% -18%,#f5dfc8 0,transparent 48%),var(--bg);font-family:"IBM Plex Sans Arabic",system-ui,-apple-system,sans-serif}
.wrap{max-width:1240px;padding:clamp(14px,2vw,28px)}
.head{padding:18px 20px;margin-bottom:18px;border:1px solid var(--line);border-radius:22px;background:var(--paper);box-shadow:var(--shadow)}
.card{border-radius:20px;padding:20px;margin:14px 0;box-shadow:var(--shadow)}
.grid{gap:16px}
.btn{border-radius:13px;padding:10px 14px;transition:transform .18s ease,box-shadow .18s ease,background .18s ease}
.btn:hover{transform:translateY(-1px);box-shadow:0 7px 18px #71401b16}
.primary{background:linear-gradient(120deg,#bd5938,#963d27);border-color:transparent;box-shadow:0 8px 20px #a94e3528}
input,select{background:var(--paper);color:var(--ink);border-color:var(--line);border-radius:12px;padding:11px}
.item{border-color:var(--line);padding:13px 0}
.tag{background:var(--paper2);border:1px solid var(--line);border-radius:999px;padding:4px 10px}
.notice{background:linear-gradient(120deg,#fff0df,#fae6d4);border:1px solid #efd2b7;border-radius:14px;padding:13px}
button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #bd795c;outline-offset:3px}
@media(max-width:700px){.wrap{padding:12px}.head{padding:15px;border-radius:18px}.card{padding:16px;border-radius:17px}.grid{gap:10px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
</style><main class="wrap"><header class="head"><div><h1>Zmili Mission Control</h1><div class="muted">مركز المهمات والإصلاح الذاتي والتكلفة والمحاكاة</div></div><a class="btn" href="/">العودة للمحادثة</a></header>
<section class="grid"><article class="card"><h2>8. Mission Control</h2><p class="muted">اكتب هدفًا وسيتم تقسيمه إلى مراحل قابلة للمتابعة. لا تُنفّذ إجراءات خارجية تلقائيًا.</p><input id="goal" maxlength="500" placeholder="مثال: تجهيز إصدار جديد من المشروع"><button class="btn primary" id="create">إنشاء خطة</button><div id="missions"></div></article>
<article class="card"><h2>7. Self-Healing</h2><p class="muted">تحليل المهام الفاشلة وإنشاء مقترحات إصلاح تحتاج اعتمادك. لا يوجد تعديل تلقائي للكود.</p><button class="btn primary" id="scan">فحص الأعطال</button><div id="repairs"></div></article>
<article class="card"><h2>9. Cost & Usage</h2><p class="muted">استهلاك آخر 30 يومًا حسب سجلات التشغيل. تقدير التكلفة يظهر فقط عند ضبط أسعار المزود.</p><div id="usage"></div></article>
<article class="card"><h2>10. Simulation & Sandbox</h2><p class="muted">محاكاة آمنة للخطوات المسموحة؛ لا تنفذ كودًا أو اتصالات خارجية أو نشرًا.</p><input id="sandboxName" maxlength="80" placeholder="اسم المحاكاة"><select id="sandboxType"><option value="research">بحث</option><option value="analyze">تحليل</option><option value="test">اختبار</option><option value="approval">موافقة</option><option value="deploy">نشر (محظور في المحاكاة)</option></select><input id="sandboxLabel" maxlength="100" placeholder="وصف الخطوة"><button class="btn primary" id="simulate">محاكاة</button><div id="sandbox"></div></article></section>
<div class="notice">العمليات مقيدة بحسابك المسجل. بيانات التكلفة تقديرية وليست فاتورة مزود الخدمة. المحاكاة لا تشغّل كودًا.</div></main>
<script>
const $=id=>document.getElementById(id),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function api(path,method="GET",body){const r=await fetch(path,{method,credentials:"same-origin",headers:{"content-type":"application/json"},body:body?JSON.stringify(body):undefined});const d=await r.json();if(!r.ok)throw Error(d.error||"فشل الطلب");return d}
async function load(){const d=await api("/mission/api");$("missions").innerHTML=(d.missions||[]).map(m=>'<div class="item"><div><b>'+esc(m.title)+'</b> <span class="tag">'+esc(m.status)+'</span></div></div>'+(d.tasks||[]).filter(t=>t.mission_id===m.mission_id).map(t=>'<div class="item"><div><b>'+esc(t.title)+'</b><div class="muted">'+esc(t.description)+'</div></div><select data-task="'+esc(t.task_id)+'"><option value="todo" '+(t.status==="todo"?"selected":"")+'>لم تبدأ</option><option value="doing" '+(t.status==="doing"?"selected":"")+'>جارية</option><option value="done" '+(t.status==="done"?"selected":"")+'>مكتملة</option><option value="blocked" '+(t.status==="blocked"?"selected":"")+'>متوقفة</option></select></div>')).join("")||'<p class="muted">لا توجد مهمات بعد.</p>';$("repairs").innerHTML=(d.proposals||[]).map(p=>'<div class="item"><div><b>'+esc(p.summary)+'</b><div class="muted">Run '+esc(p.run_id)+' · '+esc(p.status)+'</div></div>'+(p.status==="pending"?'<div><button class="btn" data-decision="approve" data-id="'+esc(p.proposal_id)+'">اعتماد</button> <button class="btn" data-decision="reject" data-id="'+esc(p.proposal_id)+'">رفض</button></div>':"")).join("")||'<p class="muted">لا توجد مقترحات.</p>';const u=d.usage||{};$("usage").innerHTML='<p>التشغيلات: <b>'+Number(u.runs||0)+'</b></p><p>إجمالي Tokens: <b>'+Number(u.total_tokens||0).toLocaleString()+'</b></p><p>Input: '+Number(u.input_tokens||0).toLocaleString()+' · Output: '+Number(u.output_tokens||0).toLocaleString()+'</p><p>التكلفة المقدرة: <b>'+(Number(u.priced_runs||0)?'$'+Number(u.estimated_cost_usd||0).toFixed(6):'غير متاحة — الأسعار غير مضبوطة')+'</b></p>';$("sandbox").innerHTML=(d.sandboxes||[]).map(s=>'<div class="item">'+esc(s.name)+' <span class="tag">'+esc(s.status)+'</span></div>').join("")||'<p class="muted">لا توجد محاكاة.</p>'}
$("missions").onchange=async e=>{const x=e.target.closest("[data-task]");if(!x)return;try{await api("/mission/api/tasks/"+x.dataset.task,"PATCH",{status:x.value});await load()}catch(err){alert(err.message)}};
$("create").onclick=async()=>{try{await api("/mission/api/missions","POST",{goal:$("goal").value});$("goal").value="";await load()}catch(e){alert(e.message)}};
$("scan").onclick=async()=>{try{const d=await api("/mission/api/self-heal/review","POST",{});alert("تم فحص "+d.scanned+" مهمة وإنشاء "+d.created+" مقترح");await load()}catch(e){alert(e.message)}};
$("repairs").onclick=async e=>{const b=e.target.closest("[data-decision]");if(!b)return;try{await api("/mission/api/self-heal/"+b.dataset.id+"/"+b.dataset.decision,"POST",{});await load()}catch(x){alert(x.message)}};
$("simulate").onclick=async()=>{try{const d=await api("/mission/api/sandbox","POST",{name:$("sandboxName").value,steps:[{type:$("sandboxType").value,label:$("sandboxLabel").value}]});$("sandbox").insertAdjacentHTML("afterbegin",'<div class="item">محاكاة '+esc(d.sandboxId)+' — '+esc(d.result.mode)+'، دون تنفيذ.</div>');await load()}catch(e){alert(e.message)}};
load().catch(e=>{document.querySelector(".wrap").insertAdjacentHTML("beforeend",'<p class="notice">'+esc(e.message)+'</p>')});
</script></main>`;
