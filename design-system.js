export const DESIGN_SYSTEM_CSS = "\n:root{color-scheme:light;--zm-bg:#fbf5ec;--zm-paper:#fffaf3;--zm-paper-raised:#fffdf9;--zm-paper-soft:#f6e8d8;--zm-ink:#35271f;--zm-muted:#806d60;--zm-line:#eedbc7;--zm-accent:#b84f30;--zm-accent-hover:#963d27;--zm-accent-soft:#f5e0d5;--zm-success:#28734f;--zm-warning:#9b641e;--zm-danger:#a43e32;--zm-info:#426b9a;--zm-shadow-sm:0 3px 12px #71401b0b;--zm-shadow:0 14px 36px #71401b12;--zm-shadow-lg:0 24px 64px #71401b18;--zm-radius-sm:10px;--zm-radius-md:15px;--zm-radius-lg:20px;--zm-radius-xl:26px;--zm-motion:180ms cubic-bezier(.2,.7,.2,1);--zm-font:\"IBM Plex Sans Arabic\",\"Segoe UI\",system-ui,sans-serif;--bg:var(--zm-bg);--paper:var(--zm-paper);--paper2:var(--zm-paper-soft);--ink:var(--zm-ink);--muted:var(--zm-muted);--line:var(--zm-line);--accent:var(--zm-accent);--accent2:var(--zm-accent-hover);--shadow:var(--zm-shadow)}\n:root[data-theme=\"dark\"]{color-scheme:dark;--zm-bg:#211d1a;--zm-paper:#2b2521;--zm-paper-raised:#332b26;--zm-paper-soft:#3b3029;--zm-ink:#f8eadc;--zm-muted:#c4aa96;--zm-line:#4b3b31;--zm-accent:#d17a59;--zm-accent-hover:#e39473;--zm-accent-soft:#52372d;--zm-success:#70c59a;--zm-warning:#e6b76c;--zm-danger:#f18b7f;--zm-info:#8eb5e5;--zm-shadow-sm:0 3px 12px #0002;--zm-shadow:0 14px 36px #0004;--zm-shadow-lg:0 24px 64px #0005;--bg:var(--zm-bg);--paper:var(--zm-paper);--paper2:var(--zm-paper-soft);--ink:var(--zm-ink);--muted:var(--zm-muted);--line:var(--zm-line);--accent:var(--zm-accent);--accent2:var(--zm-accent-hover);--shadow:var(--zm-shadow)}\nhtml{scroll-behavior:smooth;scroll-padding-top:5rem}body{font-family:var(--zm-font);background:radial-gradient(ellipse at 50% -18%,color-mix(in srgb,var(--zm-accent-soft) 62%,transparent),transparent 48%),var(--zm-bg);color:var(--zm-ink)}button,input,textarea,select{font:inherit}button,a,input,textarea,select{touch-action:manipulation}button,a{-webkit-tap-highlight-color:transparent}\nbutton:focus-visible,a:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible,[tabindex]:focus-visible{outline:3px solid color-mix(in srgb,var(--zm-accent) 72%,white);outline-offset:3px}::selection{background:var(--zm-accent-soft);color:var(--zm-ink)}\n:where(.sidebar,.topbar,.head,.card,.panel,.surface,.composer,.composer-wrap,.item,.agent,.stat,.workflow,.memory-node,.tabs,.notice,.modal,.dialog,.empty,.team-output){border-color:var(--zm-line)}\n:where(.sidebar,.head,.card,.panel,.surface,.composer,.composer-wrap,.item,.agent,.stat,.workflow,.memory-node,.tabs,.modal,.dialog,.empty,.team-output){border-radius:var(--zm-radius-lg)}\n:where(.card,.panel,.surface,.head,.composer-wrap,.modal,.dialog){box-shadow:var(--zm-shadow)}\n:where(.card,.panel,.surface,.composer,.composer-wrap,.head,.sidebar,.modal,.dialog){background-color:var(--zm-paper)}\n:where(.muted,.brandhint,.brand small,.crumb,.small,.hint,.subtitle){color:var(--zm-muted)}\n:where(button,.btn,.tab,.primary,.toolbtn,.iconbtn){transition:background-color var(--zm-motion),border-color var(--zm-motion),color var(--zm-motion),box-shadow var(--zm-motion),transform var(--zm-motion)}\n:where(button,.btn,.tab,.toolbtn,.iconbtn){min-height:40px}:where(button:hover,.btn:hover,.tab:hover,.toolbtn:hover,.iconbtn:hover){transform:translateY(-1px)}:where(button:active,.btn:active,.tab:active,.toolbtn:active,.iconbtn:active){transform:translateY(0)}\n:where(input,textarea,select){border-color:var(--zm-line)!important;border-radius:var(--zm-radius-sm)!important;background:var(--zm-paper-raised)!important;color:var(--zm-ink)!important}:where(input::placeholder,textarea::placeholder){color:var(--zm-muted);opacity:.82}\n:where(.primary,.btn.primary,.tab.active){background:linear-gradient(125deg,var(--zm-accent),var(--zm-accent-hover));border-color:transparent;color:#fff;box-shadow:0 8px 20px color-mix(in srgb,var(--zm-accent) 20%,transparent)}\n:where(.nav a,.nav button){border-radius:12px}:where(.nav a:hover,.nav button:hover,.nav a.active){background:var(--zm-paper-soft);color:var(--zm-ink)}\n:where(.brandmark){border:0!important;border-radius:15px!important;background:linear-gradient(145deg,var(--zm-accent),var(--zm-accent-hover))!important;color:#fff!important;box-shadow:0 8px 18px color-mix(in srgb,var(--zm-accent) 24%,transparent);transform:none!important}\n:where(.welcome,.book-art){border-radius:var(--zm-radius-xl)}:where(.notice){background:var(--zm-accent-soft);border-color:var(--zm-line);color:var(--zm-ink)}:where(.pill,.badge){border-radius:999px}#log .m{border-radius:16px}.composer-wrap{padding:clamp(10px,2vw,16px);border:1px solid var(--zm-line)}.composer{border:1px solid var(--zm-line);background:var(--zm-paper-raised)}\n:where(.sidebar,.workspace,.content,.shell){min-width:0}img,svg,video,canvas{max-width:100%}[dir=\"ltr\"] :where(.sidebar){border-left:0;border-right:1px solid var(--zm-line)}[dir=\"ltr\"] :where(.nav a,.nav button){text-align:left}[dir=\"rtl\"] :where(.nav a,.nav button){text-align:right}\n#zmili-global-theme-toggle{position:fixed;z-index:10000;inset-inline-end:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));width:46px;height:46px;min-height:46px;border:1px solid var(--zm-line);border-radius:50%;display:grid;place-items:center;background:var(--zm-paper);color:var(--zm-ink);box-shadow:var(--zm-shadow-lg);cursor:pointer}#zmili-global-theme-toggle svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:1.8}\n@media(max-width:900px){:where(.shell){padding:clamp(12px,3vw,20px)}:where(.card,.panel,.surface){padding:clamp(13px,3vw,19px)}:where(.grid){gap:12px}}\n@media(max-width:600px){body{font-size:14px}:where(button,.btn,.tab,.toolbtn,.iconbtn){min-height:44px}:where(input,textarea,select){min-height:44px}:where(.card,.panel,.surface,.head,.composer-wrap){border-radius:17px}:where(.shell){padding:12px}}\n@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}\n\n/* Shared workspace composition */\n.app{grid-template-columns:260px minmax(0,1fr) 288px;max-width:1720px}\n.sidebar{background:var(--paper);border-inline-end:1px solid var(--line);box-shadow:var(--zm-shadow-sm)}\n.topbar{position:sticky;top:0;z-index:30;background:color-mix(in srgb,var(--paper) 90%,transparent);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border-bottom:1px solid var(--line)}\n.welcome{padding:clamp(18px,3vw,30px);border:1px solid var(--line);background:linear-gradient(135deg,var(--paper),var(--paper2));box-shadow:var(--zm-shadow)}\n.book-art{display:grid;place-items:center;background:var(--zm-accent-soft);color:var(--zm-accent);border:1px solid var(--line)}\n.composer-wrap{position:sticky;bottom:0;z-index:20;background:color-mix(in srgb,var(--paper) 94%,transparent);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);padding-bottom:max(12px,env(safe-area-inset-bottom))}\n#log .m{padding:12px 16px;border:1px solid var(--line);line-height:1.85}\n#log .m.bot{background:var(--paper);box-shadow:var(--zm-shadow-sm)}\n#log .m.user{background:var(--paper-soft)}\n@media(max-width:1100px){.app{grid-template-columns:232px minmax(0,1fr)}}\n@media(max-width:760px){.app{grid-template-columns:minmax(0,1fr)}.sidebar{box-shadow:var(--zm-shadow-lg)}.topbar{padding-top:max(10px,env(safe-area-inset-top))}.composer-wrap{padding-bottom:max(12px,env(safe-area-inset-bottom))}}\n/* Mobile viewport and navigation scroll correction */\n@media(max-width:760px){\n html,body{min-height:100%;height:auto;overflow-x:hidden}\n body{overflow-y:auto;-webkit-overflow-scrolling:touch}\n .app{min-height:100dvh}\n .sidebar{position:fixed;inset-block:0;height:100dvh;max-height:100dvh;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding-bottom:calc(24px + env(safe-area-inset-bottom))}\n .sidebar .nav{flex:0 0 auto;min-height:min-content}\n .side-bottom{margin-top:12px;flex:0 0 auto}\n .workspace{min-height:100dvh;min-width:0}\n .content{min-height:calc(100dvh - 62px);height:auto;padding-bottom:calc(18px + env(safe-area-inset-bottom))}\n #log{min-height:160px;max-height:none;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}\n .composer-wrap{position:sticky;bottom:0;z-index:40}\n}\n\n";
export const DESIGN_SYSTEM_CLIENT = "(() => {\n const root=document.documentElement,key=\"zmili-theme\";\n if(document.body.classList.contains(\"cosmic-landing\")){root.dataset.theme=\"dark\";root.style.colorScheme=\"dark\";return}\n let theme=\"dark\";\n try{theme=localStorage.getItem(key)||\"light\"}catch(_){}\n if(!root.dataset.theme)root.dataset.theme=theme;\n if(document.getElementById(\"theme-toggle\"))return;\n const b=document.createElement(\"button\");b.id=\"zmili-global-theme-toggle\";b.type=\"button\";\n b.setAttribute(\"aria-label\",\"تبديل المظهر\");b.setAttribute(\"title\",\"تبديل المظهر\");\n b.innerHTML='<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 3a9 9 0 1 0 9 9c0-.6-.06-1.2-.18-1.78A7 7 0 0 1 12 3Z\"/></svg>';\n b.addEventListener(\"click\",()=>{const next=root.dataset.theme===\"dark\"?\"light\":\"dark\";root.dataset.theme=next;try{localStorage.setItem(key,next)}catch(_){}b.setAttribute(\"aria-label\",next===\"dark\"?\"تفعيل الوضع الفاتح\":\"تفعيل الوضع الداكن\")});\n document.body.append(b);\n})();";

