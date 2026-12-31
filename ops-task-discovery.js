const PRIORITY_ORDER={P0:0,P1:1,P2:2,P3:3};
function priorityFor(text,labels=[]){
 const value=[text,...labels].join(" ").toLowerCase();
 if(/\bp0\b|critical|security|data loss|tenant isolation|اختراق|تسريب|عزل الحسابات|فشل النشر/.test(value))return "P0";
 if(/\bp1\b|high|acceptance|release|login|oauth|telegram|apk|deployment|تسجيل الدخول|النشر|تليجرام/.test(value))return "P1";
 if(/\bp3\b|polish|visual|copy|تحسين شكلي|تجميل/.test(value))return "P3";
 return "P2";
}
export function buildOpsTaskCandidates(readme="",issues=[]){
 const tasks=[];
 String(readme).split(/\r?\n/).forEach((line,index)=>{
  const match=line.match(/^\s*-\s*\[\s\]\s+(.+)$/);
  if(!match)return;
  const title=match[1].trim().slice(0,180);
  tasks.push({id:"readme:"+index,source:"README.md",sourceId:String(index+1),sourceUrl:"https://github.com/ira7al/Zmili/blob/main/README.md",title,description:"عنصر مفتوح مستخرج من قائمة README. راجع القسم المحيط قبل التنفيذ.",priority:priorityFor(title),status:"proposed",assignee:"product-manager",filesAffected:[],plan:["قراءة القسم والملفات المشار إليها","تحديد معايير قبول واضحة","تنفيذ التغيير في فرع مستقل","تشغيل الاختبارات والمراجعة"],tests:["إضافة اختبار يغطي السلوك المطلوب","تشغيل فحوصات Worker Validation وAgent Core"],result:null,commitSha:null,prUrl:null,deploymentUrl:null});
 });
 for(const issue of Array.isArray(issues)?issues:[]){
  if(!issue||issue.pull_request||issue.state!=="open"||!Number.isInteger(issue.number))continue;
  const labels=(issue.labels||[]).map(x=>typeof x==="string"?x:x?.name||"");
  const title=String(issue.title||"GitHub issue #"+issue.number).slice(0,180);
  tasks.push({id:"issue:"+issue.number,source:"GitHub Issue",sourceId:String(issue.number),title,description:String(issue.body||"").slice(0,1200),priority:priorityFor(title,labels),status:"proposed",assignee:issue.assignee?.login||"unassigned",filesAffected:[],plan:["تحليل وصف المشكلة والتعليقات ذات الصلة","تحديد الملفات المتأثرة وخطة الإصلاح","تنفيذ التغيير على فرع منفصل","فتح PR للمراجعة بعد نجاح الاختبارات"],tests:["إضافة اختبار يعيد إنتاج المشكلة","تشغيل الاختبارات المرتبطة وفحوصات CI"],result:null,commitSha:null,sourceUrl:issue.html_url||null,prUrl:null,deploymentUrl:null});
 }
 return tasks.sort((a,b)=>PRIORITY_ORDER[a.priority]-PRIORITY_ORDER[b.priority]||a.source.localeCompare(b.source)||a.title.localeCompare(b.title));
}
