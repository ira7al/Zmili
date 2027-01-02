const PAGE = `<!doctype html>
<html lang="ar" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#171043"><title>إطلاق التطوير · زميلي</title>
<style>
:root{color-scheme:light;--bg:#fbf5ec;--paper:#fffaf3;--paper2:#f6e8d8;--ink:#35271f;--muted:#806d60;--line:#eedbc7;--accent:#b84f30;--accent2:#963d27}
:root[data-theme=dark]{color-scheme:dark;--bg:#211d1a;--paper:#2b2521;--paper2:#3b3029;--ink:#f8eadc;--muted:#c4aa96;--line:#4b3b31;--accent:#d17a59;--accent2:#e29472}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.85 system-ui,sans-serif}
main{max-width:1100px;margin:auto;padding:26px 18px 60px}header{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:22px}
a{color:var(--accent)}h1{font-size:28px;margin:4px 0}h2{font-size:20px;margin:0 0 10px}h3{font-size:16px;margin:0 0 6px}p{color:var(--muted);margin:4px 0 10px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(245px,1fr));gap:13px}.card{background:var(--paper);border:1px solid var(--line);border-radius:17px;padding:17px;display:flex;flex-direction:column;gap:9px}
.hero{background:linear-gradient(120deg,var(--paper),var(--paper2));border:1px solid var(--line);border-radius:22px;padding:22px;margin-bottom:18px}
.pill{display:inline-flex;width:max-content;padding:2px 10px;border-radius:20px;background:var(--paper2);font-size:12px;color:var(--muted)}
button{border:0;border-radius:12px;padding:11px 14px;background:var(--accent);color:#fff;font:inherit;cursor:pointer}
button:hover{background:var(--accent2)}button:focus-visible,a:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.secondary{background:transparent;color:var(--ink);border:1px solid var(--line)}
.phase{display:flex;gap:12px;align-items:flex-start}.num{width:30px;height:30px;flex:none;border-radius:10px;background:var(--paper2);display:grid;place-items:center;color:var(--accent);font-weight:700}
#connectors{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px}
.connector{border:1px solid var(--line);border-radius:12px;padding:10px;background:var(--paper);display:flex;justify-content:space-between;gap:8px;align-items:center}
.status{font-size:11px;border-radius:20px;padding:2px 8px;background:var(--paper2);white-space:nowrap}
.notice{border-right:3px solid var(--accent);padding:8px 12px;background:var(--paper2);border-radius:8px;color:var(--muted)}
footer{margin-top:22px;color:var(--muted);font-size:12px}
@media(max-width:560px){main{padding:16px 12px 40px}header{align-items:flex-start;flex-direction:column}.hero{padding:17px}}
</style></head><body><main>
<header><div><a href="/">← الرجوع لزميلي</a><h1>🚀 إطلاق وتطوير زميلي</h1><p>مركز تنفيذ المراحل — خطة مبنية على مراجعة الكود والخدمات المتاحة.</p></div><a href="/integrations">إعدادات التكاملات ←</a></header>
<section class="hero">
<span class="pill">خطة التطوير التالية · 2026</span>
<h2>من مساعد محادثة إلى وكيل مهام قابل للاستكمال</h2>
<p>الأساس الحالي قائم على Worker وD1 ومحرك Agent وكتالوج تكاملات. الخطوة التالية هي إكمال اختبارات المستخدم الحقيقي، ثم تنفيذ المهام الطويلة بمراحل محفوظة وموافقات آمنة.</p>
<div class="actions"><button type="button" data-task="foundation">ابدأ المرحلة الأولى</button><button type="button" class="secondary" data-task="full-plan">اطلب تنفيذ الخطة كاملة</button></div>
</section>
<section class="card" style="margin-bottom:14px">
<h2>فحص جاهزية الإصدار</h2>
<p>فحص خلفي دائم يراجع أسماء جداول D1 والفهارس وإعدادات التشغيل وحالة الصفحة العامة وملفات SEO. قراءة فقط؛ لا يقرأ محتوى المستخدمين ولا يغيّر قاعدة البيانات أو الإعدادات.</p>
<div class="actions"><button type="button" id="release-audit">ابدأ فحص الجاهزية</button></div>
<p id="release-audit-status" role="status" aria-live="polite">لم يبدأ الفحص بعد.</p>
</section>
<section class="card" style="margin-bottom:14px">
<h2>حالة الخدمات المتاحة</h2><p id="status-message" role="status">بنراجع حالة الاتصالات…</p><p id="ai-policy" class="notice" role="status">بنراجع سياسة مزود الذكاء الاصطناعي…</p><div id="connectors"></div>
</section>
<section class="grid">
<article class="card"><div class="phase"><span class="num">1</span><div><h3>القبول ومصدر الحقيقة</h3><p>تسجيل الدخول الحقيقي، الجلسات، المستودعات، PR، PWA، Telegram، وإثبات أن مصدر البناء قابل لإعادة الإنتاج.</p></div></div><button data-task="foundation">ابدأ المرحلة</button></article>
<article class="card"><div class="phase"><span class="num">2</span><div><h3>العزل والأمان</h3><p>فحص كل استعلام D1، اختبارات مستخدمين مختلفين، حماية الموافقات، منع إعادة التنفيذ وحقن التعليمات.</p></div></div><button data-task="security">ابدأ المرحلة</button></article>
<article class="card"><div class="phase"><span class="num">3</span><div><h3>محرك المهام الدائم</h3><p>Cloudflare Workflows، حفظ كل خطوة، retries محدودة، idempotency، إيقاف واستكمال، وموافقات بشرية.</p></div></div><button data-task="workflows">ابدأ المرحلة</button></article>
<article class="card"><div class="phase"><span class="num">4</span><div><h3>سجل الأدوات والموافقات</h3><p>Tool Registry بعقود JSON صارمة ونطاقات لكل مستخدم وموافقة مرتبطة ببصمة العملية.</p></div></div><button data-task="tools">ابدأ المرحلة</button></article>
<article class="card"><div class="phase"><span class="num">5</span><div><h3>الموصلات الحقيقية</h3><p>GitHub أولًا، ثم Cloudflare وGitLab وNotion وGmail وFirecrawl وNamecheap بصلاحيات أقل.</p></div></div><button data-task="connectors">ابدأ المرحلة</button></article>
<article class="card"><div class="phase"><span class="num">6</span><div><h3>الذاكرة والمراقبة</h3><p>مصدر المعلومة وحساسيتها ومدة الاحتفاظ، وتكلفة النماذج والسجلات المنقحة والتنبيهات.</p></div></div><button data-task="memory">ابدأ المرحلة</button></article>
<article class="card"><div class="phase"><span class="num">7</span><div><h3>الإطلاق المحكوم</h3><p>اختبارات staging، canary، متابعة الأخطاء، rollback، وموافقة منفصلة قبل النشر الإنتاجي.</p></div></div><button data-task="release">ابدأ المرحلة</button></article>
</section>
<section class="card" style="margin-top:14px">
<h2>قرارات معمارية مهمة</h2>
<p class="notice">D1 لا يدعم PostgreSQL Native RLS. هنحافظ على عزل التطبيق واختباراته حاليًا، ونقيّم PostgreSQL عبر Hyperdrive فقط لو ظهر احتياج فعلي لعزل مفروض من قاعدة البيانات.</p>
<p class="notice">Cloudflare Workflows هو المرشح لمحرك التنفيذ طويل المدى؛ مش هنضيف Queues أو Durable Objects إلا عند وجود احتياج واضح.</p>
<p class="notice">إعداد الإنتاج الحالي: وضع الذكاء الاصطناعي الحي وسياسة السماح باستخدام المزودين الخارجيين مفعّلان. قد تُرسل الرسائل إلى المزود المهيأ؛ راجع محتوى الطلب قبل الإرسال، ولا تغيّر هذه السياسة من هذه الصفحة.</p>
</section>
<footer>الأزرار تفتح محادثة زميلي وتملأ طلب المرحلة فقط؛ لن يتم إرسال الطلب تلقائيًا. لا يتم تغيير الأسرار أو إعدادات الخصوصية أو الإنتاج من هذه الصفحة.</footer>
</main>
<script>
const labels={connected:"متصل",needs_reauth:"إعادة تسجيل الدخول",needs_setup:"يحتاج إعداد",credentials_configured:"بيانات موجودة — غير مختبَر",planned:"مخطط",handoff_only:"تسليم خارجي"};
const $=id=>document.getElementById(id);
async function load(){
 try{
  const r=await fetch("/integrations/api",{credentials:"same-origin",cache:"no-store"}),d=await r.json();
  if(!r.ok)throw new Error(d.error||"تعذر تحميل حالة الخدمات");
  const ai=d.ai||{},providers=(ai.providers||[]).filter(x=>x.configured).map(x=>x.name);
  $("ai-policy").textContent=ai.canSendData
   ?"إعداد الذكاء الاصطناعي: "+ai.mode+"؛ سياسة البيانات: "+ai.privacyMode+"؛ المزودون المهيؤون: "+(providers.join("، ")||"لا يوجد")+"."
   :"إرسال البيانات إلى المزودين الخارجيين غير مفعّل في الإعداد الحالي.";
  for(const item of d.items||[]){
   const row=document.createElement("div"),name=document.createElement("strong"),status=document.createElement("span");
   row.className="connector";name.textContent=item.name;status.className="status";status.textContent=labels[item.status]||item.status;row.append(name,status);$("connectors").append(row);
  }
  $("status-message").textContent="تم فحص "+(d.items||[]).length+" خدمة من كتالوج زميلي. الحالة لا تعني اختبار اتصال فعلي.";
 }catch(e){$("status-message").textContent=e.message}
}
const tasks={
 "foundation":"ابدأ المرحلة الأولى في مشروع Zmili: راجع Issue #26 واختبارات القبول المسجل، وحدد ما يمكن إثباته من الكود والـ CI. نفذ على فرع مستقل فقط، ولا تنشر.",
 "security":"نفذ مراجعة عزل وأمان شاملة على Zmili: D1 tenant isolation، صلاحيات OAuth/App، الموافقات، prompt injection، SSRF، التسريب، واختبارات مستخدمين مختلفين. لا تغيّر الإنتاج.",
 "workflows":"صمم ونفذ على فرع مستقل محرك مهام دائم باستخدام Cloudflare Workflows مع ربطه بـ D1، checkpoints، retries، idempotency، cancellation، pause-for-approval وresume. لا تنشئ موارد إنتاجية ولا تنشر.",
 "tools":"عمّم Tool Registry في Zmili بعقود JSON صارمة، scopes لكل مستخدم، سياسة server-side، وموافقات مرتبطة ببصمة payload وانتهاء ومنع replay. أضف اختبارات.",
 "connectors":"نفذ موصلات Zmili تدريجيًا بدءًا من GitHub App، ثم Cloudflare وGitLab وNotion وGmail وFirecrawl وNamecheap. ابدأ read-only، أقل صلاحيات، ولا تفعّل أي سر أو إرسال خارجي تلقائيًا.",
 "memory":"طور دورة حياة ذاكرة Zmili: provenance، sensitivity، retention، deduplication، export/delete، authorization، ومراقبة التكلفة والسجلات المنقحة.",
 "release":"جهز إصدار Zmili للإنتاج: staging، اختبارات قبول وأمان، canary، مراقبة، rollback، provenance، ولا تنشر قبل موافقة مستقلة.",
 "full-plan":"نفذ خطة تطوير Zmili من المستودع الحالي على مراحل مستقلة وPRs: القبول، العزل والأمان، Cloudflare Workflows، Tool Registry والموافقات، الموصلات، الذاكرة والمراقبة، ثم staging. ابدأ بأول مرحلة قابلة للاختبار، ولا تدمج أو تنشر أو تغير إعدادات الخصوصية والأسرار دون موافقة منفصلة."
};
document.querySelectorAll("[data-task]").forEach(button=>button.addEventListener("click",()=>{
 const prompt=tasks[button.dataset.task];if(prompt)location.href="/?task="+encodeURIComponent(button.dataset.task);
}));
async function runReleaseAudit(){
 const button=$("release-audit"),status=$("release-audit-status");
 button.disabled=true;status.textContent="بنبدأ فحص جاهزية الإصدار…";
 try{
  const response=await fetch("/upgrade/health",{method:"POST",credentials:"same-origin",headers:{"content-type":"application/json"},body:"{}"});
  const data=await response.json();if(!response.ok)throw new Error(data.error||"تعذر بدء الفحص");
  status.textContent="الفحص بدأ: "+data.id;
  for(let attempt=0;attempt<30;attempt++){
   await new Promise(resolve=>setTimeout(resolve,1000));
   const poll=await fetch("/upgrade/health/"+encodeURIComponent(data.id),{credentials:"same-origin",cache:"no-store"});
   const state=await poll.json();if(!poll.ok)throw new Error(state.error||"تعذر قراءة حالة الفحص");
   if(state.status==="complete"){
    const output=state.output||{},schema=output.schema||{},routes=output.publicRoutes||[];
    const passed=routes.filter(x=>x.ok).length,missing=(schema.missingTables||[]).length+(schema.missingIndexes||[]).length;
    status.textContent="اكتمل الفحص: "+(output.ok?"جاهزية مبدئية":"ملاحظات تحتاج مراجعة")+" · نواقص المخطط: "+missing+" · الروابط العامة الناجحة: "+passed+"/3 · سياسة AI: "+(output.runtime?.aiDataPolicy||"غير متاحة");
    return;
   }
   if(["errored","terminated"].includes(state.status)){status.textContent="فشل الفحص. راجع سجل التشغيل أو أعد المحاولة.";return}
   status.textContent="الفحص شغال… "+state.status;
  }
  status.textContent="الفحص ما زال جاريًا. رقم الفحص: "+data.id;
 }catch(error){status.textContent=error.message}
 finally{button.disabled=false}
}
$("release-audit").addEventListener("click",runReleaseAudit);
load();
</script></body></html>`;

export function upgradePage() {
  return new Response(PAGE, {
    headers: {
      "content-type": "text/html;charset=utf-8",
      "cache-control": "no-store",
      "x-frame-options": "DENY",
      "referrer-policy": "same-origin",
    },
  });
}