const COSMIC_CSS = String.raw`
body.cosmic-landing{--bg:#05070d;--paper:#0b101a;--paper2:#101827;--ink:#f4f7fb;--muted:#a2afc2;--line:#263247;--accent:#e8bd72;--accent2:#66b9ff;--zm-bg:#05070d;--zm-paper:#0b101a;--zm-paper-raised:#101827;--zm-paper-soft:#132238;--zm-ink:#f4f7fb;--zm-muted:#a2afc2;--zm-line:#263247;--zm-accent:#e8bd72;--zm-accent-hover:#f0d28c;--zm-accent-soft:rgba(232,189,114,.12);color-scheme:dark;font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;background:#05070d!important;color:#f4f7fb!important}body.cosmic-landing #zmili-global-theme-toggle{display:none!important}
body:not(.cosmic-landing){--bg:#050810;--paper:rgba(10,17,30,.94);--paper2:#111d30;--ink:#f3f7ff;--muted:#9aaec5;--line:rgba(132,171,211,.2);--accent:#e4bd69;--accent2:#f0d28c;--shadow:0 18px 50px rgba(0,0,0,.35);--zm-bg:#050810;--zm-paper:rgba(10,17,30,.94);--zm-paper-raised:#101c2d;--zm-paper-soft:#132238;--zm-ink:#f3f7ff;--zm-muted:#9aaec5;--zm-line:rgba(132,171,211,.2);--zm-accent:#e4bd69;--zm-accent-hover:#f0d28c;--zm-accent-soft:rgba(228,189,105,.12);--zm-shadow:0 18px 50px rgba(0,0,0,.35);color-scheme:dark;background:#050810;color:#f3f7ff}
body:not(.cosmic-landing)::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(ellipse at 50% -10%,rgba(42,99,145,.22),transparent 50%),radial-gradient(circle at 15% 22%,rgba(233,195,106,.09) 0 1px,transparent 2px),radial-gradient(circle at 77% 34%,rgba(88,201,255,.12) 0 1px,transparent 2px),radial-gradient(circle at 38% 81%,rgba(233,195,106,.1) 0 1px,transparent 2px),linear-gradient(180deg,#050810,#080d18)}
body:not(.cosmic-landing) :where(.sidebar,.inspector,.panel,.card,.surface,.composer,.composer-wrap,.head,.modal,.dialog,.topbar){background-color:var(--paper);border-color:var(--line);color:var(--ink)}
body:not(.cosmic-landing) :where(.sidebar,.inspector){backdrop-filter:blur(16px);box-shadow:0 12px 36px rgba(0,0,0,.18)}
body:not(.cosmic-landing) :where(.welcome){background:radial-gradient(ellipse at 75% 20%,rgba(88,201,255,.14),transparent 55%),linear-gradient(135deg,rgba(14,27,45,.96),rgba(7,13,24,.98));border:1px solid rgba(228,189,105,.2);box-shadow:0 20px 60px rgba(0,0,0,.24)}
body:not(.cosmic-landing) :where(.book-art,.brandmark){background:radial-gradient(circle at 35% 30%,rgba(88,201,255,.26),rgba(228,189,105,.13) 58%,rgba(10,17,30,.8));border:1px solid rgba(228,189,105,.45);color:#f1ce7b;box-shadow:0 0 28px rgba(88,201,255,.12),inset 0 0 25px rgba(228,189,105,.08)}
body:not(.cosmic-landing) :where(.primary,.btn.primary,#send){background:linear-gradient(120deg,#f0d28c,#bd9146);color:#111827;border-color:transparent;box-shadow:0 8px 26px rgba(228,189,105,.16)}
body:not(.cosmic-landing) :where(.nav a:hover,.nav button:hover,.nav a.active){background:rgba(88,201,255,.1);color:#f3f7ff}
body:not(.cosmic-landing) :where(input,textarea,select){background:#0a1422!important;border-color:rgba(132,171,211,.24)!important;color:#f3f7ff!important}
body:not(.cosmic-landing) :where(.m.user){background:rgba(88,201,255,.1);border:1px solid rgba(88,201,255,.15)}
body:not(.cosmic-landing) :where(.m.bot){background:rgba(12,21,36,.7);border:1px solid rgba(132,171,211,.14)}
body:not(.cosmic-landing) :where(.topbar,.composer-wrap){background:rgba(5,8,16,.86);backdrop-filter:blur(18px)}
body:not(.cosmic-landing) :where(.notice){background:rgba(228,189,105,.1);border-color:rgba(228,189,105,.24);color:#f3e7ca}
body:not(.cosmic-landing) :where(.card,.panel,.surface,.agent,.stat,.workflow,.item,.team-output){transform-style:preserve-3d;transition:transform .28s cubic-bezier(.2,.7,.15,1),border-color .28s,box-shadow .28s,background-color .28s}
body:not(.cosmic-landing) :where(.card,.agent,.stat,.workflow,.item):hover{transform:perspective(1100px) rotateX(1.5deg) translateY(-3px);border-color:rgba(88,201,255,.38);box-shadow:0 22px 52px rgba(0,0,0,.3),0 0 26px rgba(88,201,255,.05)}
body:not(.cosmic-landing) .grid>article{background:linear-gradient(145deg,rgba(16,28,45,.96),rgba(7,13,24,.98));border:1px solid var(--line);border-radius:20px;box-shadow:0 16px 42px rgba(0,0,0,.24);color:var(--ink);backdrop-filter:blur(14px);transition:transform .28s cubic-bezier(.2,.7,.15,1),border-color .28s,box-shadow .28s}
body:not(.cosmic-landing) .grid>article:hover{transform:perspective(1000px) rotateX(2deg) translateY(-4px);border-color:rgba(88,201,255,.42);box-shadow:0 24px 54px rgba(0,0,0,.34),0 0 28px rgba(88,201,255,.06)}
body:not(.cosmic-landing) :where(.composer:focus-within){border-color:rgba(228,189,105,.48);box-shadow:0 18px 54px rgba(0,0,0,.36),0 0 28px rgba(228,189,105,.08)}
body:not(.cosmic-landing) :where(.brandmark){transform:perspective(500px) rotateY(-12deg);box-shadow:0 0 32px rgba(88,201,255,.16),inset 0 0 26px rgba(228,189,105,.1)}
body:not(.cosmic-landing) :where(.primary,.btn.primary,#send):hover{transform:translateY(-2px);box-shadow:0 12px 32px rgba(228,189,105,.24)}
@media(prefers-reduced-motion:reduce){body:not(.cosmic-landing)::before{background:#050810}body:not(.cosmic-landing) :where(.card,.panel,.surface,.agent,.stat,.workflow,.item,.team-output,.primary,.btn,#send){transition:none!important;transform:none!important}}
/* Cosmic product core: the same gold/blue 3D language across the signed-in workspace. */
body:not(.cosmic-landing) .welcome{position:relative;isolation:isolate;overflow:hidden;background:radial-gradient(ellipse at 78% 45%,rgba(88,201,255,.13),transparent 42%),radial-gradient(ellipse at 12% 0%,rgba(228,189,105,.1),transparent 48%),linear-gradient(135deg,rgba(14,27,45,.97),rgba(5,9,17,.98));border:1px solid rgba(228,189,105,.25);box-shadow:0 24px 70px rgba(0,0,0,.34),inset 0 1px rgba(255,255,255,.04)}
body:not(.cosmic-landing) .welcome::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;opacity:.48;background-image:radial-gradient(circle at 14% 28%,rgba(233,195,106,.85) 0 1px,transparent 1.8px),radial-gradient(circle at 72% 18%,rgba(88,201,255,.8) 0 1px,transparent 1.8px),radial-gradient(circle at 86% 76%,rgba(233,195,106,.7) 0 1px,transparent 1.8px),radial-gradient(circle at 36% 84%,rgba(88,201,255,.65) 0 1px,transparent 1.8px);background-size:130px 130px,170px 170px,210px 210px,190px 190px}
body:not(.cosmic-landing) .welcome .book-art{position:relative;isolation:isolate;overflow:visible;width:clamp(112px,18vw,168px);height:auto;aspect-ratio:1;border:0;border-radius:50%;background:radial-gradient(circle at 36% 28%,rgba(88,201,255,.32),rgba(228,189,105,.16) 34%,rgba(7,13,24,.96) 72%);box-shadow:0 0 54px rgba(88,201,255,.12),0 0 78px rgba(228,189,105,.09),inset 0 0 30px rgba(255,255,255,.06);animation:zmili-core-float 7s ease-in-out infinite}
body:not(.cosmic-landing) .welcome .book-art::before{content:"";position:absolute;inset:-20% -34%;border:1px solid rgba(228,189,105,.66);border-radius:50%;transform:rotateX(68deg) rotateZ(-24deg);box-shadow:0 0 24px rgba(228,189,105,.12);animation:zmili-orbit 18s linear infinite}
body:not(.cosmic-landing) .welcome .book-art::after{content:"";position:absolute;inset:9%;border:1px solid rgba(88,201,255,.42);border-radius:50%;transform:rotateY(66deg) rotateZ(28deg);background:radial-gradient(circle at 28% 30%,rgba(255,255,255,.2),transparent 18%),radial-gradient(circle at 68% 72%,rgba(228,189,105,.2),transparent 26%);box-shadow:inset 0 0 24px rgba(88,201,255,.12),0 0 25px rgba(88,201,255,.08)}
body:not(.cosmic-landing) .welcome .book-art>*{position:relative;z-index:2;text-shadow:0 0 24px rgba(228,189,105,.7)}
body:not(.cosmic-landing) .welcome h1{color:#f5f7fb;text-shadow:0 4px 28px rgba(0,0,0,.3)}
body:not(.cosmic-landing) .welcome p{color:#aebdd0}
@keyframes zmili-orbit{from{transform:rotateX(68deg) rotateZ(-24deg)}to{transform:rotateX(68deg) rotateZ(336deg)}}
@keyframes zmili-core-float{0%,100%{translate:0 0}50%{translate:0 -7px}}
@media(max-width:760px){body:not(.cosmic-landing) .welcome{gap:14px;padding:18px}body:not(.cosmic-landing) .welcome .book-art{width:112px}}
@media(prefers-reduced-motion:reduce){body:not(.cosmic-landing) .welcome .book-art,body:not(.cosmic-landing) .welcome .book-art::before{animation:none!important}}
`;
const COSMIC_CLIENT = String.raw`
(()=>{if(document.body.classList.contains("cosmic-landing")||!document.querySelector(".app"))return;const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;const canvas=document.createElement("canvas");canvas.id="zmili-neural-backdrop";canvas.setAttribute("aria-hidden","true");Object.assign(canvas.style,{position:"fixed",inset:"0",width:"100%",height:"100%",zIndex:"-1",pointerEvents:"none",opacity:".56"});document.body.prepend(canvas);const ctx=canvas.getContext("2d",{alpha:true});let w=0,h=0,d=1,frame=0,points=[],mx=0,my=0;function resize(){d=Math.min(devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);const n=w<600?35:75;points=Array.from({length:n},(_,i)=>({x:Math.random()*w,y:Math.random()*h,r:.5+Math.random()*1.2,v:.08+Math.random()*.22,g:i%5===0}))}function draw(t){ctx.clearRect(0,0,w,h);for(let i=0;i<points.length;i++){const p=points[i];if(!reduce){p.x+=Math.sin(t*.0003+i)*p.v;p.y+=Math.cos(t*.00025+i)*p.v;if(p.x<0)p.x=w;if(p.x>w)p.x=0;if(p.y<0)p.y=h;if(p.y>h)p.y=0}for(let j=i+1;j<points.length;j++){const q=points[j],dx=p.x-q.x,dy=p.y-q.y,dist=dx*dx+dy*dy;if(dist<12500){ctx.strokeStyle="rgba(88,201,255,"+(1-dist/12500)*.12+")";ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()}}ctx.beginPath();ctx.fillStyle=p.g?"rgba(233,195,106,.7)":"rgba(88,201,255,.55)";ctx.arc(p.x+mx*4,p.y+my*4,p.r,0,Math.PI*2);ctx.fill()}if(!reduce)frame=requestAnimationFrame(draw)}resize();if(reduce)draw(0);else frame=requestAnimationFrame(draw);addEventListener("resize",resize,{passive:true});addEventListener("pointermove",e=>{mx=(e.clientX/w-.5);my=(e.clientY/h-.5)},{passive:true});document.addEventListener("visibilitychange",()=>{if(document.hidden)cancelAnimationFrame(frame);else if(!frame)frame=requestAnimationFrame(draw)});
import("https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js").then(THREE=>{
 const gl=document.createElement("canvas");gl.id="zmili-neural-webgl";gl.setAttribute("aria-hidden","true");Object.assign(gl.style,{position:"fixed",inset:"0",width:"100%",height:"100%",zIndex:"-1",pointerEvents:"none",opacity:".42"});document.body.prepend(gl);
 const renderer=new THREE.WebGLRenderer({canvas:gl,alpha:true,antialias:false,powerPreference:"low-power"});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.25));renderer.setSize(innerWidth,innerHeight);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,100);camera.position.z=3.2;const geometry=new THREE.BufferGeometry(),count=innerWidth<600?260:520,positions=new Float32Array(count*3),colors=new Float32Array(count*3);
 for(let i=0;i<count;i++){const y=1-2*(i+.5)/count,r=Math.sqrt(1-y*y),a=Math.PI*(3-Math.sqrt(5))*i;positions[i*3]=Math.cos(a)*r*.85;positions[i*3+1]=y*.85;positions[i*3+2]=Math.sin(a)*r*.85;const c=new THREE.Color(i%6===0?0xe9c36a:i%3===0?0x58c9ff:0xdcecff);colors[i*3]=c.r;colors[i*3+1]=c.g;colors[i*3+2]=c.b}
 geometry.setAttribute("position",new THREE.BufferAttribute(positions,3));geometry.setAttribute("color",new THREE.BufferAttribute(colors,3));const points=new THREE.Points(geometry,new THREE.PointsMaterial({size:.018,vertexColors:true,transparent:true,opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(points);let mx=0,my=0,raf=0;const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 addEventListener("resize",()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()},{passive:true});addEventListener("pointermove",e=>{mx=(e.clientX/innerWidth-.5)*.15;my=(e.clientY/innerHeight-.5)*.1},{passive:true});
 const render=t=>{points.rotation.y=mx+(reduced?0:t*.00008);points.rotation.x=my+(reduced?0:Math.sin(t*.0001)*.03);renderer.render(scene,camera);if(!reduced)raf=requestAnimationFrame(render)};if(reduced)render(0);else raf=requestAnimationFrame(render);
 document.addEventListener("visibilitychange",()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else if(!reduced&&!raf)raf=requestAnimationFrame(render)});
}).catch(()=>{});

})();
`;



