const SCHEMA = [
  "CREATE TABLE IF NOT EXISTS workflow_drafts(draft_id TEXT PRIMARY KEY,user_id TEXT NOT NULL,name TEXT NOT NULL,definition_json TEXT NOT NULL,created_at INTEGER NOT NULL,updated_at INTEGER NOT NULL)",
  "CREATE INDEX IF NOT EXISTS idx_workflow_drafts_owner_updated ON workflow_drafts(user_id,updated_at DESC)"
];
const ready = new WeakMap();
const ALLOWED_STEPS = new Set(["research","code","analysis","test","security","approval"]);
const json = (data,status=200) => new Response(JSON.stringify(data), {
  status,
  headers: {"content-type":"application/json;charset=utf-8","cache-control":"no-store"}
});
async function init(db) {
  if (!db) throw new TypeError("D1 binding required");
  if (ready.has(db)) return ready.get(db);
  const pending = (async()=>{ for (const sql of SCHEMA) await db.prepare(sql).run(); })();
  ready.set(db,pending);
  try { await pending; } catch (error) { ready.delete(db); throw error; }
}
async function bodyOf(req) {
  try { return await req.json(); } catch { return null; }
}
function normalizeDraft(body) {
  const name = typeof body?.name === "string" ? body.name.trim().slice(0,80) : "";
  const steps = Array.isArray(body?.steps) ? body.steps : null;
  if (!name) return {error:"اكتب اسمًا للمسودة"};
  if (!steps || steps.length < 1 || steps.length > 20) return {error:"المسودة تحتاج من خطوة إلى 20 خطوة"};
  if (steps.some(step => typeof step !== "string" || !ALLOWED_STEPS.has(step))) return {error:"توجد خطوة غير مسموح بها"};
  return {name,steps};
}
function mapRow(row) {
  let definition = {};
  try { definition = JSON.parse(String(row.definition_json || "{}")); } catch {}
  return {
    id: row.draft_id,
    name: row.name,
    steps: Array.isArray(definition.steps) ? definition.steps.filter(step => ALLOWED_STEPS.has(step)) : [],
    createdAt: Number(row.created_at) || 0,
    updatedAt: Number(row.updated_at) || 0
  };
}
export async function workflowDraftsApi(req, env, user) {
  if (!env?.DB || !user?.uid) return json({error:"جلسة غير صالحة"},401);
  await init(env.DB);
  const url = new URL(req.url);
  if (req.method === "GET" && url.pathname === "/workflow-drafts") {
    const result = await env.DB.prepare(
      "SELECT draft_id,name,definition_json,created_at,updated_at FROM workflow_drafts WHERE user_id=? ORDER BY updated_at DESC LIMIT 20"
    ).bind(user.uid).all();
    return json({items:(result.results || []).map(mapRow)});
  }
  if (req.method === "POST" && url.pathname === "/workflow-drafts") {
    const body = await bodyOf(req);
    const normalized = normalizeDraft(body);
    if (normalized.error) return json({error:normalized.error},400);
    if (body?.id !== undefined && (typeof body.id !== "string" || !/^[a-f0-9-]{36}$/i.test(body.id))) return json({error:"معرّف المسودة غير صالح"},400);
    const now = Date.now();
    const id = body?.id || null;
    const definition = JSON.stringify({version:1,steps:normalized.steps});
    if (id) {
      const result = await env.DB.prepare(
        "UPDATE workflow_drafts SET name=?,definition_json=?,updated_at=? WHERE draft_id=? AND user_id=?"
      ).bind(normalized.name,definition,now,id,user.uid).run();
      if (Number(result.meta?.changes || 0) !== 1) return json({error:"المسودة غير موجودة"},404);
      return json({ok:true,item:{id,name:normalized.name,steps:normalized.steps,updatedAt:now}});
    }
    const draftId = crypto.randomUUID();
    await env.DB.prepare(
      "INSERT INTO workflow_drafts(draft_id,user_id,name,definition_json,created_at,updated_at) VALUES(?,?,?,?,?,?)"
    ).bind(draftId,user.uid,normalized.name,definition,now,now).run();
    await env.DB.prepare("DELETE FROM workflow_drafts WHERE user_id=? AND draft_id NOT IN (SELECT draft_id FROM workflow_drafts WHERE user_id=? ORDER BY updated_at DESC LIMIT 20)").bind(user.uid,user.uid).run();
    return json({ok:true,item:{id:draftId,name:normalized.name,steps:normalized.steps,createdAt:now,updatedAt:now}},201);
  }
  const match = url.pathname.match(/^\/workflow-drafts\/([a-f0-9-]{36})$/i);
  if (req.method === "DELETE" && match) {
    const result = await env.DB.prepare(
      "DELETE FROM workflow_drafts WHERE draft_id=? AND user_id=?"
    ).bind(match[1],user.uid).run();
    if (Number(result.meta?.changes || 0) !== 1) return json({error:"المسودة غير موجودة"},404);
    return json({ok:true});
  }
  return json({error:"not found"},404);
}
