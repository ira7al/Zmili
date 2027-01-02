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
<header><span>زميلي</span><a href="/app">ابدأ كضيف</a></header>
<main>
<section><h1>زميلك اللي<br>بيفهمك</h1><p>اسأل بالعربي أو بالعامية، وزميلي يرد عليك ويكمل معاك لحد ما الشغل يخلص.</p></section>
<section><h2>ذاكر وافهم</h2><p>ابعت الدرس أو الملف، واطلب شرح أبسط أو أسئلة تختبر بيها نفسك.</p></section>
<section><h2>اشتغلوا سوا</h2><p>رسايل، خطط، أفكار وأكواد. إنت تقول الهدف وهو يساعدك توصله.</p></section>
<section id="start"><h2>جرّبه من غير حساب</h2><p>ادخل كضيف واسأل أول سؤال. ولما يعجبك اعمل حساب وقت ما تحب.</p><a href="/app">افتح المحادثة</a></section>
</main>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<script>
(()=>{
const canvas=document.getElementById("c");
if(!window.THREE||!canvas)return;
const N=innerWidth<700?7000:14000,R=Math.random,T=Math.PI*2;
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true})}catch(e){return}
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,.1,100);
cam.position.z=11;
const j=()=>(R()-.5)*.12;
function make(fn){const a=new Float32Array(N*3);for(let i=0;i<N;i++){const p=fn(i);a[i*3]=p[0]+j();a[i*3+1]=p[1]+j();a[i*3+2]=p[2]+j()}return a}
const shapes=[
make(i=>{if(i%10<2){const k=i%3-1,t=R()*T,r=Math.sqrt(R())*.3;return[k*1.1+r*Math.cos(t),r*Math.sin(t),.8]}if(i%10<3){const u=R(),v=R()*(1-u);return[-1.6+u*1.2+v*.1,-1.4-v*1.4,(R()-.5)*.4]}const t=R()*T,z=R()*2-1,s=Math.sqrt(1-z*z),q=x=>Math.sign(x)*Math.pow(Math.abs(x),.6);return[2.8*q(s*Math.cos(t)),1.9*q(s*Math.sin(t)),.7*z]}),
make(i=>{const x=R()*6-3,y=R()*3.6-1.8,ax=Math.abs(x),line=i%3&&ax>.4&&ax<2.6?Math.round(y*3)/3:y;return[x,line+Math.sin(ax*1.05)*.35,ax*.45-(i%7?0:.35)]}),
make(i=>{const a=R()*T,b=R()*T,r=1.7+.28*Math.cos(b),w=.28*Math.sin(b);return i%2?[r*Math.cos(a)-.85,r*Math.sin(a),w]:[r*Math.cos(a)+.85,w,r*Math.sin(a)]}),
make(i=>{const y=1-2*(i+.5)/N,s=Math.sqrt(1-y*y),a=i*2.39996,r=i%9?2.4:3.1;return[r*s*Math.cos(a),r*y,r*s*Math.sin(a)]})
];
const geo=new THREE.BufferGeometry(),pos=shapes[0].slice(),col=new Float32Array(N*3),pal=['#ff7a8a','#6ff2c8','#a99bff','#f6f3ff'].map(h=>new THREE.Color(h));
for(let i=0;i<N;i++){const k=pal[i%4];col.set([k.r,k.g,k.b],i*3)}
geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));
const pts=new THREE.Points(geo,new THREE.PointsMaterial({size:.045,vertexColors:true,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(pts);
function size(){const w=innerWidth,h=innerHeight,wide=w>=800;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();pts.position.set(wide?-3:0,wide?0:1.7,0);pts.scale.setScalar(wide?1:Math.min(.75,w/h*1.25))}
addEventListener('resize',size);size();
let mx=0,my=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
(function loop(t){const s=Math.max(0,Math.min(2.999,scrollY/innerHeight)),i=Math.floor(s),f=s-i,A=shapes[i],B=shapes[i+1],e=f*f*(3-2*f),burst=still?0:Math.sin(e*Math.PI)*1.4;
for(let k=0;k<N*3;k++){const target=A[k]+(B[k]-A[k])*e+Math.sin(k*12.9898)*burst;pos[k]+=(target-pos[k])*(still?1:.08)}
geo.attributes.position.needsUpdate=true;pts.rotation.y=(still?0:Math.sin((t||0)*.0004)*.45)+mx*.6;pts.rotation.x=my*.3;renderer.render(scene,cam);requestAnimationFrame(loop)})();
})();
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
