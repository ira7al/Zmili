const MAX_AGE_MS = 15 * 60 * 1000;
const MAX_FILES = 5;
const MAX_FILE_BYTES = 80_000;
const MAX_TOTAL_BYTES = 200_000;
const API = "https://api.github.com";
const REPOSITORY = "ira7al/Zmili";
const ready = new WeakSet();
const bounded = (value, limit) => typeof value === "string" ? value.trim().slice(0, limit) : "";

async function init(db) {
  if (!db) throw new TypeError("D1 binding required");
  if (ready.has(db)) return;
  await db.prepare("CREATE TABLE IF NOT EXISTS ops_plan_executions(approval_id TEXT PRIMARY KEY,task_id TEXT NOT NULL,user_id TEXT NOT NULL,payload_json TEXT NOT NULL,payload_hash TEXT NOT NULL,status TEXT NOT NULL CHECK(status IN ('pending','executing','executed','failed','expired')),created_at INTEGER NOT NULL,expires_at INTEGER NOT NULL,decided_at INTEGER,branch_name TEXT,commit_sha TEXT,pr_number INTEGER,pr_url TEXT,error TEXT)").run();
  await db.prepare("CREATE INDEX IF NOT EXISTS idx_ops_plan_executions_owner ON ops_plan_executions(user_id,status,created_at DESC)").run();
  ready.add(db);
}

function validateFiles(files) {
  if (!Array.isArray(files) || files.length < 1 || files.length > MAX_FILES) throw new TypeError("الخطة لازم تحتوي من 1 إلى 5 ملفات.");
  let total = 0;
  const seen = new Set();
  return files.map(file => {
    const path = bounded(file?.path, 180);
    const content = typeof file?.content === "string" ? file.content : null;
    if (!path || content === null || path.startsWith("/") || path.includes("\\") || path.split("/").some(part => !part || part === "." || part === "..")) throw new TypeError("مسار أو محتوى ملف غير صالح.");
    if (/^(?:\.github\/workflows\/|wrangler(?:\.|$)|\.env|.*(?:secret|credential|private-key)|(?:security|permissions|repo-access|auth)\.js$)/i.test(path)) throw new TypeError("الملف محمي ويحتاج مسار موافقة أمني منفصل.");
    if (!/^(?:[A-Za-z0-9._-]+\/)*[A-Za-z0-9._-]+\.(?:js|mjs|cjs|css|html|md|json|txt|yml|yaml)$/.test(path)) throw new TypeError("امتداد الملف غير مسموح.");
    if (/-----BEGIN [A-Z ]*PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|(?:api[_-]?key|access[_-]?token|client[_-]?secret)\s*[:=]\s*["'][^"']{12,}/i.test(content)) throw new TypeError("المحتوى يبدو أنه يحتوي على سر أو مفتاح؛ ارفع الأسرار خارج GitHub.");
    const bytes = new TextEncoder().encode(content).byteLength;
    if (bytes > MAX_FILE_BYTES) throw new TypeError("حجم الملف يتجاوز الحد المسموح.");
    total += bytes;
    if (total > MAX_TOTAL_BYTES) throw new TypeError("إجمالي حجم التعديلات يتجاوز الحد المسموح.");
    if (seen.has(path)) throw new TypeError("لا يمكن تكرار نفس مسار الملف.");
    seen.add(path);
    return { path, content };
  }).sort((a, b) => a.path.localeCompare(b.path));
}

async function digest(value) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(value)));
  return [...new Uint8Array(bytes)].map(x => x.toString(16).padStart(2, "0")).join("");
}

async function audit(db, taskId, userId, event, details, now) {
  await db.prepare("INSERT INTO ops_task_events(event_id,task_id,user_id,actor,event_type,details_json,created_at) VALUES(?,?,?,?,?,?,?)")
    .bind(crypto.randomUUID(), taskId, userId, userId, event, JSON.stringify(details), now).run();
}

