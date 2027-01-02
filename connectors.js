export const CONNECTOR_CATALOG = Object.freeze([
  { id: "github", name: "GitHub", group: "development", description: "المستودعات والفروع والملفات وطلبات الدمج ونتائج CI.", capabilities: ["repositories.read", "branches.write", "pull_requests.create", "actions.read"], requiredEnv: ["TOKEN_KEY"], mode: "oauth" },
  { id: "cloudflare", name: "Cloudflare", group: "infrastructure", description: "Workers وD1 وKV وR2 والنشر والسجلات. تغييرات الإنتاج وDNS تحتاج موافقة.", capabilities: ["workers.read", "d1.read", "observability.read", "workers.deploy"], requiredEnv: ["CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID"], mode: "api_token" },
  { id: "gitlab", name: "GitLab Beta", group: "development", description: "قراءة المشاريع والملفات والفروع وMerge Requests بعد تحديد المشروع الصحيح.", capabilities: ["projects.read", "files.read", "branches.write", "merge_requests.create"], requiredEnv: ["GITLAB_CLIENT_ID", "GITLAB_CLIENT_SECRET"], mode: "oauth" },
  { id: "gmail", name: "Gmail", group: "productivity", description: "البحث والقراءة وإنشاء المسودات أولًا؛ الإرسال والحذف يحتاجان موافقة مستقلة.", capabilities: ["messages.read", "messages.search", "drafts.create"], requiredEnv: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"], mode: "oauth" },
  { id: "notion", name: "Notion", group: "productivity", description: "البحث والقراءة وإنشاء وتحديث صفحات ضمن الصلاحيات الممنوحة.", capabilities: ["search", "pages.read", "pages.create", "pages.update"], requiredEnv: ["NOTION_CLIENT_ID", "NOTION_CLIENT_SECRET"], mode: "oauth" },
  { id: "namecheap", name: "Namecheap", group: "infrastructure", description: "فحص توفر النطاقات؛ إدارة DNS غير مفعّلة في هذا الموصل.", capabilities: ["domains.availability"], requiredEnv: ["NAMECHEAP_API_USER", "NAMECHEAP_API_KEY"], mode: "api_token" },
  { id: "deep-research", name: "Deep Research", group: "research", description: "بحث متعدد المصادر مع روابط وتواريخ نشر واسترجاع وتقييم حداثة عبر ChatGPT؛ ليس موصل API مباشرًا داخل زميلي.", capabilities: ["web.search", "sources.cite", "research.synthesize"], requiredEnv: [], mode: "handoff" },
  { id: "study", name: "Study", group: "research", description: "شرح تدريجي ومسارات تعلم واختبارات عبر ChatGPT؛ ليس موصل API مباشرًا داخل زميلي.", capabilities: ["study.plan", "study.quiz", "study.progress"], requiredEnv: [], mode: "handoff" },
  { id: "coder", name: "Coder", group: "development", description: "مساعدة كتابة ومراجعة وإصلاح الكود؛ التكامل المباشر داخل التطبيق لم يُفعّل بعد.", capabilities: ["code.review", "code.generate", "code.fix"], requiredEnv: [], mode: "handoff" },
  { id: "app-developer", name: "App Developer", group: "development", description: "تخطيط التطبيقات ومراحل التطوير والتقديرات؛ لا يوجد API مباشر موصول حاليًا.", capabilities: ["app.plan", "app.estimate", "release.plan"], requiredEnv: [], mode: "handoff" },
  { id: "web-developer", name: "Web Developer", group: "development", description: "تخطيط المواقع والواجهات ومراجعة متطلبات التنفيذ؛ لا يوجد API مباشر موصول حاليًا.", capabilities: ["web.plan", "web.audit", "web.spec"], requiredEnv: [], mode: "handoff" },
  { id: "firecrawl", name: "Firecrawl", group: "research", description: "بحث وسحب صفحات وخرائط مواقع واستخراج بيانات عبر ChatGPT؛ ربط مباشر داخل زميلي يحتاج API key كـ Worker secret.", capabilities: ["web.search", "pages.scrape", "sites.crawl", "sites.map", "data.extract", "change.monitor"], requiredEnv: [], mode: "handoff" },
  { id: "google-search-console-hypd", name: "Google Search Console · HYPD", group: "analytics", description: "قراءة أداء البحث والفهرسة وخرائط الموقع عبر ChatGPT؛ لا يوجد موصل مباشر داخل زميلي.", capabilities: ["sites.read", "search_analytics.read", "sitemaps.read", "url_inspection.read"], requiredEnv: [], mode: "handoff" },
  { id: "google-search-console-windsor", name: "Google Search Console · Windsor.ai", group: "analytics", description: "تحليل النقرات والظهور والاستعلامات والصفحات عبر ChatGPT؛ قراءة فقط وغير مدمج كـ API داخل زميلي.", capabilities: ["search_analytics.read", "pages.read", "queries.read", "seo_analysis.read"], requiredEnv: [], mode: "handoff" },
  { id: "google-ads-meta-hypd", name: "Google Ads & Meta · HYPD", group: "marketing", description: "تحليل الحملات والإعلانات والميزانيات وإعداد مسودات عبر ChatGPT؛ لا توجد حسابات إعلانية متصلة حاليًا ولا يتم إنفاق أي ميزانية.", capabilities: ["accounts.read", "campaigns.read", "insights.read", "campaigns.draft", "campaigns.manage"], requiredEnv: [], mode: "handoff" },
  { id: "crm-connector", name: "AI Agents · CRM Connector", group: "automation", description: "إعداد وكلاء وتحليل سجلات وأتمتة أنظمة الأعمال عبر ChatGPT؛ الوكيل الحالي لـ Google Calendar قراءة فقط، وليس موصلًا مباشرًا داخل زميلي.", capabilities: ["agents.plan", "records.search", "records.read", "records.propose", "automations.plan"], requiredEnv: [], mode: "handoff" },
  { id: "telegram", name: "Telegram Bot", group: "automation", description: "استقبال الرسائل الخاصة عبر Webhook محمي. تسجيل Webhook إجراء مقيّد بمالك المشروع.", capabilities: ["webhook.register", "messages.receive", "replay_protection"], requiredEnv: ["TELEGRAM_BOT_TOKEN"], mode: "api_token" },
  { id: "google-calendar", name: "Google Calendar", group: "productivity", description: "قوائم التقويم وقراءة الأحداث وإدارتها عبر ChatGPT؛ وكيل CRM الحالي يقرأ المواعيد فقط.", capabilities: ["calendars.list", "events.search", "events.read"], requiredEnv: [], mode: "handoff" },
  { id: "website-generator", name: "Website Generator", group: "creation", description: "تخطيط الصفحات والهوية البصرية والمحتوى وخريطة الموقع وإنشاء موقع تسويقي عبر ChatGPT؛ لا يستبدل تطبيق زميلي الحالي.", capabilities: ["site.plan", "pages.plan", "site.design", "site.build"], requiredEnv: [], mode: "handoff" },
  { id: "video-generator", name: "Video Generator", group: "creation", description: "إنشاء فيديوهات شرائح أو فيديو AI وتحويل المقاطع وإضافة العناوين والترجمة عبر ChatGPT؛ ليس مشغل فيديو داخل زميلي.", capabilities: ["video.create", "video.convert", "video.captions", "video.gif"], requiredEnv: [], mode: "handoff" }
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

/* Zmili premium workspace system — connector directory */
:root{color-scheme:light;--bg:#fbf5ec;--paper:#fffaf3;--paper2:#f6e8d8;--ink:#35271f;--muted:#806d60;--line:#eedbc7;--accent:#b84f30;--accent2:#963d27;--shadow:0 14px 36px #71401b12}
:root[data-theme=dark]{color-scheme:dark;--bg:#211d1a;--paper:#2b2521;--paper2:#3b3029;--ink:#f8eadc;--muted:#c4aa96;--line:#4b3b31;--accent:#d17a59;--accent2:#e29472;--shadow:0 14px 36px #0005}
body{background:radial-gradient(ellipse at 50% -18%,#f5dfc8 0,transparent 48%),var(--bg);font-family:"IBM Plex Sans Arabic",system-ui,-apple-system,sans-serif}
main{max-width:1160px;padding:clamp(14px,2vw,28px) 18px 60px}
header{padding:18px 20px;border:1px solid var(--line);border-radius:22px;background:var(--paper);box-shadow:var(--shadow)}
h1{font-size:30px;letter-spacing:-.5px}
.grid{gap:16px}
article{border-radius:20px;padding:20px;box-shadow:var(--shadow);transition:transform .18s ease,box-shadow .18s ease}
article:hover{transform:translateY(-2px);box-shadow:0 18px 42px #71401b18}
.status{background:var(--paper2);border:1px solid var(--line);font-weight:600}
button{border-radius:12px;padding:9px 14px;transition:transform .18s ease,box-shadow .18s ease,background .18s ease}
button:hover{transform:translateY(-1px);box-shadow:0 7px 18px #71401b16;background:var(--paper2)}
#message{padding:8px 0}
button:focus-visible,a:focus-visible{outline:3px solid #bd795c;outline-offset:3px}
@media(max-width:560px){main{padding:16px 12px 40px}header{padding:15px;border-radius:18px}article{padding:16px;border-radius:17px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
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
   if(item.id==="telegram"&&item.status==="credentials_configured"){
    const setup=el("button","","تسجيل Webhook بأمان");
    setup.addEventListener("click",async()=>{
     setup.disabled=true;
     try{
      const response=await fetch("/telegram/setup",{method:"POST",credentials:"same-origin",headers:{"content-type":"application/json"}});
      const result=await response.json();
      if(!response.ok||!result.ok)throw new Error(result.error||"تعذر تسجيل Webhook");
      $("message").textContent="تم تسجيل Webhook بنجاح"+(result.bot?" للبوت @"+result.bot:"")+".";
     }catch(error){$("message").textContent=error.message}
     finally{setup.disabled=false}
    });
    card.append(setup,el("div","details","يتطلب تسجيل الدخول بحساب مالك المستودع. لا يتم عرض رمز البوت."));
   }
   const action=el("button","",item.mode==="handoff"?"استخدم المساعدة في زميلي":"ابدأ إعداد الخدمة");
   action.type="button";
   action.addEventListener("click",()=>{
    location.href="/app?task=connectors&connector="+encodeURIComponent(item.id);
   });
   card.append(action);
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
