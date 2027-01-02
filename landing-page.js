const LANDING = String.raw`<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#171043">
<meta name="description" content="اسأل بالعربي أو بالعامية، وزميلي يرد عليك ويكمل معاك لحد ما الشغل يخلص.">
<title>زميلي — زميلك اللي بيفهمك</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Alexandria:wght@300;700;900&display=swap" rel="stylesheet">
<style>
:root{--bg:#171043;--ink:#f6f3ff;--soft:#bdb5e6;--hot:#ff7a8a;color-scheme:dark}
*{box-sizing:border-box;margin:0}
html{scroll-behavior:smooth;scroll-padding-top:24px}
body{min-height:100%;background:var(--bg);color:var(--ink);font-family:Alexandria,system-ui,sans-serif;line-height:1.8;overflow-x:hidden}
#c{position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}
header,main{position:relative;z-index:1}
header{display:flex;justify-content:space-between;align-items:center;padding:20px 6vw;font-weight:900;font-size:1.4rem}
a{color:var(--bg);background:var(--hot);padding:10px 22px;border-radius:40px;text-decoration:none;font-weight:700;font-size:1rem;text-shadow:none}
a:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
section{min-height:100svh;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;padding:0 6vw 10vh;text-shadow:0 2px 16px var(--bg)}
h1{font-size:clamp(2.6rem,9vw,6.5rem);line-height:1.25;font-weight:900}
h2{font-size:clamp(2rem,6vw,4rem);line-height:1.35;font-weight:900}
p{color:var(--soft);max-width:32rem;margin:12px 0 22px;font-weight:300;font-size:1.05rem}
a{text-shadow:none}
@media(min-width:800px){section{justify-content:center;padding-bottom:0}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style>
</head>
<body class="cosmic-landing">
<canvas id="c" aria-hidden="true"></canvas>
<header><span>زميلي</span><a href="/app">افتح مساحة العمل</a></header>
<main>
<section><h1>زميلك اللي<br>بيفهمك</h1><p>اسأل بالعربي أو بالعامية، وزميلي يرد عليك ويكمل معاك لحد ما الشغل يخلص.</p></section>
<section><h2>ذاكر وافهم</h2><p>ابعت الدرس أو الملف، واطلب شرح أبسط أو أسئلة تختبر بيها نفسك.</p></section>
<section><h2>اشتغلوا سوا</h2><p>رسايل، خطط، أفكار وأكواد. إنت تقول الهدف وهو يساعدك توصله.</p></section>
<section id="start"><h2>ابدأ محادثتك</h2><p>افتح مساحة العمل وسجّل دخولك بأمان عشان تبدأ تستخدم زميلي وتحفظ شغلك.</p><a href="/app">افتح مساحة العمل</a></section>
</main>
<script type="module">
const canvas=document.getElementById("c");
const motionQuery=matchMedia("(prefers-reduced-motion: reduce)");
const still=motionQuery.matches;
function drawFallback(){
  canvas.style.background="radial-gradient(circle at 70% 48%,rgba(169,155,255,.16),transparent 42%),radial-gradient(circle at 30% 60%,rgba(255,122,138,.12),transparent 38%)";
  const ctx=canvas.getContext("2d");
  if(!ctx)return;
  const palette=["#ff7a8a","#6ff2c8","#a99bff","#f6f3ff"];
  const count=innerWidth<700?700:1400;
  const dots=Array.from({length:count},(_,i)=>({angle:Math.random()*Math.PI*2,radius:Math.sqrt(Math.random()),size:.6+Math.random()*1.5,color:palette[i%palette.length]}));
  let frame=0;
  function paint(){
    frame++;
    const dpr=Math.min(devicePixelRatio||1,1.25),w=innerWidth,h=innerHeight;
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    const cx=w>=800?w*.68:w*.5,cy=h*.5,scale=Math.min(w,h)*.34;
    for(const dot of dots){
      const a=dot.angle+(still?0:frame*.00015),x=cx+Math.cos(a)*dot.radius*scale,y=cy+Math.sin(a)*dot.radius*scale;
      ctx.globalAlpha=.28+.58*(1-dot.radius);ctx.fillStyle=dot.color;ctx.beginPath();ctx.arc(x,y,dot.size,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=1;
    if(!still&&!document.hidden)requestAnimationFrame(paint);
  }
  paint();
  if(still)addEventListener("scroll",paint,{passive:true});
  addEventListener("resize",paint,{passive:true});
}
try{
  const THREE=await import("https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js");
  const mobile=innerWidth<700,memory=Number(navigator.deviceMemory||4),lowPower=mobile||memory<=4;
  const N=still?(mobile?1800:3000):(lowPower?4000:9000),R=Math.random,T=Math.PI*2;
  const renderer=new THREE.WebGLRenderer({canvas,antialias:!lowPower,alpha:true,powerPreference:"low-power"});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,lowPower?1:1.5));
  renderer.setClearColor(0x171043,0);
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,.1,100);
  cam.position.z=11;
  const jitter=()=>(R()-.5)*.12;
  function make(fn){const a=new Float32Array(N*3);for(let i=0;i<N;i++){const p=fn(i);a[i*3]=p[0]+jitter();a[i*3+1]=p[1]+jitter();a[i*3+2]=p[2]+jitter()}return a}
  // Scroll morph order: chat bubble -> open book -> linked rings -> sphere.
  const shapes=[
    make(i=>{if(i%10<2){const k=i%3-1,t=R()*T,r=Math.sqrt(R())*.3;return[k*1.1+r*Math.cos(t),r*Math.sin(t),.8]}if(i%10<3){const u=R(),v=R()*(1-u);return[-1.6+u*1.2+v*.1,-1.4-v*1.4,(R()-.5)*.4]}const t=R()*T,z=R()*2-1,s=Math.sqrt(1-z*z),q=x=>Math.sign(x)*Math.pow(Math.abs(x),.6);return[2.8*q(s*Math.cos(t)),1.9*q(s*Math.sin(t)),.7*z]}),
    make(i=>{const x=R()*6-3,y=R()*3.6-1.8,ax=Math.abs(x),line=i%3&&ax>.4&&ax<2.6?Math.round(y*3)/3:y;return[x,line+Math.sin(ax*1.05)*.35,ax*.45-(i%7?0:.35)]}),
    make(i=>{const a=R()*T,b=R()*T,r=1.7+.28*Math.cos(b),w=.28*Math.sin(b);return i%2?[r*Math.cos(a)-.85,r*Math.sin(a),w]:[r*Math.cos(a)+.85,w,r*Math.sin(a)]}),
    make(i=>{const y=1-2*(i+.5)/N,s=Math.sqrt(1-y*y),a=i*2.39996,r=i%9?2.4:3.1;return[r*s*Math.cos(a),r*y,r*s*Math.sin(a)]})
  ];
  const geo=new THREE.BufferGeometry(),pos=shapes[0].slice(),col=new Float32Array(N*3),palette=["#ff7a8a","#6ff2c8","#a99bff","#f6f3ff"].map(h=>new THREE.Color(h));
  for(let i=0;i<N;i++){const color=palette[i%palette.length];col.set([color.r,color.g,color.b],i*3)}
  geo.setAttribute("position",new THREE.BufferAttribute(pos,3));geo.setAttribute("color",new THREE.BufferAttribute(col,3));
  const pts=new THREE.Points(geo,new THREE.PointsMaterial({size:.045,vertexColors:true,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));
  scene.add(pts);
  let mx=0,my=0,raf=0;
  function size(){const w=innerWidth,h=innerHeight,wide=w>=800;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();pts.position.set(wide?-3:0,wide?0:1.7,0);pts.scale.setScalar(wide?1:Math.min(.75,w/h*1.25));renderFrame(0)}
  function renderFrame(t){
    const progress=Math.max(0,Math.min(2.999,scrollY/Math.max(1,innerHeight))),index=Math.floor(progress),fraction=progress-index,A=shapes[index],B=shapes[index+1],e=fraction*fraction*(3-2*fraction),burst=still?0:Math.sin(fraction*Math.PI)*1.4;
    for(let k=0;k<N*3;k++){const target=A[k]+(B[k]-A[k])*e+Math.sin(k*12.9898)*burst;pos[k]+=(target-pos[k])*(still?1:.08)}
    geo.attributes.position.needsUpdate=true;
    pts.rotation.y=(still?0:Math.sin((t||0)*.0004)*.45)+mx*.6;pts.rotation.x=still?0:my*.3;
    renderer.render(scene,cam);
  }
  function animate(t){raf=0;if(document.hidden)return;renderFrame(t);if(!still)raf=requestAnimationFrame(animate)}
  function start(){if(!still&&!raf&&!document.hidden)raf=requestAnimationFrame(animate)}
  function stop(){if(raf){cancelAnimationFrame(raf);raf=0}}
  addEventListener("resize",size,{passive:true});
  if(still)addEventListener("scroll",()=>renderFrame(0),{passive:true});
  else addEventListener("pointermove",e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
  document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
  addEventListener("pagehide",()=>{stop();renderer.dispose()},{once:true});
  canvas.addEventListener("webglcontextlost",event=>{event.preventDefault();stop();renderer.dispose();drawFallback()},{once:true});
  size();if(still)renderFrame(0);else start();
}catch(error){drawFallback()}
</script>
</body>
</html>`;

export function landingPage() {
  return new Response(LANDING, {
    headers: {
      "content-type": "text/html;charset=utf-8",
      "cache-control": "no-store, no-cache, must-revalidate, max-age=0",
      "x-content-type-options": "nosniff",
      "referrer-policy": "strict-origin-when-cross-origin"
    }
  });
}