/* ZMILI unified violet design language — shared by every HTML surface. */
const PURPLE_SYSTEM_CSS = String.raw`
:root{
 color-scheme:dark;
 --zm-bg:#171043;--zm-paper:#21185b;--zm-paper-raised:#292064;--zm-paper-soft:#30266f;
 --zm-ink:#f6f3ff;--zm-muted:#bdb5e6;--zm-line:rgba(189,181,230,.22);
 --zm-accent:#ff7a8a;--zm-accent-hover:#ff9aa7;--zm-accent-soft:rgba(255,122,138,.14);
 --zm-mint:#6ff2c8;--zm-lavender:#a99bff;--zm-shadow:0 18px 54px rgba(5,3,30,.32);
 --zm-shadow-lg:0 26px 80px rgba(5,3,30,.48);--zm-radius-sm:12px;--zm-radius-md:18px;
 --zm-radius-lg:24px;--zm-radius-xl:32px;--zm-motion:220ms cubic-bezier(.2,.7,.2,1);
 --zm-font:"Alexandria",system-ui,sans-serif;
}
:root[data-theme="light"]{
 color-scheme:light;
 --zm-bg:#f5f1ff;--zm-paper:#fffaff;--zm-paper-raised:#fff;--zm-paper-soft:#eee8ff;
 --zm-ink:#211747;--zm-muted:#6f6594;--zm-line:rgba(66,48,128,.18);
 --zm-accent:#d94e70;--zm-accent-hover:#b9365a;--zm-accent-soft:rgba(217,78,112,.12);
 --zm-shadow:0 16px 42px rgba(46,30,102,.10);--zm-shadow-lg:0 24px 64px rgba(46,30,102,.16);
}
body:not(.cosmic-landing),body.cosmic-landing{
 font-family:var(--zm-font)!important;color:var(--zm-ink);
}
body:not(.cosmic-landing){
 --bg:var(--zm-bg);--paper:var(--zm-paper);--paper2:var(--zm-paper-soft);
 --ink:var(--zm-ink);--muted:var(--zm-muted);--line:var(--zm-line);
 --accent:var(--zm-accent);--accent2:var(--zm-accent-hover);
 background:
 radial-gradient(ellipse at 16% 12%,color-mix(in srgb,var(--zm-mint) 9%,transparent),transparent 32%),
 radial-gradient(ellipse at 84% 4%,color-mix(in srgb,var(--zm-lavender) 18%,transparent),transparent 38%),
 linear-gradient(160deg,var(--zm-bg),color-mix(in srgb,var(--zm-bg) 72%,#08051f) 72%,var(--zm-bg))!important;
 color:var(--zm-ink)!important;
}
body:not(.cosmic-landing)::before{
 content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;opacity:.62;
 background-image:radial-gradient(circle,rgba(255,122,138,.8) 0 1px,transparent 1.7px),radial-gradient(circle,rgba(111,242,200,.65) 0 1px,transparent 1.6px),radial-gradient(circle,rgba(169,155,255,.7) 0 1px,transparent 1.7px);
 background-size:137px 137px,191px 191px,239px 239px;
 background-position:17px 29px,83px 61px,41px 119px;
}
body.cosmic-landing{--bg:#171043;--panel:#21185b;--panel2:#30266f;--ink:#f6f3ff;--muted:#bdb5e6;--line:rgba(189,181,230,.22);--gold:#ff7a8a;--blue:#6ff2c8;background:#171043!important}
body.cosmic-landing #cosmos{background:radial-gradient(ellipse at 50% 35%,#40317f77 0,transparent 58%),#171043}
:where(.sidebar,.inspector,.topbar,.workspace,.panel,.card,.surface,.head,.composer,.composer-wrap,.modal,.dialog,.empty,.team-output,.welcome,.stat,.workflow,.agent,.item){
 border-color:var(--zm-line)!important;color:var(--zm-ink);
}
:where(.sidebar,.inspector,.topbar,.panel,.card,.surface,.head,.composer,.composer-wrap,.modal,.dialog,.empty,.team-output,.stat,.workflow,.agent,.item){
 background-color:color-mix(in srgb,var(--zm-paper) 94%,transparent);
}
:where(.card,.panel,.surface,.modal,.dialog,.welcome,.composer-wrap){border-radius:var(--zm-radius-lg);box-shadow:var(--zm-shadow)}
:where(.welcome){background:linear-gradient(135deg,color-mix(in srgb,var(--zm-paper) 96%,var(--zm-lavender)),var(--zm-paper-soft));}
:where(h1,h2,h3,h4,.brandname,.brand,.crumb,.nav a,.nav button){font-family:var(--zm-font)}
:where(.muted,.brandhint,.subtitle,.hint,.small,.crumb,.panel p,.file-empty){color:var(--zm-muted)}
:where(button,.btn,.primary,.tab,.toolbtn,.iconbtn,input,textarea,select){font-family:var(--zm-font);transition:background-color var(--zm-motion),border-color var(--zm-motion),color var(--zm-motion),box-shadow var(--zm-motion),transform var(--zm-motion)}
:where(button,.btn,.primary,.tab,.toolbtn,.iconbtn){border-radius:14px}
:where(.primary,.btn.primary,#send,.btn:not(.ghost)){
 background:linear-gradient(120deg,var(--zm-accent),var(--zm-accent-hover));
 border-color:transparent;color:#24133f;box-shadow:0 9px 26px color-mix(in srgb,var(--zm-accent) 24%,transparent);
}
:where(button:hover,.btn:hover,.primary:hover,.tab:hover,.toolbtn:hover,.iconbtn:hover){transform:translateY(-1px)}
:where(.nav a:hover,.nav button:hover,.nav a.active,.quick button:hover){background:var(--zm-paper-soft);color:var(--zm-accent)}
:where(input,textarea,select){background:var(--zm-paper-raised)!important;color:var(--zm-ink)!important;border:1px solid var(--zm-line)!important;border-radius:var(--zm-radius-sm)!important}
:where(input::placeholder,textarea::placeholder){color:var(--zm-muted);opacity:.82}
:where(button:focus-visible,a:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible,[tabindex]:focus-visible){outline:3px solid var(--zm-mint)!important;outline-offset:3px}
:where(.brandmark,.book-art){background:radial-gradient(circle at 35% 28%,rgba(111,242,200,.22),rgba(169,155,255,.18) 45%,var(--zm-paper) 78%)!important;color:var(--zm-accent)!important;border:1px solid var(--zm-line)!important;box-shadow:0 0 32px rgba(169,155,255,.16)}
:where(.me,#log .m.user){background:color-mix(in srgb,var(--zm-accent) 13%,var(--zm-paper));border:1px solid var(--zm-line);border-radius:18px}
:where(.bot,#log .m.bot){background:color-mix(in srgb,var(--zm-paper) 92%,transparent);border:1px solid var(--zm-line);border-radius:18px}
:where(.topbar,.composer-wrap){backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}
:where(.composer:focus-within,.composer-wrap:focus-within){border-color:var(--zm-mint)!important;box-shadow:0 0 0 3px color-mix(in srgb,var(--zm-mint) 15%,transparent),var(--zm-shadow)}
:where(#menu,[role="menu"],.dropdown-menu,.menu-panel,.popover,.select-menu){background:var(--zm-paper);color:var(--zm-ink);border:1px solid var(--zm-line);border-radius:var(--zm-radius-md);box-shadow:var(--zm-shadow-lg)}
:where(#menu button,[role="menu"] button,.dropdown-menu button,.menu-panel button){background:transparent;color:var(--zm-ink);border:1px solid transparent}
:where(#menu button:hover,[role="menu"] button:hover,.dropdown-menu button:hover,.menu-panel button:hover){background:var(--zm-paper-soft);border-color:var(--zm-line)}
:where(.modal,.dialog,[role="dialog"],.auth-card,.login-card,.logout-card,.approval-card){background:var(--zm-paper);color:var(--zm-ink);border:1px solid var(--zm-line);border-radius:var(--zm-radius-xl);box-shadow:var(--zm-shadow-lg)}
:where(#splash,[aria-busy="true"].loading-screen,.loading-screen){background:radial-gradient(ellipse at 50% 42%,#35276f,var(--zm-bg) 72%);color:var(--zm-ink)}
:where(#splash b,.loading-screen b,.loading-title){color:var(--zm-accent)}
:where(.spinner,.loader,.loading-spinner){border-color:var(--zm-line);border-top-color:var(--zm-mint)}
:where(.notice,.alert,.toast){background:var(--zm-accent-soft);color:var(--zm-ink);border:1px solid var(--zm-line);border-radius:var(--zm-radius-md)}
:where(.badge,.pill,.tag){border-radius:999px}
:where(.progress,.progress-track){background:var(--zm-paper-soft);border-radius:999px;overflow:hidden}
:where(.progress>i,.progress-bar,.progress-fill){background:linear-gradient(90deg,var(--zm-accent),var(--zm-mint));border-radius:999px}
:where(.sidebar,.workspace,.content,.shell){min-width:0}
img,svg,video,canvas{max-width:100%}
@media(max-width:760px){:where(button,.btn,.primary,.tab,.toolbtn,.iconbtn,input,textarea,select){min-height:44px}:where(.card,.panel,.surface,.modal,.dialog,.welcome){border-radius:18px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}

/* Higher-specificity application rules intentionally win over legacy page-local CSS. */
body:not(.cosmic-landing) :is(.sidebar,.inspector,.topbar,.panel,.card,.surface,.head,.composer,.composer-wrap,.modal,.dialog,.empty,.team-output,.stat,.workflow,.agent,.item){
 background-color:var(--zm-paper)!important;border-color:var(--zm-line)!important;color:var(--zm-ink);
}
body:not(.cosmic-landing) :is(button,.btn,.primary,.tab,.toolbtn,.iconbtn){border-radius:14px}
body:not(.cosmic-landing) :is(.primary,#send,.btn:not(.ghost)){
 background:linear-gradient(120deg,var(--zm-accent),var(--zm-accent-hover))!important;
 border:1px solid transparent!important;color:#24133f!important;
 box-shadow:0 9px 26px color-mix(in srgb,var(--zm-accent) 24%,transparent)!important;
}
body:not(.cosmic-landing) :is(.nav a:hover,.nav button:hover,.nav a.active,.quick button:hover){background:var(--zm-paper-soft)!important;color:var(--zm-accent)!important}
body:not(.cosmic-landing) :is(input,textarea,select){
 background:var(--zm-paper-raised)!important;color:var(--zm-ink)!important;
 border:1px solid var(--zm-line)!important;border-radius:var(--zm-radius-sm)!important;
}
body:not(.cosmic-landing) :is(.me,#log .m.user){background:color-mix(in srgb,var(--zm-accent) 13%,var(--zm-paper))!important}
body:not(.cosmic-landing) :is(.bot,#log .m.bot){background:color-mix(in srgb,var(--zm-paper) 92%,transparent)!important}
body:not(.cosmic-landing) :is(#menu,[role="menu"],.dropdown-menu,.menu-panel,.popover,.select-menu){background:var(--zm-paper)!important;color:var(--zm-ink)!important;border:1px solid var(--zm-line)!important;border-radius:var(--zm-radius-md)!important;box-shadow:var(--zm-shadow-lg)!important}
body:not(.cosmic-landing) :is(.modal,.dialog,[role="dialog"],.auth-card,.login-card,.logout-card,.approval-card){background:var(--zm-paper)!important;color:var(--zm-ink)!important;border:1px solid var(--zm-line)!important;border-radius:var(--zm-radius-xl)!important}
body:not(.cosmic-landing) :is(#splash,.loading-screen){background:radial-gradient(ellipse at 50% 42%,var(--zm-paper-soft),var(--zm-bg) 72%)!important;color:var(--zm-ink)!important}
body:not(.cosmic-landing) :is(.spinner,.loader,.loading-spinner){border-color:var(--zm-line)!important;border-top-color:var(--zm-mint)!important}
body:not(.cosmic-landing) :is(.notice,.alert,.toast){background:var(--zm-accent-soft)!important;color:var(--zm-ink)!important;border:1px solid var(--zm-line)!important}
body:not(.cosmic-landing) :is(.progress,.progress-track){background:var(--zm-paper-soft)!important}
body:not(.cosmic-landing) :is(.progress>i,.progress-bar,.progress-fill){background:linear-gradient(90deg,var(--zm-accent),var(--zm-mint))!important}

`;

