const ready=new WeakMap();
const SCHEMA=[
 "CREATE TABLE IF NOT EXISTS ops_tasks(task_id TEXT PRIMARY KEY,user_id TEXT NOT NULL,source TEXT NOT NULL,source_id TEXT NOT NULL,title TEXT NOT NULL,description TEXT NOT NULL,priority TEXT NOT NULL CHECK(priority IN ('P0','P1','P2','P3')),status TEXT NOT NULL DEFAULT 'proposed',assignee TEXT NOT NULL,files_json TEXT NOT NULL,plan_json TEXT NOT NULL,tests_json TEXT NOT NULL,source_url TEXT,approval_status TEXT NOT NULL DEFAULT 'not_requested',created_at INTEGER NOT NULL,updated_at INTEGER NOT NULL,UNIQUE(user_id,source,source_id))",
 "CREATE INDEX IF NOT EXISTS idx_ops_tasks_owner_status ON ops_tasks(user_id,status,priority,updated_at DESC)",
 "CREATE TABLE IF NOT EXISTS ops_task_events(event_id TEXT PRIMARY KEY,task_id TEXT NOT NULL,user_id TEXT NOT NULL,actor TEXT NOT NULL,event_type TEXT NOT NULL,details_json TEXT NOT NULL,created_at INTEGER NOT NULL)",
 "CREATE INDEX IF NOT EXISTS idx_ops_task_events_owner ON ops_task_events(user_id,task_id,created_at DESC)"
];
async function init(db){
 if(!db)throw new TypeError("D1 binding required");
 if(ready.has(db))return ready.get(db);
 const pending=(async()=>{for(const sql of SCHEMA)await db.prepare(sql).run()})();
 ready.set(db,pending);
 try{await pending}catch(error){ready.delete(db);throw error}
}
const bounded=(value,max)=>typeof value==="string"?value.trim().slice(0,max):"";
function safeUrl(value){
 try{const u=new URL(value);return u.protocol==="https:"&&u.hostname==="github.com"&&u.pathname.startsWith("/ira7al/Zmili/")?u.href:null}catch{return null}
}
export async function listOpsTasks(db,userId,limit=100){
 await init(db);
 const n=Math.max(1,Math.min(100,Math.floor(Number(limit)||100)));
 const result=await db.prepare("SELECT task_id,source,source_id,title,description,priority,status,assignee,files_json,plan_json,tests_json,source_url,approval_status,created_at,updated_at FROM ops_tasks WHERE user_id=? ORDER BY CASE priority WHEN 'P0' THEN 0 WHEN 'P1' THEN 1 WHEN 'P2' THEN 2 ELSE 3 END,updated_at DESC LIMIT ?").bind(userId,n).all();
 return (result.results||[]).map(row=>({...row,filesAffected:JSON.parse(row.files_json||"[]"),plan:JSON.parse(row.plan_json||"[]"),tests:JSON.parse(row.tests_json||"[]"),sourceUrl:row.source_url,approvalStatus:row.approval_status}));
}
export async function importOpsTaskCandidates(db,userId,candidates=[]){
 await init(db);
 if(!Array.isArray(candidates)||candidates.length>100)throw new TypeError("Invalid task candidates");
 let imported=0;
 for(const item of candidates){
  if(!item||!["README.md","CHANGELOG","TODO/FIXME","GitHub Issue"].includes(item.source))continue;
  const sourceId=bounded(String(item.sourceId??""),300);
  const title=bounded(item.title,180);
  const priority=["P0","P1","P2","P3"].includes(item.priority)?item.priority:"P2";
  if(!sourceId||!title)continue;
  const taskId=crypto.randomUUID(),at=Date.now();
  const description=bounded(item.description,1200);
  const assignee=bounded(item.assignee,100)||"unassigned";
  const files=Array.isArray(item.filesAffected)?item.filesAffected.filter(x=>typeof x==="string").slice(0,20).map(x=>x.slice(0,180)):[];
  const plan=Array.isArray(item.plan)?item.plan.filter(x=>typeof x==="string").slice(0,12).map(x=>x.slice(0,300)):[];
  const tests=Array.isArray(item.tests)?item.tests.filter(x=>typeof x==="string").slice(0,12).map(x=>x.slice(0,300)):[];
  const result=await db.prepare("INSERT OR IGNORE INTO ops_tasks(task_id,user_id,source,source_id,title,description,priority,status,assignee,files_json,plan_json,tests_json,source_url,approval_status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,'proposed',?,?,?,?,?,'not_requested',?,?)")
   .bind(taskId,userId,item.source,sourceId,title,description,priority,assignee,JSON.stringify(files),JSON.stringify(plan),JSON.stringify(tests),safeUrl(item.sourceUrl),at,at).run();
  if(Number(result.meta?.changes||0)!==1)continue;
  imported++;
  await db.prepare("INSERT INTO ops_task_events(event_id,task_id,user_id,actor,event_type,details_json,created_at) VALUES(?,?,?,?,?,?,?)")
   .bind(crypto.randomUUID(),taskId,userId,userId,"task.imported",JSON.stringify({source:item.source,sourceId,priority}),at).run();
 }
 return {imported,items:await listOpsTasks(db,userId,100)};
}
