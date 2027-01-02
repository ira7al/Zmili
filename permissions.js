const PAGE = `<!doctype html>
<html lang="ar" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#171043"><title>صلاحيات الأدوات · زميلي</title>
<style>
:root{color-scheme:light;--bg:#f7f2e9;--paper:#fffaf2;--ink:#342d28;--muted:#81766c;--line:#e8d9c8;--accent:#a94e35}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.8 system-ui,sans-serif}
main{max-width:900px;margin:auto;padding:28px 18px 60px}header{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:24px}
a{color:var(--accent)}h1{margin:0;font-size:26px}p{color:var(--muted)}.list{display:grid;gap:12px}
article{background:var(--paper);border:1px solid var(--line);border-radius:16px;padding:16px;display:grid;gap:8px}
h2{font-size:18px;margin:0}.meta{color:var(--muted);font-size:13px}.grant{display:flex;align-items:center;justify-content:space-between;gap:10px;border-top:1px solid var(--line);padding-top:8px}
button{border:1px solid var(--line);background:transparent;border-radius:10px;padding:7px 11px;color:var(--ink);font:inherit;cursor:pointer}
button.danger{border-color:#b65a43;color:#9b3f2c}button:disabled{opacity:.55;cursor:wait}
#message{min-height:24px;color:var(--muted)}@media(max-width:560px){main{padding:18px 12px 40px}header{align-items:flex-start;flex-direction:column}.grant{align-items:flex-start;flex-direction:column}}

/* Zmili premium workspace system — trust and permissions */
:root{color-scheme:light;--bg:#fbf5ec;--paper:#fffaf3;--paper2:#f6e8d8;--ink:#35271f;--muted:#806d60;--line:#eedbc7;--accent:#b84f30;--accent2:#963d27;--shadow:0 14px 36px #71401b12}
:root[data-theme=dark]{color-scheme:dark;--bg:#211d1a;--paper:#2b2521;--paper2:#3b3029;--ink:#f8eadc;--muted:#c4aa96;--line:#4b3b31;--accent:#d17a59;--accent2:#e29472;--shadow:0 14px 36px #0005}
body{background:radial-gradient(ellipse at 50% -18%,#f5dfc8 0,transparent 48%),var(--bg);font-family:"IBM Plex Sans Arabic",system-ui,-apple-system,sans-serif}
main{max-width:980px;padding:clamp(14px,2vw,28px) 18px 60px}
header{padding:18px 20px;border:1px solid var(--line);border-radius:22px;background:var(--paper);box-shadow:var(--shadow)}
h1{font-size:30px;letter-spacing:-.5px}
article{border-radius:20px;padding:19px;box-shadow:var(--shadow);transition:transform .18s ease,box-shadow .18s ease}
article:hover{transform:translateY(-1px);box-shadow:0 18px 42px #71401b18}
.grant{padding-top:12px}
button{border-radius:12px;padding:9px 14px;transition:transform .18s ease,box-shadow .18s ease,background .18s ease}
button:not(:disabled):hover{transform:translateY(-1px);box-shadow:0 7px 18px #71401b16;background:var(--paper2)}
button.danger{background:transparent}
button:focus-visible,a:focus-visible{outline:3px solid #bd795c;outline-offset:3px}
@media(max-width:560px){main{padding:16px 12px 40px}header{padding:15px;border-radius:18px}article{padding:15px;border-radius:17px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
</style></head><body><main>
<header><div><a href="/">← الرجوع لزميلي</a><h1>صلاحيات الأدوات</h1><p>تقدر تمنح أو تلغي صلاحيات الأدوات الخاصة بحسابك. إلغاء الصلاحية يمنع استخدامها في المهام الجديدة.</p></div><button id="refresh">تحديث</button></header>
<p id="message" role="status">بنحمّل الصلاحيات…</p><section id="list" class="list" aria-live="polite"></section>
</main><script>
const $=id=>document.getElementById(id);
function el(tag,cls,text){const n=document.createElement(tag);n.className=cls||"";n.textContent=text||"";return n}
async function load(){
 $("message").textContent="بنحمّل الصلاحيات…";$("list").replaceChildren();
 try{
  const r=await fetch("/agent/tools",{credentials:"same-origin",cache:"no-store"}),d=await r.json();
  if(!r.ok)throw new Error(d.error||"تعذر تحميل الصلاحيات");
  for(const tool of d.items||[]){
   const card=el("article"),title=el("h2","",tool.name),meta=el("div","meta",tool.description+" · مستوى الخطورة: "+tool.risk+" · "+(tool.enabled?"الأداة مفعّلة على مستوى الخدمة":"الأداة معطّلة على مستوى الخدمة"));
   card.append(title,meta);
   if(!(tool.grants||[]).length)card.append(el("div","meta","لا توجد صلاحيات شخصية مسجلة لهذه الأداة."));
   const grants=tool.grants||[];
   for(const scopeName of tool.availableScopes||[]){
    const grant=grants.find(item=>item.scope===scopeName);
    const active=!!grant?.active;
    const row=el("div","grant"),scope=el("span","",scopeName+(active?" — نشطة":grant?" — ملغاة":" — غير ممنوحة"));
    row.append(scope);
    const button=el("button",active?"danger":"",active?"إلغاء الصلاحية":"منح الصلاحية");
    button.addEventListener("click",async()=>{
     button.disabled=true;
     try{
      const action=active?"revoke":"grant";
      const response=await fetch("/agent/tools/"+encodeURIComponent(tool.name)+"/"+action,{method:"POST",credentials:"same-origin",headers:{"content-type":"application/json"},body:JSON.stringify({scope:scopeName})});
      const result=await response.json();if(!response.ok||!result.ok)throw new Error(result.error||"تعذر تحديث الصلاحية");
      await load();
     }catch(e){$("message").textContent=e.message;button.disabled=false}
    });
    row.append(button);card.append(row);
   }
   for(const grant of grants.filter(item=>!(tool.availableScopes||[]).includes(item.scope))){
    const row=el("div","grant",grant.scope+" — نطاق غير متاح حاليًا");
    card.append(row);
   }
   $("list").append(card);
  }
  $("message").textContent="تم تحميل "+(d.items||[]).length+" أداة. إدارة المنح لا تحذف بياناتك.";
 }catch(e){$("message").textContent=e.message}
}
$("refresh").addEventListener("click",load);load();
</script></body></html>`;

export function permissionsPage() {
 return new Response(PAGE,{headers:{"content-type":"text/html;charset=utf-8","cache-control":"no-store","x-frame-options":"DENY"}});
}