export async function requestOpsPlanApproval(db, userId, taskId, plan, now = Date.now()) {
  await init(db);
  const id = bounded(taskId, 80);
  if (!id) throw new TypeError("Invalid task id");
  const task = await db.prepare("SELECT task_id,user_id,title,priority FROM ops_tasks WHERE task_id=? AND user_id=?").bind(id, userId).first();
  if (!task) return { error: "المهمة غير موجودة في حسابك." };
  const files = validateFiles(plan?.files);
  const payload = {
    taskId: id,
    title: bounded(plan?.title || task.title, 180),
    summary: bounded(plan?.summary, 1200),
    priority: ["P0", "P1", "P2", "P3"].includes(task.priority) ? task.priority : "P2",
    files,
    tests: Array.isArray(plan?.tests) ? plan.tests.slice(0, 12).map(x => bounded(x, 300)).filter(Boolean) : [],
    risk: bounded(plan?.risk, 500) || "تعديلات محصورة في الملفات المذكورة؛ ستُفتح في Pull Request ولا تُدمج تلقائيًا.",
    cost: bounded(plan?.cost, 300) || "لا توجد تكلفة مدفوعة متوقعة من هذه العملية؛ يستخدم GitHub App المثبت فقط.",
    rollback: bounded(plan?.rollback, 500) || "إغلاق Pull Request دون دمج؛ لا يتغير main أو الإنتاج.",
    commitMessage: bounded(plan?.commitMessage, 120) || "Implement approved Zmili task",
    prTitle: bounded(plan?.prTitle, 180) || bounded(plan?.title || task.title, 180),
    prBody: bounded(plan?.prBody, 4000) || bounded(plan?.summary, 1200)
  };
  if (!payload.title || !payload.summary) throw new TypeError("عنوان الخطة وملخصها مطلوبان.");
  const payloadHash = await digest(payload);
  const approvalId = crypto.randomUUID();
  const expiresAt = now + MAX_AGE_MS;
  await db.prepare("UPDATE ops_plan_executions SET status='expired' WHERE user_id=? AND status='pending' AND expires_at<=?").bind(userId, now).run();
  await db.prepare("INSERT INTO ops_plan_executions(approval_id,task_id,user_id,payload_json,payload_hash,status,created_at,expires_at) VALUES(?,?,?,?,?,'pending',?,?)")
    .bind(approvalId, id, userId, JSON.stringify(payload), payloadHash, now, expiresAt).run();
  await audit(db, id, userId, "task.execution_plan_requested", { approvalId, payloadHash, expiresAt, files: files.map(x => x.path), scope: "create_branch_and_pull_request_only" }, now);
  return { approvalId, payloadHash, expiresAt, payload, executionScope: "create_branch_and_pull_request_only" };
}

