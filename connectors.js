export const CONNECTOR_CATALOG = Object.freeze([
  { id: "github", name: "GitHub", group: "development", description: "المستودعات والفروع والملفات وطلبات الدمج ونتائج CI.", capabilities: ["repositories.read", "branches.write", "pull_requests.create", "actions.read"], requiredEnv: ["TOKEN_KEY"], mode: "oauth" },
  { id: "cloudflare", name: "Cloudflare", group: "infrastructure", description: "Workers وD1 وKV وR2 والنشر والسجلات. تغييرات الإنتاج وDNS تحتاج موافقة.", capabilities: ["workers.read", "d1.read", "observability.read", "workers.deploy"], requiredEnv: ["CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID"], mode: "api_token" },
  { id: "gitlab", name: "GitLab Beta", group: "development", description: "قراءة المشاريع والملفات والفروع وMerge Requests بعد تحديد المشروع الصحيح.", capabilities: ["projects.read", "files.read", "branches.write", "merge_requests.create"], requiredEnv: ["GITLAB_CLIENT_ID", "GITLAB_CLIENT_SECRET"], mode: "oauth" },
  { id: "gmail", name: "Gmail", group: "productivity", description: "البحث والقراءة وإنشاء المسودات أولًا؛ الإرسال والحذف يحتاجان موافقة مستقلة.", capabilities: ["messages.read", "messages.search", "drafts.create"], requiredEnv: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"], mode: "oauth" },
  { id: "notion", name: "Notion", group: "productivity", description: "البحث والقراءة وإنشاء وتحديث صفحات ضمن الصلاحيات الممنوحة.", capabilities: ["search", "pages.read", "pages.create", "pages.update"], requiredEnv: ["NOTION_CLIENT_ID", "NOTION_CLIENT_SECRET"], mode: "oauth" },
  { id: "namecheap", name: "Namecheap", group: "infrastructure", description: "فحص توفر النطاقات؛ إدارة DNS غير مفعّلة في هذا الموصل.", capabilities: ["domains.availability"], requiredEnv: ["NAMECHEAP_API_USER", "NAMECHEAP_API_KEY"], mode: "api_token" },
  { id: "deep-research", name: "Deep Research", group: "research", description: "بحث متعدد المصادر مع روابط وتواريخ نشر واسترجاع وتقييم حداثة.", capabilities: ["web.search", "sources.cite", "research.synthesize"], requiredEnv: [], mode: "planned" },
  { id: "study", name: "Study", group: "research", description: "مسارات تعلم واختبارات قصيرة وشرح تدريجي وحفظ تقدم الدراسة.", capabilities: ["study.plan", "study.quiz", "study.progress"], requiredEnv: [], mode: "planned" },
  { id: "coder", name: "Coder", group: "development", description: "مساعدة كتابة ومراجعة وإصلاح الكود؛ التكامل المباشر داخل التطبيق لم يُفعّل بعد.", capabilities: ["code.review", "code.generate", "code.fix"], requiredEnv: [], mode: "handoff" },
  { id: "app-developer", name: "App Developer", group: "development", description: "تخطيط التطبيقات ومراحل التطوير والتقديرات؛ لا يوجد API مباشر موصول حاليًا.", capabilities: ["app.plan", "app.estimate", "release.plan"], requiredEnv: [], mode: "handoff" },
  { id: "web-developer", name: "Web Developer", group: "development", description: "تخطيط المواقع والواجهات ومراجعة متطلبات التنفيذ؛ لا يوجد API مباشر موصول حاليًا.", capabilities: ["web.plan", "web.audit", "web.spec"], requiredEnv: [], mode: "handoff" }
]);

export function getConnectorStatuses(env = {}, { githubTokenStored = false } = {}) {
  return CONNECTOR_CATALOG.map((item) => {
    if (item.id === "github") {
      return { ...item, status: githubTokenStored ? "connected" : env.TOKEN_KEY ? "needs_reauth" : "needs_setup", missing: env.TOKEN_KEY ? [] : ["TOKEN_KEY"] };
    }
    if (item.mode === "planned") return { ...item, status: "planned", missing: [] };
    if (item.mode === "handoff") return { ...item, status: "handoff_only", missing: [] };
    const missing = item.requiredEnv.filter((key) => !String(env[key] || "").trim());
    return { ...item, status: missing.length ? "needs_setup" : "credentials_configured", missing };
  });
}

const PAGE = `<!doctype html>
<html lang="ar" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#f7f2e9"><title>التكاملات · زميلي</title>
<style>
:root{color-scheme:light;--bg:#f7f2e9;--paper:#fffaf2;--ink:#342d28;--muted:#81766c;--line:#e8d9c8;--accent:#a94e35}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.8 system-ui,sans-serif}
main{max-width:1050px;margin:auto;padding:28px 18px 60px}header{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:24px}
a{color:var(--accent)}h1{margin:0;font-size:26px}p{color:var(--muted)}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px}
article{background:var(--paper);border:1px solid var(--line);border-radius:16px;padding:18px;display:flex;flex-direction:column;gap:10px}
article h2{font-size:18px;margin:0}.group{font-size:12px;color:var(--muted)}.status{display:inline-flex;width:max-content;border-radius:20px;padding:3px 10px;background:#eee6da;font-size:12px}
ul{margin:0;padding-inline-start:20px;color:var(--muted);font-size:13px}.details{font-size:12px;color:var(--muted);overflow-wrap:anywhere}
button{border:1px solid var(--line);background:transparent;border-radius:10px;padding:8px 12px;color:var(--ink);font:inherit;cursor:pointer}
button:focus-visible,a:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
#message{min-height:24px;color:var(--muted)}@media(max-width:560px){main{padding:18px 12px 40px}header{align-items:flex-start;flex-direction:column}}
</style></head><body><main>
<header><div><a href="/">← الرجوع لزميلي</a><h1>التكاملات والموصلات</h1><p>حالة كل خدمة وصلاحياتها. ظهور الخدمة هنا لا يعني أنها متصلة أو أن بياناتك تُرسل إليها.</p></div><button id="refresh">تحديث الحالة</button></header>
<p id="message" role="status">بنحمّل حالة الاتصالات…</p><section class="grid" id="grid" aria-live="polite"></section>
</main><script>
const labels={connected:"متصل",needs_reauth:"يحتاج إعادة تسجيل الدخول",needs_setup:"يحتاج إعداد",credentials_configured:"بيانات الإعداد موجودة — الاتصال غير مختبَر",planned:"مخطط له",handoff_only:"تسليم خارجي فقط"};
const $=id=>document.getElementById(id);
function el(tag,cls,text){const n=document.createElement(tag);n.className=cls||"";n.textContent=text||"";return n}
async function load(){
 $("message").textContent="بنحمّل حالة الاتصالات…";$("grid").replaceChildren();
 try{
  const r=await fetch("/integrations/api",{credentials:"same-origin",cache:"no-store"}),d=await r.json();
  if(!r.ok)throw new Error(d.error||"تعذر تحميل التكاملات");
  for(const item of d.items){
   const card=el("article"),head=el("h2","",item.name),group=el("div","group",item.group),status=el("span","status",labels[item.status]||item.status),desc=el("p","",item.description),list=el("ul");
   for(const scope of item.capabilities||[])list.append(el("li","",scope));
   card.append(group,head,status,desc,el("strong","","الصلاحيات المتاحة"),list);
   if(item.missing?.length)card.append(el("div","details","إعدادات مطلوبة: "+item.missing.join(", ")));
   if(item.mode==="handoff")card.append(el("div","details","هذا مسار تسليم/مساعدة خارجية وليس اتصال API مباشر."));
   if(item.mode==="planned")card.append(el("div","details","لم يتم تفعيل التنفيذ داخل زميلي بعد."));
   $("grid").append(card);
  }
  $("message").textContent="تم تحميل "+d.items.length+" خدمة. لا يتم عرض أي مفاتيح أو أسرار.";
 }catch(e){$("message").textContent=e.message}
}
$("refresh").addEventListener("click",load);load();
</script></body></html>`;

export function integrationsPage() {
  return new Response(PAGE, { headers: { "content-type": "text/html;charset=utf-8", "cache-control": "no-store", "x-frame-options": "DENY" } });
}
