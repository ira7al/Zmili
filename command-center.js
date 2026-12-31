const PAGE = `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#f7f2e9"><title>Zmili Command Center</title>
<style>
:root{color-scheme:light;--bg:#f7f2e9;--paper:#fffaf2;--paper2:#f2e9dc;--ink:#342d28;--muted:#81766c;--line:#e8d9c8;--accent:#a94e35;--green:#28734f;--red:#a43e32;--blue:#426b9a}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.7 system-ui,-apple-system,sans-serif}a{color:inherit;text-decoration:none}button,input,select{font:inherit}button{cursor:pointer}.shell{max-width:1440px;margin:auto;padding:22px}.head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:22px}.brand{font-size:26px;font-weight:800}.brand small{display:block;font-size:12px;color:var(--muted);font-weight:400}.actions{display:flex;gap:8px;flex-wrap:wrap}.btn,.tab{border:1px solid var(--line);background:var(--paper);padding:9px 13px;border-radius:11px}.btn.primary{background:var(--accent);color:white;border-color:var(--accent)}.grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:14px}.card{background:var(--paper);border:1px solid var(--line);border-radius:16px;padding:16px;min-width:0}.span12{grid-column:span 12}.span8{grid-column:span 8}.span6{grid-column:span 6}.span4{grid-column:span 4}.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.stat{background:var(--paper2);border-radius:12px;padding:12px}.stat b{display:block;font-size:24px}.muted{color:var(--muted)}h1,h2,h3,p{margin-top:0}h2{font-size:19px;margin-bottom:12px}.tabs{display:flex;gap:7px;flex-wrap:wrap;margin:0 0 14px}.tab.active{background:var(--accent);color:#fff;border-color:var(--accent)}.view{display:none}.view.active{display:block}.list{display:grid;gap:8px}.item{border:1px solid var(--line);border-radius:11px;padding:11px;display:flex;align-items:center;justify-content:space-between;gap:12px}.pill{font-size:11px;border-radius:999px;padding:3px 8px;background:var(--paper2)}.pill.ok{color:var(--green)}.pill.bad{color:var(--red)}.empty{padding:18px;text-align:center;color:var(--muted);border:1px dashed var(--line);border-radius:12px}.agents{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.agent{padding:12px;border:1px solid var(--line);border-radius:12px}.agent b{display:block}.node{display:inline-flex;align-items:center;gap:7px;background:var(--paper2);border:1px solid var(--line);border-radius:10px;padding:9px 12px;margin:5px}.workflow{min-height:100px;border:1px dashed var(--line);border-radius:12px;padding:10px}.formrow{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.formrow input,.formrow select,.formrow textarea{min-width:150px;flex:1;border:1px solid var(--line);border-radius:10px;padding:11px;background:var(--paper);color:var(--ink);font:inherit}.formrow textarea{width:100%;resize:vertical;min-height:90px}.memorygraph{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px;background:var(--paper2);border-radius:12px;min-height:90px}.memory-node{background:var(--paper);border:1px solid var(--line);border-radius:50px;padding:8px 12px;max-width:230px;overflow-wrap:anywhere}.memory-node.core{background:var(--accent);color:white}.notice{background:#fff0df;border:1px solid #efd2b7;padding:10px;border-radius:10px;font-size:13px}.small{font-size:12px}.danger{color:var(--red)}@media(max-width:900px){.span8,.span6,.span4{grid-column:span 12}.agents{grid-template-columns:repeat(2,1fr)}}@media(max-width:560px){.shell{padding:12px}.stats{grid-template-columns:repeat(2,1fr)}.agents{grid-template-columns:1fr}.head{align-items:flex-start}}

/* Zmili premium workspace system — aligned with the main app */
:root{color-scheme:light;--bg:#fbf5ec;--paper:#fffaf3;--paper2:#f6e8d8;--ink:#35271f;--muted:#806d60;--line:#eedbc7;--accent:#b84f30;--green:#28734f;--red:#a43e32;--blue:#426b9a;--shadow:0 14px 36px #71401b12}
:root[data-theme=dark]{color-scheme:dark;--bg:#211d1a;--paper:#2b2521;--paper2:#3b3029;--ink:#f8eadc;--muted:#c4aa96;--line:#4b3b31;--accent:#d17a59;--green:#70c59a;--red:#f18b7f;--blue:#8eb5e5;--shadow:0 14px 36px #0005}
body{background:radial-gradient(ellipse at 50% -18%,#f5dfc8 0,transparent 48%),var(--bg);font-family:"IBM Plex Sans Arabic",system-ui,-apple-system,sans-serif}
.shell{max-width:1520px;padding:clamp(14px,2vw,28px)}
.head{padding:18px 20px;border:1px solid var(--line);border-radius:22px;background:var(--paper);box-shadow:var(--shadow)}
.brand{font-size:30px;letter-spacing:-.5px}
.brand small{margin-top:3px}
.actions{gap:9px}
.btn,.tab{border-radius:13px;transition:transform .18s ease,box-shadow .18s ease,background .18s ease}
.btn:hover,.tab:hover{transform:translateY(-1px);box-shadow:0 7px 18px #71401b16}
.btn.primary,.tab.active{background:linear-gradient(120deg,#bd5938,#963d27);border-color:transparent;box-shadow:0 8px 20px #a94e3528}
.grid{gap:16px}
.card{border-radius:20px;padding:20px;box-shadow:var(--shadow);transition:transform .18s ease,box-shadow .18s ease}
.card:hover{transform:translateY(-1px);box-shadow:0 18px 42px #71401b18}
.stats{gap:12px}
.stat{background:linear-gradient(135deg,var(--paper2),var(--paper));border:1px solid var(--line);border-radius:16px;padding:14px}
.stat b{font-size:28px;letter-spacing:-.5px}
.tabs{gap:8px;padding:6px;background:var(--paper);border:1px solid var(--line);border-radius:18px;box-shadow:var(--shadow)}
.tab{border:0;background:transparent;white-space:nowrap}
.tab.active{color:#fff;border-radius:12px}
.item,.agent,.node,.workflow,.empty,.memorygraph{border-radius:15px}
.item,.agent{background:var(--paper);border-color:var(--line)}
.agent{padding:15px}
.pill{font-weight:600}
.formrow input,.formrow select{background:var(--paper);color:var(--ink);border-color:var(--line);border-radius:12px;padding:11px}
.team-output{white-space:pre-wrap;overflow-wrap:anywhere;background:var(--paper2);border:1px solid var(--line);border-radius:14px;padding:14px;line-height:1.8}.notice{background:linear-gradient(120deg,#fff0df,#fae6d4);border:1px solid #efd2b7;border-radius:14px;padding:13px}
button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #bd795c;outline-offset:3px}
@media(max-width:900px){.head{padding:16px}.card{padding:17px}}
@media(max-width:560px){.shell{padding:12px}.head{border-radius:18px}.tabs{overflow-x:auto;flex-wrap:nowrap;scrollbar-width:none}.tabs::-webkit-scrollbar{display:none}.tab{flex:0 0 auto}.stats{grid-template-columns:repeat(2,minmax(0,1fr))}.card{padding:15px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
</style></head><body><main class="shell">
<header class="head"><div class="brand">Zmili Command Center<small>مركز القيادة والتحكم — لوحة تشغيل موحدة</small></div><div class="actions"><a class="btn" href="/">الرئيسية</a><a class="btn" href="/mission-control">مركز المهام</a><button class="btn" id="refresh">تحديث البيانات</button><a class="btn primary" href="/approvals">الموافقات</a></div></header>
<nav class="tabs" id="tabs"><button class="tab active" data-view="overview">نظرة عامة</button><button class="tab" data-view="workflow">منشئ سير العمل</button><button class="tab" data-view="memory">الذاكرة</button><button class="tab" data-view="team">فريق الوكلاء</button><button class="tab" data-view="studio">استوديو التطوير</button><button class="tab" data-view="trust">الثقة والأمان</button><button class="tab" data-view="audit">سجل المراجعة</button><button class="tab" data-view="ops">التشغيل الآلي</button></nav>
<section class="view active" id="overview"><div class="grid"><article class="card span12"><div class="stats"><div class="stat"><span class="muted">المهام</span><b id="runsN">—</b><small>إجمالي المهام الظاهرة</small></div><div class="stat"><span class="muted">قيد التشغيل</span><b id="runningN">—</b><small>تشغيل نشط أو انتظار</small></div><div class="stat"><span class="muted">موافقات معلقة</span><b id="approvalsN">—</b><small>تحتاج قرارك</small></div><div class="stat"><span class="muted">الأدوات</span><b id="toolsN">—</b><small>مسجلة في Agent Core</small></div></div></article><article class="card span8"><h2>المهام والعمليات</h2><div class="list" id="runs"><div class="empty">جارٍ تحميل المهام…</div></div></article><article class="card span4"><h2>الموافقات</h2><div class="list" id="approvals"><div class="empty">جارٍ التحميل…</div></div><p><a class="btn" href="/approvals">فتح مركز الموافقات ←</a></p></article><article class="card span6"><h2>الوكلاء المتخصصون</h2><div class="agents" id="agentMini"></div></article><article class="card span6"><h2>حالة الموصلات</h2><div class="list" id="connectors"><div class="empty">جارٍ تحميل الموصلات…</div></div></article></div></section>
<section class="view" id="workflow"><div class="grid"><article class="card span8"><h2>Visual Workflow Builder</h2><p class="muted">كوّن مسودة تدفق بصريًا واحفظها على حسابك لتظهر على أجهزتك المختلفة. تشغيل التدفقات غير مفعّل بعد.</p><div class="formrow"><select id="nodeType"><option value="research">باحث — جمع المعلومات</option><option value="code">مبرمج — اقتراح كود</option><option value="analysis">محلل — تحليل النتائج</option><option value="test">مختبر — فحوصات</option><option value="security">أمان — مراجعة مخاطر</option><option value="approval">موافقة المستخدم</option></select><button class="btn primary" id="addNode">إضافة خطوة</button><button class="btn" id="clearFlow">مسح المسودة</button></div><div class="workflow" id="flowNodes"><span class="muted">أضف أول خطوة لبناء التدفق.</span></div><div class="formrow"><input id="flowName" maxlength="80" placeholder="اسم سير العمل"><button class="btn" id="saveFlow">حفظ المسودة</button></div><div id="flowMsg" class="small muted"></div></article><article class="card span4"><h2>المسودات المحفوظة</h2><div id="savedFlows" class="list"></div></article></div></section>
<section class="view" id="memory"><div class="grid"><article class="card span8"><h2>Smart Memory Graph</h2><p class="muted">تصور أولي لملاحظات حسابك الحالية. العقد تعرض الملاحظات دون افتراض علاقات غير مثبتة بينها.</p><div class="memorygraph" id="memoryGraph"><span class="muted">جارٍ تحميل الذاكرة…</span></div></article><article class="card span4"><h2>التحكم في الذاكرة</h2><p>الإضافة والحذف وإدارة الملاحظات متاحة من صفحة الذاكرة الحالية.</p><a class="btn primary" href="/memory">إدارة ذاكرتي</a><p class="notice" style="margin-top:12px">لا يتم عرض ملاحظات مستخدم آخر؛ البيانات تأتي من واجهة الحساب المسجل.</p></article></div></section>
<section class="view" id="team"><article class="card"><h2>Multi-Agent Team</h2><p class="muted">منسق يوزع المهمة على وكلاء متخصصين، ثم يجمع مخرجاتهم في نتيجة واحدة. التشغيل الحالي تحليل نصي فقط؛ لا ينفّذ أدوات أو يغيّر ملفات أو ينشر. يحتاج وضع AI الفعلي وسياسة السماح بإرسال البيانات؛ وضع الاختبار الآمن لا يرسل المهمة لأي مزوّد.</p><div class="agents" id="agentTeam"></div><label for="teamGoal">المهمة المطلوب توزيعها</label><div class="formrow"><textarea id="teamGoal" rows="3" maxlength="1500" placeholder="اكتب هدفًا واضحًا للفريق…"></textarea></div><div class="actions"><button class="btn primary" id="teamRun">وزّع المهمة على الفريق</button><span id="teamStatus" class="small muted" role="status" aria-live="polite"></span></div><div id="teamResults" class="list" style="margin-top:14px"></div><h3 style="margin-top:20px">آخر مهام الفريق</h3><div id="teamHistory" class="list"><div class="empty">جارٍ تحميل المهام…</div></div></article></section>
<section class="view" id="studio"><div class="grid"><article class="card span6"><h2>Autonomous Development Studio</h2><p>إدارة تغييرات المستودع تتم عبر مسار GitHub الحالي: قراءة الملفات، اقتراح التعديلات، ثم طلب موافقتك قبل فتح Pull Request.</p><div class="notice">لا يوجد نشر تلقائي من هذه اللوحة. الدمج والنشر يظلان خاضعين للمراجعة والموافقة.</div><p style="margin-top:14px"><a class="btn primary" href="/repo">فتح مستودعاتي</a></p></article><article class="card span6"><h2>الاختبار والإصدار</h2><p>تابع الموافقات وراجع فحص الإصدار المتاح للمالك.</p><div class="actions"><a class="btn" href="/approvals">مراجعة طلبات PR</a><a class="btn" href="/upgrade">فحص الإصدار</a></div></article></div></section>
<section class="view" id="trust"><div class="grid"><article class="card span8"><h2>Trust & Security Center</h2><p class="muted">الأدوات وصلاحياتها وفق سجل Agent Core. إلغاء الصلاحية متاح؛ منحها يتطلب نطاقًا واضحًا.</p><div id="toolGrants" class="list"></div></article><article class="card span4"><h2>ضوابط الأمان</h2><ul><li>المصادقة مطلوبة للوصول للوحة.</li><li>البيانات تُحمّل من واجهات الحساب الحالي.</li><li>عمليات الكتابة الحساسة تمر بالموافقات الحالية.</li><li>لا تُعرض الأسرار أو مفاتيح الاتصال.</li></ul><p><a class="btn" href="/permissions">إعدادات الصلاحيات</a></p></article></div></section>
<section class="view" id="audit"><article class="card"><h2>سجل المراجعة</h2><p class="muted">آخر الأحداث المسجلة لحسابك فقط.</p><div id="auditEvents" class="list"><div class="empty">جارٍ تحميل سجل المراجعة…</div></div></article></section>
<section class="view" id="ops"><div class="grid"><article class="card span12"><div class="actions" style="justify-content:space-between"><div><h2>دورات التشغيل الآلي</h2><p class="muted">سجل مراقبة الموقع وD1 كل خمس دقائق. العرض للمالك فقط، والبيانات للقراءة فقط.</p></div><button class="btn" id="opsRefresh">تحديث السجل</button></div><div class="stats"><div class="stat"><span class="muted">الدورات المعروضة</span><b id="opsCount">—</b></div><div class="stat"><span class="muted">آخر حالة</span><b id="opsLatest">—</b></div><div class="stat"><span class="muted">آخر فحص</span><b id="opsLastAt">—</b></div><div class="stat"><span class="muted">حالة Cron</span><b>كل 5 دقائق</b></div></div><div id="opsCycles" class="list"><div class="empty">جارٍ تحميل سجل التشغيل…</div></div><h3>دورات تحليل المستودع والمهام</h3><div id="opsDiscoveryCycles" class="list"><div class="empty">لم تبدأ دورة تحليل المستودع بعد.</div></div><p id="opsStatus" class="small muted" role="status" aria-live="polite"></p></article><article class="card span12"><div class="actions" style="justify-content:space-between"><div><h2>تحويل README وGitHub Issues إلى مهام</h2><p class="muted">حلّل المصادر ثم احفظ المقترحات في Backlog دائم. الحفظ لا يشغّل تنفيذًا ولا يمنح موافقة على تعديل الكود.</p></div><div class="actions"><button class="btn" id="opsTasksRefresh">تحليل المصادر</button><button class="btn primary" id="opsTasksImport">حفظ في Backlog</button></div></div><div id="opsTasksList" class="list"><div class="empty">اضغط تحليل المصادر لجلب قائمة المهام المقترحة.</div></div><p id="opsTasksStatus" class="small muted" role="status" aria-live="polite"></p><h3>قائمة المهام المحفوظة</h3><div id="opsSavedTasksList" class="list"><div class="empty">لا توجد مهام محفوظة بعد.</div></div></article></div></section><footer class="small muted" style="padding:18px 4px">بيانات مباشرة للواجهات المتاحة ومسودات تدفقات محفوظة على حسابك. تشغيل التدفقات وبعض الميزات ما زال في مرحلة البناء.</footer>
</main>
<script>
const $=id=>document.getElementById(id), roles=[["research","الباحث","بحث المصادر وتجميع الأدلة"],["code","المبرمج","اقتراح التعديلات وفتح PR بعد الموافقة"],["analysis","المحلل","تحليل البيانات وتلخيص النتائج"],["test","المختبر","تشغيل الاختبارات والتحقق من القبول"],["security","مسؤول الأمان","مراجعة الصلاحيات ومخاطر التنفيذ"],["manager","مدير المهام","تقسيم الأهداف ومتابعة التقدم"]];
let runs=[],approvals=[],tools=[],memories=[],connectors=[],audit=[],opsCycles=[],opsDiscoveryCycles=[],opsTasks=[],opsSavedTasks=[];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function api(path,opts={}){const r=await fetch(path,{credentials:"same-origin",...opts,headers:{"content-type":"application/json",...(opts.headers||{})}});let d={};try{d=await r.json()}catch{}if(!r.ok)throw Error(d.error||"تعذر تحميل البيانات");return d}
function state(s){const v=String(s||"unknown");return '<span class="pill '+(["completed","approved","done","active"].includes(v)?"ok":["failed","denied","rejected","cancelled"].includes(v)?"bad":"")+'">'+esc(v)+'</span>'}
function render(){ $("runsN").textContent=runs.length;$("runningN").textContent=runs.filter(x=>["running","queued","waiting_approval","retrying"].includes(x.status)).length;$("approvalsN").textContent=approvals.length;$("toolsN").textContent=tools.length;
$("runs").innerHTML=runs.length?runs.map(x=>'<div class="item"><div><b>'+esc(x.goal||x.runId)+'</b><div class="small muted">'+esc(x.channel||"web")+' · '+esc(x.runId||"")+'</div></div>'+state(x.status)+'</div>').join(""):'<div class="empty">لا توجد مهام مسجلة حتى الآن.</div>';
$("approvals").innerHTML=approvals.length?approvals.slice(0,8).map(x=>'<div class="item"><div><b>'+esc(x.tool||"إجراء")+'</b><div class="small muted">'+esc(x.runId||"")+'</div></div>'+state(x.status||"pending")+'</div>').join(""):'<div class="empty">لا توجد موافقات معلقة.</div>';
$("toolGrants").innerHTML=tools.length?tools.map(x=>{const activeGrants=(Array.isArray(x.grants)?x.grants:[]).filter(g=>g&&g.active===true);return '<div class="item"><div><b>'+esc(x.name)+'</b><div class="small muted">'+esc(x.description||"")+' · '+esc(x.risk||"")+' · '+(activeGrants.length?'صلاحيات ممنوحة: '+activeGrants.map(g=>esc(g.scope)).join(', '):'لا توجد صلاحيات ممنوحة')+'</div></div><div>'+state(x.enabled?"enabled":"disabled")+activeGrants.map(g=>'<button class="btn revoke" data-tool="'+esc(x.name)+'" data-scope="'+esc(g.scope)+'">إلغاء '+esc(g.scope)+'</button>').join("")+'</div></div>'}).join(""):'<div class="empty">لا توجد أدوات مسجلة.</div>';
$("connectors").innerHTML=connectors.length?connectors.map(x=>'<div class="item"><b>'+esc(x.name||x.id||"موصل")+'</b>'+state(x.status|| (x.connected?"connected":"unknown"))+'</div>').join(""):'<div class="empty">لا توجد بيانات موصلات.</div>';
$("agentMini").innerHTML=roles.slice(0,3).map(x=>'<div class="agent"><b>'+x[1]+'</b><span class="small muted">'+x[2]+'</span></div>').join("");
$("agentTeam").innerHTML=[["الباحث","جمع المعرفة وتحديد ما يحتاج تحققًا"],["المحلل","تحليل القيود والخيارات والمخاطر"],["مخطط الحلول","ترتيب خطوات التنفيذ ومعايير القبول"],["المراجع","كشف الثغرات ومراجعة الاتساق"]].map(x=>'<div class="agent"><b>'+x[0]+'</b><span class="small muted">'+x[1]+'</span><div class="pill">وكيل تحليلي</div></div>').join("");
$("memoryGraph").innerHTML='<span class="memory-node core">ذاكرة حسابك</span>'+memories.map((m,i)=>'<span class="memory-node" title="ملاحظة '+(i+1)+'">'+esc(m.text||"")+'</span>').join("")+(memories.length?"":'<span class="muted">لا توجد ملاحظات محفوظة.</span>');
 $("auditEvents").innerHTML=audit.length?audit.slice(0,50).map(x=>'<div class="item"><div><b>'+esc(x.eventType||"حدث")+'</b><div class="small muted">'+esc(x.runId||"")+' · '+esc(new Date(Number(x.createdAt)||0).toLocaleString("ar-EG"))+'</div></div><span class="pill">مسجل</span></div>').join(""):'<div class="empty">لا توجد أحداث مراجعة مسجلة بعد.</div>';
 $("opsCount").textContent=opsCycles.length;const latest=opsCycles[0];$("opsLatest").textContent=latest?latest.status:"—";$("opsLastAt").textContent=latest?new Date(Number(latest.created_at)||0).toLocaleString("ar-EG"):"—";$("opsCycles").innerHTML=opsCycles.length?opsCycles.map(x=>{let checks=[];try{checks=JSON.parse(x.checks_json||"[]")}catch{}return '<div class="item"><div><b>'+esc(x.status)+' · '+esc(new Date(Number(x.created_at)||0).toLocaleString("ar-EG"))+'</b><div class="small muted">'+checks.map(c=>esc(c.name)+": "+esc(c.status)+(c.httpStatus?" ("+esc(c.httpStatus)+")":"")).join(" · ")+'</div></div>'+state(x.status==="healthy"?"completed":"failed")+'</div>'}).join(""):'<div class="empty">لسه مفيش دورات مسجلة. أول تشغيل مجدول هيظهر هنا.</div>';
 $("opsDiscoveryCycles").innerHTML=opsDiscoveryCycles.length?opsDiscoveryCycles.map(x=>'<div class="item"><div><b>'+esc(x.status)+' · '+esc(new Date(Number(x.created_at)||0).toLocaleString("ar-EG"))+'</b><div class="small muted">ملفات: '+esc(x.documents_scanned)+' · مقترحات: '+esc(x.candidates_found)+' · محفوظة: '+esc(x.tasks_imported)+' · شجرة مبتورة: '+(x.tree_truncated?"نعم":"لا")+(x.error?" · "+esc(x.error):"")+'</div></div>'+state(x.status==="healthy"?"completed":x.status==="blocked"?"pending":"failed")+'</div>').join(""):'<div class="empty">لا توجد دورات تحليل للمستودع مسجلة. ستظهر بعد تشغيل Cron المنشور.</div>';

}
async function loadTeamHistory(){
 try{
  const data=await api("/team/runs");
  const items=data.items||[];
  $("teamHistory").innerHTML=items.length?items.map(x=>'<div class="item"><div><b>'+esc(x.goal)+'</b><div class="small muted">'+esc(x.status)+' · '+esc(new Date(x.createdAt).toLocaleString("ar-EG"))+'</div></div><button class="btn" data-team-run="'+esc(x.runId)+'">عرض</button></div>').join(""):'<div class="empty">لسه مفيش مهام للفريق.</div>';
 }catch(error){$("teamHistory").innerHTML='<div class="empty">'+esc(error.message)+'</div>'}
}
$("teamRun").onclick=async()=>{
 const goal=$("teamGoal").value.trim(),button=$("teamRun");
 if(goal.length<8){$("teamStatus").textContent="اكتب هدفًا أوضح من 8 أحرف.";return}
 button.disabled=true;$("teamStatus").textContent="المنسق بيوزع المهمة والوكلاء بيشتغلوا…";$("teamResults").innerHTML="";
 try{
  const result=await api("/team/run",{method:"POST",body:JSON.stringify({goal})});
  $("teamStatus").textContent=result.status==="completed"?"اكتمل عمل الفريق.":"اكتمل جزئيًا؛ راجع المخرجات.";
  $("teamResults").innerHTML='<article class="card"><h3>ملخص المنسق</h3><div class="team-output">'+esc(result.answer)+'</div><h3 style="margin-top:14px">الوكلاء المشاركون</h3><div class="agents">'+(result.agents||[]).map(a=>'<div class="agent"><b>'+esc(a.title)+'</b><span class="pill">'+esc(a.status)+'</span></div>').join("")+'</div><div class="small muted" style="margin-top:10px">معرّف المهمة: '+esc(result.runId)+'</div></article>';
  await loadTeamHistory();
 }catch(error){$("teamStatus").textContent=error.message}
 finally{button.disabled=false}
};
$("teamHistory").addEventListener("click",async e=>{
 const button=e.target.closest("[data-team-run]");if(!button)return;
 button.disabled=true;
 try{
  const data=await api("/team/runs/"+encodeURIComponent(button.dataset.teamRun));
  $("teamResults").innerHTML='<article class="card"><h3>ملخص المهمة</h3><div class="team-output">'+esc(data.run.summary)+'</div><h3 style="margin-top:14px">سجل الوكلاء</h3>'+(data.artifacts||[]).map(a=>'<section class="agent"><b>'+esc(a.title)+'</b><div class="team-output" style="margin-top:8px">'+esc(a.content)+'</div></section>').join("")+'</article>';
 }catch(error){$("teamStatus").textContent=error.message}
 finally{button.disabled=false}
});
async function load(){try{const [r,a,t,m,c,au]=await Promise.all([api("/agent/runs"),api("/agent/approvals"),api("/agent/tools"),api("/memory/api"),api("/integrations/api"),api("/agent/audit")]);runs=r.items||[];approvals=a.items||[];tools=t.items||[];memories=m.memories||[];connectors=c.items||[];audit=au.items||[];render()}catch(e){$("runs").innerHTML='<div class="empty">'+esc(e.message)+'</div>';}}
async function loadOps(){try{const data=await api("/ops/cycles");opsCycles=data.items||[];opsDiscoveryCycles=data.discoveryItems||[];$("opsStatus").textContent="دورات فحص الصحة: "+opsCycles.length+" · دورات تحليل المستودع: "+opsDiscoveryCycles.length;render()}catch(error){$("opsStatus").textContent=error.message;$("opsCycles").innerHTML='<div class="empty">'+esc(error.message)+'</div>';$("opsDiscoveryCycles").innerHTML='<div class="empty">'+esc(error.message)+'</div>'}}
async function loadOpsTasks(){try{const data=await api("/ops/tasks");opsTasks=data.items||[];opsSavedTasks=data.savedItems||[];$("opsTasksStatus").textContent=data.discoveryError||("تم تحليل "+opsTasks.length+" اقتراحًا من README وGitHub Issues.");renderOpsTasks();renderOpsSavedTasks()}catch(error){$("opsTasksStatus").textContent=error.message;$("opsTasksList").innerHTML='<div class="empty">'+esc(error.message)+'</div>'}}
function renderOpsTasks(){$("opsTasksList").innerHTML=opsTasks.length?opsTasks.map(x=>'<div class="item"><div><b>'+esc(x.title)+'</b><div class="small muted">'+esc(x.source)+' · '+esc(x.assignee)+' · '+esc(x.priority)+' · مقترح</div><div class="small muted">'+esc(x.description||"").slice(0,360)+'</div><div class="small muted">الاختبارات: '+(x.tests||[]).map(esc).join(" · ")+'</div></div>'+(x.sourceUrl?'<a class="btn" href="'+esc(x.sourceUrl)+'" target="_blank" rel="noopener noreferrer">المصدر</a>':'<span class="pill">مقترح</span>')+'</div>').join(""):'<div class="empty">لم يتم العثور على عناصر مفتوحة في README أو Issues.</div>'}
function renderOpsSavedTasks(){$("opsSavedTasksList").innerHTML=opsSavedTasks.length?opsSavedTasks.map(x=>'<div class="item"><div><b>'+esc(x.title)+'</b><div class="small muted">'+esc(x.source)+' · '+esc(x.priority)+' · '+esc(x.assignee)+'</div></div><div>'+state(x.approvalStatus||"not_requested")+'<button class="btn ops-approve" data-task="'+esc(x.task_id)+'" '+(["approved","rejected"].includes(x.approvalStatus)?"disabled":"")+'>مراجعة واعتماد المقترح فقط</button></div><details class="ops-plan"><summary>إعداد تغييرات الكود وطلب Branch + PR</summary><p class="small muted">الصق تغييرات الملفات التي جهزها الوكيل بصيغة JSON. ستُعرض الخطة وبصمتها قبل تنفيذ أي كتابة على GitHub.</p><label>ملفات التنفيذ — JSON</label><textarea data-plan-files="'+esc(x.task_id)+'" rows="7" placeholder='[{"path":"module.js","content":"..."}]' dir="ltr"></textarea><label>ملخص الخطة</label><textarea data-plan-summary="'+esc(x.task_id)+'" rows="2" placeholder="ما الذي ستنفذه الخطة؟"></textarea><label>الاختبارات — كل اختبار في سطر</label><textarea data-plan-tests="'+esc(x.task_id)+'" rows="2" placeholder="node --test tests/example.test.mjs"></textarea><button class="btn ops-execute" data-task="'+esc(x.task_id)+'">مراجعة الخطة والموافقة على إنشاء Branch وPR</button></details></div>').join(""):'<div class="empty">لا توجد مهام محفوظة بعد.</div>'}
async function importOpsTasks(){if(!opsTasks.length){$("opsTasksStatus").textContent="حلّل المصادر أولًا قبل الحفظ.";return}const b=$("opsTasksImport");b.disabled=true;try{const data=await api("/ops/tasks/import",{method:"POST",body:JSON.stringify({items:opsTasks})});opsSavedTasks=data.items||[];$("opsTasksStatus").textContent="تم حفظ "+data.imported+" مهمة جديدة. لم يبدأ أي تنفيذ.";renderOpsSavedTasks()}catch(error){$("opsTasksStatus").textContent=error.message}finally{b.disabled=false}}
$("tabs").addEventListener("click",e=>{const b=e.target.closest("[data-view]");if(!b)return;document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".view").forEach(x=>x.classList.toggle("active",x.id===b.dataset.view));if(b.dataset.view==="ops")loadOps()});
$("refresh").onclick=()=>{load();loadTeamHistory();loadOps()};
$("opsRefresh").onclick=loadOps;
$("opsTasksRefresh").onclick=loadOpsTasks;
$("opsTasksImport").onclick=importOpsTasks;
$("opsSavedTasksList").addEventListener("click",async e=>{
 const b=e.target.closest(".ops-approve,.ops-execute");if(!b||b.disabled)return;b.disabled=true;
 try{
  if(b.classList.contains("ops-execute")){
   const card=b.closest(".ops-plan"),taskId=b.dataset.task;
   let files;try{files=JSON.parse(card.querySelector("[data-plan-files]").value)}catch{throw new Error("ملفات التنفيذ ليست JSON صالحًا")}
   const summary=card.querySelector("[data-plan-summary]").value.trim();
   const tests=card.querySelector("[data-plan-tests]").value.split("\n").map(x=>x.trim()).filter(Boolean);
   const task=opsSavedTasks.find(x=>x.task_id===taskId)||{};
   const request=await api("/ops/tasks/execute",{method:"POST",body:JSON.stringify({action:"request",taskId,plan:{title:task.title,summary,files,tests}})});
   const p=request.payload||{};
   const preview="موافقة تنفيذ محددة لمدة 15 دقيقة.\n\nالمهمة: "+p.title+"\nالملخص: "+p.summary+"\nالملفات: "+p.files.map(x=>x.path).join("، ")+"\nالاختبارات: "+p.tests.join("؛ ")+"\nبصمة SHA-256: "+request.payloadHash+"\nالمخاطر: "+p.risk+"\nالتكلفة: "+p.cost+"\nالتراجع: "+p.rollback+"\n\nالموافقة تنشئ Branch وCommit وPull Request فقط. لا دمج ولا نشر. هل توافق على تنفيذ هذه الخطة المطابقة للبصمة؟";
   if(!confirm(preview)){$("opsTasksStatus").textContent="تم إلغاء التنفيذ؛ الموافقة المعلقة تنتهي تلقائيًا بعد 15 دقيقة.";b.disabled=false;return}
   const result=await api("/ops/tasks/execute",{method:"POST",body:JSON.stringify({action:"execute",approvalId:request.approvalId,payloadHash:request.payloadHash})});
   $("opsTasksStatus").textContent="تم إنشاء Branch وPR: "+result.prUrl+" — لم يتم الدمج أو النشر.";
   await loadOpsTasks();return;
  }
  const request=await api("/ops/tasks/approval",{method:"POST",body:JSON.stringify({action:"request",taskId:b.dataset.task})});const p=request.payload||{};
  const summary="الموافقة تخص قبول المقترح في Backlog فقط.\nلا تسمح بتعديل الكود أو إنشاء فرع أو PR أو دمج أو نشر.\n\nالعنوان: "+p.title+"\nالأولوية: "+p.priority+"\nالمكلّف: "+p.assignee+"\nالملفات: "+(p.filesAffected||[]).join(", ")+"\nالخطة: "+(p.plan||[]).join("؛ ")+"\nالاختبارات: "+(p.tests||[]).join("؛ ")+"\nالمخاطر: "+p.risk+"\nالتكلفة: "+p.cost+"\nالتراجع: "+p.rollback+"\n\nالصلاحية 15 دقيقة. هل توافق على اعتماد المقترح فقط؟";
  const decision=confirm(summary);await api("/ops/tasks/approval",{method:"POST",body:JSON.stringify({action:"decide",approvalId:request.approvalId,payloadHash:request.payloadHash,decision:decision?"approved":"rejected"})});
  $("opsTasksStatus").textContent=decision?"تم اعتماد المقترح في Backlog فقط؛ لم يبدأ تنفيذ.":"تم رفض المقترح.";await loadOpsTasks();
 }catch(error){$("opsTasksStatus").textContent=error.message;b.disabled=false}
});
$("toolGrants").addEventListener("click",async e=>{const b=e.target.closest(".revoke");if(!b)return;if(!confirm("إلغاء صلاحية الأداة "+b.dataset.tool+"؟"))return;try{await api("/agent/tools/"+encodeURIComponent(b.dataset.tool)+"/revoke",{method:"POST",body:JSON.stringify({scope:b.dataset.scope})});await load()}catch(err){alert(err.message)}});
let flow=[],drafts=[];const labels={research:"الباحث",code:"المبرمج",analysis:"المحلل",test:"المختبر",security:"مسؤول الأمان",approval:"موافقة المستخدم"};
function drawFlow(){$("flowNodes").innerHTML=flow.length?flow.map((n,i)=>'<span class="node">'+(i+1)+'. '+labels[n]+' <button data-remove="'+i+'" aria-label="حذف">×</button></span>').join('<span class="muted"> ← </span>'):'<span class="muted">أضف أول خطوة لبناء التدفق.</span>'}
$("addNode").onclick=()=>{flow.push($("nodeType").value);drawFlow()};
$("flowNodes").onclick=e=>{const b=e.target.closest("[data-remove]");if(b){flow.splice(Number(b.dataset.remove),1);drawFlow()}};
$("clearFlow").onclick=()=>{flow=[];drawFlow()};
async function saved(){
 try{
  const result=await api("/workflow-drafts");
  drafts=Array.isArray(result.items)?result.items:[];
  $("savedFlows").innerHTML=drafts.length?drafts.map(x=>'<div class="item"><div><b>'+esc(x.name)+'</b><div class="small muted">'+x.steps.length+' خطوة</div></div><div class="actions"><button class="btn" data-load="'+esc(x.id)+'">فتح</button><button class="btn danger" data-delete="'+esc(x.id)+'">حذف</button></div></div>').join(""):'<div class="empty">لا توجد مسودات محفوظة على حسابك.</div>';
 }catch(error){$("savedFlows").innerHTML='<div class="empty">'+esc(error.message)+'</div>'}
}
$("saveFlow").onclick=async()=>{
 const name=$("flowName").value.trim(),button=$("saveFlow");
 if(!name||!flow.length){$("flowMsg").textContent="اكتب اسمًا وأضف خطوة واحدة على الأقل.";return}
 button.disabled=true;
 try{
  await api("/workflow-drafts",{method:"POST",body:JSON.stringify({name,steps:[...flow]})});
  $("flowMsg").textContent="تم حفظ المسودة على حسابك ويمكن فتحها من أجهزتك. التشغيل لم يُفعّل بعد.";
  await saved();
 }catch(error){$("flowMsg").textContent=error.message}
 finally{button.disabled=false}
};
$("savedFlows").addEventListener("click",async e=>{
 const loadButton=e.target.closest("[data-load]"),deleteButton=e.target.closest("[data-delete]");
 if(loadButton){const draft=drafts.find(x=>x.id===loadButton.dataset.load);if(draft){flow=[...draft.steps];$("flowName").value=draft.name;drawFlow();$("flowMsg").textContent="تم تحميل المسودة من حسابك."}return}
 if(deleteButton){
  if(!confirm("حذف المسودة دي من حسابك؟"))return;
  try{await api("/workflow-drafts/"+encodeURIComponent(deleteButton.dataset.delete),{method:"DELETE"});await saved()}
  catch(error){$("flowMsg").textContent=error.message}
 }
});

saved();load();loadTeamHistory();loadOps();
</script></body></html>`;
export function commandCenterPage() {
 return new Response(PAGE,{headers:{"content-type":"text/html;charset=utf-8","cache-control":"no-store","x-frame-options":"DENY","referrer-policy":"same-origin"}});
}