async function githubJson(fetchImpl, token, path, method = "GET", body) {
  const response = await fetchImpl(API + path, {
    method,
    headers: {
      authorization: "Bearer " + token,
      accept: "application/vnd.github+json",
      "content-type": "application/json",
      "user-agent": "Zmili-Approved-Plan-Executor/1.0"
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  let data = null;
  try { data = await response.json(); } catch {}
  if (!response.ok) throw new Error("github_http_" + response.status);
  return data;
}

export async function executeApprovedOpsPlan(db, userId, { approvalId, payloadHash }, {
  now = Date.now(),
  tokenProvider,
  fetchImpl = fetch
} = {}) {
  await init(db);
  const id = bounded(approvalId, 80);
  if (!id || !/^[a-f0-9]{64}$/.test(String(payloadHash || ""))) return { error: "بيانات الموافقة غير صالحة." };
  const row = await db.prepare("SELECT task_id,payload_json,payload_hash,status,expires_at FROM ops_plan_executions WHERE approval_id=? AND user_id=?").bind(id, userId).first();
  if (!row) return { error: "الموافقة غير موجودة في حسابك." };
  if (row.status !== "pending") return { error: "تم استهلاك الموافقة أو انتهت بالفعل." };
  if (Number(row.expires_at) <= now) {
    await db.prepare("UPDATE ops_plan_executions SET status='expired' WHERE approval_id=? AND user_id=? AND status='pending'").bind(id, userId).run();
    return { error: "انتهت صلاحية الخطة؛ أنشئ موافقة جديدة." };
  }
  if (row.payload_hash !== payloadHash) return { error: "بصمة الخطة لا تطابق المحتوى الذي وافقت عليه." };
  const payload = JSON.parse(row.payload_json);
  if (await digest(payload) !== row.payload_hash) return { error: "تم تغيير محتوى الخطة بعد الموافقة." };
  const task = await db.prepare("SELECT task_id FROM ops_tasks WHERE task_id=? AND user_id=?").bind(row.task_id, userId).first();
  if (!task) return { error: "المهمة لم تعد مملوكة لهذا الحساب." };
  const claim = await db.prepare("UPDATE ops_plan_executions SET status='executing',decided_at=? WHERE approval_id=? AND user_id=? AND status='pending' AND payload_hash=? AND expires_at>?")
    .bind(now, id, userId, payloadHash, now).run();
  if (Number(claim.meta?.changes || 0) !== 1) return { error: "تعذر حجز الموافقة؛ ربما استُخدمت في طلب آخر." };
  let branchName = null, commitSha = null;
  try {
    if (typeof tokenProvider !== "function") throw new Error("github_app_not_configured");
    const token = await tokenProvider();
    if (typeof token !== "string" || !token) throw new Error("github_app_token_unavailable");
    const ref = await githubJson(fetchImpl, token, "/repos/" + REPOSITORY + "/git/ref/heads/main");
    const parentSha = ref?.object?.sha;
    if (!/^[a-f0-9]{40}$/i.test(String(parentSha || ""))) throw new Error("github_main_ref_invalid");
    const parent = await githubJson(fetchImpl, token, "/repos/" + REPOSITORY + "/git/commits/" + parentSha);
    const tree = await githubJson(fetchImpl, token, "/repos/" + REPOSITORY + "/git/trees", "POST", {
      base_tree: parent.tree.sha,
      tree: payload.files.map(file => ({ path: file.path, mode: "100644", type: "blob", content: file.content }))
    });
    const commit = await githubJson(fetchImpl, token, "/repos/" + REPOSITORY + "/git/commits", "POST", {
      message: payload.commitMessage,
      tree: tree.sha,
      parents: [parentSha]
    });
    branchName = "zmili/task-" + row.task_id.replace(/[^a-zA-Z0-9-]/g, "").slice(0, 28) + "-" + id.slice(0, 8);
    await githubJson(fetchImpl, token, "/repos/" + REPOSITORY + "/git/refs", "POST", {
      ref: "refs/heads/" + branchName,
      sha: commit.sha
    });
    commitSha = commit.sha;
    const pr = await githubJson(fetchImpl, token, "/repos/" + REPOSITORY + "/pulls", "POST", {
      title: payload.prTitle,
      head: branchName,
      base: "main",
      body: payload.prBody + "\n\n---\n**Zmili approval evidence**\n- Task: " + row.task_id + "\n- Approval ID: " + id + "\n- Approved plan SHA-256: " + payloadHash + "\n- Scope: branch + PR only; no merge or deployment."
    });
    await db.prepare("UPDATE ops_plan_executions SET status='executed',branch_name=?,commit_sha=?,pr_number=?,pr_url=? WHERE approval_id=? AND user_id=? AND status='executing'")
      .bind(branchName, commitSha, Number(pr.number), bounded(pr.html_url, 500), id, userId).run();
    await audit(db, row.task_id, userId, "task.execution_plan_pr_created", { approvalId: id, payloadHash, branchName, commitSha, prNumber: Number(pr.number), prUrl: bounded(pr.html_url, 500), merged: false, deployed: false }, now);
    return { ok: true, status: "executed", branch: branchName, commitSha, prNumber: Number(pr.number), prUrl: pr.html_url, merged: false, deployed: false };
  } catch (error) {
    const status = branchName ? "failed" : "failed";
    const safeError = bounded(String(error?.message || error).replace(/(?:token|secret|authorization)[^\s]*/gi, "[redacted]"), 180);
    await db.prepare("UPDATE ops_plan_executions SET status=?,branch_name=?,commit_sha=?,error=? WHERE approval_id=? AND user_id=? AND status='executing'")
      .bind(status, branchName, commitSha, safeError, id, userId).run();
    await audit(db, row.task_id, userId, "task.execution_plan_failed", { approvalId: id, payloadHash, branchName, commitSha, error: safeError }, now);
    return { error: "تعذر إنشاء Pull Request: " + safeError, branch: branchName, commitSha };
  }
}