export function designSystemRoute(path) {
 if(path==="/design-system.css") return new Response(DESIGN_SYSTEM_CSS + COSMIC_CSS + PURPLE_SYSTEM_CSS,{headers:{"content-type":"text/css;charset=utf-8","cache-control":"public,max-age=3600"}});
 if(path==="/design-system-client.js") return new Response(DESIGN_SYSTEM_CLIENT + COSMIC_CLIENT,{headers:{"content-type":"text/javascript;charset=utf-8","cache-control":"public,max-age=3600"}});
 return null;
}
export async function applyDesignSystem(response) {
 if(!(response instanceof Response)) return response;
 const type=response.headers.get("content-type")||"";
 if(!type.toLowerCase().includes("text/html")) return response;
 const original=await response.text();
 if(original.includes('id="zmili-design-system"')) return new Response(original,response);
 let html=original;
 if(html.includes("</head>")) {
  const font = original.includes("family=Alexandria") ? "" : '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Alexandria:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">';
  html=html.replace("</head>",font+'<link id="zmili-design-system" rel="stylesheet" href="/design-system.css"></head>');
 }
 if(html.includes("</body>")) html=html.replace("</body>",'<script src="/design-system-client.js" defer></script></body>');
 const headers=new Headers(response.headers);headers.delete("content-length");
 return new Response(html,{status:response.status,statusText:response.statusText,headers});
}
