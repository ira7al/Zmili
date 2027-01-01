import { buildOpsTaskCandidates } from "./ops-task-discovery.js";
import { importOpsTaskCandidates } from "./ops-task-store.js";

const REPOSITORY = "ira7al/Zmili";
const API = "https://api.github.com";
const MAX_DOCUMENTS = 25;
const MAX_DOCUMENT_BYTES = 100_000;
const MAX_ISSUES = 50;

function safeError(error) {
  return String(error?.message || error || "unknown_error")
    .replace(/(?:token|secret|authorization)[^\s]*/gi, "[redacted]")
    .slice(0, 180);
}

function decodeBase64(value) {
  const binary = atob(String(value || "").replaceAll("\n", ""));
  const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

function isTaskDocument(path) {
  const base = String(path || "").split("/").pop() || "";
  const upper = base.toUpperCase();
  return ["README", "CHANGELOG", "TODO", "FIXME"].some(prefix =>
    upper === prefix ||
    upper.startsWith(prefix + ".") ||
    upper.startsWith(prefix + "-") ||
    upper.startsWith(prefix + "_")
  );
}

async function githubJson(fetchImpl, token, path) {
  const response = await fetchImpl(API + path, {
    headers: {
      authorization: "Bearer " + token,
      accept: "application/vnd.github+json",
      "user-agent": "Zmili-Autonomous-Operations/1.0"
    }
  });
  if (!response.ok) throw new Error("github_http_" + response.status);
  return response.json();
}

async function recordCycle(db, cycle) {
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS ops_discovery_cycles (cycle_id TEXT PRIMARY KEY,status TEXT NOT NULL,documents_scanned INTEGER NOT NULL,candidates_found INTEGER NOT NULL,tasks_imported INTEGER NOT NULL,tree_truncated INTEGER NOT NULL,error TEXT,created_at INTEGER NOT NULL)"
  ).run();
  await db.prepare(
    "INSERT OR IGNORE INTO ops_discovery_cycles(cycle_id,status,documents_scanned,candidates_found,tasks_imported,tree_truncated,error,created_at) VALUES(?,?,?,?,?,?,?,?)"
  ).bind(
    cycle.cycleId,
    cycle.status,
    cycle.documentsScanned || 0,
    cycle.candidatesFound || 0,
    cycle.tasksImported || 0,
    cycle.treeTruncated ? 1 : 0,
    cycle.error || null,
    cycle.createdAt
  ).run();
}

export async function runScheduledOpsDiscovery(env, {
  scheduledTime,
  now = Date.now(),
  tokenProvider,
  issuesTokenProvider,
  fetchImpl = fetch,
  persistCandidates = importOpsTaskCandidates
} = {}) {
  if (!env?.DB) throw new TypeError("D1 binding required");
  const createdAt = Number(scheduledTime) || Number(now) || Date.now();
  const cycleId = String(createdAt);
  const ownerId = String(env.GITHUB_REPO_OWNER_ID || "").trim();
  if (!/^\d{1,20}$/.test(ownerId)) {
    const cycle = { cycleId, createdAt, status: "blocked", error: "owner_id_not_configured" };
    await recordCycle(env.DB, cycle);
    return cycle;
  }

  try {
    if (typeof tokenProvider !== "function") throw new Error("github_app_not_configured");
    const token = await tokenProvider();
    if (typeof token !== "string" || !token) throw new Error("github_app_token_unavailable");

    const tree = await githubJson(
      fetchImpl,
      token,
      "/repos/" + REPOSITORY + "/git/trees/main?recursive=1"
    );
    const selected = (Array.isArray(tree?.tree) ? tree.tree : [])
      .filter(item => item?.type === "blob" && isTaskDocument(item.path) &&
        Number(item.size || 0) <= MAX_DOCUMENT_BYTES)
      .slice(0, MAX_DOCUMENTS);

    const documents = (await Promise.all(selected.map(async item => {
      const path = String(item.path);
      const encodedPath = path.split("/").map(encodeURIComponent).join("/");
      const file = await githubJson(
        fetchImpl,
        token,
        "/repos/" + REPOSITORY + "/contents/" + encodedPath + "?ref=main"
      );
      if (file?.encoding !== "base64" || typeof file.content !== "string") return null;
      return { path, content: decodeBase64(file.content) };
    }))).filter(Boolean);

    let issues = [];
    let issuesStatus = "permission_required";
    try {
      const issueToken = typeof issuesTokenProvider === "function"
        ? await issuesTokenProvider()
        : token;
      const rows = await githubJson(
        fetchImpl,
        issueToken,
        "/repos/" + REPOSITORY + "/issues?state=open&per_page=" + MAX_ISSUES
      );
      issues = Array.isArray(rows) ? rows : [];
      issuesStatus = "available";
    } catch (error) {
      const detail = String(error?.message || error);
      issuesStatus = /(?:403|404|422|permission|صلاحية)/i.test(detail)
        ? "permission_required"
        : "unavailable";
      // Keep README/TODO discovery useful when Issues: Read is not granted or GitHub is temporarily unavailable.
    }
    const candidates = buildOpsTaskCandidates(
      "",
      issues,
      documents
    );
    const saved = await persistCandidates(env.DB, "github:" + ownerId, candidates);
    const cycle = {
      cycleId,
      createdAt,
      status: issuesStatus === "available" ? "healthy" : "degraded",
      documentsScanned: documents.length,
      candidatesFound: candidates.length,
      tasksImported: Number(saved?.imported) || 0,
      treeTruncated: Boolean(tree?.truncated),
      issuesStatus,
      error: issuesStatus === "available" ? null : issuesStatus === "permission_required" ? "issues_permission_required" : "issues_collection_unavailable"
    };
    await recordCycle(env.DB, cycle);
    return cycle;
  } catch (error) {
    const cycle = {
      cycleId,
      createdAt,
      status: "degraded",
      error: safeError(error)
    };
    await recordCycle(env.DB, cycle);
    return cycle;
  }
}
