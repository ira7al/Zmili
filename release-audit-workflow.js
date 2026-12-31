import { WorkflowEntrypoint } from "cloudflare:workers";

const REQUIRED_TABLES = ["sessions","memories","agent_runs","agent_steps","agent_approvals","tool_registry","tool_grants","audit_events"];
const REQUIRED_INDEXES = ["idx_agent_runs_user","idx_agent_steps_run","idx_agent_approvals_user","idx_audit_events_user"];

export class ReleaseAuditWorkflow extends WorkflowEntrypoint {
  async run(event, step) {
    let payload = event.payload || {};
    if (typeof payload === "string") { try { payload = JSON.parse(payload); } catch { payload = {}; } }
    const requestedBy = String(payload?.requestedBy || "");
    const ownerId = String(this.env.GITHUB_REPO_OWNER_ID || "").trim();
    await step.do("authorize-owner", async () => {
      if (!/^\d{1,20}$/.test(ownerId) || requestedBy !== "github:" + ownerId) throw new Error("unauthorized_workflow_request");
      return { authorized: true };
    });
    const schema = await step.do("inspect-d1-schema", { retries:{limit:2,delay:"2 seconds",backoff:"exponential"}, timeout:"20 seconds" }, async () => {
      const [t,i] = await Promise.all([
        this.env.DB.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all(),
        this.env.DB.prepare("SELECT name FROM sqlite_master WHERE type='index' AND name NOT LIKE 'sqlite_%' ORDER BY name").all()
      ]);
      const tables = new Set((t.results||[]).map(x=>String(x.name)));
      const indexes = new Set((i.results||[]).map(x=>String(x.name)));
      const missingTables = REQUIRED_TABLES.filter(x=>!tables.has(x));
      const missingIndexes = REQUIRED_INDEXES.filter(x=>!indexes.has(x));
      return {tableCount:tables.size,missingTables,missingIndexes,ok:!missingTables.length&&!missingIndexes.length};
    });
    const runtime = await step.do("inspect-runtime-bindings", async () => ({
      ownerConfigured:Boolean(ownerId),
      aiBinding:Boolean(this.env.AI&&typeof this.env.AI.run==="function"),
      browserBinding:Boolean(this.env.BROWSER),
      aiRouterMode:String(this.env.AI_ROUTER_MODE||"mock"),
      aiDataPolicy:String(this.env.AI_DATA_POLICY||"deny"),
      auditHost:new URL(String(this.env.RELEASE_AUDIT_BASE_URL||"https://zmili.irahal.online")).hostname,
      providers:{cloudflare:Boolean(this.env.AI&&typeof this.env.AI.run==="function"),openai:Boolean(this.env.OPENAI_API_KEY&&this.env.OPENAI_MODEL),anthropic:Boolean(this.env.ANTHROPIC_API_KEY&&this.env.ANTHROPIC_MODEL),huggingface:Boolean(this.env.HF_TOKEN&&this.env.HF_MODEL)}
    }));
    const baseUrl = String(this.env.RELEASE_AUDIT_BASE_URL||"").replace(/\/+$/,"");
    const parsed = new URL(baseUrl);
    const allowedHosts = new Set(["zmili.irahal.online","smart-agent-staging.ira9al.workers.dev"]);
    if (parsed.protocol!=="https:"||!allowedHosts.has(parsed.hostname)) throw new Error("invalid_audit_base_url");
    const publicRoutes = await step.do("probe-public-routes", {retries:{limit:1,delay:"3 seconds",backoff:"exponential"},timeout:"30 seconds"}, async () => {
      const paths=["/","/robots.txt","/sitemap.xml"];
      return Promise.all(paths.map(async path=>{
        try { const response=await fetch(baseUrl+path,{method:"GET",redirect:"manual",signal:AbortSignal.timeout(10000)}); return {path,httpStatus:response.status,ok:response.status===200}; }
        catch { return {path,httpStatus:0,ok:false,error:"request_failed"}; }
      }));
    });
    const protectedRoutes = await step.do("probe-protected-routes", {retries:{limit:1,delay:"3 seconds",backoff:"exponential"},timeout:"30 seconds"}, async () => {
      const checks=[
        {path:"/memory/api",expectedStatus:401},{path:"/agent/runs",expectedStatus:401},
        {path:"/integrations/api",expectedStatus:401},{path:"/admin/api",expectedStatus:401},
        {path:"/repo/file?repo=ira7hal%2FZmili&path=worker.js",expectedStatus:401},{path:"/upgrade",expectedStatus:302}
      ];
      return Promise.all(checks.map(async ({path,expectedStatus})=>{
        try { const response=await fetch(baseUrl+path,{method:"GET",redirect:"manual",signal:AbortSignal.timeout(10000)}); return {path,httpStatus:response.status,expectedStatus,ok:response.status===expectedStatus}; }
        catch { return {path,httpStatus:0,expectedStatus,ok:false,error:"request_failed"}; }
      }));
    });
    const appRoutes = await step.do("probe-app-routes", {retries:{limit:1,delay:"3 seconds",backoff:"exponential"},timeout:"30 seconds"}, async () => {
      const checks=[
        {path:"/login/github",method:"GET",expectedStatus:302},
        {path:"/callback/github",method:"GET",expectedStatus:302},
        {path:"/repo",method:"GET",expectedStatus:200},
        {path:"/integrations",method:"GET",expectedStatus:302},
        {path:"/permissions",method:"GET",expectedStatus:302},
        {path:"/about",method:"GET",expectedStatus:200},
        {path:"/chat",method:"POST",expectedStatus:401},
        {path:"/ai/status",method:"GET",expectedStatus:401}
      ];
      return Promise.all(checks.map(async ({path,method,expectedStatus})=>{
        try {
          const response=await fetch(baseUrl+path,{method,redirect:"manual",headers:method==="POST"?{"content-type":"application/json"}:undefined,body:method==="POST"?"{}":undefined,signal:AbortSignal.timeout(10000)});
          return {path,method,httpStatus:response.status,expectedStatus,ok:response.status===expectedStatus};
        } catch { return {path,method,httpStatus:0,expectedStatus,ok:false,error:"request_failed"}; }
      }));
    });
    return {workflowId:event.instanceId,generatedAt:new Date().toISOString(),schema,runtime,publicRoutes,protectedRoutes,appRoutes,ok:schema.ok&&publicRoutes.every(x=>x.ok)&&protectedRoutes.every(x=>x.ok)&&appRoutes.every(x=>x.ok)};
  }
}
