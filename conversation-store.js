const ready = new WeakMap();

function json(value, status = 200) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

async function init(db) {
  let pending = ready.get(db);
  if (!pending) {
    pending = (async () => {
      await db.prepare(`CREATE TABLE IF NOT EXISTS conversation_history (
        conversation_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        messages_json TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        PRIMARY KEY(user_id, conversation_id)
      )`).run();
      await db.prepare("CREATE INDEX IF NOT EXISTS idx_conversation_history_owner_updated ON conversation_history(user_id, updated_at DESC)").run();
    })();
    ready.set(db, pending);
  }
  try {
    await pending;
  } catch (error) {
    ready.delete(db);
    throw error;
  }
}

function validMessages(value) {
  if (!Array.isArray(value) || value.length > 30) return null;
  const messages = [];
  for (const item of value) {
    if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string") return null;
    if (!item.content.trim() || item.content.length > 14000) return null;
    messages.push({ role: item.role, content: item.content });
  }
  const encoded = JSON.stringify(messages);
  if (encoded.length > 150000) return null;
  return { messages, encoded };
}

export async function conversationApi(req, env, url, user, mutationGuard) {
  if (url.pathname !== "/conversations/api") return null;
  if (!user?.uid) return json({ error: "سجل دخول بـ GitHub الأول" }, 401);
  if (!["GET", "PUT", "DELETE"].includes(req.method)) {
    return json({ error: "method not allowed" }, 405);
  }
  if (req.method !== "GET" && !(await mutationGuard(req, env, url))) {
    return json({ error: "مرفوض" }, 403);
  }

  try {
    await init(env.DB);
    const conversationId = "default";
    if (req.method === "GET") {
      const row = await env.DB.prepare(
        "SELECT messages_json, updated_at FROM conversation_history WHERE user_id=? AND conversation_id=?"
      ).bind(user.uid, conversationId).first();
      let messages = [];
      try {
        const parsed = JSON.parse(row?.messages_json || "[]");
        messages = validMessages(parsed)?.messages || [];
      } catch {
        messages = [];
      }
      return json({ messages, updatedAt: Number(row?.updated_at || 0) });
    }

    if (req.method === "DELETE") {
      await env.DB.prepare(
        "DELETE FROM conversation_history WHERE user_id=? AND conversation_id=?"
      ).bind(user.uid, conversationId).run();
      return json({ ok: true });
    }

    let body;
    try {
      body = await req.json();
    } catch {
      return json({ error: "طلب غير صالح" }, 400);
    }
    const validated = validMessages(body?.messages);
    if (!validated) return json({ error: "سجل المحادثة غير صالح أو أكبر من الحد المسموح" }, 400);
    const now = Date.now();
    await env.DB.prepare(`INSERT INTO conversation_history
      (conversation_id, user_id, messages_json, created_at, updated_at)
      VALUES(?,?,?,?,?)
      ON CONFLICT(user_id, conversation_id) DO UPDATE SET
        messages_json=excluded.messages_json,
        updated_at=excluded.updated_at`).bind(
      conversationId, user.uid, validated.encoded, now, now
    ).run();
    return json({ ok: true, count: validated.messages.length, updatedAt: now });
  } catch (error) {
    console.error("conversation_history_unavailable", String(error?.message || error).slice(0, 120));
    return json({ error: "تعذر حفظ سجل المحادثة حاليًا" }, 503);
  }
}
