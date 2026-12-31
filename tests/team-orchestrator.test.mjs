import test from "node:test";
import assert from "node:assert/strict";
import { teamApi } from "../team-orchestrator.js";

function makeDb({runs=[],artifacts=[],count=0}={}){
  const db={calls:[],runs,artifacts,count,prepare(sql){
    let params=[];
    return {sql,bind(...values){params=values;return this;},
      async run(){
        db.calls.push({method:"run",sql,params});
        if(sql.startsWith("INSERT INTO team_runs")){if(db.count>=5)return {meta:{changes:0}};db.runs.push({run_id:params[0],user_id:params[1],goal:params[2],status:"planning",summary:null,created_at:params[3],updated_at:params[4]});}
        if(sql.startsWith("UPDATE team_runs")){
          const row=db.runs.find(x=>x.run_id===params[params.length-2]&&x.user_id===params[params.length-1]);
          if(row){if(sql.includes("SET status='running'")){row.status="running";row.plan_json=params[0]}else if(sql.includes("SET status='failed'")){row.status="failed";row.summary=params[0]}else{row.status=params[0];row.summary=params[1]}}
        }
        if(sql.startsWith("INSERT INTO team_artifacts"))db.artifacts.push({artifact_id:params[0],run_id:params[1],user_id:params[2],agent_role:params[3],title:params[4],content:params[5],status:params[6],created_at:params[7]});
        return {meta:{changes:1}};
      },
      async first(){
        db.calls.push({method:"first",sql,params});
        
        if(sql.includes("FROM team_runs WHERE run_id=?"))return db.runs.find(x=>x.run_id===params[0]&&x.user_id===params[1])||null;
        return null;
      },
      async all(){
        db.calls.push({method:"all",sql,params});
        if(sql.includes("FROM team_runs"))return {results:db.runs.filter(x=>x.user_id===params[0])};
        if(sql.includes("FROM team_artifacts"))return {results:db.artifacts.filter(x=>x.run_id===params[0]&&x.user_id===params[1])};
        return {results:[]};
      }
    };
  }};
  return db;
}
const liveEnv=DB=>({DB,AI_ROUTER_MODE:"live",AI_DATA_POLICY:"allow_external",AI:{run:async()=>({response:"stub"})}});
const request=(method,path,body)=>new Request("https://zmili.test"+path,{method,headers:{"content-type":"application/json"},...(body===undefined?{}:{body:JSON.stringify(body)})});

test("team run stays disabled when AI privacy mode does not allow provider calls",async()=>{
  const DB=makeDb();
  const response=await teamApi(request("POST","/team/run",{goal:"ضع خطة واضحة ومحددة"}),{DB,AI_ROUTER_MODE:"mock",AI_DATA_POLICY:"deny"},{uid:"alice"},async()=>({response:"{}"}));
  assert.equal(response.status,503);
  assert.equal(DB.runs.length,0);
});

test("team run rejects empty and oversized goals",async()=>{
  const DB=makeDb(),ask=async()=>({response:"{}"});
  const short=await teamApi(request("POST","/team/run",{goal:"قصير"}),liveEnv(DB),{uid:"alice"},ask);
  assert.equal(short.status,400);
  const long=await teamApi(request("POST","/team/run",{goal:"x".repeat(1501)}),liveEnv(DB),{uid:"alice"},ask);
  assert.equal(long.status,400);
  assert.equal(DB.runs.length,0);
});

test("coordinator delegates bounded tasks and stores specialist artifacts under the owner",async()=>{
  const DB=makeDb();let calls=0;
  const ask=async(_env,messages)=>{
    calls++;
    const system=messages[0].content;
    if(system.includes("منسق فريق زميلي"))return {response:JSON.stringify({tasks:[
      {role:"researcher",instruction:"اجمع النقاط الرئيسية والحقائق المعروفة عن الهدف."},
      {role:"analyst",instruction:"حلل القيود والمخاطر والخيارات المتاحة للهدف."}
    ]})};
    if(system.includes("الباحث"))return {response:"نتائج الباحث: النقاط الرئيسية."};
    if(system.includes("المحلل"))return {response:"نتائج المحلل: القيود والمخاطر."};
    return {response:"الملخص النهائي: خطة متوازنة مع توضيح الافتراضات."};
  };
  const response=await teamApi(request("POST","/team/run",{goal:"ضع خطة لتحسين تجربة Zmili على الهاتف"}),liveEnv(DB),{uid:"alice"},ask);
  assert.equal(response.status,201);
  const data=await response.json();
  assert.equal(data.status,"completed");
  assert.equal(data.agents.length,2);
  assert.equal(calls,4);
  assert.equal(DB.runs[0].user_id,"alice");
  assert.equal(DB.artifacts.length,3);
  assert.ok(DB.artifacts.every(x=>x.user_id==="alice"));
  assert.equal(DB.artifacts.at(-1).agent_role,"coordinator");
});

test("coordinator rejects unknown roles and does not run specialists",async()=>{
  const DB=makeDb();let calls=0;
  const ask=async()=>{calls++;return {response:JSON.stringify({tasks:[{role:"shell",instruction:"نفذ أوامر على السيرفر الآن."},{role:"analyst",instruction:"حلل المشكلة والقيود المتاحة."}]})}};
  const response=await teamApi(request("POST","/team/run",{goal:"حلل خطة إطلاق ميزة جديدة"}),liveEnv(DB),{uid:"alice"},ask);
  assert.equal(response.status,502);
  assert.equal(calls,1);
  assert.equal(DB.artifacts.length,0);
  assert.equal(DB.runs[0].status,"failed");
});

test("team history is owner-scoped and never returns another user's runs",async()=>{
  const DB=makeDb({runs:[
    {run_id:"11111111-1111-4111-8111-111111111111",user_id:"alice",goal:"خطة أ",status:"completed",summary:"أ",created_at:1,updated_at:2},
    {run_id:"22222222-2222-4222-8222-222222222222",user_id:"bob",goal:"خطة ب",status:"completed",summary:"ب",created_at:1,updated_at:2}
  ]});
  const response=await teamApi(request("GET","/team/runs"),liveEnv(DB),{uid:"bob"},async()=>({response:""}));
  assert.equal(response.status,200);
  const data=await response.json();
  assert.deepEqual(data.items.map(x=>x.goal),["خطة ب"]);
  const query=DB.calls.find(x=>x.method==="all"&&x.sql.includes("FROM team_runs"));
  assert.match(query.sql,/WHERE user_id=\?/);
  assert.deepEqual(query.params,["bob"]);
});

test("team rate limit is five runs per user per day",async()=>{
  const DB=makeDb({count:5});
  const response=await teamApi(request("POST","/team/run",{goal:"ضع خطة واضحة ومحددة"}),liveEnv(DB),{uid:"alice"},async()=>({response:"{}"}));
  assert.equal(response.status,429);
});
