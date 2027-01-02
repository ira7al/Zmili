const PAGE = String.raw`<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#171043">
<meta name="description" content="Zi Music Studio — مساحة مستقلة لصناعة الموسيقى بالذكاء الاصطناعي داخل منظومة زميلي.">
<title>Zi Music Studio · Zmili</title>
<style>
:root{color-scheme:dark;--bg:#080b14;--surface:#101726;--surface2:#151f31;--ink:#f4f7ff;--muted:#a1aec4;--line:#28354b;--violet:#a78bfa;--cyan:#67e8f9;--amber:#f4c878;--radius:24px}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;min-height:100vh;background:radial-gradient(ellipse at 75% 0%,#38276a55,transparent 38%),radial-gradient(ellipse at 8% 55%,#0b718055,transparent 35%),var(--bg);color:var(--ink);font:15px/1.7 Inter,system-ui,"Segoe UI",sans-serif}
a{color:inherit;text-decoration:none}a:focus-visible,button:focus-visible{outline:3px solid var(--cyan);outline-offset:4px}
.shell{width:min(1160px,calc(100% - 36px));margin:auto;padding:24px 0 56px}
header{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:8px 0 28px}
.brand{display:flex;align-items:center;gap:12px;font-weight:850;letter-spacing:.08em}.brandmark{width:42px;height:42px;border:1px solid #a78bfa88;border-radius:15px;display:grid;place-items:center;color:var(--cyan);background:linear-gradient(145deg,#a78bfa22,#67e8f922);box-shadow:0 0 34px #67e8f922}
.back{border:1px solid var(--line);border-radius:999px;padding:9px 15px;color:var(--muted);font-size:13px}
.hero{display:grid;grid-template-columns:1.1fr .9fr;align-items:center;gap:36px;padding:clamp(24px,5vw,64px);border:1px solid #8b7ce344;border-radius:32px;background:linear-gradient(130deg,#17172bdf,#0e1c2add);box-shadow:0 28px 90px #0005;overflow:hidden;position:relative}
.eyebrow{color:var(--cyan);font-size:11px;letter-spacing:.2em;text-transform:uppercase;font-weight:800}
h1{font-size:clamp(36px,6vw,66px);line-height:1.08;letter-spacing:-.055em;margin:15px 0}.gradient{background:linear-gradient(100deg,var(--violet),var(--cyan),var(--amber));background-clip:text;color:transparent}
.lead{max-width:570px;color:#bdc8da;font-size:16px}.actions{display:flex;flex-wrap:wrap;gap:11px;margin-top:26px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:48px;padding:0 19px;border-radius:14px;background:linear-gradient(110deg,#a78bfa,#67e8f9);color:#101322;font-weight:800;font-size:13px;box-shadow:0 10px 30px #67e8f922;transition:transform .2s}.btn:hover{transform:translateY(-3px)}.btn.secondary{background:#ffffff08;color:var(--ink);border:1px solid var(--line);box-shadow:none}
.visual{min-height:270px;display:grid;place-items:center;position:relative}.disc{width:min(68vw,250px);aspect-ratio:1;border-radius:50%;background:repeating-radial-gradient(circle,#101827 0 5px,#26324b 6px 7px,#111827 8px 13px);border:1px solid #a78bfa88;box-shadow:0 0 55px #a78bfa33,0 0 100px #67e8f922;display:grid;place-items:center;animation:spin 24s linear infinite}.disc:before{content:"";width:28%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,var(--cyan) 18%,#5b4bb3 60%,#15152a);box-shadow:0 0 35px #67e8f966}.wave{position:absolute;width:100%;height:100%;inset:0;display:flex;align-items:center;justify-content:center;gap:5px;pointer-events:none}.wave i{width:3px;height:var(--h);border-radius:9px;background:linear-gradient(var(--violet),var(--cyan));opacity:.65;animation:pulse 1.2s ease-in-out infinite alternate}.wave i:nth-child(2n){animation-delay:.3s}.wave i:nth-child(3n){animation-delay:.6s}
@keyframes spin{to{transform:rotate(360deg)}}@keyframes pulse{to{transform:scaleY(.35);opacity:.3}}
.meta{display:flex;gap:10px;flex-wrap:wrap;margin-top:22px}.pill{border:1px solid var(--line);border-radius:999px;padding:6px 11px;color:#bdc8da;font-size:11px;background:#ffffff06}
.section-head{display:flex;align-items:end;justify-content:space-between;gap:18px;margin:38px 0 15px}.section-head h2{margin:0;font-size:22px}.section-head p{margin:0;color:var(--muted);font-size:12px}
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.card{min-height:205px;padding:22px;border:1px solid var(--line);border-radius:var(--radius);background:linear-gradient(145deg,#141e30,#0d1422);display:flex;flex-direction:column;align-items:flex-start;transition:border-color .2s,transform .2s}.card:hover{border-color:#67e8f988;transform:translateY(-3px)}.icon{width:43px;height:43px;border-radius:14px;display:grid;place-items:center;background:#a78bfa1c;color:var(--cyan);font-size:21px}.card h3{margin:17px 0 5px;font-size:17px}.card p{margin:0 0 18px;color:var(--muted);font-size:13px;flex:1}.card .open{color:var(--cyan);font-size:12px;font-weight:800}
.notice{margin-top:18px;padding:17px 20px;border:1px solid #f4c87844;border-radius:18px;background:#f4c8780a;color:#d9d5cb;font-size:12px}.notice strong{color:var(--amber)}
footer{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-top:34px;padding-top:18px;border-top:1px solid var(--line);color:var(--muted);font-size:11px}
@media(max-width:760px){.shell{width:min(100% - 24px,600px);padding-top:12px}.hero{grid-template-columns:1fr;gap:10px;padding:25px 20px}.visual{min-height:210px;grid-row:1}.disc{width:170px}.cards{grid-template-columns:1fr}.card{min-height:160px}.section-head{align-items:flex-start;flex-direction:column}.lead{font-size:14px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;animation:none!important;transition:none!important}}
/* Zmili official brand alignment */
:root{--bg:#171043;--surface:#21185e;--surface2:#29216f;--ink:#f6f3ff;--muted:#c4bdec;--line:rgba(196,189,236,.22);--violet:#a99bff;--cyan:#6ff2c8;--amber:#ff7a8a;--radius:24px}
body{font-family:"Alexandria",system-ui,"Segoe UI",sans-serif;background:radial-gradient(ellipse at 75% 0%,#a99bff24,transparent 42%),radial-gradient(ellipse at 8% 55%,#6ff2c81c,transparent 38%),var(--bg);color:var(--ink)}
.hero{border-color:#a99bff55;background:linear-gradient(130deg,#21185eee,#171043ee);box-shadow:0 28px 90px #08042388}
.eyebrow,.card .open{color:var(--cyan)}
.gradient{background-image:linear-gradient(100deg,var(--amber),var(--violet),var(--cyan))}
.lead,.pill{color:#d8d2f5}
.btn{background:linear-gradient(110deg,#ff7a8a,#a99bff);color:#21185e;box-shadow:0 10px 30px #ff7a8a24}
.btn.secondary{background:#ffffff0a;color:var(--ink);border-color:var(--line)}
.brandmark{border-color:#a99bff88;color:var(--cyan);background:linear-gradient(145deg,#a99bff22,#6ff2c822);box-shadow:0 0 34px #6ff2c822}
.disc{background:repeating-radial-gradient(circle,#21185e 0 5px,#332a7d 6px 7px,#171043 8px 13px);border-color:#a99bff88;box-shadow:0 0 55px #a99bff33,0 0 100px #6ff2c922}
.disc:before{background:radial-gradient(circle at 35% 30%,#fff,var(--cyan) 18%,#a99bff 60%,#171043)}
.wave i{background:linear-gradient(var(--violet),var(--cyan))}
.pill{background:#ffffff0a;border-color:var(--line)}
.card{background:linear-gradient(145deg,#29216f,#21185e);border-color:var(--line)}
.card:hover{border-color:#6ff2c888}
.icon{background:#a99bff22;color:var(--cyan)}
.notice{border-color:#ff7a8a55;background:#ff7a8a12;color:#e7e1ff}
.notice strong{color:#ff9baa}
.back{border-color:var(--line);color:var(--muted)}
footer{border-color:var(--line);color:var(--muted)}
</style>
</head>
<body>
<div class="shell">
<header><a class="brand" href="/" aria-label="Zmili"><span class="brandmark">Z</span><span>ZMILI <span style="color:var(--muted);font-weight:500">/ APPS</span></span></a><a class="back" href="/">العودة إلى زميلي ↩</a></header>
<main>
<section class="hero">
<div>
<div class="eyebrow">CREATIVE LAB · ZMILI ECOSYSTEM</div>
<h1>حوّل فكرتك إلى<br><span class="gradient">موسيقى تسمعها.</span></h1>
<p class="lead">Zi Music Studio مساحة إبداعية مستقلة لتوليد مقطوعات موسيقية طويلة، تجهيز الأغلفة والملفات، وإدارة دفعات الإنتاج — مع الاحتفاظ بمحرك التوليد في بيئته المخصصة.</p>
<div class="actions"><a class="btn" href="https://colab.research.google.com/github/ira7al/zi/blob/main/colab/Zi_Music_Studio.ipynb" target="_blank" rel="noopener noreferrer">♫ افتح الاستوديو على Colab <span aria-hidden="true">↗</span></a><a class="btn secondary" href="https://github.com/ira7al/zi" target="_blank" rel="noopener noreferrer">استكشف المشروع</a></div>
<div class="meta"><span class="pill">آخر إصدار موثق v2.1.3</span><span class="pill">حتى 10 دقائق للمقطع</span><span class="pill">Google Colab T4</span></div>
</div>
<div class="visual" aria-hidden="true"><div class="disc"></div><div class="wave">${Array.from({length:37},(_,i)=>`<i style="--h:${18+(Math.abs(Math.sin(i*1.7))*76)}px"></i>`).join("")}</div></div>
</section>
<div class="section-head"><h2>مساحتك الإبداعية</h2><p>روابط تشغيل وأدوات المشروع الرسمية</p></div>
<section class="cards" aria-label="أدوات Zi Music Studio">
<a class="card" href="https://colab.research.google.com/github/ira7al/zi/blob/main/colab/Zi_Music_Studio.ipynb" target="_blank" rel="noopener noreferrer"><span class="icon">✦</span><h3>توليد الموسيقى</h3><p>افتح دفتر العمل، اختر النمط والمدة، وشغّل محرك التوليد على GPU في Colab.</p><span class="open">فتح بيئة التوليد ↗</span></a>
<a class="card" href="https://t.me/rahal_music_bot" target="_blank" rel="noopener noreferrer"><span class="icon">⌁</span><h3>مساعد Telegram</h3><p>تحكم في إنشاء التراكات والدفعات ومتابعة الطابور والمكتبة من المحادثة.</p><span class="open">فتح البوت ↗</span></a>
<a class="card" href="https://github.com/ira7al/zi/releases/tag/v2.1.3" target="_blank" rel="noopener noreferrer"><span class="icon">⇩</span><h3>تطبيق الكمبيوتر</h3><p>إصدارات التطبيق المرافق المتاحة لأنظمة Windows وmacOS وLinux.</p><span class="open">عرض الإصدار v2.1.3 ↗</span></a>
</section>
<div class="notice"><strong>معلومة تشغيلية:</strong> صفحة زميلي دي بوابة موحدة بتصميم جديد؛ عملية التوليد نفسها بتشتغل في Google Colab، والملفات بتتحفظ في Google Drive حسب إعدادات الاستوديو. مش بنعرض إن التوليد المحلي أو الربط المباشر داخل Worker متاح قبل تنفيذه واختباره.</div>
</main>
<footer><span>Zi Music Studio · جزء من منظومة Zmili</span><span>واجهة مستقلة · متوافقة مع الموبايل · RTL</span></footer>
</div>
</body>
</html>`;

export function studioHubPage() {
  return new Response(PAGE, {
    headers: {
      "content-type": "text/html;charset=utf-8",
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
      "referrer-policy": "strict-origin-when-cross-origin",
      "x-frame-options": "DENY",
    },
  });
}
